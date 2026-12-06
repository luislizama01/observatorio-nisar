import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {parsePoint,pointBounds,searchPlaces} from "../dist/map.js";
const asset=name=>readFile(new URL("../dist/cartografia/"+name,import.meta.url),"utf8").then(JSON.parse);
test("Latitud, longitud y bordes",()=>{
  assert.deepEqual(parsePoint("18.61, -99.18"),[-99.18,18.61]);
  assert.equal(parsePoint("100, -88"),null);
  assert.equal(parsePoint("Jojutla"),null);
  assert.deepEqual(pointBounds(180,-90),[179.95,-90,180,-89.95]);
});
test("Localidades en el índice distribuido",async()=>{
  const places=await asset("localidades.json");
  for(const [term,cc] of [["Jojutla","MX"],["Tetelcingo","MX"],["Pedro Amaro","MX"],["Nashville","US"],["Nueva York","US"],["CDMX","MX"],["Alexandria","US"],["Phnom Penh","KH"]])
    assert.ok(searchPlaces(places,term).some(row=>row[1]===cc),term);
  assert.deepEqual(searchPlaces(places,"zzzzzzz"),[]);
});
test("Geometrías reales y etiquetas",async()=>{
 const data=await asset("mapa.json");
 assert.ok(data.countries.length>150 && data.states.length>=32);
 assert.ok(data.countries.every(path=>/^M[-\d, MZ]+Z$/.test(path)));
 assert.ok(data.labels.some(row=>row[1]==="MX"));
});
