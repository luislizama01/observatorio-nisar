const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const normalize = text => text.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const aliases = {cdmx:"mexico city","ciudad de mexico":"mexico city","nueva york":"new york city","nom pen":"phnom penh"};
const spanish = {"Mexico City":"Ciudad de México","New York City":"Nueva York"};
const round = n => Number(n.toFixed(4));

export function parsePoint(text) {
  const match = text.trim().match(/^([+-]?(?:\d+\.?\d*|\.\d+))\s*[,;]\s*([+-]?(?:\d+\.?\d*|\.\d+))$/);
  if (!match) return null;
  const [lat,lon] = match.slice(1).map(Number);
  return Math.abs(lat)<=90 && Math.abs(lon)<=180 ? [lon,lat] : null;
}
export function pointBounds(lon,lat) {
  return [Math.max(-180,lon-.05),Math.max(-90,lat-.05),Math.min(180,lon+.05),Math.min(90,lat+.05)];
}
export function searchPlaces(places, query) {
  const term=aliases[normalize(query)] || normalize(query);
  if(term.length < 2) return [];
  const exact=[], prefix=[];
  for(const row of places){
    const name=normalize(row[0]);
    if(name===term && exact.length<12) exact.push(row);
    else if(prefix.length<12 && name.startsWith(term)) prefix.push(row);
  }
  return [...exact,...prefix].slice(0,12);
}
async function readAsset(file) {
  const response = await fetch(new URL("./cartografia/"+file,import.meta.url),{credentials:"omit",referrerPolicy:"no-referrer"});
  if(!response.ok) throw Error("Cartografía no disponible");
  return response.json();
}
function init(root) {
  root.innerHTML = `<form class="atlas-find" autocomplete="off"><label>Buscar localidad o coordenadas
  <input id="atlas-search" maxlength="100" type="text" placeholder="Jojutla o 18.615, -99.180" spellcheck="false"></label><button type="submit">Localizar</button></form>
  <div class="atlas-hits"></div><div class="atlas-tools" aria-label="Controles del mapa">
  <button type="button" data-action="zoom-in" aria-label="Acercar mapa">+</button>
  <button type="button" data-action="zoom-out" aria-label="Alejar mapa">−</button>
  <button type="button" data-action="world">Ver mundo</button>
  <button type="button" data-action="rect" aria-pressed="false">Delimitar región</button>
  <button type="button" data-action="fit">Ver selección</button></div>
  <canvas class="atlas-canvas" tabindex="0" aria-label="Mapa geográfico. Usa las flechas para desplazarte y los botones para cambiar la escala. Puedes editar la región con los campos de coordenadas."></canvas>
  <p class="atlas-note" role="status" aria-live="polite"></p>
  <p class="atlas-foot">Cartografía de <a href="https://www.naturalearthdata.com/" rel="noreferrer">Natural Earth</a> · Localidades de <a href="https://www.geonames.org/" rel="noreferrer">GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/" rel="noreferrer">CC BY 4.0</a>). El mapa y el buscador funcionan en tu dispositivo.</p>`;
  const canvas=root.querySelector("canvas"), ctx=canvas.getContext("2d");
  const note=root.querySelector(".atlas-note"), hits=root.querySelector(".atlas-hits");
  const search=root.querySelector("#atlas-search"), rectBtn=root.querySelector('[data-action="rect"]');
  const fields=["west","south","east","north"].map(id=>document.getElementById(id));
  const countries=new Intl.DisplayNames(["es"],{type:"region"});
  const welcome="Busca una localidad o delimita una región tocando dos esquinas en el mapa.";
  let lon=-102,lat=24,span=54,w=1,h=1, first=null, rect=false, pan=null, frame=0;
  let map, index, runId=0;
  const say = text => {note.textContent=text};
  const point = (a,b) => [(a-lon)*w/span+w/2,(lat-b)*w/span+h/2];
  const box = () => {
    const values=fields.map(field=>field.valueAsNumber);
    const [a,b,c,d]=values;
    return a>=-180 && c<=180 && b>=-90 && d<=90 && a<c && b<d ? values : null;
  };
  function change(a,b,width=span){
    lon=clamp(a,-180,180);lat=clamp(b,-90,90);span=clamp(width,.01,Math.max(360,180*w/h));
    redraw();
  }
  function fit([a,b,c,d],minimum=.015){
    change((a+c)/2,(b+d)/2,Math.max(minimum,(c-a)*1.6,(d-b)*w/h*1.6));
  }
  function drawShapes(paths,fill,stroke){
    ctx.save();ctx.translate(...point(0,0));const scale=w/span/100;ctx.scale(scale,scale);
    ctx.lineWidth=.8/scale;ctx.strokeStyle=stroke;if(fill)ctx.fillStyle=fill;
    for(const path of paths){if(fill)ctx.fill(path,"evenodd");ctx.stroke(path)}
    ctx.restore();
  }
  function paint(){
    frame=0;if(!ctx)return;
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    ctx.fillStyle="#d7e8e7";ctx.fillRect(0,0,w,h);
    if(map){drawShapes(map.land,"#e5e8d8","#8aa599");if(span<110)drawShapes(map.states,null,"#9ba997")}
    const step=[.01,.02,.05,.1,.25,.5,1,2,5,10,20,30,60,90].find(n=>n*w/span>90)||90;
    const left=Math.max(-180,lon-span/2), right=Math.min(180,lon+span/2);
    const bottom=Math.max(-90,lat-span*h/w/2),top=Math.min(90,lat+span*h/w/2);
    ctx.lineWidth=.7;ctx.strokeStyle="rgba(31,82,73,.18)";ctx.fillStyle="#456156";ctx.font="12px system-ui";
    for(let i=Math.ceil(left/step);i<=right/step;i++){
      const v=i*step,[x]=point(v,0);ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();
      if(x>5 && x<w-45)ctx.fillText(round(v)+"°",x+3,16);
    }
    for(let i=Math.ceil(bottom/step);i<=top/step;i++){
      const v=i*step,[,y]=point(0,v);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();
      if(y>26&&y<h-8)ctx.fillText(round(v)+"°",4,y-3);
    }
    const used=[];ctx.font="13px system-ui";ctx.lineJoin="round";
    for(const [name,,a,b] of map?.labels||[]){
      const [x,y]=point(a,b);
      if(x<32||x>w-24||y<23||y>h-15)continue;
      const label=spanish[name]||name,length=ctx.measureText(label).width;
      if(x+length>w-4||used.some(([xx,yy,len])=>Math.abs(yy-y)<24 && xx<=x+length+14 && x<=xx+len+14))continue;
      used.push([x,y,length]);ctx.fillStyle="#345d52";ctx.beginPath();ctx.arc(x,y,2.4,0,2*Math.PI);ctx.fill();
      ctx.lineWidth=3;ctx.strokeStyle="#edf1e6";ctx.strokeText(label,x+5,y+4);ctx.fillText(label,x+5,y+4);
    }
    const bounds=box();
    if(bounds){
      const [a,b,c,d]=bounds,[x,y]=point(a,d),[x2,y2]=point(c,b);
      ctx.fillStyle="rgba(30,114,80,.2)";ctx.fillRect(x,y,x2-x,y2-y);
      ctx.strokeStyle="#005d43";ctx.lineWidth=2;ctx.strokeRect(x,y,Math.max(3,x2-x),Math.max(3,y2-y));
    }
    if(first){const [x,y]=point(...first);ctx.beginPath();ctx.arc(x,y,6,0,2*Math.PI);ctx.strokeStyle="#934325";ctx.lineWidth=2;ctx.stroke()}
  }
  function redraw(){if(!frame)frame=requestAnimationFrame(paint)}
  function resize(){
    w=Math.max(1,canvas.clientWidth);h=Math.max(1,canvas.clientHeight);
    const ratio=Math.min(2,devicePixelRatio||1);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);redraw();
  }
  function mode(active){rect=active;first=null;rectBtn.setAttribute("aria-pressed",String(active));canvas.classList.toggle("selecting",active);redraw()}
  function select(bounds,zoom=false){
    bounds.forEach((n,i)=>fields[i].value=round(n));
    fields[0].dispatchEvent(new Event("input",{bubbles:true}));mode(false);if(zoom)fit(bounds,1.2);
    const [a,b,c,d]=bounds.map(round);say(`Región seleccionada. Oeste ${a}°, sur ${b}°, este ${c}°, norte ${d}°. Ajusta las fechas para consultar NASA.`);
  }
  root.querySelector(".atlas-tools").addEventListener("click",e=>{
    const action=e.target.closest("button")?.dataset.action;
    if(action==="zoom-in")change(lon,lat,span*.55);
    if(action==="zoom-out")change(lon,lat,span*1.8);
    if(action==="world")change(0,0,Math.max(360,180*w/h));
    if(action==="rect"){mode(!rect);say(rect?"Toca la primera esquina de la región.":welcome)}
    if(action==="fit"){const b=box();if(b)fit(b);else say("Primero elige una región o introduce sus límites.")}
  });
  canvas.addEventListener("keydown",e=>{
    const delta={ArrowLeft:[-.17,0],ArrowRight:[.17,0],ArrowUp:[0,.17],ArrowDown:[0,-.17]}[e.key];
    if(delta){e.preventDefault();change(lon+span*delta[0],lat+span*h/w*delta[1])}
    if(e.key==="Escape"){mode(false);say(welcome)}
  });
  canvas.addEventListener("pointerdown",e=>{
    if(!e.isPrimary||e.button!==0)return;
    if(rect){
      const r=canvas.getBoundingClientRect();
      const a=clamp(lon+(e.clientX-r.left-w/2)*span/w,-180,180),b=clamp(lat-(e.clientY-r.top-h/2)*span/w,-90,90);
      if(!first){first=[a,b];say("Toca la esquina opuesta.");redraw();return}
      if(Math.abs(a-first[0])<.0002 || Math.abs(b-first[1])<.0002){say("Elige una esquina opuesta para dar ancho y altura a la región.");return}
      select([Math.min(a,first[0]),Math.min(b,first[1]),Math.max(a,first[0]),Math.max(b,first[1])]);return;
    }
    canvas.setPointerCapture(e.pointerId);pan={id:e.pointerId,x:e.clientX,y:e.clientY,lon,lat};
  });
  canvas.addEventListener("pointermove",e=>{if(pan?.id===e.pointerId)change(pan.lon-(e.clientX-pan.x)*span/w,pan.lat+(e.clientY-pan.y)*span/w)});
  canvas.addEventListener("lostpointercapture",()=>{pan=null});
  fields.forEach(field=>field.addEventListener("input",redraw));
  document.addEventListener("observatorio:example", () => {
    ++runId;
    hits.replaceChildren();
    search.value = "Jojutla";
    mode(false);
    fit(box(), .12);
    say("Región del ejemplo de Jojutla seleccionada.");
  });
  document.addEventListener("observatorio:clear",()=>{++runId;search.value="";hits.replaceChildren();mode(false);change(-102,24,54);say(welcome)});
  search.addEventListener("input",()=>{++runId;hits.replaceChildren()});
  root.querySelector("form").addEventListener("submit",async e=>{
    e.preventDefault();const id=++runId;hits.replaceChildren();const term=search.value.trim(),coords=parsePoint(term);
    if(coords){select(pointBounds(...coords),true);return}
    if(term.length<2 || /^[\d.,;\s+-]+$/.test(term)){say("Escribe dos letras o usa latitud, longitud, con punto decimal.");return}
    say("Buscando en el índice local…");
    try{
      index ||= readAsset("localidades.json");
      const rows=searchPlaces(await index,term);if(id!==runId)return;
      say(rows.length?"Elige una localidad. Se seleccionará un cuadro de ±0.05° alrededor de su centro.":"Sin coincidencias. Delimita en el mapa o usa coordenadas.");
      for(const [name,cc,a,b] of rows){
        const button=document.createElement("button");button.type="button";
        button.textContent=`${spanish[name]||name} · ${countries.of(cc)} (${b}, ${a})`;
        button.addEventListener("click",()=>{hits.replaceChildren();select(pointBounds(a,b),true)});hits.append(button);
      }
    }catch{index=null;if(id===runId)say("No se pudo cargar el índice. Puedes delimitar en el mapa o usar coordenadas.")}
  });
  say(welcome);resize();new ResizeObserver(resize).observe(canvas);
  readAsset("mapa.json").then(raw=>{map={land:raw.countries.map(p=>new Path2D(p)),states:raw.states.map(p=>new Path2D(p)),labels:raw.labels};redraw()})
    .catch(()=>say("El mapa de referencia no se pudo cargar. Puedes consultar por coordenadas."));
}
if(typeof document!=="undefined"){const root=document.getElementById("map-explorer");if(root)init(root)}
