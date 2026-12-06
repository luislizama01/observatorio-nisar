const CMR = "https://cmr.earthdata.nasa.gov/search";
const collections = { validated: "C3622241360-ASF", provisional: "C2854338529-ASF" };
const PAGE_SIZE = 12;

export function queryBody({bounds, from, to, maturity}, page) {
  const ids = maturity === "both" ? Object.values(collections) : [collections[maturity]];
  if (ids.some(id => !id)) throw new Error("Colección desconocida.");
  const params = new URLSearchParams();
  for (const id of ids) params.append("collection_concept_id[]", id);
  params.set("bounding_box", bounds.join(","));
  params.set("temporal", from + "T00:00:00Z," + to + "T23:59:59.999999Z");
  params.set("sort_key[]", "-start_date");
  params.set("page_size", String(PAGE_SIZE));
  params.set("page_num", String(page));
  return params;
}

export function queryRequest(snapshot, page, signal) {
  return {
    method: "POST", headers: {"Content-Type": "application/x-www-form-urlencoded"},
    body: queryBody(snapshot, page).toString(), signal,
    credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store"
  };
}

function officialUrl(link) {
  try {
    const url = new URL(link);
    const valid = url.protocol === "https:" && !url.username && !url.password &&
      !url.port && (url.hostname.endsWith(".nasa.gov") || url.hostname.endsWith(".asf.alaska.edu"));
    return valid ? url.href : null;
  } catch {
    return null;
  }
}

export function product({meta, umm}) {
  const id = meta["concept-id"];
  if (!/^G\d+-ASF$/.test(id)) throw new Error("El catálogo devolvió un identificador inesperado.");
  const attributes = new Map((umm.AdditionalAttributes || []).map(a => [a.Name, a.Values]));
  const attr = key => attributes.get(key)?.join(", ") || null;
  const urls = (umm.RelatedUrls || []).map(link => ({...link, URL: officialUrl(link.URL)})).filter(link => link.URL);
  const data = urls.find(link => link.Type === "GET DATA" && link.URL.endsWith(".h5"));
  const preview = urls.find(link => link.Type === "GET RELATED VISUALIZATION" && link.URL.endsWith("_LATLON.png"));
  const size = umm.DataGranule?.ArchiveAndDistributionInformation?.find(file => file.Name === umm.GranuleUR + ".h5")?.SizeInBytes;
  const interval = umm.TemporalExtent?.RangeDateTime || {};
  return {
    id, name: umm.GranuleUR, collection: umm.CollectionReference?.ShortName,
    validated: meta["collection-concept-id"] === collections.validated,
    start: interval.BeginningDateTime, end: interval.EndingDateTime,
    A: attr("FREQUENCY_A_POLARIZATION"), B: attr("FREQUENCY_B_POLARIZATION"),
    direction: attr("ASCENDING_DESCENDING"), track: attr("TRACK_NUMBER"), frame: attr("FRAME_NUMBER"),
    metadata: CMR + "/concepts/" + id + ".umm_json", data: data?.URL || null,
    preview: preview?.URL || null, bytes: size || null
  };
}

function renderProduct(item) {
  const make = (tag, text) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    return node;
  };
  const el = make("article");
  el.className = "product-card";
  const time = make("time", item.start ? item.start.slice(0,19).replace("T"," · ") + " UTC" : "Hora sin informar");
  if (item.start) time.dateTime = item.start;
  const type = make("p", "GCOV · " + (item.validated ? "Validado" : "Provisional"));
  type.className = "product-type";
  const dl = make("dl");
  for (const [key,value] of [
    ["Polarización A",item.A], ["Polarización B",item.B],
    ["Trayectoria",{ASCENDING:"Ascendente",DESCENDING:"Descendente"}[item.direction] || item.direction],
    ["Pista / marco",[item.track || "—",item.frame || "—"].join(" / ")]
  ]) dl.append(make("dt",key),make("dd",value || "Sin informar"));
  const details = make("details");
  details.append(make("summary","Identificador y colección"),make("code",item.name),make("p",item.collection));
  const links = make("div");
  links.className = "product-links";
  const size = item.bytes ? " · " + (item.bytes/1e9).toLocaleString("es-MX",{maximumFractionDigits:2}) + " GB" : "";
  for (const [label,url] of [["Metadatos NASA",item.metadata],["Producto HDF5" + size,item.data],["Vista previa ASF",item.preview]]) {
    if (!url) continue;
    const a = make("a",label);
    a.href = url;
    a.rel = "noreferrer";
    a.target = "_blank";
    links.append(a);
  }
  el.append(time,type,dl,details,links);
  return el;
}

function init() {
  const byId = id => document.getElementById(id);
  const form = byId("query-form"), status = byId("status");
  const more = byId("more"), download = byId("export"), cards = byId("cards");
  const fields = ["west","south","east","north"];
  const today = new Date();
  const isoDay = date => date.toISOString().slice(0,10);
  byId("from").defaultValue = isoDay(new Date(today.getTime() - 90*86400000));
  byId("to").defaultValue = isoDay(today);
  let controller, snapshot, page = 0;
  const items = new Map();
  function resetResults() {
    controller?.abort();
    controller = null;
    snapshot = null;
    page = 0;
    items.clear();
    cards.replaceChildren();
    download.hidden = more.hidden = true;
    status.textContent = "El catálogo se consulta solo cuando pulses el botón.";
  }
  const exampleButton = byId("example-jojutla");
  const exampleNote = byId("example-note");
  exampleButton.hidden = false;
  exampleButton.addEventListener("click", () => {
    resetResults();
    const bounds = [-99.19, 18.60, -99.16, 18.63];
    fields.forEach((id, index) => { byId(id).value = bounds[index]; });
    byId("from").value = "2026-11-01";
    byId("to").value = "2026-11-30";
    byId("maturity").value = "both";
    document.querySelector(".coord-details").open = true;
    document.dispatchEvent(new Event("observatorio:example"));
    exampleNote.textContent = "Ejemplo cargado. Pulsa «Consultar NASA» para ver los productos que devuelve el catálogo.";
  });
  form.addEventListener("input", () => {
    exampleNote.textContent = "";
    resetResults();
  });
  form.addEventListener("invalid",event => {
    if (fields.includes(event.target.id)) event.target.closest("details").open = true;
  },true);
  byId("clear-query").addEventListener("click",() => {
    resetResults();
    exampleNote.textContent = "";
    form.reset();
    document.dispatchEvent(new Event("observatorio:clear"));
    for (const id of fields) byId(id).value = "";
    status.textContent = "Consulta borrada.";
  });
  async function fetchPage() {
    const current = new AbortController();
    controller?.abort();
    controller = current;
    const next = page + 1;
    const timer = setTimeout(() => current.abort(),45000);
    more.hidden = true;
    status.textContent = "Consultando los productos en NASA Earthdata…";
    try {
      const response = await fetch(CMR + "/granules.umm_json",queryRequest(snapshot,next,current.signal));
      if (!response.ok) throw new Error("NASA respondió con el código " + response.status + ".");
      if (response.headers.get("CMR-Timed-Out") === "true") throw new Error("NASA devolvió una búsqueda incompleta.");
      const result = await response.json();
      if (!Number.isInteger(result.hits) || !Array.isArray(result.items)) throw new Error("NASA devolvió una respuesta inesperada.");
      if (controller !== current) return;
      const rows = result.items.map(product);
      for (const row of rows) {
        if (items.has(row.id)) continue;
        items.set(row.id,row);
        cards.append(renderProduct(row));
      }
      page = next;
      status.textContent = result.hits ? "Se muestran " + items.size + " de " + result.hits +
        " productos cuya huella toca la región. Varias versiones pueden corresponder a una misma pasada. La huella puede contener píxeles sin datos. La descarga HDF5 puede requerir una cuenta gratuita Earthdata." :
        "El catálogo devolvió 0 productos para esta región, periodo y selección. Puedes ampliar las fechas o el área.";
      more.hidden = rows.length < PAGE_SIZE || page * PAGE_SIZE >= result.hits;
      download.hidden = !items.size;
    } catch (error) {
      if (controller !== current) return;
      const reason = error.name === "AbortError" ? "Se agotó el tiempo de espera." :
        (error.message.startsWith("NASA ") ? error.message : "Comprueba tu conexión.");
      status.textContent = "No se pudo completar la consulta. " + reason +
        (page ? " Se conservan los productos anteriores. Pulsa «Cargar más productos» para reintentar." : " Pulsa «Consultar NASA» para reintentar.");
      more.hidden = !page;
    } finally {
      clearTimeout(timer);
    }
  }
  form.addEventListener("submit",event => {
    event.preventDefault();
    resetResults();
    const bounds = fields.map(id => byId(id).valueAsNumber);
    if (!bounds.every(Number.isFinite) || bounds[0] >= bounds[2] || bounds[1] >= bounds[3]) {
      document.querySelector(".coord-details").open = true;
      status.textContent = "Revisa los límites. Oeste debe ser menor que este, y sur menor que norte.";
      byId("west").focus();
      return;
    }
    const from = byId("from").value, to = byId("to").value;
    if (from > to) {
      status.textContent = "La fecha final debe ser igual o posterior a la inicial.";
      byId("to").focus();
      return;
    }
    snapshot = {bounds,from,to,maturity:byId("maturity").value};
    fetchPage();
  });
  more.addEventListener("click",fetchPage);
  download.addEventListener("click",() => {
    const blob = new Blob([JSON.stringify({source:CMR,products:[...items.values()]},null,2)],{type:"application/json"});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "nisar-productos.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url),5000);
  });
}
if (typeof document !== "undefined") init();
