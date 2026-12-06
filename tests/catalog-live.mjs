import fs from "node:fs/promises";
import assert from "node:assert/strict";
import {execFile} from "node:child_process";
import {promisify} from "node:util";
const run = promisify(execFile);
const source = await fs.readFile(new URL("../dist/catalog.js",import.meta.url));
const {queryRequest,product} = await import("data:text/javascript;base64,"+source.toString("base64"));
const endpoint = "https://cmr.earthdata.nasa.gov/search/granules.umm_json";
const regions = [
  ["Nashville",[-86.74,36.23,-86.72,36.25]],
  ["Jojutla",[-99.19,18.60,-99.16,18.63]],
  ["Tetelcingo (Morelos)",[-98.94,18.85,-98.91,18.89]],
  ["Océano Pacífico",[-140.01,-30.01,-140.00,-30.00]]
];
async function curl(args) {
  const {stdout} = await run("curl",["--fail","--silent","--show-error","--max-time","45","--retry","2",...args],{maxBuffer:8e6});
  return stdout;
}
async function search([region,bounds]) {
  const from = "2026-11-01", to = "2026-11-30";
  const request = new Request(endpoint,queryRequest({bounds,from,to,maturity:"both"},1));
  assert.equal(request.method,"POST");
  assert.equal(request.credentials,"omit");
  assert.equal(request.referrerPolicy,"no-referrer");
  assert.equal(request.url,endpoint);
  const contentType = request.headers.get("Content-Type");
  assert.equal(contentType,"application/x-www-form-urlencoded");
  const raw = await curl(["--dump-header","-","--header","Origin: https://example.org","--header","Content-Type: "+contentType,"--data",await request.text(), endpoint]);
  const index = raw.indexOf('{"');
  assert.match(raw.slice(0,index),/access-control-allow-origin:\s*\*/i);
  const result = JSON.parse(raw.slice(index));
  if (region === "Océano Pacífico") {
    assert.equal(result.hits,0);
    return {region,hits:0};
  }
  assert.ok(result.hits>0);
  const first = product(result.items[0]);
  assert.ok(first.start.slice(0,10)>=from && first.start.slice(0,10)<=to);
  assert.ok(first.data.endsWith("/"+first.name+".h5"));
  const detail = JSON.parse(await curl([first.metadata]));
  assert.equal(detail.GranuleUR,first.name);
  assert.equal(detail.TemporalExtent.RangeDateTime.BeginningDateTime,first.start);
  assert.equal(detail.AdditionalAttributes.find(a=>a.Name==="FREQUENCY_A_POLARIZATION").Values.join(", "),first.A);
  return {region,hits:result.hits,id:first.id,date:first.start,A:first.A,B:first.B,metadata:first.metadata};
}
for (const result of await Promise.all(regions.map(search))) console.log(JSON.stringify(result));
