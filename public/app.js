/* ================= Design tokens =================
   Colors live as CSS custom properties in index.html (dark and light themes). Code that needs a real
   color value (charts, canvas, SVG attributes) reads it here, so everything follows the active theme. */
let _tkc = {};
function tk(n){ return _tkc[n] ??= (getComputedStyle(document.documentElement).getPropertyValue("--"+n).trim() || "#888888"); }
function tka(n, a){ const h = tk(n); if(!/^#[0-9a-f]{6}$/i.test(h)) return h; return `rgba(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)},${a})`; }
function themePref(){ try{ return localStorage.getItem("sl_theme") || (localStorage.getItem("sl_sun")==="1"? "light" : "auto"); }catch(e){ return "auto"; } }
function themeNow(){ const p = themePref(); return p==="auto"? (matchMedia("(prefers-color-scheme: light)").matches? "light" : "dark") : p; }

const ICONS = {
  rain: '<path d="M7 15a4.5 4.5 0 1 1 1.2-8.8A5.5 5.5 0 0 1 18.5 9 3.5 3.5 0 0 1 18 16"/><path d="M8 19l1-2M12 21l1-2M16 19l1-2"/>',
  drop: '<path d="M12 3.5s6 6.5 6 10.5a6 6 0 0 1-12 0c0-4 6-10.5 6-10.5z"/>',
  ice: '<path d="M4 8h16v8H4zM8 8v8M14 8l-2 8M17 8v8"/>',
  rock: '<path d="M3 18l4-7 4 3 3-6 7 10z"/>',
  wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  partsun: '<path d="M8 4v1.5M3.5 8.5H5M4.8 4.8l1 1M12 6.2A4 4 0 0 0 5.5 10"/><path d="M8 19h10a3.5 3.5 0 0 0 .3-7A5 5 0 0 0 8.6 13 3 3 0 0 0 8 19z"/>',
  cloud: '<path d="M7 18h10.5a4 4 0 0 0 .4-8A6 6 0 0 0 6.4 11.5 3.3 3.3 0 0 0 7 18z"/>',
  cloudsnow: '<path d="M7 14a4.5 4.5 0 1 1 1.2-8.8A5.5 5.5 0 0 1 18.5 8 3.5 3.5 0 0 1 18 15"/><path d="M9 18h.01M13 20h.01M16 17.5h.01M11 16.5h.01"/>',
  corn: '<circle cx="12" cy="9" r="3.5"/><path d="M12 2v1.5M5 9h1.5M17.5 9H19M7 4l1 1M17 4l-1 1M4 19c3-3 13-3 16 0M7 16.5c2.5-1.5 7.5-1.5 10 0"/>',
  thermo: '<path d="M14 14.8V5a2 2 0 1 0-4 0v9.8a4 4 0 1 0 4 0zM12 9v7"/>',
  warn: '<path d="M12 4 2.5 20h19zM12 10v4.5M12 17.5h.01"/>',
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/>',
  camera: '<path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  bell: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20h4"/>',
  tool: '<path d="M4 9h16v10H4zM9 9V6h6v3M4 13h16"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  calendar: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>',
  road: '<path d="M6 21 9 3M18 21 15 3M12 5v2M12 11v2M12 17v2"/>',
  phone: '<path d="M8 3h8v18H8zM11 18h2"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',

  car: '<path d="M5 17h14M6.5 17v2M17.5 17v2M4 13l1.6-4.3A2 2 0 0 1 7.5 7.4h9a2 2 0 0 1 1.9 1.3L20 13v4H4z"/><circle cx="7.5" cy="14" r=".6"/><circle cx="16.5" cy="14" r=".6"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/>',
  chart: '<path d="M4 19V5M4 19h16M8 15l3.5-4 3 2.5L20 7"/>',
  snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
  ski: '<path d="M4 20l16-6M7 8l4 7M13 5.5a1.5 1.5 0 1 0 0-.01"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>'
};
const ico = (d, sz=16) => `<svg class="ic" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

/* ================= Config ================= */
const PRESETS = [
  {name:"Mt. Bachelor, OR", lat:43.979, lon:-121.688, base:6300, top:9065},
  {name:"Meissner Nordic (Bend), OR", lat:44.006, lon:-121.548, base:5350, top:5900},
  {name:"Elk Lake Resort (Nordic), OR", lat:43.978, lon:-121.808, base:4900, top:5300},
  {name:"Mt. Bachelor Nordic Center, OR", lat:43.988, lon:-121.676, base:6300, top:6700},
  {name:"Methow Valley Trails, WA", lat:48.594, lon:-120.405, base:1750, top:3500},
  {name:"Hoodoo, OR", lat:44.408, lon:-121.871, base:4668, top:5703},
  {name:"Willamette Pass, OR", lat:43.597, lon:-122.034, base:5120, top:6683},
  {name:"Mt. Hood Meadows, OR", lat:45.331, lon:-121.665, base:4523, top:7300},
  {name:"Timberline, OR", lat:45.331, lon:-121.711, base:4850, top:8540},
  {name:"Mt. Ashland, OR", lat:42.080, lon:-122.716, base:6350, top:7533},
  {name:"Crystal Mountain, WA", lat:46.935, lon:-121.475, base:4400, top:7012},
  {name:"Stevens Pass, WA", lat:47.745, lon:-121.089, base:4061, top:5845},
  {name:"Mt. Baker, WA", lat:48.857, lon:-121.665, base:3500, top:5089},
  {name:"Whistler Blackcomb, BC", lat:50.115, lon:-122.949, base:2214, top:7494},
  {name:"Birkie Trail (Cable, WI)", lat:46.207, lon:-91.290, base:1380, top:1750},
  {name:"Mt. Spokane, WA", lat:47.922, lon:-117.098, base:3818, top:5883},
  {name:"Mission Ridge, WA", lat:47.292, lon:-120.400, base:4570, top:6820},
  {name:"Teacup Lake Nordic (Mt. Hood), OR", lat:45.307, lon:-121.640, base:4250, top:4600},
  {name:"Anthony Lakes, OR", lat:44.961, lon:-118.229, base:7100, top:8000},
  {name:"Mt. Washington Alpine, BC", lat:49.742, lon:-125.288, base:3500, top:5215},
  // Central Oregon sno-parks: Forest Service trailhead coordinates, USGS elevations
  {name:"Dutchman Flat Sno-Park, OR", lat:44.0000, lon:-121.6637, base:6320, top:6700},
  {name:"Swampy Lakes Sno-Park, OR", lat:43.9893, lon:-121.5683, base:5790, top:6200},
  {name:"Wanoga Sno-Park, OR", lat:43.9851, lon:-121.5467, base:5500, top:5800},
  {name:"Santiam Pass Sno-Park, OR", lat:44.4223, lon:-121.8605, base:4800, top:5300},
  {name:"Tumalo Mountain, OR", lat:44.0054, lon:-121.6427, base:6350, top:7779, bc:{from:"Dutchman Flat Sno-Park", th:[44.0018,-121.6656]}},
  {name:"Ball Butte, OR", lat:44.0659, lon:-121.6765, base:6350, top:8091, bc:{from:"Dutchman Flat Sno-Park", th:[44.0018,-121.6656]}},
  {name:"Broken Top, OR", lat:44.0831, lon:-121.6989, base:6350, top:9177, bc:{from:"Dutchman Flat Sno-Park", th:[44.0018,-121.6656]}},
  {name:"Tam McArthur Rim, OR", lat:44.0934, lon:-121.6495, base:6550, top:7732, bc:{from:"Three Creek Lake (snowmobile or ski in from Upper Three Creek Sno-Park)"}},
  {name:"South Sister, OR", lat:44.1035, lon:-121.7693, base:5450, top:10358, bc:{from:"Devils Lake trailhead (road closed in winter)"}},
  {name:"Paulina Peak, OR", lat:43.6892, lon:-121.2548, base:6330, top:7984, bc:{from:"Paulina Lake (road closed in winter)"}}
];
const MODELS = [
  {id:"ecmwf", name:"ECMWF IFS",   api:["ecmwf_ifs025"], w:1.4, c:"#60a5fa", days:15},
  {id:"aifs",  name:"ECMWF AIFS",  api:["ecmwf_aifs025_single","ecmwf_aifs025"], w:1.0, c:"#22d3ee", days:15},
  {id:"gfs",   name:"GFS",         api:["gfs_seamless"], w:1.0, c:"#f472b6", days:16},
  {id:"hrrr",  name:"HRRR (48h)",  api:["ncep_hrrr_conus","gfs_hrrr"], w:1.3, c:"#fb923c", days:3},
  {id:"nbm",   name:"NBM",         api:["ncep_nbm_conus"], w:1.2, c:"#facc15", days:11},
  {id:"gem",   name:"GEM",         api:["gem_seamless"], w:1.0, c:"#f87171", days:10},
  {id:"icon",  name:"ICON",        api:["icon_seamless"], w:1.0, c:"#4ade80", days:8},
  {id:"ukmo",  name:"UKMO",        api:["ukmo_seamless"], w:1.0, c:"#c084fc", days:7},
  {id:"jma",   name:"JMA",         api:["jma_seamless"], w:0.7, c:"#94a3b8", days:11},
];
const ENS = [
  {id:"ecmwf_ens", name:"ECMWF ENS", api:["ecmwf_ifs025"]},
  {id:"gfs_ens",   name:"GFS ENS",   api:["gfs025","gfs_seamless"]},
];
const LAPSE = 0.0065, FT = 3.28084;
const DET_VARS = "temperature_2m,precipitation,freezing_level_height,wind_speed_10m,wind_gusts_10m,cloud_cover,shortwave_radiation,wind_speed_850hPa,wind_speed_700hPa,relative_humidity_2m,wind_direction_10m";

/* ================= State ================= */
const store = {
  get(k,d){try{const v=localStorage.getItem("snowline_"+k);return v?JSON.parse(v):d}catch(e){return d}},
  set(k,v){try{localStorage.setItem("snowline_"+k,JSON.stringify(v))}catch(e){}}
};
const S = {
  loc: null, mode: store.get("mode","alpine"), band: store.get("band","base"), win: store.get("win",5), units: store.get("units","imp"),
  enabled: store.get("enabled", Object.fromEntries(MODELS.map(m=>[m.id,true]))),
  favs: store.get("favs", []), data: null, charts: {}
};
/* Every clock in the app reads in the SPOT's time zone, not the phone's: a skier checking Bachelor from the East Coast
   must see Bachelor's 6am report as 6am, and "since 6am" must mean 6am on the mountain. Before a forecast loads,
   Oregon time (every built-in spot but the Birkie is in Oregon). */
function spotTZ(){ const off = S.data?.offset; if(Number.isFinite(off) && off % 3600 === 0) return off === 0? "UTC" : `Etc/GMT${off < 0? "+" : "-"}${Math.abs(off)/3600}`;
  return /, (WI|MN)$/.test(S.loc?.name||"")? "America/Chicago" : "America/Los_Angeles"; }
["toLocaleTimeString","toLocaleDateString","toLocaleString"].forEach(fn => { const o = Date.prototype[fn];
  Date.prototype[fn] = function(loc, opt){ if(opt && opt.timeZone) return o.call(this, loc, opt); try{ return o.call(this, loc, {...(opt||{}), timeZone: spotTZ()}); }catch(e){ return o.call(this, loc, opt); } }; });
const spotHour = (t = new Date()) => +t.toLocaleString("en-US", {hour:"numeric", hour12:false}) % 24;
const spotDate = (t = new Date()) => t.toLocaleDateString("en-CA");


/* ================= Helpers ================= */
const $ = s => document.querySelector(s);
const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
const isNum = v => typeof v === "number" && isFinite(v);
const imp = () => S.units === "imp";
const fmtSnow = (inch, d) => { if(!isNum(inch)) return "—"; const v = imp()? inch : inch*2.54; const dd = d ?? (v<10?1:0); return v.toFixed(dd) + (imp()? '"' : " cm"); };
const snowNum = inch => imp()? inch : inch*2.54;
const fmtT = c => !isNum(c) ? "—" : imp()? Math.round(c*9/5+32)+"°" : Math.round(c)+"°";
const fmtEl = m => { if(!isNum(m)) return "—"; m=Math.max(0,m); return imp()? (Math.round(m*FT/10)*10).toLocaleString()+" ft" : Math.round(m).toLocaleString()+" m"; };
const fmtWind = kmh => !isNum(kmh) ? "—" : imp()? Math.round(kmh*0.621371)+"" : Math.round(kmh)+"";
const windU = () => imp()? "mph":"km/h";
// wax temperature ranges are written in °C; shown in °F when the app is in imperial units
const cTxt = t => !imp()? t : String(t).replace(/([−+-]?\d+)(°C)?( to )([−+-]?\d+)°C/g, (m, a, u, sep, b) => `${f(a)}${sep}${f(b)}°F`).replace(/([−+-]?\d+)°C/g, (m, a) => `${f(a)}°F`); function f(x){ const c = +String(x).replace("−","-"); const v = Math.round(c*9/5+32); return v < 0? "−" + (-v) : String(v); }
const DOW = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
function dateAdd(d, n){ const t = new Date(d+"T12:00:00Z"); t.setUTCDate(t.getUTCDate()+n); return t.toISOString().slice(0,10); }
function dow(d){ return DOW[new Date(d+"T12:00:00Z").getUTCDay()]; }
function spanTxt(a, b){ const M = d => new Date(d+"T12:00:00Z").toLocaleDateString("en-US", {month:"short", day:"numeric", timeZone:"UTC"}); if(!b || a === b) return M(a); const x = M(a), y = M(b); return x.split(" ")[0] === y.split(" ")[0]? `${x}–${y.split(" ")[1]}` : `${x}–${y}`; }
function md(d){ const t=new Date(d+"T12:00:00Z"); return (t.getUTCMonth()+1)+"/"+t.getUTCDate(); }
function periodOf(t){ let d=t.slice(0,10), h=+t.slice(11,13); if(h<6) return [dateAdd(d,-1),"night"]; return [d, h<18?"day":"night"]; }
function pct(arr,p){ if(!arr.length) return null; const a=[...arr].sort((x,y)=>x-y); const i=(a.length-1)*p, lo=Math.floor(i), hi=Math.ceil(i); return a[lo]+(a[hi]-a[lo])*(i-lo); }
function getVar(h, name){ if(h[name]) return h[name]; const k=Object.keys(h).find(k=>k.startsWith(name+"_") && !/_member\d+/.test(k.slice(name.length))); return k? h[k] : null; }
function snowColor(inch){ if(!isNum(inch)||inch<0.1) return "transparent"; if(inch<1) return "#12304a"; if(inch<3) return "#14507a"; if(inch<6) return "#1d6fb0"; if(inch<12) return "#4f46e5"; if(inch<24) return "#7c3aed"; return "#c026d3"; }

/* ================= Snow physics ================= */
// Snow-to-liquid ratio from temperature at elevation (Kuchera-style, °C)
function slr(Te){ const s = Te > -2 ? 12 + 2*(-2 - Te) : 12 + (-2 - Te); return clamp(s, 4, 22); }
// Fraction of precip falling as snow at elevation e (m)
function snowFrac(Te, FL, e){
  const fT = clamp((3.5 - Te)/2.5, 0, 1);
  if(!isNum(FL)) return fT;
  const fL = clamp((e - (FL - 450))/300, 0, 1); // snow level ≈ FL-300m, ±150m blend
  return Math.min(fT, fL);
}
// returns {snow(in), Te, slr, sl(m)}
function snowAt(P, Tref, FLmodel, ref, e){
  if(!isNum(P) || !isNum(Tref)) return null;
  P = Math.max(0, P);                                              // guard: precipitation is never negative
  const Te = Tref + LAPSE*(ref - e);
  const FL = (isNum(FLmodel) && FLmodel > 0) ? FLmodel : ref + Tref/LAPSE;
  const f = snowFrac(Te, FL, e), r = slr(Te);
  // Below freezing at the ground but the model's freezing level is well above this height: a warm layer aloft,
  // so freezing rain or sleet is possible. Flagged as a possibility, never as a certainty.
  const frz = P >= 0.25 && Te <= 0 && f < 0.5 && clamp((3.5 - Te)/2.5, 0, 1) >= 0.99;
  return { snow: (P/25.4)*r*f, Te, slr:r, frac:f, sl: Math.max(0, FL - 300), frz };
}

/* ================= Data ================= */
// a storm-watch notification opens the forecast with the share card ready
if(location.hash==="#share"){ S.pendingShare = true; history.replaceState(null, "", location.pathname + location.search + "#forecast"); }
/* Charts and maps load on demand (they're never above the fold), so the forecast paints without waiting for them.
   Until Chart.js arrives, "new Chart(...)" queues the chart and draws it the moment the library is ready. */
const LIBS = { chart:"https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js", leaflet:"https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js", leafletCss:"https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css" };
const libP = {};
function loadScript(u){ return new Promise((res, rej)=>{ const s = document.createElement("script"); s.src = u; s.async = true; s.onload = res; s.onerror = ()=>{ s.remove(); rej(new Error("load "+u)); }; document.head.appendChild(s); }); }
const chartQ = [];
class PendingChart { constructor(el, cfg){ this.el = el; this.cfg = cfg; chartQ.push(this); needChart(); } destroy(){ this.dead = true; if(this.real) this.real.destroy(); } }
if(!window.Chart) window.Chart = PendingChart;
function needChart(){
  if(window.Chart && window.Chart !== PendingChart) return Promise.resolve();
  return libP.chart ||= loadScript(LIBS.chart).then(()=>{ const Real = window.Chart; chartTheme(Real); chartQ.splice(0).forEach(p=>{ if(!p.dead && p.el && p.el.isConnected){ try{ p.real = new Real(p.el, p.cfg); }catch(e){} } }); })
    .catch(e=>{ libP.chart = null; window.Chart = PendingChart; throw e; });
}
// Every Chart.js chart takes its type, colors and tooltip from the design tokens.
function chartTheme(C = window.Chart){ if(!C || C === PendingChart || !C.defaults) return; const d = C.defaults;
  d.font.family = "Inter, system-ui, -apple-system, sans-serif"; d.font.size = 12; d.color = tk("text-3"); d.borderColor = tk("line");
  d.elements.bar.borderRadius = 3; d.elements.line.borderCapStyle = "round"; d.elements.point.radius = 0;
  const t = d.plugins.tooltip; t.backgroundColor = tk("surface-100"); t.titleColor = tk("text"); t.bodyColor = tk("text-2"); t.borderColor = tk("line-strong"); t.borderWidth = 1;
  t.cornerRadius = 10; t.padding = 10; t.titleFont = {family:"Space Grotesk, Inter, sans-serif", weight:"600", size:13}; t.bodyFont = {size:12}; t.boxPadding = 4; t.usePointStyle = true;
  try{ C.defaults.scales.category.grid.display = false; }catch(e){} }
function needMap(){
  if(window.L && window.L.map) return Promise.resolve();
  return libP.map ||= new Promise((res, rej)=>{ const l = document.createElement("link"); l.rel = "stylesheet"; l.href = LIBS.leafletCss; document.head.appendChild(l);
    Promise.all([new Promise(r=>{ l.onload = r; l.onerror = r; }), loadScript(LIBS.leaflet)]).then(res, e=>{ libP.map = null; rej(e); }); });
}
const libsReady = Promise.resolve();
// Warm both up once the forecast is on screen, so opening a map or chart is instant.
// Warm only the chart library; the map library (~150 KB) loads when a map is actually opened. Skip on data-saver.
function warmLibs(){ if(navigator.connection?.saveData) return; const go = ()=>{ needChart().catch(()=>{}); }; ("requestIdleCallback" in window)? requestIdleCallback(go, {timeout:4000}) : setTimeout(go, 2500); }
// Open-Meteo answers 429 when busy (per phone/network); retry busy, server and network errors with growing waits.
const OM_CACHE = "om-answers-v1";
const isOM = u => /open-meteo\.com\//.test(u) && !/geocoding-api|\/elevation\?/.test(u);
const omMaxAge = () => (S.freshAsk && Date.now() < S.freshAsk) ? 10*60e3 : 60*60e3;   // pull-to-refresh accepts answers up to 10 min old
async function omCacheGet(url){ try{ const c = await caches.open(OM_CACHE), hit = await c.match(url); if(hit && Date.now() - (+hit.headers.get("x-at")||0) < omMaxAge()) return await hit.json(); }catch(e){} return null; }
function omCachePut(url, j){ try{ caches.open(OM_CACHE).then(c=>c.put(url, new Response(JSON.stringify(j), {headers:{"content-type":"application/json","x-at":String(Date.now())}}))).catch(()=>{}); }catch(e){} }
(async()=>{ try{ const c = await caches.open(OM_CACHE); for(const req of await c.keys()){ const r = await c.match(req); if(!r || Date.now() - (+r.headers.get("x-at")||0) > 24*3600e3) await c.delete(req); } }catch(e){} })();   // tidy old answers
const omInflight = new Map();   // the same request asked twice at once goes out once
async function getJSON(url, tries=3, wait=1500){
  if(isOM(url)){ const hit = await omCacheGet(url); if(hit) return hit;
    if(omInflight.has(url)) return omInflight.get(url);
    const p = getJSONnet(url, tries, wait).then(j=>{ omCachePut(url, j); return j; })
      .catch(async err=>{ try{ const c = await caches.open(OM_CACHE), hit = await c.match(url); if(hit){ S.usedOld = +hit.headers.get("x-at")||1; return await hit.json(); } }catch(e){} throw err; })
      .finally(()=>omInflight.delete(url)); omInflight.set(url, p); return p; }
  return getJSONnet(url, tries, wait);
}
async function getJSONnet(url, tries=3, wait=1500){
  // remember why the weather service failed, so the message can say (no answer, an error code, or no network at all)
  let r; try{ r = await fetch(url, { signal: AbortSignal.timeout?.(60000) });   /* only ends a dead connection; slow answers still land */ }catch(e){ S.omWhy = e?.name === "TimeoutError" || e?.name === "AbortError"? "timeout" : navigator.onLine === false? "offline" : "network"; S.omWhyAt = Date.now(); if(tries>1){ await new Promise(z=>setTimeout(z, wait)); return getJSONnet(url, tries-1, wait*2.5); } throw e; }
  if((r.status===429 || r.status>=500) && tries>1){ await new Promise(z=>setTimeout(z, wait+Math.random()*800)); return getJSONnet(url, tries-1, wait*2.5); }
  if(r.status===429){ S.omLimited = Date.now(); } if(!r.ok){ S.omWhy = "http " + r.status; S.omWhyAt = Date.now(); throw new Error(r.status); } const j = await r.json(); if(j.error) throw new Error(j.reason||"error"); S.omLimited = 0; return j; }
async function fetchDet(m, loc, ref){
  for(const api of m.api){
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&elevation=${ref.toFixed(0)}&hourly=${DET_VARS}&models=${api}&timezone=auto&past_days=5&forecast_days=${m.days||16}`;
    try{
      const j = await getJSON(url); const h = j.hourly;
      const P = getVar(h,"precipitation");
      if(!P || !P.some(isNum)) continue;
      return { time:h.time, offset:j.utc_offset_seconds, tz:j.timezone_abbreviation, P, T:getVar(h,"temperature_2m"), FL:getVar(h,"freezing_level_height"), W:getVar(h,"wind_speed_10m"), G:getVar(h,"wind_gusts_10m"), SD:getVar(h,"snow_depth"), CC:getVar(h,"cloud_cover"), SW:getVar(h,"shortwave_radiation"), W8:getVar(h,"wind_speed_850hPa"), W7:getVar(h,"wind_speed_700hPa"), RH:getVar(h,"relative_humidity_2m"), WD:getVar(h,"wind_direction_10m") };
    }catch(e){}
  }
  return null;
}
async function fetchEns(m, loc, ref){
  for(const api of m.api){
    const url = `https://ensemble-api.open-meteo.com/v1/ensemble?latitude=${loc.lat}&longitude=${loc.lon}&elevation=${ref.toFixed(0)}&hourly=temperature_2m,precipitation&models=${api}&timezone=auto&forecast_days=15`;
    try{
      const j = await getJSON(url); const h = j.hourly; const members = [];
      for(const k of Object.keys(h)){
        if(!k.startsWith("precipitation")) continue;
        const suf = k.slice("precipitation".length);
        const T = h["temperature_2m"+suf]; if(!T) continue;
        if(h[k].some(isNum)) members.push({P:h[k], T});
      }
      if(members.length) return { time:h.time, members };
    }catch(e){}
  }
  return null;
}
// in-memory cache so hopping between spots is instant
const MEM = new Map(); const MEM_TTL = 20*60e3;
let renderTimer;
function scheduleRender(loc){ clearTimeout(renderTimer); renderTimer = setTimeout(()=>{ if(S.loc===loc && S.data){ const y=scrollY; render(); scrollTo(0,y); saveSnap(loc); } }, 350); }
/* Each spot only offers the modes that make sense there, so Alpine and Nordic never mix:
   an alpine resort shows Alpine + Tour, a Nordic center shows Skate + Classic, anywhere else shows all four. */
const ALPINE_ONLY = new Set(["Mt. Bachelor, OR", "Hoodoo, OR"]);
// Sno-parks without a regular grooming report: weather for a tour or snowshoe (Tour mode), never a corduroy verdict
const TOUR_ONLY = new Set(["Dutchman Flat Sno-Park, OR", "Swampy Lakes Sno-Park, OR", "Wanoga Sno-Park, OR", "Santiam Pass Sno-Park, OR"]);
const isNordicArea = loc => /Nordic|Sno-?Park|Trails\b|XC|Elk Lake|Birkie/i.test(loc?.name||"") && !ALPINE_ONLY.has(loc?.name) && !TOUR_ONLY.has(loc?.name);
function modesFor(loc){ if(!loc) return ["alpine","skate","classic","bc"]; if(TOUR_ONLY.has(loc.name)) return ["bc"]; if(ALPINE_ONLY.has(loc.name)) return ["alpine","bc"]; if(isNordicArea(loc)) return ["skate","classic"]; return ["alpine","skate","classic","bc"]; }
function showModes(loc){ const ok = modesFor(loc); document.querySelectorAll("#modeSeg button").forEach(b=>{ b.hidden = !ok.includes(b.dataset.m); b.style.display = b.hidden? "none" : ""; }); }
function syncModeFor(loc){
  const isTour = !!loc.bc;
  if(isTour && S.mode!=="bc"){ S.prevMode = S.mode; S.autoBC = true; setMode("bc"); }
  else if(!isTour && S.mode==="bc" && S.autoBC){ S.autoBC = false; setMode(S.prevMode || "alpine"); }
  const ok = modesFor(loc);
  if(!ok.includes(S.mode)){ const ln = store.get("lastNordic","skate"); setMode(ok.includes(ln)? ln : ok[0]); }
  showModes(loc);
  if(S.mode==="skate" || S.mode==="classic") store.set("lastNordic", S.mode);
}
/* Elevation follows the sport: Nordic forecasts the trails (base), Alpine mid-mountain, Tour the summit. Tapping the forecast-point line overrides it per sport. */
function bandFor(m){ return store.get("band_"+m, null) || ({skate:"base", classic:"base", alpine:"base", bc:"summit"}[m] || "base"); }
// one-time move to Base as the default height (forecast and alerts), Dec 2026
if(!store.get("baseDefault1")){ store.set("baseDefault1", 1); ["band","band_alpine","band_skate","band_classic","alertBand"].forEach(k=>{ try{ localStorage.removeItem("snowline_"+k); }catch(e){} }); S.band = bandFor(S.mode); }
function applyBand(){ S.band = bandFor(S.mode); store.set("band", S.band); }
function openBandPicker(){
  const L = S.loc; if(!L) return; const opts = (S.mode === "skate" || S.mode === "classic")? [["base","Trailhead",L.base],["mid","Mid loop",(L.base+L.top)/2],["summit","High loop",L.top]] : [["base","Base",L.base],["mid","Mid-mountain",(L.base+L.top)/2],["summit","Summit",L.top]], def = ({skate:"base", classic:"base", alpine:"base", bc:"summit"})[S.mode];
  $("#tipTitle").textContent = "Forecast elevation";
  $("#tipBox").innerHTML = `<p class="muted" style="margin:0 0 12px">Snow and temperature change a lot with height. Snowline picks ${({base:"the base",mid:"mid-mountain",summit:"the summit"})[def]} for ${MODE_NAME[S.mode]}; choose another if you like.</p>
    <div class="list">${opts.map(([k,l,ft])=>`<button class="li" data-bp="${k}" style="width:100%;text-align:left"><span class="nm"><b>${l}${k===def? " · default" : ""}</b><small>${fmtEl(ft/FT)}</small></span>${S.band===k? '<span style="color:var(--ice);font-weight:600">✓</span>' : ""}</button>`).join("")}</div>`;
  $("#tipBox").querySelectorAll("[data-bp]").forEach(b=>b.onclick=()=>{ const k = b.dataset.bp; if(k===def) store.del? store.del("band_"+S.mode) : store.set("band_"+S.mode, null); else store.set("band_"+S.mode, k); applyBand(); closeSheet("tipSheet"); render(); });
  openSheet("tipSheet");
}
function setMode(m){ S.mode = m; store.set("mode", m); applyBand(); document.querySelectorAll("#modeSeg button").forEach(b=>b.classList.toggle("on", b.dataset.m===m)); if(m==="bc") bcAcknowledge(); }
// After opening on the saved forecast, a quiet confirmation once the fresh one is in place
function flashUpdated(){ const u = $("#upd"); if(!u) return; const old = u.innerHTML; u.innerHTML = `<span style="color:${tk("quality-good")}">✓</span>Updated just now`; u.classList.add("on");
  setTimeout(()=>{ u.classList.remove("on"); setTimeout(()=>{ u.innerHTML = old; }, 300); }, 1200); }
async function load(loc){
  syncModeFor(PRESETS.find(p=>p.name===loc.name) || loc);
  S.loc = loc; store.set("last", loc); S.usedOld = 0; S.selDay = null; S.avyMini = null; S.avyLabel = ""; S.season = null; S.outlook = null;
  const ref = ((loc.base+loc.top)/2)/FT; // reference elevation (m) = mid-mountain
  const mem = MEM.get(loc.name);
  if(mem && Date.now()-mem.t < MEM_TTL){ loadExtras(loc); S.data = mem.data; S.season = mem.data.seasonCache || null; S.outlook = mem.data.outlookCache || null; $("#upd").classList.remove("on"); $("#app").classList.remove("stale"); await libsReady; if(S.loc===loc) render(); return; }
  const keep = S.shownLoc === loc.name && S.data && $("#app").querySelector("#snowCard");   // refreshing the page you're on: leave it up
  const snap = keep? null : await getSnap(loc.name); if(S.loc !== loc) return;
  if(keep) $("#app").classList.add("stale");
  else if(snap && Date.now()-snap.t < 36*3600e3){ $("#app").innerHTML = snap.html; $("#app").classList.add("stale"); document.body.classList.add("snap-old"); { const h = $("#app .storm-h"); if(h){ h.classList.remove("sh-in"); (S.heroSeen ||= {})[loc.name] = loc.name + ":" + h.dataset.n; } } setTimeout(() => document.body.classList.remove("snap-old"), 15000); S.fromSnap = loc.name; }
  else $("#app").innerHTML = skelHTML();
  $("#upd").classList.add("on"); if(!keep) S.data = null; updateTop();
  // fire everything at once; show the forecast once most models are in (6s cap), let stragglers patch in
  const detPs = MODELS.map(m=>fetchDet(m, loc, ref));
  const ensPs = ENS.map(m=>fetchEns(m, loc, ref));
  const TIMEOUT = Symbol("t"), t0 = Date.now(), got = new Array(detPs.length).fill(TIMEOUT); let done = 0;
  // quorum: show as soon as 5+ models are in (≥1.2s), or whatever has arrived by 3s; all done → show immediately
  await new Promise(resolve=>{
    const check = () => { const ok = got.filter(d=>d && d!==TIMEOUT).length, el = Date.now()-t0;
      const long = got.filter((d,i)=>d && d!==TIMEOUT && MODELS[i].id!=="hrrr").length;   // HRRR only covers 48 h
      if(done===detPs.length || (ok>=5 && long>=3 && el>=700) || (long>=2 && el>=2500) || (ok>=1 && el>=8000) || el >= 20000) resolve(); };   /* nothing at all after 20 s: stop waiting, show the saved forecast or say so */
    detPs.forEach((p,i)=>p.then(d=>{ got[i] = d; done++; check(); }));
    const iv = setInterval(()=>{ check(); if(done===detPs.length || Date.now()-t0>9000 && got.some(d=>d && d!==TIMEOUT) || Date.now()-t0>20500) clearInterval(iv); }, 150);
  });
  let det = got.slice();
  if(S.loc !== loc) return;
  if(S.loc !== loc) return;
  const models = {}; det.forEach((d,i)=>{ if(d && d!==TIMEOUT) models[MODELS[i].id] = d; });
  const first = Object.values(models).sort((a,b)=>b.time.length-a.time.length)[0];   // models now cover different ranges: use the longest as the timeline
  $("#upd").classList.remove("on"); $("#app").classList.remove("stale"); document.body.classList.remove("snap-old"); if(first) savedPill(false);
  if(first && S.fromSnap === loc.name){ S.fromSnap = null; setTimeout(flashUpdated, 250); }
  if(!first && keep){ toast(navigator.onLine===false? "No signal · showing the last forecast" : "Couldn't refresh · showing the last forecast"); savedPill(true);
    clearTimeout(S.reloadT); S.reloadT = setTimeout(()=>{ if(S.loc===loc) load(loc); }, 60e3); return; }   // and try again in a minute
  if(!first){ savedPill(true); const slow = !S.omWhy || Date.now() - (S.omWhyAt||0) > 90e3;   // nothing has failed: Open-Meteo is just slow
    const limited = S.omLimited && Date.now()-S.omLimited < 120e3, sn = await getSnap(loc.name);
    const why = limited ? "Open-Meteo, the free weather service Snowline uses, limits how many forecasts one network can ask for in an hour, and this network hit that limit. It resets within the hour, and Snowline will try again on its own." : navigator.onLine === false ? "This phone has no signal right now. Snowline will try again on its own as soon as it does." : slow ? "Open-Meteo, the weather service, is answering slowly right now. This updates by itself the moment the forecast arrives." : `The forecast couldn't load: ${({timeout: "Open-Meteo, the weather service, didn't answer within a minute", network: "this phone couldn't reach Open-Meteo, the weather service (often a weak or blocked connection)", offline: "this phone is offline"})[S.omWhy] || (/^http 5/.test(S.omWhy||"")? `Open-Meteo, the weather service, is having trouble (error ${S.omWhy.slice(5)})` : S.omWhy? `Open-Meteo answered with error ${S.omWhy.slice(5)}` : "the weather service or the connection isn't answering")}. Snowline will try again on its own in a minute, or pull down to try now.`;
    if(sn && Date.now()-sn.t < 36*3600e3){ $("#app").innerHTML = `<div class="callout rain">⏳ <b>Showing the forecast from ${new Date(sn.t).toLocaleString([], {weekday:"short", hour:"numeric", minute:"2-digit"})}.</b> ${why}</div>` + sn.html; $("#app").classList.add("stale"); }
    else $("#app").innerHTML = `<div class="card"><h2>${limited? "Weather service busy" : navigator.onLine === false? "No signal" : slow? "Loading slowly…" : "Forecast didn't load"}</h2><div class="muted" style="margin-top:8px">${why}</div></div>`;
    clearTimeout(S.reloadT); S.reloadT = setTimeout(()=>{ if(S.loc===loc && !S.data) load(loc); }, limited? 10*60e3 : slow? 15e3 : 60e3);   /* slow: look again soon; the retry joins the requests already running */
    return; }
  S.data = { ref, models, ens: [], ensNames: [], time:first.time, offset:first.offset, tz:first.tz, fetched:new Date(), ensPending:true };
  MEM.set(loc.name, {t:Date.now(), data:S.data});
  loadExtras(loc); await libsReady; if(S.loc!==loc) return; render(); saveSnap(loc);
  if(S.pendingShare){ S.pendingShare = false; setTimeout(()=>openShareSheet(), 600); }
  const data = S.data;
  const retry = i => { data.retrying = (data.retrying||0)+1; setTimeout(()=>fetchDet(MODELS[i], loc, ref).then(x=>{ data.retrying--; if(x){ data.models[MODELS[i].id] = x; if(x.time.length > data.time.length) data.time = x.time; data.fetched = new Date(); } if(S.loc===loc) scheduleRender(loc); }), 5000 + i*700); };
  det.forEach((d,i)=>{ if(d===TIMEOUT) detPs[i].then(x=>{ if(x){ data.models[MODELS[i].id] = x; if(x.time.length > data.time.length) data.time = x.time; scheduleRender(loc); } else retry(i); }); else if(!d) retry(i); });
  Promise.all(ensPs).then(ens=>{ data.ens = ens.filter(Boolean); data.ensNames = ens.map((e,i)=>e?ENS[i].name:null).filter(Boolean); data.ensPending = false; scheduleRender(loc); });
}
// season history is the biggest download (10 winters, hourly), so it loads only when needed
function ensureSeason(){
  const loc = S.loc; if(!loc || !S.data) return Promise.resolve();
  if(S.season && S.season.loc===loc) return Promise.resolve();
  if(S.seasonP && S.seasonP.loc===loc) return S.seasonP.p;
  const p = loadSeason(loc, S.data.ref).then(z=>{ if(S.loc!==loc) return; S.season = {...z, loc}; if(S.data) S.data.seasonCache = S.season; updateSeasonSummary(); if($("#seasonPanel")) renderSeason(S.ctx.C); if($("#sb-outlook") && S.open.has("outlook")) renderOutlook(); });
  S.seasonP = {loc, p}; return p;
}

/* ================= Compute ================= */
function bandElev(){ const L=S.loc; const ft = S.band==="base"? L.base : S.band==="mid"? (L.base+L.top)/2 : L.top; return ft/FT; }
function nowKey(){ const off = S.data? S.data.offset : -new Date().getTimezoneOffset()*60;   /* no forecast loaded yet (e.g. opening on Favorites): use the phone's own clock */
  const t = new Date(Date.now() + off*1000); return t.toISOString().slice(0,13)+":00"; }

function liveSLR(){ if(!/^Mt\. Bachelor/.test(S.loc?.name||"")) return null; const Q = LIVE_C.bach?.j?.pillow;
  if(!Q || !(Date.now() - Q.at < 8*3600e3) || !(Q.new24 >= 2) || !(Q.water24 >= 0.15) || !isNum(Q.slr)) return null;
  const ob = plotObs(); if(!Q.cmp?.agree) return null;                     // only when both sensors saw the same storm
  return Math.max(5, Math.min(25, Q.slr)); }
function computeAt(e){
  const D = S.data, ref = D.ref, nk = nowKey();
  const time = D.time, n = time.length;
  const nowIdx = Math.max(0, time.findIndex(t=>t>=nk));
  const ids = Object.keys(D.models).filter(id=>S.enabled[id]);
  // Tuning from the nearest snow gauge: which models have been right here at each lead time, how wet or dry each runs, and how fluffy the snow really is
  // Bachelor: tuned to the resort's own reports when there are enough graded storms; elsewhere, to the snow gauge
  const cal = S.learnOn ? learned() : null, rfix = S.learnOn ? (S.extras[S.loc?.name]?.verify?.resort?.fix ?? S.extras[S.loc?.name]?.verify?.resort?.plotFix?.fix) : null, fix = rfix || cal?.slrFix || 1;
  const leadOf = i => { const dd = (i - nowIdx)/24; return dd <= 1.5 ? 1 : dd <= 4 ? 3 : 5; };
  // The storm that's falling now: the OSU snow pillow measures how much snow each inch of water is making. The next 24 h
  // of the same storm lean halfway toward that (fading out by tomorrow), because the air mass rarely changes that fast.
  const live = liveSLR();
  // Learned temperature: how far the models' highs and lows have run from the nearest station lately. Lows apply at night,
  // highs in the afternoon, blended between; full strength near the station's height, fading with distance from it.
  const tf = S.learnOn ? S.extras[S.loc?.name]?.verify?.tFix : null, tW = tf && isNum(tf.elevFt)? Math.exp(-Math.pow((e*FT - tf.elevFt)/2500, 2)) : 0;
  const tAdj = t => { if(!tW) return 0; const h = +t.slice(11,13), day = h >= 11 && h <= 17 ? 1 : h >= 21 || h <= 7 ? 0 : h < 11 ? (h - 7)/4 : (21 - h)/4; return (tf.lo*(1-day) + tf.hi*day) * tW; };
  const per = {}; // id -> hourly {snow, Te, slr, sl}
  for(const id of Object.keys(D.models)){
    const m = D.models[id]; const idx = new Map(m.time.map((t,i)=>[t,i]));
    per[id] = time.map((t,k)=>{ const i = idx.get(t); if(i==null) return null; const cf = cal?.corr?.[leadOf(k)]?.[id] ?? 1;
      const dT = tAdj(t), v = snowAt(isNum(m.P[i])? m.P[i]*cf : m.P[i], isNum(m.T[i])? m.T[i] + dT : m.T[i], isNum(m.FL?.[i]) && dT? m.FL[i] + dT/0.0065 : m.FL?.[i], ref, e); if(v && fix!==1){ v.snow *= fix; v.slr *= fix; }
      if(v && live && k >= nowIdx && k < nowIdx + 24 && v.snow > 0 && (v.frac ?? 1) >= 0.85 && v.slr > 0){ const w = 0.5*(1 - (k - nowIdx)/24), ns = v.slr*(1-w) + live*w, f = Math.max(0.6, Math.min(1.6, ns/v.slr)); v.snow *= f; v.slr *= f; }
      return v; });
  }
  // consensus hourly
  const wOf = (id, k) => MODELS.find(m=>m.id===id).w * learnedW(id, leadOf(k));
  const cons = time.map((t,i)=>{
    let fz=0, ws=0, s=0, te=0, sl=0, r=0, P=0, W=0, G=0, ww=0, fr=0, cc=0, cw=0, sw=0, swW=0, rw=0, rwW=0, rh=0, rhW=0, wu=0, wv=0;
    for(const id of ids){ const v = per[id][i]; if(!v) continue; const w=wOf(id, i); ws+=w; s+=v.snow*w; te+=v.Te*w; sl+=v.sl*w; r+=v.slr*w; fr+=v.frac*w; if(v.frz) fz+=w;
      const raw = rawAt(id, t); if(raw){ P+=raw.P*w; if(isNum(raw.W)){W+=raw.W*w;G+=(isNum(raw.G)?raw.G:raw.W)*w;ww+=w;} if(isNum(raw.CC)){cc+=raw.CC*w;cw+=w;} if(isNum(raw.SW)){sw+=raw.SW*w;swW+=w;} const rr=ridgeWind(raw,e); if(isNum(rr)){rw+=rr*w;rwW+=w;} if(isNum(raw.RH)){rh+=raw.RH*w;rhW+=w;} if(isNum(raw.WD)){ const mag=isNum(raw.W)?Math.max(raw.W,1):1; wu+=Math.sin(raw.WD*Math.PI/180)*mag*w; wv+=Math.cos(raw.WD*Math.PI/180)*mag*w; } }
    }
    if(!ws) return null;
    return { frz:fz/ws, snow:s/ws, Te:te/ws, sl:sl/ws, slr:r/ws, P:P/ws, frac:fr/ws, W: ww? W/ww:null, G: ww? G/ww:null, CC: cw? cc/cw:null, SW: swW? sw/swW:null, RW: rwW? rw/rwW:null, RH: rhW? rh/rhW:null, WD: (wu||wv)? (Math.atan2(wu,wv)*180/Math.PI+360)%360 : null };
  });
  // storm-type correction at Bachelor, future hours only (does nothing until a type has enough graded snowy days)
  if(S.learnOn && !S.noStormFix) for(let i = nowIdx; i < cons.length; i++){ const c = cons[i]; if(c && c.snow > 0){ const f = stormFix(c); if(f !== 1) c.snow *= f; } }
  // days
  const startDate = periodOf(time[nowIdx])[0];
  const days = Array.from({length:15},(_,k)=>dateAdd(startDate,k));
  const dayIdx = new Map(days.map((d,i)=>[d,i]));
  const blank = () => days.map(()=>({day:0,night:0,n:0,exp:0}));
  const modelDays = {}; for(const id of Object.keys(per)) modelDays[id] = blank();
  const consDays = days.map(()=>({day:0,night:0,n:0,tmax:-99,tmin:99,tmaxD:null,tminN:null,slSum:0,slN:0,slrSum:0,slrW:0,gmax:0,pTot:0,pRain:0}));
  let past24 = 0, past24n = 0;
  for(let i=0;i<n;i++){
    const t = time[i];
    if(i < nowIdx){ if(i >= nowIdx-24 && cons[i]){ past24 += cons[i].snow; past24n++; }
      if(cons[i] && isNum(cons[i].Te)){ const [d0,p0] = periodOf(t), k0 = dayIdx.get(d0); if(k0!=null && p0==="day"){ const cd0 = consDays[k0]; cd0.tmaxD = cd0.tmaxD==null? cons[i].Te : Math.max(cd0.tmaxD, cons[i].Te); } }   // today's high counts the hours already past
      continue; }
    const [d,part] = periodOf(t); const k = dayIdx.get(d); if(k==null) continue;
    for(const id of Object.keys(per)){ modelDays[id][k].exp++; const v = per[id][i]; if(v){ modelDays[id][k][part]+=v.snow; modelDays[id][k].n++; } }
    const c = cons[i]; if(!c) continue; const cd = consDays[k];
    cd[part]+=c.snow; cd.n++; if(part==="day") cd.tmaxD = cd.tmaxD==null? c.Te : Math.max(cd.tmaxD,c.Te); else cd.tminN = cd.tminN==null? c.Te : Math.min(cd.tminN,c.Te); cd.tmax=Math.max(cd.tmax,c.Te); cd.tmin=Math.min(cd.tmin,c.Te); cd.slSum+=c.sl; cd.slN++;
    if(c.snow>0.02){ cd.slrSum+=c.slr*c.snow; cd.slrW+=c.snow; }
    // rain at this elevation, counted only when it's clear: mostly rain AND the snow level ~500 ft or more above here
    if(c.P > 0){ cd.pTot += c.P; if((c.frac ?? 1) < 0.5 && c.sl > e + 150) cd.pRain += c.P; }
    if(isNum(c.G)) cd.gmax=Math.max(cd.gmax,c.G);
    if(c.frz >= 0.5 && c.P >= 0.25) cd.frzH = (cd.frzH||0) + 1;   // most of the model weight sees a warm layer over a frozen surface
  }
  // ensemble
  const ensDays = []; // per member: array of daily totals
  for(const E of D.ens){
    for(const mem of E.members){
      const tot = days.map(()=>0), cnt = days.map(()=>0), totD = days.map(()=>0), totN = days.map(()=>0);
      E.time.forEach((t,i)=>{ if(t < nk) return; const [d, part] = periodOf(t); const k = dayIdx.get(d); if(k==null) return; const v = snowAt(mem.P[i], mem.T[i], null, ref, e); if(v && fix!==1) v.snow *= fix; if(v){ tot[k]+=v.snow; cnt[k]++; if(part==="day") totD[k]+=v.snow; else totN[k]+=v.snow; } });
      ensDays.push({tot, cnt, totD, totN});
    }
  }
  // hourly precip chance from ensembles
  const pop = new Map();
  for(const E of D.ens){ E.time.forEach((t,i)=>{ if(t < nk) return; let wet=0, n=0; for(const m of E.members){ if(isNum(m.P[i])){ n++; if(m.P[i]>=0.1) wet++; } } const o = pop.get(t) || [0,0]; o[0]+=wet; o[1]+=n; pop.set(t,o); }); }
  return { time, nowIdx, per, cons, days, modelDays, consDays, ensDays, pop, past24: past24n? past24 : null, ids };
}
// raw values lookup cache per model
const rawCache = new WeakMap();
function rawAt(id, t){
  const m = S.data.models[id]; let idx = rawCache.get(m);
  if(!idx){ idx = new Map(m.time.map((tt,i)=>[tt,i])); rawCache.set(m, idx); }
  const i = idx.get(t); if(i==null || !isNum(m.P[i])) return null;
  return { P:m.P[i], W:m.W?.[i], G:m.G?.[i], SD:m.SD?.[i], CC:m.CC?.[i], SW:m.SW?.[i], W8:m.W8?.[i], W7:m.W7?.[i], RH:m.RH?.[i], WD:m.WD?.[i] };
}
// The "likely" range: the middle 60% of the ensemble runs, re-centered on Snowline's own forecast. The ensembles run at
// coarser resolution and miss Snowline's calibration to the snow plot, so on their own they often sit high or low;
// scaling them so their middle lands on Snowline's number (never by more than 0.6–1.6x) keeps the spread and drops the bias.
function ensScale(v, center){ const s = v.filter(isNum).sort((a,b)=>a-b); if(s.length < 5 || !isNum(center)) return 1; const m = s[Math.floor(s.length/2)]; return m > 0.05? Math.min(1.6, Math.max(0.6, center/m)) : 1; }
function likelyRange(v, center, lo=.2, hi=.8){ const s = v.filter(isNum).sort((a,b)=>a-b); if(s.length < 5) return null; const r = ensScale(s, center), q = p => s[Math.min(s.length-1, Math.floor(s.length*p))]*r;
  return [Math.min(center, q(lo)), Math.max(center, q(hi))]; }
// A day's storm type at the snow plot, from that morning's forecast: warm (snow level within ~1,000 ft of the plot or
// above it) or cold, and the flow it comes in on (southwest, northwest, other), each weighted by where the precipitation falls.
// New snow in a run of hourly plot depths (same rule as the server): the biggest rise above the lowest point before it,
// after a 3-hour median so one bad reading can't invent snow. Settling never counts as new snow.
// The first clear morning after a big storm: 6″+ over the snow days just before, then a day with little new snow, no real
// rain, and a mostly clear 8am–noon (cloud cover 30% or less). Forecast snow and sky only; never a verdict on how it skis.
function bluebird(C){
  const out = C.consDays.map(() => false), td = todayStr();
  C.days.forEach((d, k) => { if(k < 1 || d < td) return; const cd = C.consDays[k]; if(!cd || cd.day + cd.night >= 0.5 || (cd.pRain || 0) > 2) return;
    let tot = 0; for(let j = k - 1; j >= 0; j--){ const p = C.consDays[j], v = p? p.day + p.night : 0; if(v < 0.5) break; tot += v; } if(tot < 6) return;
    let cc = 0, n = 0; C.time.forEach((t, i) => { if(t.slice(0, 10) !== d) return; const h = +t.slice(11, 13), c = C.cons[i]; if(h >= 8 && h < 12 && isNum(c?.CC)){ cc += c.CC; n++; } });
    if(n >= 3 && cc/n <= 30) out[k] = true; });
  return out;
}
// How much the snow plot has risen since a moment (the report's time): so a 7:30am report and a 3pm storm total can be read together
function plotSince(at){ const P = LIVE_C.bach?.j?.plot; if(!P?.hrs?.length || !isNum(at) || Date.now() - (P.at||0) > 3*3600e3) return 0;
  const k = new Date(at).toLocaleString("sv-SE", {timeZone: "America/Los_Angeles", hour12: false}).replace(" ", "T").slice(0, 13);
  const dep = P.hrs.filter(([t]) => t >= k).map(([, d]) => d); return dep.length >= 3? plotNew(dep) : 0; }
function plotNew(v){ v = v.filter(isNum); if(v.length < 2) return 0; const m = v.map((_, i) => { const w = v.slice(Math.max(0, i-1), i+2).sort((a,b)=>a-b); return w[Math.floor(w.length/2)]; });
  let lo = m[0], best = 0; for(const x of m){ lo = Math.min(lo, x); best = Math.max(best, x - lo); } return Math.round(best*10)/10; }
function stormType(Cp, d){
  let P = 0, sl = 0, u = 0, v = 0;
  Cp.time.forEach((t, i) => { const c = Cp.cons[i]; if(!c || !(c.P > 0) || periodOf(t)[0] !== d) return; P += c.P; if(isNum(c.sl)) sl += c.sl*c.P; if(isNum(c.WD)){ const r = c.WD*Math.PI/180; u += Math.sin(r)*c.P; v += Math.cos(r)*c.P; } });
  if(P < 1) return null;
  const warm = sl/P > PLOT_FT/FT - 300, dir = (Math.atan2(u, v)*180/Math.PI + 360) % 360;
  return `${warm? "w" : "c"}-${dir >= 180 && dir < 260? "sw" : dir >= 260 || dir < 20? "nw" : "ot"}`;
}
// Storm-type correction, learned at the snow plot (see verify): only once a type has enough graded snowy days
function stormFix(c){ if(!c || !/^Mt\. Bachelor/.test(S.loc?.name||"")) return 1; const F = S.extras[S.loc.name]?.verify?.resort?.stormFix; if(!F) return 1;
  const warm = isNum(c.sl) && c.sl > PLOT_FT/FT - 300, d = isNum(c.WD)? c.WD : null; if(d == null) return 1;
  const k = `${warm? "w" : "c"}-${d >= 180 && d < 260? "sw" : d >= 260 || d < 20? "nw" : "ot"}`; return F[k]?.f || 1; }
function windowTotal(daysArr, N, key){ let s=0; for(let k=0;k<N && k<daysArr.length;k++){ s += key? key(daysArr[k]) : daysArr[k]; } return s; }
function modelWindow(C, id, N){
  const md = C.modelDays[id]; let s=0;
  for(let k=0;k<N;k++){ const x=md[k]; if(!x || x.exp===0) continue; if(x.n < x.exp*0.75) return null; s += x.day+x.night; }
  return s;
}
function ensWindowTotals(C, N){ return C.ensDays.filter(m=>m.cnt.slice(0,N).every(c=>c>0)).map(m=>windowTotal(m.tot,N)); }
function confidence(vals){
  vals = vals.filter(isNum); if(vals.length<3) return {lvl:"na", label:"—"};
  const mean = vals.reduce((a,b)=>a+b,0)/vals.length; if(mean < 0.5) return {lvl:"na", label:"Dry"};
  const sd = Math.sqrt(vals.reduce((a,b)=>a+(b-mean)**2,0)/vals.length); const cv = sd/mean;
  return cv < 0.35 ? {lvl:"hi",label:"High conf"} : cv < 0.7 ? {lvl:"md",label:"Med conf"} : {lvl:"lo",label:"Low conf"};
}

/* ================= Render (OpenSnow-style) ================= */
const VIEW_TITLE = {favs:"Favorites", finder:"Explore", maps:"Maps", alerts:"Alerts"};
function updateTop(){
  const L = S.loc, v = S.view || "forecast";
  document.body.dataset.view = v; document.body.dataset.mode = S.mode || "";   // mode: lets the map hide alpine-only layers for Nordic skiing
  favRowRender();   // first, before anything below can bail out: the spot row never waits on a forecast
  if(v !== "forecast"){ $("#locName").textContent = VIEW_TITLE[v]||"Snowline"; $("#locSub").textContent = ""; return; }
  if(!L) return;
  const nordicBand = S.mode === "skate" || S.mode === "classic";   // Nordic: trail heights, not a resort's base/summit
  const bandName = (nordicBand? {base:"Trailhead", mid:"Mid loop", summit:"High loop"} : {base:"Base", mid:"Mid", summit:"Summit"})[S.band];
  $("#locName").textContent = dispName(L.name); $("#ltName").textContent = dispName(L.name); $("#ltName").title = L.name;
  $("#locSub").textContent = `${bandName} · ${fmtEl(bandElev())}`;
  // Base · Mid · Summit as one quiet row: each shows its elevation, the sport's default is picked, a tap switches
  // One row for both choices: discipline (Alpine/Tour or Skate/Classic) and height. Only the chosen height shows its
  // elevation, so the row fits a phone and the snow shows sooner
  const elv = nordicBand? [["base","Low",L.base],["mid","Mid",(L.base+L.top)/2],["summit","High",L.top]] : [["base","Base",L.base],["mid","Mid",(L.base+L.top)/2],["summit","Top",L.top]];
  S.modeEl ||= $("#modeSeg"); S.modeEl?.remove();   // lift the toggle out before redrawing the row, so it survives
  $("#ltSub").innerHTML = `<span id="modeSlot"></span><span class="elv" role="tablist" aria-label="Forecast elevation">${elv.map(([k,l,ft])=>`<button data-band="${k}" class="${S.band===k?"on":""}" role="tab" aria-selected="${S.band===k}" aria-label="${l} ${fmtEl(ft/FT)}"><b>${l}</b>${S.band===k? ` <span class="num">${fmtEl(ft/FT).replace(/ ?ft$/,"")}</span>` : ""}</button>`).join("")}</span><span class="elv-r">${dirURL(L)? `<a class="ic-l" href="${dirURL(L)}" target="_blank" rel="noopener" aria-label="Directions" title="Directions"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l18-8-8 18-2-8z"/></svg></a>` : ""}${RESORT_SITE[L.name]? `<a class="ic-l" href="${RESORT_SITE[L.name]}" target="_blank" rel="noopener" aria-label="Area website" title="Area website"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/></svg></a>` : ""}</span>`;
  { const ms = S.modeEl; if(ms){ $("#modeSlot").appendChild(ms); ms.classList.add("sm", "mode-in"); } }
  favRowRender();   // again, so the on-screen spot is marked
  const fav = S.favs.some(f=>f.name===L.name);
  $("#favBtn").classList.toggle("on", fav); $("#favBtn svg").setAttribute("fill", fav? "currentColor" : "none");
}
const renderElevInfo = updateTop, updateFavBtn = updateTop, fillSel = updateTop;
function destroyCharts(){ Object.values(S.charts).forEach(c=>{ try{c.destroy()}catch(e){} }); S.charts = {}; }

/* ---------- small helpers ---------- */
const COMPASS = ["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"];
const compass = deg => isNum(deg) ? COMPASS[Math.round(((deg%360)+360)%360/22.5)%16] : "";
const PT = { get snow(){ return tk("precip-snow"); }, get mix(){ return tk("precip-mix"); }, get rain(){ return tk("precip-rain"); }, get none(){ return tk("text-3"); } };
function ptype(c){ if(!c || !isNum(c.P) || c.P < 0.05) return "none"; const f = isNum(c.frac)? c.frac : 1; return f >= 0.85 ? "snow" : f <= 0.15 ? "rain" : "mix"; }
function trimKey(){   // explain only what the chart actually shows: fewer pixels, same meaning
  const c = document.getElementById("snowCard"); if(!c) return;
  const fills = new Set([...c.querySelectorAll("rect.sb")].map(r => r.getAttribute("fill"))), qs = new Set([...c.querySelectorAll("rect[data-q]")].map(r => r.dataset.q));
  c.querySelectorAll(".qkey [data-k]").forEach(e => { e.hidden = !fills.has(e.dataset.k); });
  c.querySelectorAll(".qkey [data-kq]").forEach(e => { e.hidden = !qs.has(e.dataset.kq); });
  c.querySelectorAll(".qkey .qk-i").forEach(g => { if(![...g.children].some(x => !x.hidden)){ g.hidden = true; if(g.previousElementSibling?.classList.contains("qk-t")) g.previousElementSibling.hidden = true; } });
}
function barColor(inch){ return inch >= 12 ? "#f39a44" : inch >= 6 ? "#a58bff" : "#3d8bfd"; }
function skyKind(c){ const t = ptype(c); if(t!=="none" && c.P >= 0.1) return t; const cc = c?.CC; if(!isNum(cc)) return "clear"; return cc < 25 ? "clear" : cc < 70 ? "partly" : "cloudy"; }
const SKY_TEXT = { clear:"Clear", partly:"Partly cloudy", cloudy:"Cloudy", snow:"Snow", rain:"Rain", mix:"Rain & snow" };
function wxIcon(c, hour, size=26){
  const k = skyKind(c), night = hour < 7 || hour >= 18;
  const sun = `<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>`;
  const moon = `<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/>`;
  const cloud = (y=0) => `<path transform="translate(0 ${y})" d="M7 18h10.2a3.8 3.8 0 0 0 .4-7.6A5.6 5.6 0 0 0 6.9 11 3.5 3.5 0 0 0 7 18z"/>`;
  let body;
  if(k==="clear") body = night? moon : sun;
  else if(k==="partly") body = (night? `<path transform="translate(4 -3) scale(.62)" d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/>` : `<g transform="translate(5 -4) scale(.62)">${sun}</g>`) + cloud(2);
  else if(k==="cloudy") body = cloud(0);
  else if(k==="snow") body = cloud(-3) + `<path d="M8 19.5h.01M12 21h.01M16 19.5h.01M10 22.5h.01M14 22.5h.01" stroke-width="2.6"/>`;
  else if(k==="rain") body = cloud(-3) + `<path d="M8.5 18.5l-1 2.6M12.5 18.5l-1 2.6M16.5 18.5l-1 2.6"/>`;
  else body = cloud(-3) + `<path d="M8.5 18.5l-1 2.6M16.5 18.5l-1 2.6"/><path d="M12.5 20.5h.01" stroke-width="2.6"/>`;
  return `<svg class="wx" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}
const LETTER = ["S","M","T","W","T","F","S"];

/* ---------- Snow summary bars (inline SVG, OpenSnow style) ---------- */
function snowBarsSVG(vals, dates, o={}){
  const n = vals.length, cw = o.cw || 26, H = o.h || 70, top = o.labels ? 44 : 30, w = n*cw;
  const vv = vals.map(v=>isNum(v)? snowNum(v) : null), past = (o.past || []).filter(p => !dates.includes(p.d)), P = past.length   /* before 6am yesterday's 6am–6am day is still in the forecast: never show it twice */, off = P*cw;
  const mx = Math.max(imp()? 6 : 15, ...vv.map(v=>v||0), ...past.map(p=>snowNum(p.v||0)));
  let g = "", bkR = "";
  const ti = dates.indexOf(localToday()); if(ti>=0) g += `<rect x="${ti*cw+1}" y="${top-8}" width="${cw-2}" height="${H+46}" rx="7" fill="${tk("surface-200")}"/>`;
  [[0,5,"Next 1–5 Days"],[5,10,"Next 6–10 Days"],[10,15,"Next 11–15 Days"]].forEach(([a,b,lab])=>{
    if(a >= n) return; const bb = Math.min(b,n); const seg = vals.slice(a,bb);
    // the total is the sum of the numbers printed on the bars, so nobody has to wonder why 2+10+2+3+2 isn't 18
    const disp = seg.reduce((x,y)=>{ const d = isNum(y)? snowNum(y) : 0; return x + (d < 0.5? 0 : Math.round(d)); }, 0);
    const x1 = a*cw+4, x2 = bb*cw-4, xm = (x1+x2)/2, t = seg.filter(v=>v==null).length*2 > seg.length ? "—" : fmtSnow(imp()? disp : disp/2.54, 0);
    const rg = o.ranges?.[a/5], rt = t!=="—" && rg && snowNum(rg[1])-snowNum(rg[0]) >= 1 ? ` <tspan class="t-rg">${Math.round(snowNum(rg[0]))}–${Math.round(snowNum(rg[1]))}</tspan>` : "", half = rt? 34 : 16;
    g += `<text x="${xm}" y="10" class="t-l">${lab}</text><path d="M${x1} 15v6M${x2} 15v6M${x1} 18H${xm-half}M${xm+half} 18H${x2}" class="t-br"/><text x="${xm}" y="22" class="t-tot">${t}${rt}</text>`;
    // the tap target sits on top of the label and total, so a tap on the words themselves opens the block
    if(o.labels) bkR += `<rect data-bk="${dates[a]}|${dates[bb-1]}" x="${x1-4}" y="0" width="${x2-x1+8}" height="${top - 6}" fill="transparent" style="cursor:pointer"/>`;
  });
  vv.forEach((v,i)=>{
    const x = i*cw + 5, bw = cw - 10; const val = v||0; const h = Math.max(2, val/mx*H);
    const inch = vals[i]||0;
    if(v==null) g += `<text x="${x+bw/2}" y="${top+H-4}" class="t-v" opacity=".5">—</text>`; else
    { const mix = o.mix?.[i] && val >= 0.05;
    g += `<rect class="sb" style="--i:${i}" x="${x}" y="${top+H-h}" width="${bw}" height="${h}" rx="2" fill="${val<0.05 ? tk("text") : barColor(inch)}" ${val<0.05?'opacity=".8"':''}/>`;
    if(mix) g += `<rect class="sb" style="--i:${i}" x="${x}" y="${top+H-h}" width="${bw}" height="${h}" rx="2" fill="url(#mixP)"/>`; }
    if(o.labels && v!=null){ const lab = v<0.5? "0" : String(Math.round(v)); g += `<text x="${x+bw/2}" y="${top+H-h-4}" class="t-v" ${inch>=12?'fill="var(--signal-warn)"':''}${v<0.5? ' opacity=".3"' : ""}>${lab}</text>`; }
    if(o.sun?.[i] && v != null) g += `<text x="${x+bw/2}" y="${top+H-h-(o.labels? 20 : 6)}" class="t-sun" text-anchor="middle">☀\uFE0E</text>`;   // the first clear morning after a big storm
    const d = dates[i]; const wd = new Date(d+"T12:00:00Z").getUTCDay(); const we = wd===0||wd===6;
    g += `<text x="${i*cw+cw/2}" y="${top+H+15}" class="t-d ${we?"we":""}">${LETTER[wd]}</text><text x="${i*cw+cw/2}" y="${top+H+30}" class="t-d ${we?"we":""}">${+d.slice(8,10)}</text>`;
  });
  let hh = top + H + 36;
  if(o.labels) dates.forEach((d,i)=>{ if(d) g += `<rect data-bd="${d}" x="${i*cw}" y="${o.labels? top - 6 : 0}" width="${cw}" height="${top+H+60}" fill="transparent" style="cursor:pointer"/>`; });
  g += bkR;   // block labels on top: a tap on "Next 1–5 Days" or its total opens the block, not a day
  if(o.q){ o.q.forEach((sc,i)=>{ if(!isNum(sc) || sc < 5) return; g += `<rect data-q="${sc>=8? "Epic" : sc>=6.5? "Great" : "Good"}" x="${i*cw+8}" y="${hh+8}" width="${cw-16}" height="5" rx="2.5" style="fill:${dashColor(sc)}"/>`; }); hh += 18; }   // calm: only good days light up
  // Past days sit to the left, off-screen at first: swipe right to see what already fell (OpenSnow-style).
  let pg = "";
  if(P){ const pd = past.reduce((s,p)=>{ const d = snowNum(p.v||0); return s + (d < 0.5? 0 : Math.round(d)); }, 0), tot = imp()? pd : pd/2.54, x1 = 4, x2 = off-4, xm = (x1+x2)/2;
    pg += `<text x="${xm}" y="10" class="t-l">${P >= 3? `Past ${P} Days` : "Past"}</text><path d="M${x1} 15v6M${x2} 15v6M${x1} 18H${xm-16}M${xm+16} 18H${x2}" class="t-br"/><text x="${xm}" y="22" class="t-tot" style="fill:${tk("text-2")}">${fmtSnow(tot,0)}</text>`;
    past.forEach((p,j)=>{ const v = snowNum(p.v||0), x = j*cw+5, bw = cw-10, h = Math.max(2, v/mx*H), wd = new Date(p.d+"T12:00:00Z").getUTCDay();
      pg += `<rect x="${x}" y="${top+H-h}" width="${bw}" height="${h}" rx="2" fill="${v<0.05? tk("surface-200") : tk("text-3")}"/>`;
      if(o.labels) pg += `<text x="${x+bw/2}" y="${top+H-h-4}" class="t-v" style="fill:${tk("text-2")}"${v<0.5? ' opacity=".3"' : ""}>${v<0.5? "0" : Math.round(v)}</text>`;
      pg += `<text x="${j*cw+cw/2}" y="${top+H+15}" class="t-d" style="fill:${tk("text-3")}">${LETTER[wd]}</text><text x="${j*cw+cw/2}" y="${top+H+30}" class="t-d" style="fill:${tk("text-3")}">${+p.d.slice(8,10)}</text>`;
      if(o.labels) pg += `<rect data-bd="${p.d}" x="${j*cw}" y="0" width="${cw}" height="${top+H+60}" fill="transparent" style="cursor:pointer"/>`; });
    pg += `<path d="M${off-0.5} ${top-6}V${top+H+34}" stroke="${tk("line")}" stroke-dasharray="3 3"/>`; }
  const defs = o.mix?.some(Boolean)? `<defs><pattern id="mixP" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2.4" height="6" fill="${tk("surface-100")}" opacity=".75"/></pattern></defs>` : "";
  return `<svg class="bars" data-off="${off}" width="${w+off}" height="${hh}" viewBox="0 0 ${w+off} ${hh}">${defs}${pg}<g transform="translate(${off},0)">${g}</g></svg>`;
}
// What already fell, day by day, from the same snow model (the 3 days before today)
function pastDaysSnow(C){ try{ const td = todayStr(); return [5,4,3,2,1].map(k=>{ const d = dateAdd(td, -k); let s = 0, c = 0;
  C.time.forEach((t,i)=>{ if(t.startsWith(d)){ s += C.cons[i]?.snow || 0; c++; } }); return c >= 12? {d, v: s} : null; }).filter(Boolean); }catch(e){ return []; } }

/* Likely range for each 5-day block: the middle 60% of the ensemble runs, centered on Snowline's forecast */
function bucketRanges(C){
  return [0,5,10].map(a=>{ const sums = C.ensDays.filter(m=>m.cnt.slice(a,a+5).every(c=>c>0)).map(m=>m.tot.slice(a,a+5).reduce((x,y)=>x+y,0)); if(sums.length < 10) return null; const cs = C.consDays.slice(a,a+5).reduce((x,d)=>x+(d? d.day+d.night : 0),0); return likelyRange(sums, cs); });
}
function snowSummaryHTML(last24, vals, dates, o={}){
  // Before 6am the first 6am–6am column is yesterday's and has only minutes left, so it read "0" on a day it snowed
  // inches. Move it to the past side (the whole day, from the same model) and start the forecast at today.
  if(dates?.length > 1 && dates[0] < todayStr()){ const sh = a => Array.isArray(a)? a.slice(1) : a;
    vals = vals.slice(1); dates = dates.slice(1); o = {...o, q: sh(o.q), mix: sh(o.mix), sun: sh(o.sun), ranges: undefined}; }
  const nowLbl = (()=>{ const d = new Date(o.measured && isNum(o.measAt)? o.measAt : Date.now()); const sd = spotDate(d); return DOW[new Date(sd+"T12:00:00Z").getUTCDay()]+" "+(+sd.slice(8,10))+" "+d.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}).replace(" ","").toLowerCase(); })();
  return `<div class="ss"><div class="ss-l"><div class="ss-k">Last 24 Hours</div><div class="ss-big num">${isNum(last24)? (o.disagree || (o.near && !o.nearConf)? "~" : "") + fmtSnow(last24,0) : "—"}</div><div class="ss-t"><span class="ss-at">${nowLbl}</span><br>${o.disagree? `<span class="u dis" title="The snow plot and the snow pillow disagree">Sensors disagree</span>` : o.reported? `<span class="u meas">Bachelor report</span>${(n => n >= 1? `<span class="ss-since">+${fmtSnow(n,0).replace('"',"″")} since, snow plot</span>` : "")(o.measAt && Date.now() - o.measAt > 2*3600e3? plotSince(o.measAt) : 0)}` : o.near? `<span class="u" title="${esc(o.measured||"")}: a SNOTEL station near here, not at the trails. Depth sensors can read high or low.">Nearby station${o.nearConf? "" : " · est."}</span>`
    : o.measured? `<span class="u meas">${o.confirmed? "Measured ✓✓" : "Measured"}</span>` : `<span class="u">Estimated</span>`}</div></div>
    <div class="ss-r">${snowBarsSVG(vals, dates, o)}</div></div>`;
}

const SECTIONS = [   // the rest live in groups or sheets: hourly (sheet), models (Models & accuracy), elev (Storm & elevation), outlook (sheet)
  {id:"wax",     title:"Wax box & log", nordic:true},
  {id:"avy",     title:"Avalanche danger"},
];
S.open = new Set(store.get("open", []));

const grp = (id, title, inner) => `<details class="sec gsec" data-sec="${id}" ${S.open.has(id)?"open":""}><summary><span class="ttl">${title}</span><span class="sv" id="sv-${id}"></span></summary><div class="grp-b">${inner}</div></details>`;
// a folded section's closed row says the one thing worth knowing inside it, not its own name again
function foldPreview(g){
  const t = (g.querySelector(".grp-b")?.textContent || "").replace(/\s+/g," "), m = re => (t.match(re) || [])[0] || "";
  switch(g.dataset.sec){
    case "f-groom": { const x = t.match(/(\d+)\s*of (\d+) trails groomed/); return x? `${x[1]} of ${x[2]} groomed` : ""; }
    case "f-glide": return m(/(Fastest|Fast|Medium glide|Slow|Sticky)[^·]*?\d{1,2}[ap](–\d{1,2}[ap])?/).trim();
    case "f-mtn": { try{ const L = liftHolds(localToday()).filter(x=>x.p >= 0.35).sort((a,b)=>b.p-a.p); return !L.length? "No wind holds expected · est." : `${L[0].n}${L.length>1? ` +${L.length-1}` : ""}: hold ${L[0].p >= 0.65? "likely" : "possible"} · est.`; }catch(e){ return ""; } }
    case "f-cams": { const n = S.camN || 0; return n? `${n} cam${n === 1? "" : "s"}` : ""; }
    case "f-hour": { const C = S.ctx?.C; if(!C) return ""; const c = C.cons[C.nowIdx]; return isNum(c?.Te)? `${fmtT(c.Te)} now` : ""; }
    case "f-daily": return "15 days";
    case "f-mv": return "Watch it play out";
    case "f-notes": { const all = store.get(notesKey(), []), mine = all.find(n => n.d === todayStr()); return mine? mine.t.slice(0, 40) : all.length? `${all.length} saved` : "Add one for today"; }
  }
  return "";
}
/* Keep each group honest: hide it when nothing inside has content, and list what's inside on the closed row */
function tidyGroups(){
  document.querySelectorAll("details.gsec").forEach(g=>{
    const cards = [...g.querySelectorAll(".grp-b > section.card")].filter(c=> !c.hidden && (c.firstElementChild || c.textContent.trim()));
    g.hidden = !cards.length;
    const names = [...new Set(cards.map(c=> (c.dataset.sv || c.querySelector("h2")?.textContent || "").replace(/ⓘ/g,"").replace(/\s*·.*$/,"").trim()).filter(Boolean))];
    const sv = g.querySelector(".sv"); if(sv) sv.textContent = /^f-/.test(g.dataset.sec)? foldPreview(g) : names.slice(0,3).join(" · ") + (names.length>3? ` +${names.length-3}` : "");
  });
}
let tidyQ = 0; new MutationObserver(()=>{ if(!tidyQ) tidyQ = requestAnimationFrame(()=>{ tidyQ = 0; tidyGroups(); }); }).observe(document.getElementById("app"), {childList:true, subtree:true, attributes:true, attributeFilter:["hidden"]});
// The answer's facts: what fell (measured when the snow plot or a nearby sensor has it) and what's coming in 5 days
function answerFacts(C, e){
  const ob0 = resortObs() || plotObs() || nearObs(), ob = ob0 && (!isNum(ob0.elevFt) || Math.abs(ob0.elevFt - e*FT) <= 1500)? ob0 : null;
  const meas = !!(ob && isNum(ob.new24)), n24 = meas? ob.new24 : C.past24;
  const v5 = C.consDays.slice(0,5).map(d=>d.n? d.day+d.night : null), n5 = v5.filter(v=>v!=null).length >= 3? v5.reduce((a,v)=>a+(v||0),0) : null;
  const cell = (v, l) => `<div><b>${isNum(v)? fmtSnow(v, 0) : "—"}</b><small>${l}</small></div>`;
  return `<div class="ans-f">${cell(n24, meas? (ob.near? "Last 24 hours, nearby station" : "Last 24 hours, measured") : "Last 24 hours")}${cell(n5, "Next 5 days")}</div>`;
}
function render(){
  if(!S.data) return;
  if(!render.warmed){ render.warmed = true; warmLibs(); }
  destroyCharts(); updateTop();
  const e = bandElev(), C = liveAdj(computeAt(e), S.loc?.name), SIM = simulate(C), D = S.data;
  S.ctx = {C, SIM, e}; S.ctx.SIMN = simulate(C, 0); S.ctx.SIMS = simulate(C, 180);
  const consDaily = C.consDays.map(d=>d.day+d.night);
  const N = 5, winTot = windowTotal(consDaily, N);
  const modelTots = Object.keys(D.models).filter(id=>S.enabled[id]).map(id=>modelWindow(C,id,N)).filter(isNum);
  const conf = confidence(modelTots);

  // callouts (max 2)
  let callouts = [];
  const bigDay = consDaily.slice(0,7).reduce((b,v,i)=>v>b.v?{v,i}:b,{v:0,i:0});
  const rainHrs = C.cons.slice(C.nowIdx, C.nowIdx+24*N).filter(c=>c && c.P>0.3 && c.sl > e).length;
  S.snowSoon = bigDay.v >= 6;
  if(bigDay.v >= 6 && C.days[bigDay.i] !== todayStr()) callouts.push(`<div class="callout gold">${ico(ICONS.snow)} <b>${fmtSnow(bigDay.v)} ${dayLabel(C.days[bigDay.i])}</b> at ${fmtEl(e)}.${S.mode==="bc"? "" : " "+firstPowDay(C)}</div>`);
  if(rainHrs >= 6){
    const wet = C.cons.map((c,i)=>[c,i]).slice(C.nowIdx, C.nowIdx+24*N).filter(([c,i])=>c && c.P>0.3 && c.sl > e && +C.time[i].slice(11,13) >= 6 && +C.time[i].slice(11,13) <= 18);
    const byDay = {}; wet.forEach(([c,i])=>{ const d = C.time[i].slice(0,10); byDay[d] = (byDay[d]||0) + 1; });
    const days = Object.keys(byDay).filter(d=>byDay[d] >= 2).sort();
    const sls = wet.map(([c])=>c.sl).sort((a,b)=>a-b), slMid = sls[Math.floor(sls.length/2)];
    const wd = d => d===todayStr()? "today" : d===dateAdd(todayStr(),1)? "tomorrow" : new Date(d+"T12:00").toLocaleDateString([], {weekday:"short"});
    const dayTxt = days.length >= 4? `on and off for ${days.length} days` : days.length===3? `${wd(days[0])}, ${wd(days[1])} and ${wd(days[2])}` : days.length===2? `${wd(days[0])} and ${wd(days[1])}` : days.length? wd(days[0]) : "";
    if(days.length) callouts.push(`<div class="callout rain">${ico(ICONS.rain)} <b>Rain at ${fmtEl(e)}</b> ${dayTxt}.${isNum(slMid) && slMid < (S.loc.top||0)/FT? ` Snow above about ${fmtEl(Math.round(slMid/30.48)*30.48)}.` : ""}</div>`);
  }  // Freezing rain or sleet possible: below freezing at this height while most models put warm air above it
  { const fz = C.days.slice(0, N).map((d, k) => [d, C.consDays[k]?.frzH || 0]).filter(([, h]) => h >= 2);
    if(fz.length){ const wd = d => d===todayStr()? "today" : d===dateAdd(todayStr(),1)? "tomorrow" : new Date(d+"T12:00").toLocaleDateString([], {weekday:"short"});
      callouts.push(`<div class="callout rain">${ico(ICONS.warn)} <b>Freezing rain or sleet possible at ${fmtEl(e)}</b> ${fz.slice(0,3).map(([d])=>wd(d)).join(", ")}. It's below freezing here while the models show warmer air above, so precipitation may fall as ice rather than snow. Roads and the snow surface can glaze.</div>`); } }

  const days7 = C.days.slice(0,7);
  // (no "corn cycle" / "crust cruising" callouts: the surface itself is Bachelor's report to call, not ours)
  const sums = days7.map(d=>daySummary(C,SIM,d));
  let bestK = -1; sums.forEach((x,k)=>{ if(x && (bestK<0 || x.best.avg > sums[bestK].best.avg)) bestK=k; });
  // The verdict: is it worth going today (tomorrow, late in the day)? Not shown in Tour mode.
  let verdict = "", vDay = null;
  if(S.mode!=="bc"){
    const hrNow = +C.time[C.nowIdx].slice(11,13), vk = hrNow >= 15 || !(sums[0] && sums[0].best) ? 1 : 0, x = sums[vk], d = days7[vk]; vDay = d;
    if(x){ const sc = x.best.avg, when = `${hl(x.best.from)}–${hl(x.best.to)}`, lab = x.best.sim.label.toLowerCase(), who = d <= todayStr()? "Today" : "Tomorrow";   // before 6am the first 6am-day is yesterday's: the next one is today
      let rain = 0, gust = 0; for(let h=8; h<=16; h++){ const q = at(C,SIM,d,h); if(q?.c){ if(q.c.P>0.2 && (q.c.frac??1)<0.5) rain += q.c.P; gust = Math.max(gust, q.c.G||0); } }
      // Conditions, not a verdict: what the surface will be, and the facts that shape the day. No score, no "go".
      const wet = rain >= 2, gale = gust >= 72, cd = C.consDays[C.days.indexOf(d)] || {}, hi = (() => {   // today: the warmest of the daylight still ahead, not a reading from before dawn
        if(d !== todayStr()) return isNum(cd.tmaxD)? cd.tmaxD : null;
        const T = C.time.map((t, i) => i >= C.nowIdx && t.slice(0, 10) === d && +t.slice(11, 13) >= 7 && +t.slice(11, 13) <= 17? C.cons[i]?.T : null).filter(isNum);
        return T.length? Math.max(...T) : isNum(cd.tmaxD)? cd.tmaxD : null; })();
      const cap = t => t? t[0].toUpperCase() + t.slice(1) : t;
      // the headline is the weather, never a guess at the snow surface (Bachelor's report says what the snow is like)
      const head0 = wet? `Rain at ${fmtEl(e)}` : gale? `Windy ${who.toLowerCase()}` : daySky(C, d);
      // after 3pm the card is about tomorrow: say it in the headline ("Tomorrow · partly sunny"), not in small print
      const head = who === "Tomorrow" && !/tomorrow/i.test(head0)? `Tomorrow · ${head0.charAt(0).toLowerCase() + head0.slice(1)}` : head0;
      const facts = [S.mode === "bc"? `likely best ${when}` : "", gale? `gusts to ${fmtWind(gust)} ${windU()}` : "", hi!=null? `high ${fmtT(hi)}` : ""].filter(Boolean);
      const why = facts.join(" · ");
      if(wet) callouts = callouts.filter(c => !c.includes('class="callout rain"'));   // the headline already says rain
      verdict = `<div class="verdict v-info"><a class="v-pic" id="vPic" hidden target="_blank" rel="noopener"></a><div class="v-main"><i></i><span><b>${esc(head)}</b><em>${why}</em></span></div><div id="ncStrip"></div>${S.mode!=="bc"? qStripHTML(C, SIM) : ""}${S.mode!=="bc"? `<div id="grLine"></div>` : ""}</div>`; }
  }
  // on a sunny day after a refreeze, when each side of the mountain should soften (east first, west last)
  if(verdict && (isAlp() || S.mode==="bc")){ const a = aspectSoften(C); if(a) verdict = verdict.replace(/<\/div>$/, `<div class="v-sub as-l"><span class="ico">${ico(ICONS.sun || ICONS.spark, 14)}</span><span class="vs-t">${a}</span>${tipI("aspect")}</div></div>`); }
  // the best window this week when it's on another day: a time to aim for, never a number
  if(verdict && bestK>=0 && days7[bestK]!==vDay){ const b = sums[bestK];
    void 0; }
  bestK = -1;
  S.bestDay = bestK>=0 ? days7[bestK] : null;

  // a quiet color under each day: how the snow should ski at its best that day. A color, never a number
  const quality = C.days.map(d=>{ try{ const x = daySummary(C,SIM,d); return x? x.best.avg : null; }catch(e){ return null; } });
  const slNow = C.cons[C.nowIdx]?.sl;
  const LV = learned();
  const sv = { models: LV? `Tuned to ${LV.station.name} · ${MODELS.find(m=>m.id===LV.best)?.name||""} leads` : `${Object.keys(D.models).length} models · ${conf.label}`, elev:`Snow level ${fmtEl(slNow)}`, outlook:"Weeks 1–5 · season · 6 months", avy:S.avyLabel||"", hourly:"5 days", wax:"" };


  const nIn = Object.keys(D.models).length, longIn = Object.keys(D.models).filter(id=>id!=="hrrr").length;
  const modelNote = nIn < MODELS.length-2 ? `<div class="callout rain">${ico(ICONS.calendar)} <b>${nIn} of ${MODELS.length} models loaded.</b> ${longIn<3? "The forecast past 2 days is incomplete until more arrive." : "The rest are still coming in."}${S.omLimited && Date.now()-S.omLimited<15*60e3? " Open-Meteo, the free weather service, has hit its hourly limit for this network; it resets within the hour." : ""} ${D.retrying? "Retrying now…" : `<a href="#" id="modelRetry">Try again</a>`}</div>` : "";
  S.shownLoc = S.loc.name;
  const glance = glanceHTML(C, slNow); S.glanceHTML = glance;   /* shown in Right Now, next to the current weather */
  const freshKey = (S.loc?.name || "") + "|" + S.mode, fresh = S._lastView !== freshKey; S._lastView = freshKey;
  $("#app").innerHTML = `
  ${modelNote}
  <div id="nwsAlerts"></div>
  ${/^Mt\. Bachelor/.test(S.loc?.name||"")? `<section class="card news" id="newsCard" hidden></section>` : ""}
  ${S.loc?.name === "Meissner Nordic (Bend), OR"? `<details class="card mx-rep" id="mxRep"><summary><span class="mx-ic">${ico(ICONS.snow || ICONS.spark, 18)}</span><span class="mx-t"><b>Meissner grooming report</b><small>Daily grooming notes · from Nordic Pulse</small></span></summary><div class="mx-b"></div></details>` : ""}
  ${(()=>{ try{ return mHeroHTML(C, SIM, quality); }catch(err){ return ""; } })()}
  ${S.mode==="bc"? `<section class="card bc-card" id="bcCard"></section>`:""}
  <section class="card" id="snowCard">
    <div class="card-h"><h2>Snow Summary${tipI("quality")}</h2>${D.ensPending? `<span class="muted pend" title="Loading the ensemble runs"><i class="shim" style="width:3.2em"></i></span>` : (()=>{ const old = S.usedOld && Date.now()-S.usedOld > 30*60e3, at = old? S.usedOld : +D.fetched, t2 = new Date(at).toLocaleTimeString([], {hour:"numeric", minute:"2-digit"});
      return `<span class="ss-hr">${old? `<span class="muted upd-at old">${navigator.onLine === false? "No signal" : "Couldn't refresh"} · updated ${(m => m < 60? `${m} min ago` : m < 24*60? `${Math.round(m/60)} hr ago` : t2)(Math.max(1, Math.round((Date.now() - at)/60e3)))}</span>` : `<span class="muted upd-at">${t2}</span>`}</span>`; })()}<button class="ss-sh" id="ssShare" type="button" aria-label="Share this snow summary as a picture"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg></button></div>
    ${(()=>{ const ob0 = resortObs() || plotObs() || nearObs(), ob = ob0 && (!isNum(ob0.elevFt) || Math.abs(ob0.elevFt - e*FT) <= 1500)? ob0 : null; return snowSummaryHTML(ob && isNum(ob.new24)? ob.new24 : C.past24, C.consDays.map(d=>d.n? d.day+d.night : null), C.days, {cw: innerWidth < 600? Math.max(26, Math.min(40, Math.floor((innerWidth - 40)/10))) : 26, past: pastDaysSnow(C), labels:true, q:quality, mix: C.consDays.map(d => d.pTot >= 2 && d.pRain/d.pTot >= 0.4), sun: bluebird(C), measured: ob && isNum(ob.new24)? ob.name : null, measAt: ob?.at, reported: !!ob?.reported, near: !!ob?.near, nearConf: !!ob?.confirmed, disagree: !!ob?.disagree, confirmed: !!ob?.confirmed}); })()}
    <div class="qkey"><span class="qk-t">Daily snow</span><span class="qk-i"><span><i class="qk-b" style="background:${barColor(3)}"></i>Snow</span><span data-k="${barColor(7)}"><i class="qk-b" style="background:${barColor(7)}"></i>6″+</span><span data-k="${barColor(13)}"><i class="qk-b" style="background:${barColor(13)}"></i>12″+</span>${C.consDays.slice(0,15).some(d => d.pTot >= 2 && d.pRain/d.pTot >= 0.4 && d.day + d.night >= 0.05)? `<span><i class="qk-b qk-mix" style="background:repeating-linear-gradient(45deg,${barColor(3)} 0 2px,var(--surface-100) 2px 4px)"></i>Rain mix</span>` : ""}${bluebird(C).slice(0,15).some(Boolean)? `<span><b class="qk-sun">☀\uFE0E</b>Sunny after</span>` : ""}</span>
    ${S.mode==="bc"? "" : `<span class="qk-t">How it skis</span><span class="qk-i">${[["Epic",8.6],["Great",7],["Good",5.5]].map(([l,v])=>`<span data-kq="${l}"><i style="background:${dashColor(v)}"></i>${l}</span>`).join("")}</span>`}</div>
    <div id="lapseHero"></div>
    ${(()=>{ try{ return weekHTML(C, SIM); }catch(err){ return ""; } })()}
    <details class="dtl" id="dtl"${S.dtlOpen? " open" : ""}><summary><span>Details</span><small>Longer range · forecasters · elevations · charts</small></summary>
    ${(()=>{ try{ return WK_X(); }catch(err){ return ""; } })()}
    ${(isAlp() || S.mode==="bc")? (()=>{ try{ return elevStripHTML(); }catch(err){ return ""; } })() : ""}
    ${(()=>{ try{ return D.ensPending? "" : plumeHTML(C, e); }catch(err){ return ""; } })()}
    ${(()=>{ try{ return tuneLine(); }catch(e){ return ""; } })()}
    <button class="fx-open" id="fxOpen" type="button" aria-label="Open all model charts"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 15l4-5 3 3 6-7"/></svg><span><b>All model charts</b><small>Snow, snow level, temps, wind</small></span><i>›</i></button>
    </details>
  </section>
  <i id="stormMiniHome" hidden></i><div id="stormMini"></div>
  <section class="card m-alerts" id="mAlerts" hidden aria-label="Road and lifts"></section>
  ${verdict? "" : `<div id="ncStrip"></div>`}
  ${(()=>{ try{ return tourStripHTML(C); }catch(err){ return ""; } })()}
  <div class="today-blk">${verdict? `<div class="answer">${(()=>{ let nb = ""; try{ nb = nordicBriefHTML(C); }catch(err){} return nb? verdict.replace(/<\/div>$/, nb + "</div>") : verdict; })()}</div>` : ""}${(()=>{ const notes = (verdict? [] : callouts).slice(0,2).map(h=>{ const m = h.match(/^<div class="callout ?([a-z]*)">/); return m? `<div class="v-note ${m[1]}">`+h.slice(m[0].length).replace(/^\s*(\S+?)\s+/, '<span class="vn-i">$1</span>') : h; });
     return verdict? "" : callouts.slice(0,1).join(""); })()}<section class="card" id="nowCard"></section></div>
  ${groomTop()? `<section class="card gr-top" id="groomCard" hidden></section>` : ""}
  ${S.loc && RESORT_CAMS[S.loc.name]?.some(c=>c.id==="mtb-14")? `<section class="card stake-top" id="stakeCard"></section>`:""}
  <div id="rcptStrip"></div>
  ${a2hsHTML()}
  ${S.loc?.name==="Meissner Nordic (Bend), OR"? `<section class="card" id="mxCard"><div class="loading"><div class="spin"></div>Checking Meissner's weather stations…</div></section>` : ""}
  <div class="folds">
  ${!isAlp() && !groomTop()? grp("f-groom", "Grooming", `<section class="card" id="groomCard" hidden></section>`) : ""}
  ${grp("f-hour", "Hourly", `<section class="card" id="hourCard"><div class="card-h"><h2>Hourly Forecast${tipI("hourly")}</h2><span class="muted">${fmtEl(e)}</span></div><div class="hs" id="hourStrip"></div><button class="link" id="toDetailed">Detailed hourly forecast</button></section>`)}
  ${grp("f-daily", "Daily", `<section class="card" id="dailyCard"><div class="card-h"><h2>Daily Forecast${tipI("daily")}</h2><span class="muted">tap a day</span></div><div class="dl" id="dailyList"></div><button class="link dl-lr" id="lrOpen">Long range · weeks 1–5 ›</button></section>`)}
  ${grp("f-cams", "Cams", `<section class="card" id="camCard"></section>`)}
  </div>
  <details class="more-all" id="moreAll"${S.moreOpen? " open" : ""}><summary><span>More for this spot</span><small>${isAlp()? "Trail maps · plan · elevations · season · accuracy" : "Trail maps · plan · season · wax · accuracy"}</small></summary>
  ${grp("g-mtn", "On the mountain", `${isAlp()? `<section class="card" id="groomCard" hidden></section>` : ""}
    ${/^Mt\. Bachelor/.test(S.loc?.name||"")? "" : `<section class="card" id="reportCard"></section>`}
    ${/^Mt\. Bachelor/.test(S.loc?.name||"")? `<section class="card" id="logCard" hidden></section>` : ""}
    <section class="card" id="tmCard"></section>
    ${!isAlp()? `<section class="card" id="openCard"></section>`:""}`)}
  ${grp("g-plan", "Plan your day", `<section class="card" id="workCard"></section><section class="card" id="roadCard"></section>
    ${S.loc?.name === "Birkie Trail (Cable, WI)"? `<section class="card" id="birkiePanel"></section>`:""}`)}
  ${S.mode==="skate" || S.mode==="classic"? `<section class="card" id="afdCard" hidden></section>` : grp("g-storm", "Elevations", `<section class="card" id="elevCard"></section><section class="card" id="afdCard" hidden></section>`)}
  ${grp("g-season", "Season so far", `<section class="card" id="seasonCard"></section>`)}
  ${grp("g-acc", S.mode==="bc"? "Forecasters & accuracy" : "Accuracy & models", `${S.mode!=="bc"? "" : `<section class="card" id="fxCard"><div class="card-h"><h2>Snowline Forecaster${tipI("forecaster")}</h2><span class="muted" id="discSrc"></span></div>
    <div class="disc clamp" id="disc"></div><button class="link" id="discMore">Read the full forecast</button></section>`}<section class="card acc-links"><div id="trustLine"></div><a class="acc-l" href="/accuracy">How accurate is Snowline? <em>›</em></a><button class="acc-l" type="button" onclick="openFX('tot')">All model charts <em>›</em></button></section>`)}
  ${SECTIONS.filter(s=>(!s.nordic || !isAlp()) && !(s.id==="avy" && (S.mode==="skate" || S.mode==="classic"))).map(s=>`<details class="sec" data-sec="${s.id}" ${S.open.has(s.id)?"open":""}><summary><span class="ttl">${s.title}</span><span class="sv" id="sv-${s.id}">${sv[s.id]||""}</span></summary><div class="sec-b" id="sb-${s.id}"></div></details>`).join("")}
  </details>
  <div class="promise"><b>Free · no ads · no account</b> · <a class="tip-l" href="https://venmo.com/u/snowlineforecast" target="_blank" rel="noopener">Tip</a></div>
  <div class="foot-l">Updated ${D.fetched.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})} · <a href="#" id="aboutLink">How it works</a> · <button class="link fb-link" id="fbOpen">Tell us</button></div>`;

  if(fresh && !matchMedia("(prefers-reduced-motion: reduce)").matches){ const A = $("#app"); A.classList.remove("fresh"); void A.offsetWidth; A.classList.add("fresh"); clearTimeout(window.__frT); window.__frT = setTimeout(() => A.classList.remove("fresh"), 900); }
  document.querySelectorAll("#snowCard .ss-r").forEach(r=>{ const s = r.querySelector("svg[data-off]"); if(s && +s.dataset.off) r.scrollLeft = +s.dataset.off; });   // open on today; past is a swipe away
  barPeek($("#snowCard .ss-r"), "peekMain"); try{ renderNews(extrasFor(S.loc).groom?.report); }catch(e){}
  const mr=$("#modelRetry"); if(mr) mr.onclick = ev => { ev.preventDefault(); MEM.delete(S.loc.name); load(S.loc); };
  if($("#discMore")) $("#discMore").onclick = () => { const d=$("#disc"); d.classList.toggle("clamp"); $("#discMore").textContent = d.classList.contains("clamp")? "Read the full forecast" : "Show less"; };
  $("#aboutLink").onclick = ev => { ev.preventDefault(); openSheet("setSheet"); };
  const openHourly = () => { openSheet("dhSheet"); renderSection("hourly"); };
  $("#toDetailed").onclick = openHourly; $("#hourStrip").onclick = e => { if(!e.target.closest("button")) openHourly(); };
  $("#fbOpen").onclick = openFeedback;
  $("#lrOpen").onclick = () => { openSheet("lrSheet"); renderSection("outlook"); };
  const inner = d => d.querySelectorAll('[id^="sb-"]').forEach(x=>renderSection(x.id.slice(3)));
  document.querySelectorAll("details.sec").forEach(d=>d.addEventListener("toggle", ()=>{ const id=d.dataset.sec; if(d.open){ S.open.add(id); renderSection(id); inner(d); } else S.open.delete(id); store.set("open",[...S.open]); }));

  try{ mAlertsLifts(C); }catch(err){}
  { const dt = $("#dtl"); if(dt) dt.addEventListener("toggle", ()=>{ S.dtlOpen = dt.open; }); } { const ma = $("#moreAll"); if(ma) ma.addEventListener("toggle", ()=>{ S.moreOpen = ma.open; }); } try{ renderHeroPic(); }catch(err){} try{ stormHeroAnim(); }catch(err){} renderRightNow(C, SIM, e); renderNowcast(); loadNowcast(); preloadFavs(); fallFromForecast(); usageMark("spots", S.loc?.name); usageMark("modes", S.mode); setTimeout(usageObserve, 300); setTimeout(()=>{ try{ if(!$("#app").classList.contains("stale")) powderBurst(); }catch(err){} }, 400);
  { const L0 = S.loc; loadFlakes(L0).then(()=>{ if(S.loc===L0 && S.ctx){ const r = $("#flkRow"); if(r){ r.innerHTML = flakeHTML(S.ctx.C, S.ctx.e); r.hidden = !r.innerHTML; } } }); } renderStormMini(); try{ renderMtnView(); }catch(err){} (window.requestIdleCallback || setTimeout)(() => { try{ renderXsec(); }catch(e){} }); (window.requestIdleCallback || setTimeout)(() => renderTrendTag()); if(!navigator.connection?.saveData) (window.requestIdleCallback || setTimeout)(() => loadFX().catch(()=>{}), {timeout: 6000}); setTimeout(pushFc, 8000); try{ renderChange(C, nIn >= MODELS.length-2); renderTrust(); renderRate(C, SIM); }catch(err){} try{ renderReceipt(); }catch(err){}
  { const go = ()=>{ try{ renderMtn(); renderGlide(); renderElevTable(); }catch(err){ console.warn(err); } }; ("requestIdleCallback" in window)? requestIdleCallback(go, {timeout:600}) : setTimeout(go, 60); }
  if(!S.amDone && /[?&]am=1\b/.test(location.search)){ S.amDone = true; history.replaceState(history.state, "", location.href.replace(/([?&])am=1&?/, "$1").replace(/[?&]$/, "")); setTimeout(openMorning, 700); }
  introAnim(); try{ tintTop(C, SIM); }catch(e){} try{ widgetPush(); }catch(e){}
  if(!S.openNoted){ S.openNoted = true; noteOpen(); } setTimeout(applyFold, 1500); setTimeout(applyFold, 5000);
  if(isBach() && !S.liftwx && !S.liftwxP){ S.liftwxP = api("/liftwx").then(r=>{ S.liftwx = r; if(isBach()) renderMtn(); }).catch(()=>{}); } renderAfterWork(C, SIM); renderOpening(); renderReports(); renderRoads(); renderTrack(); renderCamCard(); renderTrailMaps(); renderBC(); renderNwsAlerts(); renderAFD(); renderGroom(); renderStakeCard(); renderLapseHero(); try{ renderStormLog(); }catch(e){} renderSeasonCard(); renderMeissner(); renderStatus(); updateBell(); renderMiniMap(); renderHourStrip(C, SIM); renderDailyList(C, SIM);
  if(S.loc?.name === "Birkie Trail (Cable, WI)") renderBirkie();   // race mode only on the Birkie's own page
  const ensT = ensWindowTotals(C, N), LR = ensT.length? likelyRange(ensT, winTot) : null; const lo = LR? LR[0] : Math.min(...modelTots), hi = LR? LR[1] : Math.max(...modelTots);
  renderDisc(C, e, winTot, lo, hi, modelTots, SIM);
  renderReport(); renderStorm(C, SIM, e);
  S.open.forEach(id=>{ if($("#sb-"+id)) renderSection(id); const g = document.querySelector(`details.gsec[data-sec="${id}"]`); if(g) g.querySelectorAll('[id^="sb-"]').forEach(x=>renderSection(x.id.slice(3))); });
  if($("#dhSheet").classList.contains("on")) renderSection("hourly");
  renderAvy(); updateSeasonSummary(); trimKey(); hourRibbon(); sinceLine();
  if((location.hash||'')==='#maps') initBigMap();
}

function winSegHTML(){ return `<div class="seg sm" data-winseg>${[3,5,10].map(w=>`<button data-w="${w}" class="${S.win===w?"on":""}">${w}d</button>`).join("")}</div>`; }
function wireWinSeg(el, again){ el.querySelectorAll("[data-winseg] button").forEach(b=>b.onclick=()=>{ S.win=+b.dataset.w; store.set("win",S.win); again(); }); }

function renderSection(id){
  const {C, SIM, e} = S.ctx, el = $("#sb-"+id); if(!el) return;
  if(id==="hourly"){ renderDetailedHourly(C, SIM, el); }
  if(id==="wax"){ let tab = store.get("waxTab","box"); if(tab==="plan") tab = "box";   // today's wax lives in Right Now; this is your box and log
    el.innerHTML = `<div class="seg" id="waxTabs" style="margin-bottom:12px">${[["box","My wax box"],["log","Log"]].map(([k,l])=>`<button data-t="${k}" class="${tab===k?"on":""}">${l}</button>`).join("")}</div><div id="waxPane"></div>`;
    el.querySelectorAll("#waxTabs button").forEach(b=>b.onclick=()=>{ store.set("waxTab", b.dataset.t); renderSection("wax"); });
    const pane = $("#waxPane");
    if(tab==="plan"){ const k = fromKit(C.cons[C.nowIdx], SIM[C.nowIdx]); pane.innerHTML = (k && (k.glide||k.kick)? `<div class="callout" style="margin:0 0 12px">${ico(ICONS.tool)} <b>From your box right now (estimate):</b> ${[k.glide? k.glide.name+" (glide)" : "", k.kick? k.kick.name+" ("+k.kick.type+")" : ""].filter(Boolean).join(" + ")}</div>` : "") + `<div id="waxList"></div>`; renderWax(C, SIM); }
    else if(tab==="box") renderWaxBox(pane); else renderWaxLog(pane); }
  if(id==="models"){
    ["daily","accum","prob"].forEach(k=>{ if(S.charts[k]){ S.charts[k].destroy(); delete S.charts[k]; } });
    el.innerHTML = `<h3 style="margin-top:0">Model by model${tipI("models")}</h3><div class="muted" style="margin-bottom:8px">Daily snow at ${fmtEl(e)}. Untick a model to leave it out.</div><div class="tablewrap"><table id="mTable"></table></div><div class="modelstatus" id="mStatus"></div>
      <h3>Running total${tipI("accum")}</h3><div class="muted" style="margin-bottom:8px" id="accumSay">Snow adding up day by day.</div><div class="chartbox"><canvas id="cAccum"></canvas></div>
      <div class="card-h" style="margin-top:16px"><h3 style="margin:0">Chance of snow${tipI("chance")}</h3>${winSegHTML()}</div><div class="probgrid" id="probs"></div><div class="chartbox" style="height:170px;margin-top:12px"><canvas id="cProb"></canvas></div>`;
    el.insertAdjacentHTML("beforeend", learnedHTML());
    renderModelTable(C); renderAccum(C); renderProbs(C); wireWinSeg(el, ()=>renderSection("models"));
    const lt=$("#learnTog"); if(lt) lt.onchange=()=>{ S.learnOn=lt.checked; store.set("learnOn",S.learnOn); render(); }; }
  if(id==="elev"){
    ["elev","sl"].forEach(k=>{ if(S.charts[k]){ S.charts[k].destroy(); delete S.charts[k]; } });
    el.innerHTML = `<div class="card-h"><h3 style="margin:0">Snow by height${tipI("elevchart")}</h3>${winSegHTML()}</div><p class="sl-say" id="elevSay"></p><div class="chartbox tall"><canvas id="cElev"></canvas></div>
      <div class="sl-h"><h3>Snow level${tipI("snowlevel")}</h3><div class="seg sm" id="slDays">${[3,5,7].map(d=>`<button data-d="${d}" class="${(S.slDays||5)===d?"on":""}">${d} days</button>`).join("")}</div></div>
      <p class="sl-say" id="slSay"></p>
      <div class="chartbox sl-box"><canvas id="cSL"></canvas></div>
      <div class="legend sl-leg"><span><i class="ln"></i> each weather model</span><span><i class="ln thick"></i> Snowline blend</span><span><i class="dot" style="background:${tk("glacier")}"></i>Snow</span><span><i class="dot" style="background:${tk("quality-epic")}"></i>Mix</span><span><i class="dot" style="background:${tk("quality-good")}"></i>Rain</span></div>`;
    renderElevChart(C); renderSL(C); wireWinSeg(el, ()=>renderSection("elev"));
    el.querySelectorAll("#slDays button").forEach(b=>b.onclick=()=>{ S.slDays = +b.dataset.d; el.querySelectorAll("#slDays button").forEach(x=>x.classList.toggle("on", x===b)); renderSL(S.ctx.C); }); }
  if(id==="outlook"){ el.innerHTML = `<div id="lrWeeks"></div><div id="seasonPanel"></div><div id="lrMonths"></div>`; renderSeason(C); ensureSeason(); renderOutlook(); }
  if(id==="avy"){ renderAvy(); }
}

/* ---------- Right Now ---------- */
const LIVE_STN = { "Mt. Bachelor, OR": {id:"MOONM", name:"Moon Mountain", ft:7450}, "Mt. Bachelor Nordic Center, OR": {id:"OD131", name:"Century Dr", ft:6424} };
const LIVE_C = {};
// Live temperatures feed the forecast itself. Each station's readings are compared with Snowline's forecast at that
// station's own height, hour by hour; the difference corrects Snowline's temperatures for those hours (fading out over
// the next 6). Everything downstream (Right Now, the hourly strip, and the snow surface model: melt, refreeze, corn,
// wet snow) then works from what the mountain actually did, not only what the models expected.
const BACH_FT = {"Northwest":8060, "Pine Marten":7730, "Cloudchaser":7500, "Sunrise":7250, "Snow plot":6300};   // station heights (lift tops; snow plot near West Village)
S.liveT = {};
function setLiveT(name, pts){ try{
  const C = S.ctx?.C; if(!C || S.loc?.name !== name) return; const ix = idxOf(C), acc = {}, eFt = (S.ctx.e ?? bandElev())*FT;
  // Each station is compared with the forecast at its own height, then weighted by how close that height is to the one
  // you're looking at: a warm base station barely moves the summit. Readings more than 3 h old don't count.
  const cutoff = C.time[Math.max(0, C.nowIdx - 3)];
  for(const p of pts){ if(!isNum(p.ft)) continue; const R = cAt(p.ft), w = Math.exp(-Math.pow((p.ft - eFt)/1500, 2));
    for(const [k, t] of p.h || []){ const i = ix.get(k), f = i==null? null : R.cons[i]?.Te; if(isNum(t) && isNum(f) && w > 0.05) ((acc[k] ||= {s:0, w:0, raw:[]})).s += (t - f)*w, acc[k].w += w, acc[k].raw.push([t, f]); } }
  const ks = Object.keys(acc).sort(); if(!ks.length || ks.at(-1) < cutoff) { if(S.liveT[name]){ delete S.liveT[name]; render(); } return; }
  // Reach: how well the stations cover this height (1 when one sits right at it, toward 0 when they're all far away)
  const reach = k => Math.min(1, acc[k].w / Math.max(1, acc[k].raw.length) * 1.2);
  const raw = {}; for(const k of ks) raw[k] = (acc[k].s / acc[k].w) * reach(k);
  // one odd hour can't swing it: each hour uses the middle of itself and its neighbours, capped at 6°C (~11°F)
  const bias = {}; ks.forEach((k, j) => { let win = [raw[ks[j-1]], raw[k], raw[ks[j+1]]].filter(isNum); if(win.length < 3) win = [raw[ks[j-2]], raw[ks[j-1]], raw[k]].filter(isNum); win.sort((a,b)=>a-b); bias[k] = Math.max(-6, Math.min(6, win[Math.floor(win.length/2)])); });
  const last = ks.at(-1), li = ix.get(last), bl = bias[last];
  S.liveRead = { [name]: { k: last, st: acc[last].raw.map(x => x[0]), fc: acc[last].raw.map(x => x[1]) } };
  for(let j=1; j<=6; j++){ const t = C.time[li+j]; if(t) bias[t] = bl*(1 - j/6); }                       // fade forward
  if(ks.length === 1) for(let j=1; j<6; j++){ const t = C.time[li-j]; if(t) bias[t] = bl*(1 - j/6); }   // one reading only: fade back too
  if(Math.max(...Object.values(bias).map(Math.abs)) < 0.6) { if(S.liveT[name]){ delete S.liveT[name]; render(); } return; }   // forecast already close
  const sig = Object.entries(bias).map(([k,v])=>k.slice(5)+Math.round(v*5)).join();
  if(S.liveT[name]?.sig === sig) return;
  S.liveT[name] = {sig, bias, now: bias[C.time[C.nowIdx]]}; render();
}catch(e){} }
// the forecast with live corrections applied (a copy; the raw forecast stays untouched for comparisons)
function liveAdj(C, name){ const L = S.liveT[name]; if(!L) return C;
  // warmer/colder than forecast also means a higher/lower snow level (standard lapse rate, ~6.5°C per km), so the two never disagree
  const cons = C.cons.map((c, i) => { const b = L.bias[C.time[i]]; return c && b? {...c, Te: c.Te + b, ...(isNum(c.sl)? {sl: Math.max(0, c.sl + Math.max(-1500, Math.min(1500, b/0.0065)))} : {})} : c; });
  // the daily highs/lows for the days those hours belong to are recomputed too, so the Daily list agrees with Right Now
  const dayIdx = new Map(C.days.map((d,k)=>[d,k])), touched = new Set();
  C.time.forEach((t,i) => { if(L.bias[t]){ const k = dayIdx.get(periodOf(t)[0]); if(k!=null) touched.add(k); } });
  const consDays = C.consDays.map((cd,k) => touched.has(k)? {...cd, tmax:-99, tmin:99, tmaxD:null, tminN:null} : cd);
  C.time.forEach((t,i) => { const c = cons[i]; if(!c || !isNum(c.Te)) return; const [d,part] = periodOf(t), k = dayIdx.get(d); if(k==null || !touched.has(k)) return; const cd = consDays[k];
    if(i < C.nowIdx){ if(part==="day") cd.tmaxD = cd.tmaxD==null? c.Te : Math.max(cd.tmaxD, c.Te); return; }
    if(part==="day") cd.tmaxD = cd.tmaxD==null? c.Te : Math.max(cd.tmaxD, c.Te); else cd.tminN = cd.tminN==null? c.Te : Math.min(cd.tminN, c.Te);
    cd.tmax = Math.max(cd.tmax, c.Te); cd.tmin = Math.min(cd.tmin, c.Te); });
  return {...C, cons, consDays}; }
/* Freezing-line chart: what a station measured over the last day, Snowline's forecast for that spot for the next 18 hours,
   the 32°F line, and rain or snow marked under each hour. Shown when temperatures are near freezing, which is exactly
   when people wonder why it isn't snowing (or when it will). */
document.addEventListener("click", e=>{ const b = e.target.closest?.(".tr-tg"); if(!b) return; S.trOpen = !S.trOpen; const t = b.closest(".tr"); t.classList.toggle("tr-min", !S.trOpen); b.setAttribute("aria-expanded", S.trOpen); b.querySelector(".tr-more").textContent = S.trOpen? "Hide chart" : "Chart ›"; });
function renderTrend(st){ try{
  const el = $("#rnTrend"), C0 = S.ctx?.C; if(!el || !C0 || !st?.hist?.length) return;
  const F = liveAdj(cAt(st.ft), S.loc?.name), ix = idxOf(F), now = C0.nowIdx;
  const meas = st.hist.map(([k,t]) => [ix.get(k), t]).filter(([i]) => i != null && i <= now && i > now - 26).sort((a,b)=>a[0]-b[0]);
  if(meas.length < 4){ el.innerHTML = ""; return; }
  // start the forecast from this station's latest reading, easing back to the forecast over 6 hours
  const [li, lt] = meas.at(-1), off0 = isNum(F.cons[li]?.Te)? lt - F.cons[li].Te : 0;
  const fut = []; for(let i = now; i <= now + 18; i++){ const c = F.cons[i]; if(c && isNum(c.Te)) fut.push([i, c.Te + off0*Math.max(0, 1 - (i - li)/6), c]); }
  if(fut.length < 6){ el.innerHTML = ""; return; }
  const all = [...meas.map(x=>x[1]), ...fut.map(x=>x[1])], lo = Math.min(...all), hi = Math.max(...all);
  if(lo > 4 || hi < -4){ el.innerHTML = ""; return; }                                   // nowhere near freezing: not the question people are asking
  const tNow = meas.at(-1)[1], fz = fut.find(x => (tNow > 0.3? x[1] <= 0 : x[1] > 0.5) && x[0] > now), clock = i => hl(+F.time[i].slice(11,13)).replace("a","am").replace("p","pm");
  const wetAfter = fz && fut.some(x => x[0] >= fz[0] && x[2].P > 0.1), wetBefore = fut.some(x => x[0] < (fz?.[0] ?? 1e9) && x[2].P > 0.1 && (x[2].frac ?? 1) < 0.5);
  // what falls is judged from the precipitation type (the same colors as the bars below), not the air temperature alone:
  // at 33–35°F wet snow is common
  const wetH = fut.filter(x => x[2].P > 0.1), snowH = wetH.filter(x => (x[2].frac ?? 1) >= 0.5).length, rainH = wetH.length - snowH;
  if(!wetH.length){ el.innerHTML = ""; return; }   // dry: the top card's "Tonight · Freezes" already says it
  const falls = !wetH.length? "" : rainH === 0? (tNow > 0.3? ": wet snow, not rain" : ": snow, not rain") : snowH === 0? ", so rain, not snow, here" : snowH >= rainH? ": mostly wet snow, some rain" : ": mostly rain, some wet snow";
  const head = tNow > 0.3? (fz? `Below freezing by ${clock(fz[0])}${wetBefore && wetAfter? ". Rain turns to snow." : wetAfter? ". Snow on the way." : "."}` : `${wetH.length? "Hovering above freezing" : "Stays above freezing"}${falls}.`)
                         : (fz? `Above freezing by ${clock(fz[0])}.` : `Staying below freezing${wetH.length? ": snow, not rain" : ""}.`);
  // drawing
  const W = 330, H = 126, padL = 30, padR = 6, top = 10, bot = 30, x0 = now - 24, x1 = now + 18;
  const yl = Math.min(lo, -1) - 1, yh = Math.max(hi, 1) + 1, X = i => padL + (i - x0) / (x1 - x0) * (W - padL - padR), Y = t => top + (yh - t) / (yh - yl) * (H - top - bot);
  const path = pts => pts.map(([i,t], k) => `${k? "L" : "M"}${X(i).toFixed(1)},${Y(t).toFixed(1)}`).join("");
  const futPts = [[meas.at(-1)[0], meas.at(-1)[1]], ...fut.filter(x=>x[0] > meas.at(-1)[0]).map(x=>[x[0], x[1]])];
  const bars = fut.filter(x => x[2].P > 0.05).map(([i,,c]) => { const snow = (c.frac ?? 1) >= 0.5; return `<rect x="${(X(i)-2.5).toFixed(1)}" y="${H-bot+3}" width="5" height="${Math.min(8, 3 + c.P*5).toFixed(1)}" rx="1.5" fill="${snow? tk("glacier") : tk("quality-good")}"/>`; }).join("");
  const yTicks = [...new Set([0, Math.round(yl+1), Math.round(yh-1)])].filter(t => t >= yl && t <= yh && (t===0 || Math.abs(t) >= 2)).map(t => `<text x="${padL-5}" y="${(Y(t)+3.5).toFixed(1)}" text-anchor="end" class="tr-ax">${fmtT(t)}</text>`).join("");
  const xT = [[now-24, "−24h"], [now-12, "−12h"], [now, "Now"], [now+12, "+12h"]].map(([i,l]) => `<text x="${X(i).toFixed(1)}" y="${H-3}" text-anchor="middle" class="tr-ax${i===now? " tr-now" : ""}">${l}</text>`).join("");
  el.innerHTML = `<div class="tr ${S.trOpen? "" : "tr-min"}"><button class="tr-h tr-tg" type="button" aria-expanded="${!!S.trOpen}"><b>${head}</b><small>${esc(st.label)} · ${st.ft.toLocaleString()} ft<span class="tr-more">${S.trOpen? "Hide chart" : "Chart ›"}</span></small></button>
    <svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Temperature: measured past day and forecast next 18 hours">
      <rect x="${padL}" y="${Y(0).toFixed(1)}" width="${W-padL-padR}" height="${(H-bot-Y(0)).toFixed(1)}" fill="${tka("glacier",0.06)}"/>
      <line x1="${padL}" x2="${W-padR}" y1="${Y(0).toFixed(1)}" y2="${Y(0).toFixed(1)}" stroke="${tk("glacier")}" stroke-dasharray="3 3" stroke-width="1"/>
      <line x1="${X(now).toFixed(1)}" x2="${X(now).toFixed(1)}" y1="${top}" y2="${H-bot}" stroke="${tk("line-strong")}" stroke-width="1"/>
      <path d="${path(meas)}" fill="none" stroke="${tk("text")}" stroke-width="2" stroke-linejoin="round"/>
      <path d="${path(futPts)}" fill="none" stroke="${tk("text")}" stroke-width="2" stroke-dasharray="4 3" opacity=".75"/>
      <circle cx="${X(meas.at(-1)[0]).toFixed(1)}" cy="${Y(meas.at(-1)[1]).toFixed(1)}" r="3.5" fill="${tk("text")}"/>
      ${yTicks}${xT}${bars}</svg>
    <div class="tr-leg"><span><i class="tr-l"></i>Measured</span><span><i class="tr-l tr-d"></i>Forecast</span><span><i class="tr-b" style="background:${tk("glacier")}"></i>Snow</span><span><i class="tr-b" style="background:${tk("quality-good")}"></i>Rain</span></div></div>`;
}catch(e){} }
// Bachelor's snow plot: the hourly "West Village: Depth" reading from Bachelor's own weather feed
// (shown at mtbachelor.com/the-mountain/live-24-hour-weather/), shared by Mt. Bachelor and Bachelor Nordic.
const PLOT_FT = 6300;
function plotObs(){ const j = LIVE_C.bach?.j, P = j?.plot; if(!P || !/^Mt\. Bachelor/.test(S.loc?.name||"")) return null;
  const Q = j.pillow && Date.now() - j.pillow.at < 26*3600e3? j.pillow : null, cmp = Q?.cmp;   /* the comparison itself is fair at any age (same window at both sensors) */   // the OSU snow pillow (batches arrive hours late), compared over its own 24 h window
  // Two sensors a few hundred yards apart should read about the same; when they don't (wind drifting snow onto one,
  // ice on a sensor), neither number is trustworthy as "measured"
  const disagree = !!cmp?.disagree;
  return {name: "Bachelor's snow plot", at: P.at || j.at, new24: P.new24, new3: P.new3, depth: P.depthIn, elevFt: PLOT_FT, tC: (j.lifts||[]).find(x=>x.name==="Snow plot")?.tC, pillow: Q, cmp, disagree, confirmed: !!cmp?.agree && P.new24 >= 1 && Date.now() - Q.at <= 6*3600e3}; }   /* confirm today's 24 h only when the pillow's window covers 18+ of those hours */
// Mt. Bachelor's own morning report is the number of record: when today's is posted, its 24-hour snowfall is what
// Snowline shows everywhere (labeled as Bachelor's), ahead of the snow plot and any estimate
function bendMs(s){ const m = String(s||"").match(/^(\d{4})-(\d\d)-(\d\d)[ T](\d\d):(\d\d)/); if(!m) return NaN;
  const guess = Date.UTC(+m[1], m[2]-1, +m[3], +m[4] + 8, +m[5]);   // PST; checked against Bend's real offset below
  const h = +new Date(guess).toLocaleString("en-US", {timeZone:"America/Los_Angeles", hour:"numeric", hour12:false}) % 24;
  return guess - ((h - +m[4] + 24) % 24) * 3600e3; }
function reportFor(name){ const R = S.extras[name]?.groom?.report, today = new Date().toLocaleDateString("en-CA", {timeZone:"America/Los_Angeles"});
  if(!R || String(R.date||"").slice(0,10) !== today) return null;
  const ok = v => v !== null && v !== "" && v !== undefined && isNum(+v), h = ok(R.h24)? +R.h24 : null, o = ok(R.overnight)? +R.overnight : null;
  if(h === null && o === null) return null;
  return o !== null && (h === null || h < o)? {...R, h24: o} : R; }   // a 24-hour total can't be less than the overnight one
function resortObs(){ const name = S.loc?.name || ""; if(!/^Mt\. Bachelor/.test(name)) return null; const R = reportFor(name); if(!R) return null;
  const p = plotObs() || {};
  return {...p, name: "Mt. Bachelor's report", new24: +R.h24, at: bendMs(R.date), reported: true, elevFt: undefined, disagree: false, confirmed: false}; }
async function bachFeed(){ let o = LIVE_C.bach; if(o && Date.now() - o.at < 5*60e3) return o;
  o = LIVE_C.bach = {at: Date.now(), j: await api("/bachlive")};
  // belt and braces with the server: an impossible wind reading (km/h here) is dropped, never shown
  (o.j?.lifts||[]).forEach(x => { if(isNum(x.w) && x.w > 177) x.w = null; if(isNum(x.g) && (x.g > 225 || (isNum(x.w) && x.g > Math.max(3*x.w, x.w + 97)))) x.g = null; });
  if(o.j?.plot && /^Mt\. Bachelor/.test(S.loc?.name||"")){ if(S.ctx){ S.ctx.zc = {}; S.ctx.Cbase = S.ctx.Ctop = null; } render(); }          // first reading: redraw with the measured numbers
  return o; }
// The OSU snow pillow by the Nordic Center (via Synoptic): a second, independent snow measurement next to the snow plot
function pillowRow(J){ const Q = J?.pillow; if(!Q || !isNum(Q.at)) return "";   /* never hidden: an old reading shows with its time */
  const ago = Date.now() - Q.at, when = new Date(Q.at), asOf = ago > 75*60e3? ` · as of ${ago > 20*3600e3? when.toLocaleDateString([], {weekday:"short"}) + " " : ""}${when.toLocaleTimeString([], {hour:"numeric", minute: when.getMinutes()? "2-digit" : undefined})}` : "";
  // depths: the two sensors sit on different ground, so they differ; say it plainly rather than leave people guessing
  const pd = J.plot?.depthIn, dd = isNum(pd) && isNum(Q.depthIn) && Math.abs(pd - Q.depthIn) >= 1? `<small>Depth here ${fmtSnow(Q.depthIn,0)} vs ${fmtSnow(pd,0)} at the snow plot: different spots, different drifting. New snow is what's compared.</small>` : "";
  const cm = Q.cmp, agree = cm? (cm.disagree? false : cm.agree? true : null) : null;
  return `<div class="rn-live"><span class="np-live"></span><span${dd? ` title="${dd.replace(/<[^>]+>/g,"")}"` : ""}><b>Snow pillow</b>${isNum(Q.depthIn)? ` · ${fmtSnow(Q.depthIn,0)} deep` : ""}${Q.new24 >= 1? ` · <b style="color:${tk("precip-snow")}">+${fmtSnow(Q.new24,0)}</b> in 24 hr` : ""}${agree===true? ` <span style="color:${tk("quality-good")}">✓ matches the plot</span>` : agree===false? ` <span style="color:${tk("signal-warn")}">· plot measured ${fmtSnow(cm.plot,0)} over the same hours</span>` : ""}${isNum(Q.slr) && Q.new24 >= 2? ` · ${Q.slr >= 14? "light" : Q.slr < 9? "dense" : "average"} snow` : ""}</span><small>OSU · ${PILLOW_FT.toLocaleString()} ft${asOf} · <a href="https://synopticdata.com" target="_blank" rel="noopener">Synoptic</a></small></div>`; }
const PILLOW_FT = 6375;
// An inversion, measured: the summit station reading warmer than the base (West Village snow plot). Fresh readings only,
// and at least 2°F apart so sensor noise never trips it. Bend is often fogged in when this happens.
function inversionNow(){ const L = LIVE_C.bach?.j?.lifts || [], now = Date.now(), ok = x => x && isNum(x.tC) && !(x.at && now - new Date(x.at) > 90*60e3);
  const top = L.find(x => x.name === "Summit"), base = L.find(x => x.name === "Snow plot");
  return ok(top) && ok(base) && top.tC - base.tC >= 1.1? {top: top.tC, base: base.tC} : null; }
function inversionTxt(v){ return `Warmer up top · ${fmtT(v.top)} summit, ${fmtT(v.base)} base`; }
async function loadBachLive(L0){
  try{
    const o = await bachFeed();
    const now = Date.now(), L = (o.j?.lifts || []).filter(x => isNum(x.tC) && !(x.at && now - new Date(x.at) > 3*3600e3));
    if(L.length < 2 || S.loc !== L0 || !$("#rnLive")) return false;
    const P = o.j?.plot; setLiveT(L0.name, L.map(x => ({ft: BACH_FT[x.name], h: x.hist?.length? x.hist : []})));
    if(P?.hrs?.length && $("#stormMini .sm-cd.now")) try{ renderStormMini(); }catch(e){}   // a live storm: now the plot can count what's fallen
    { const ef = (S.ctx?.e || 0)*FT, pick = L.filter(x => x.hist?.length >= 6 && BACH_FT[x.name]).sort((a,b)=>Math.abs(BACH_FT[a.name]-ef) - Math.abs(BACH_FT[b.name]-ef))[0];
      if(pick) renderTrend({label: pick.name, ft: BACH_FT[pick.name], hist: pick.hist}); }
    const t0 = L.map(x => x.at && new Date(x.at)).filter(d => d && !isNaN(d)).sort((a,b)=>b-a)[0];
    $("#rnLive").innerHTML = `<div class="lv"><details class="lv-f"${lvOpen()}><summary class="lv-h"><span class="np-live"></span><b>Live on the mountain</b><small${inversionNow()? ' class="lv-inv"' : ""}>${inversionNow()? inversionTxt(inversionNow()) : t0? "as of " + t0.toLocaleTimeString([], {hour:"numeric", minute: t0.getMinutes()? "2-digit" : undefined}) : "Mt. Bachelor"}</small></summary>
      ${L.map(x => { const big = isNum(x.g) && x.g >= 64; return `<div class="lv-r${big? " lv-hot" : ""}"><span>${esc(x.name)}${isNum(x.depthIn) && P && P.new24 >= 1? ` <small>${fmtSnow(x.depthIn, 0)} deep</small>` : ""}</span><b class="num">${fmtT(x.tC)}</b><span class="num">${isNum(x.depthIn) && !isNum(x.w)? (P && P.new24 >= 1? `+${fmtSnow(P.new24, 0)} <small>in 24 hr</small>` : `${fmtSnow(x.depthIn, 0)} <small>deep</small>`) : isNum(x.w)? `${isNum(x.dir)? `<i class="arr" style="transform:rotate(${x.dir+180}deg)">↑</i>` : ""}${fmtWind(x.w)}${isNum(x.g)? `<small> g${fmtWind(x.g)}</small>` : ""} <small>${windU()}</small>` : "—"}</span></div>`; }).join("")}
      ${pillowRow(o.j)}</details>
      ${P && P.new3 >= 1? `<div class="lv-n lv-sn">${ico(ICONS.snow,14)} Snow plot up ${fmtSnow(P.new3, 0)} in the last 3 hours. Piling up.</div>` : ""}
      ${(g => g? `<div class="lv-n">${ico(ICONS.wind)} Gusts to ${fmtWind(g.g)} ${windU()} at ${esc(g.name)}: wind holds are likely on upper lifts (estimate). <a href="https://www.mtbachelor.com/the-mountain/lift-trail-report/" target="_blank" rel="noopener">Lift status ›</a></div>` : "")(L.filter(x => isNum(x.g) && x.g >= 64).sort((a,b)=>b.g-a.g)[0])}</div>`; lvWire();
    return true;
  }catch(e){ return false; }
}
// Live stations sit folded under one line; the fold remembers how you left it
function lvOpen(){ return store.get("lvOpen", false)? " open" : ""; }
function lvWire(){ const d = $("#rnLive details.lv-f"); if(d) d.addEventListener("toggle", () => store.set("lvOpen", d.open)); }
async function loadLiveStn(){
  const el = $("#rnLive"), L0 = S.loc, st = LIVE_STN[L0?.name]; if(!el || !st) return;
  if(L0?.name === "Mt. Bachelor, OR" && await loadBachLive(L0)) return;
  const bf = /^Mt\. Bachelor/.test(L0?.name||"")? await bachFeed().catch(()=>null) : null;
  if(bf?.j?.plot?.hrs?.length && $("#stormMini .sm-cd.now") && !$("#stormMini .sm-live")) try{ renderStormMini(); }catch(e){}
  const plot = bf?.j?.lifts?.find(x => x.name==="Snow plot" && x.hist?.length), PJ = bf?.j?.plot;
  try{
    let o = LIVE_C[st.id]; if(!o || Date.now() - o.at > 10*60e3){
      const j = await fetch(`https://api.weather.gov/stations/${st.id}/observations?limit=36`, {headers:{Accept:"application/geo+json"}}).then(r=>r.json()).catch(()=>({}));   // NWS down: the Bachelor rows still show
      const ps = (j.features || (j.properties? [{properties: j.properties}] : [])).map(f => f.properties).filter(Boolean);
      o = LIVE_C[st.id] = {at: Date.now(), p: ps.find(q => isNum(q.temperature?.value)) || ps[0] || {}, ps}; }   // the newest report sometimes has a blank temperature: use the newest good one
    if(S.loc !== L0 || !$("#rnLive")) return; const p = o.p, age = (Date.now() - new Date(p.timestamp)) / 60e3, T = p.temperature?.value;
    const cdOK = isNum(T) && age < 120;
    const kmh = v => !v || !isNum(v.value)? null : /m_s/.test(v.unitCode||"")? v.value*3.6 : v.value;   // NWS sends km/h or m/s
    const w = kmh(p.windSpeed), g = kmh(p.windGust);
    { const hk = new Intl.DateTimeFormat("sv-SE", {timeZone:"America/Los_Angeles", year:"numeric", month:"2-digit", day:"2-digit", hour:"2-digit", hourCycle:"h23"}), seen = new Set(), h = [];
      for(const q of o.ps || [p]){ const t = q.temperature?.value; if(!isNum(t) || !q.timestamp) continue; const k = hk.format(new Date(q.timestamp)).replace(" ", "T") + ":00"; if(seen.has(k)) continue; seen.add(k); h.push([k, t]); }
      // the snow plot is Bachelor's West Village station, so it leads; Century Dr fills in wind
      setLiveT(L0.name, [...(cdOK? [{ft: st.ft, h}] : []), ...(plot? [{ft: PLOT_FT, h: plot.hist}] : [])]);
      if(cdOK || plot) renderTrend(plot && plot.hist.length >= 6? {label: "West Village snow plot", ft: PLOT_FT, hist: plot.hist} : {label: st.name, ft: st.ft, hist: h}); }
    const plotRow = plot && isNum(plot.tC)? `<div class="rn-live"><span class="np-live"></span><span><b>West Village ${fmtT(plot.tC)}</b>${isNum(PJ?.depthIn)? ` · ${fmtSnow(PJ.depthIn,0)} deep` : ""}${PJ?.new24 >= 1? ` · <b style="color:${tk("precip-snow")}">+${fmtSnow(PJ.new24,0)}</b> in 24 hr` : ""}</span><small>${PLOT_FT.toLocaleString()} ft · <a href="https://www.mtbachelor.com/the-mountain/live-24-hour-weather/" target="_blank" rel="noopener">Mt. Bachelor</a></small></div>` : "";
    if(!cdOK && !plotRow && !PJ) return;
    const inv = /^Mt\. Bachelor/.test(S.loc?.name||"") && inversionNow();
    const lvSum = inv? inversionTxt(inv) : plot && isNum(plot.tC)? `West Village ${fmtT(plot.tC)}${PJ?.new24 >= 1? ` · +${fmtSnow(PJ.new24,0)} new` : ""}` : cdOK? `${esc(st.name)} ${fmtT(T)}` : "";
    $("#rnLive").innerHTML = `<div class="lv"><details class="lv-f"${lvOpen()}><summary class="lv-h"><span class="np-live"></span><b>Live on the mountain</b><small${inv? ' class="lv-inv"' : ""}>${lvSum}</small></summary>` + plotRow + pillowRow(bf?.j) + (!cdOK? "" : `<div class="rn-live"><span class="np-live"></span><span><b>${plotRow? "Century Dr " : "Measured "}${fmtT(T)}</b>${isNum(w)? ` · wind ${fmtWind(w)}${isNum(g)? `, gusts ${fmtWind(g)}` : ""} ${windU()}` : ""}</span><small>${plotRow? "" : st.name + " · "}${st.ft.toLocaleString()} ft · ${age < 2? "just now" : Math.round(age) + " min ago"} · <a href="https://www.weather.gov/wrh/timeseries?site=${st.id}" target="_blank" rel="noopener">NWS</a></small></div>`) + `</details></div>`; lvWire();
  }catch(e){}
}
function renderRightNow(C, SIM, e){
  const now = SIM[C.nowIdx], c = C.cons[C.nowIdx]; const el = $("#nowCard"); if(!now || !c){ el.remove(); return; }
  const hr = +C.time[C.nowIdx].slice(11,13), sc = scoreOf(now);
  const t = todayStr(); const ts = daySummary(C,SIM,t) || daySummary(C,SIM,dateAdd(t,1)); const tsDay = daySummary(C,SIM,t)? "today" : "tomorrow";
  const lh = liftHold(c.RW, c.G); const W = !isAlp() ? wax(now, c) : null;
  el.innerHTML = `<div class="card-h" style="margin-bottom:8px"><h2>Right Now</h2><span class="muted rn-src">forecast for this hour</span></div>
    <div class="rn">
      <div class="rn-a">${wxIcon(c, hr, 34)}<div><div class="rn-t num">${fmtT(c.Te)}<small>${imp()?"F":"C"}</small></div><div class="muted">${SKY_TEXT[skyKind(c)]}</div><div class="muted">Feels like ${fmtT(now.feels)}</div></div></div>
      <div class="rn-b"><div class="rn-w num"><span class="arr" style="transform:rotate(${(c.WD||0)+180}deg)">↑</span>${fmtWind(c.W)} <small>${windU()}</small></div><div class="muted">${compass(c.WD)} gusts to ${fmtWind(c.G)}</div></div>
    </div>
    <div class="kv kv-now">
      ${W? `${S.mode==="classic"? `<div><div class="l">Kick wax · estimate</div><div class="v">${W.kick}</div></div>` : ""}<div><div class="l">Glide wax · estimate</div><div class="v">${W.glide.replace(/\s*\((.*)\)$/, '<small class="wx-r">$1</small>')}</div></div>${S.mode==="classic"? "" : `<div><div class="l">Tracks</div><div class="v" style="color:${speedColor(W.speed)}">${W.speed}</div></div>`}` : ""}
      ${S.mode==="alpine" && isBach()? "" : S.mode==="alpine"? `<div><div class="l">Lift wind · estimate${tipI("lifts")}</div><div class="v"><span class="badge b-${lh.k}">${lh.label}</span> <span class="muted" style="white-space:nowrap">ridge ${fmtWind(c.RW)} ${windU()}</span></div></div>` : S.mode==="bc"? `<div><div class="l">Ridgetop wind</div><div class="v">${fmtWind(c.RW)} ${windU()} ${compass(c.WD)}</div></div>` : ""}

    </div>
${S.glanceHTML || ""}<div id="rnTrend"></div><div id="rnLive"></div>
    ${(()=>{ const more = [
      `${(()=>{ const an = aspectNote(C, todayStr()) || aspectNote(C, dateAdd(todayStr(),1)); return an? `<div class="full"><div class="l">${byMode("Slopes","Sun vs. shade")} ${aspectNote(C, todayStr())? "today":"tomorrow"}</div><div class="v">${ico(ICONS.sun)} ${an.line}</div></div>` : ""; })()}`,
      `${!isAlp()? (()=>{ const k = fromKit(c, now); return k && (k.glide||k.kick)? `<div class="full"><div class="l">From your wax box</div><div class="v">${ico(ICONS.tool)} ${[k.glide?.name, k.kick?.name].filter(Boolean).join(" + ")}</div></div>` : ""; })() : ""}`,
      `${!isAlp()? (()=>{ const sg = waxSuggest(c, now); return sg?.text? `<div class="full"><div class="l">Your wax log</div><div class="v">${ico(ICONS.spark)} ${sg.text}</div></div>` : ""; })() : ""}`].join("").trim(); return more? `<details class="more-today"><summary>More for today</summary><div class="kv">${more}</div></details>` : ""; })()}`;
  { const dh = (() => { try{ return driveHTML(); }catch(e){ return ""; } })(); if(dh) mAlertsAdd(dh, "road"); }   // the drive up: a compact banner under Snow Summary
  loadLiveStn();
}

/* ---------- Hourly strip ---------- */
function renderHourStrip(C, SIM){
  let h = "";
  for(let i=C.nowIdx; i<Math.min(C.time.length, C.nowIdx+48); i++){
    const c = C.cons[i]; if(!c) continue; const t = C.time[i], hr = +t.slice(11,13);
    const pp = C.pop.get(t); const pc = pp && pp[1] ? Math.round(100*pp[0]/pp[1]) : null; const ty = ptype(c);
    h += `<div class="hc">${(()=>{ const wet = c.P >= 0.1 || c.snow >= 0.02, k = !wet? "" : ty==="none"? "snow" : ty; const prev = C.cons[i-1], cross = prev && (c.P >= 0.1 || prev.P >= 0.1 || (pc ?? 0) >= 30) && isNum(prev.sl) && isNum(c.sl) && i > C.nowIdx && ((prev.sl <= S.loc.base/FT) !== (c.sl <= S.loc.base/FT));
      return `<div class="hc-b ${k}" ${k? `title="${k}"` : ""}></div>${cross? `<div class="hc-x">${c.sl > S.loc.base/FT? "rain line ↑" : "snow line ↓"}</div>` : ""}`; })()}<div class="hc-t">${i===C.nowIdx?"Now":hl(hr).replace("a","am").replace("p","pm")}</div><div class="hc-d">${i===C.nowIdx || hr===0? dow(t.slice(0,10)) : "&nbsp;"}</div>
      <div class="hc-p" style="border-color:${pc==null? "transparent" : pc>=20?PT[ty==="none"?"snow":ty]:tk("line")};color:${pc>=20?PT[ty==="none"?"snow":ty]:"var(--mute)"}">${pc==null? "&nbsp;" : pc+"%"}</div>
      <div class="hc-i" style="color:${ty==="none"?tk("text"):PT[ty]}">${wxIcon(c, hr, 24)}</div><div class="hc-v">${fmtT(c.Te)}</div>
      ${c.snow>=0.05? `<div class="hc-s">${fmtSnow(c.snow,1)}</div>`:`<div class="hc-s muted">&nbsp;</div>`}
      <div class="hc-w">${compass(c.WD)}${fmtWind(c.W)}</div>${(q => isNum(q)? `<div class="hc-q" style="color:${scoreColor(q)};background:${scoreColor(q)}1f">${q.toFixed(1)}</div>` : `<div class="hc-q off"></div>`)(null)}</div>`;
  }
  const hs = $("#hourStrip"); hs.innerHTML = h;
  // tap an hour for the short story: surface, score, what's falling, wind
  let det = $("#hourDet"); if(!det){ det = document.createElement("div"); det.id = "hourDet"; det.className = "hour-det"; hs.after(det); } det.innerHTML = ""; det.hidden = true;
  hs.onclick = e => { const cell = e.target.closest(".hc"); if(!cell) return; const k = [...hs.children].indexOf(cell), i = C.nowIdx + k, c = C.cons[i], sim = SIM?.[i]; if(!c) return;
    const was = cell.classList.contains("sel"); hs.querySelectorAll(".hc.sel").forEach(x => x.classList.remove("sel")); if(was){ det.hidden = true; return; } cell.classList.add("sel");
    const t = C.time[i], ty = ptype(c), q = sim? scoreOf(sim) : null;
    det.innerHTML = `<b>${i===C.nowIdx? "Now" : `${dow(t.slice(0,10))} ${hl(+t.slice(11,13)).replace("a","am").replace("p","pm")}`}</b>

      <span>${fmtT(c.Te)}, feels ${fmtT(windChill(c.Te, c.W))}</span>
      <span>${ty==="none" || c.P < 0.1? "Dry" : ty==="snow"? `Snow ${fmtSnow(c.snow, 1)}${isNum(c.slr)? ` (${Math.round(c.slr)}:1)` : ""}` : ty==="mix"? "Rain/snow mix" : "Rain"}</span>
      <span>Wind ${compass(c.WD)} ${fmtWind(c.W)}${isNum(c.G)? `, gusts ${fmtWind(c.G)}` : ""} ${windU()}</span>`;
    det.hidden = false; };
}

/* ---------- Daily list (day / night) ---------- */
function periodRange(C, k, part){
  const arr = C.ensDays.filter(m=>m.cnt[k]>0).map(m=> part==="day"? m.totD[k] : m.totN[k]);
  if(arr.length < 5) return null; const cd = C.consDays[k], r = ensScale(arr, cd? (part==="day"? cd.day : cd.night) : null);   // centered on Snowline's own number, like every other range
  return [pct(arr,.25)*r, pct(arr,.75)*r];
}
function rangeText(cons, r){
  let lo = r? r[0] : cons*0.7, hi = r? r[1] : cons*1.3; lo = Math.min(lo, cons); hi = Math.max(hi, cons);
  const L = Math.floor(snowNum(lo)), Hh = Math.max(L+1, Math.ceil(snowNum(hi)));
  if(snowNum(hi) < 0.5) return `0${imp()?'"':' cm'}`;
  return L <= 0? `up to ${Hh}${imp()?'"':' cm'}` : `${L}–${Hh}${imp()?'"':' cm'}`;   /* same wording as the rest of the app */
}
function renderDailyList(C, SIM){
  const rows = C.days.map((d,k)=>{
    const cd = C.consDays[k]; if(!cd.n) return "";
    const noon = at(C,SIM,d,13), mid = at(C,SIM,dateAdd(d,1),1);
    const x = k<15 ? daySummary(C,SIM,d) : null;
    const per = (part) => {
      const c = part==="day" ? noon?.c : mid?.c; const v = cd[part]; const hrs = [];
      // temp: high for day, low for night
      const T = part==="day" ? cd.tmaxD : cd.tminN;
      const ty = (()=>{ let s=0,r=0; const H = part==="day"? [6,18] : [18,30]; for(let h=H[0]; h<H[1]; h++){ const q = at(C,SIM, h<24? d : dateAdd(d,1), h%24); if(q?.c && q.c.P>0.05){ s+=q.c.P*(q.c.frac??1); r+=q.c.P*(1-(q.c.frac??1)); } } return s+r<0.3? "none" : r>s*1.5? "rain" : s>r*3? "snow" : "mix"; })();
      const rr = periodRange(C,k,part); const txt = rangeText(v, rr);
      const pctW = Math.min(100, Math.max(v>=0.05?6:0, snowNum(rr? Math.max(rr[1],v) : v)/(imp()?12:30)*100));
      const slrP = (()=>{ let a=0,w=0; const H = part==="day"? [6,18] : [18,30]; for(let h=H[0]; h<H[1]; h++){ const q = at(C,SIM, h<24? d : dateAdd(d,1), h%24); if(q?.c && q.c.snow>0.02){ a+=q.c.slr*q.c.snow; w+=q.c.snow; } } return w>0.1? Math.round(a/w)+":1" : "--"; })();
      return `<div class="dl-r ${part}"><span class="dl-tp num">${fmtT(T)}</span><span class="dl-ic" style="color:${ty==="none"?tk("text"):PT[ty]}">${c? wxIcon(c, part==="day"?13:1, 24) : ""}</span>
        <span class="dl-sc">${part==="day" && x? scoreChip(x.best.avg) : ""}</span><span class="dl-slr">${slrP}</span>
        <span class="dl-b"><i style="width:${pctW}%;background:${ty==="none"?tk("glacier"):PT[ty]}"></i><em>${txt}</em></span></div>`;
    };
    const one = (()=>{ const c = noon?.c; let s=0,r=0; for(let h=6; h<30; h++){ const q = at(C,SIM, h<24? d : dateAdd(d,1), h%24); if(q?.c && q.c.P>0.05){ s+=q.c.P*(q.c.frac??1); r+=q.c.P*(1-(q.c.frac??1)); } }
      const ty = s+r<0.3? "none" : r>s*1.5? "rain" : s>r*3? "snow" : "mix";
      const v = cd.day + cd.night, a = periodRange(C,k,"day"), b = periodRange(C,k,"night"), rr = a && b? [a[0]+b[0], a[1]+b[1]] : null, txt = rangeText(v, rr);
      const pctW = /^0(\.0)?["″ c]/.test(txt.trim())? 0 : Math.min(100, Math.max(6, snowNum(rr? Math.max(rr[1],v) : v)/(imp()?18:45)*100));
      return `<div class="dl-r one"><span class="dl-tp num">${fmtT(cd.tmaxD)}<small>${fmtT(cd.tminN)}</small></span><span class="dl-ic" style="color:${ty==="none"?tk("text"):PT[ty]}">${c? wxIcon(c, 13, 24) : ""}</span>
        <span class="dl-sc">${x? scoreChip(x.best.avg) : ""}</span>
        <span class="dl-b"><i style="width:${pctW}%;background:${ty==="none"?tk("glacier"):PT[ty]}"></i><em>${txt}</em></span></div>`; })();
    return `<div class="dl-day ${S.selDay===d?"sel":""} ${k>=7 && !S.allDays? "late":""}" data-d="${d}"><div class="dl-l"><b>${d===todayStr()?"Today":d===dateAdd(todayStr(),1)?"Tmrw":dow(d)}</b><span>${+d.slice(8,10)}</span>${S.bestDay===d?'<span class="star">★</span>':""}</div><div class="dl-p">${one}</div></div>
      <div class="dl-x" id="dx-${d}">${S.selDay===d? "" : ""}</div>`;
  }).join("");
  const nDays = C.days.filter((d,k)=>C.consDays[k].n).length;
  $("#dailyList").innerHTML = `<div class="dl-h"><span></span><span>High / low</span><span></span><span></span><span>Snow</span></div>` + rows
    + (nDays > 7? `<button class="link dl-all" id="dlAll">${S.allDays? "Show 7 days" : `Show all ${nDays} days`}</button>` : "");
  const da = $("#dlAll"); if(da) da.onclick = () => { S.allDays = !S.allDays; renderDailyList(C, SIM); if(!S.allDays) $("#dailyList").scrollIntoView({block:"nearest"}); };
  document.querySelectorAll("#dailyList .dl-day").forEach(r=>r.onclick=()=>{ const d=r.dataset.d; const was = S.selDay===d; S.selDay = was? null : d;
    document.querySelectorAll("#dailyList .dl-x").forEach(x=>x.innerHTML=""); document.querySelectorAll("#dailyList .dl-day").forEach(x=>x.classList.toggle("sel", x.dataset.d===S.selDay));
    if(!was) renderDayDetail(C, SIM, $("#dx-"+d)); });
  if(S.selDay && $("#dx-"+S.selDay)) renderDayDetail(C, SIM, $("#dx-"+S.selDay));
}

/* Snow level in places people know: "Snow down to West Village · rain at Bend" (from the day's average snow level). */
const SL_MARKS = {
  "Mt. Bachelor, OR": [["the summit", 2763], ["Pine Marten", 2380], ["West Village", 1920], ["Sunrise", 1740]],
  "Mt. Bachelor Nordic Center, OR": [["West Village", 1920], ["Meissner", 1630], ["Bend", 1104]],
  "Meissner Nordic (Bend), OR": [["West Village", 1920], ["Meissner", 1630], ["Bend", 1104]],
};
function slPlaces(slM, name = S.loc?.name){
  const M = SL_MARKS[name]; if(!M || !isNum(slM)) return "";
  const snow = M.filter(m => m[1] >= slM + 100), mix = M.filter(m => Math.abs(m[1] - slM) < 100), rain = M.filter(m => m[1] <= slM - 100);
  if(!snow.length && !mix.length) return `Rain even at ${M[0][0]}`;
  const parts = [snow.length? (rain.length || mix.length? `Snow down to ${snow.at(-1)[0]}` : `Snow all the way to ${snow.at(-1)[0]}`) : ""];
  if(mix.length) parts.push(`wet snow or rain at ${mix.map(m=>m[0]).join(" & ")}`);
  if(rain.length) parts.push(`rain at ${rain[0][0]}`);
  return parts.filter(Boolean).join(" · ").replace(/^./, c => c.toUpperCase());
}
function renderDayDetail(C, SIM, el){
  const d = S.selDay; const k = C.days.indexOf(d); if(!el || !d || k<0) return;
  const cd = C.consDays[k], x = daySummary(C,SIM,d);
  const ratio = cd.slrW? cd.slrSum/cd.slrW : null, sl = cd.slN? cd.slSum/cd.slN : null;
  const conf = confidence(Object.keys(C.modelDays).filter(id=>S.enabled[id]).map(id=>{ const m=C.modelDays[id][k]; return m.n>=m.exp*0.75? m.day+m.night : null; }));
  const memb = C.ensDays.filter(m=>m.cnt[k]>0).map(m=>m.tot[k]);
  let mx=0,g=0; for(let h=9;h<=15;h++){ const q=at(C,SIM,d,h); if(q?.c){ mx=Math.max(mx,q.c.RW||0); g=Math.max(g,q.c.G||0);} } const lh = liftHold(mx,g);
  const w = !isAlp() ? (()=>{ const q=at(C,SIM,d,9); return q?.sim? wax(q.sim,q.c):null; })() : null;
  el.innerHTML = `<div class="daydetail"><div class="kv">
    <div><div class="l">Total · confidence</div><div class="v">${fmtSnow(cd.day+cd.night)} <span class="badge b-${conf.lvl}">${conf.label}</span></div></div>
    <div><div class="l">Odds of 6"+</div><div class="v">${memb.length? Math.round(100*memb.filter(v=>v>=6).length/memb.length)+"%" : "—"}</div></div>
    <div><div class="l">Quality</div><div class="v">${ratio? `${ratio>=15?"Light & fluffy":ratio>=11?"Average":"Heavy & dense"} <small class="muted">${Math.round(ratio)}:1</small>${tipI("ratio")}` : "—"}</div></div>
    <div><div class="l">Max gust</div><div class="v">${fmtWind(cd.gmax)} ${windU()}</div></div>
    ${S.mode==="alpine"? (closedOn(d)? "" : `<div><div class="l">Lift wind · estimate${tipI("lifts")}</div><div class="v"><span class="badge b-${lh.k}">${lh.label}</span></div></div>`) : S.mode==="bc"? `<div><div class="l">Snow level</div><div class="v">${fmtEl(c.sl)}</div></div>` : `<div><div class="l">Tracks</div><div class="v" style="color:${w?speedColor(w.speed):""}">${w? w.speed : "—"}</div></div>`}
    ${x? `<div class="full"><div class="l">Likely best window · forecast</div><div class="v"><b>${hl(x.best.from)}–${hl(x.best.to)}</b> · ${x.best.sim.light.icon} ${x.best.sim.light.label}</div></div>`:""}
    ${(()=>{ const wet = (cd.day + cd.night) >= 0.1 || (cd.rain||0) >= 1, sp = wet && isNum(sl)? slPlaces(sl) : ""; return sp? `<div class="full"><div class="l">Snow level today · average ~${fmtEl(sl)}</div><div class="v">${sp}</div></div>` : ""; })()}
    ${(()=>{ const an=aspectNote(C,d); return an? `<div class="full"><div class="l">${byMode("Slope aspects","Sun vs. shade")}</div><div class="v">${an.line}</div></div>` : ""; })()}
    ${w? `<div class="full"><div class="l">Wax estimate, 9am</div><div class="v">Glide: ${w.glide}${S.mode==="classic"?`<br>Kick: ${w.kick}`:""}</div></div>`:""}
  </div>${hourlyChartHTML(C, SIM, d)}</div>`;
  wireHourlyChart(C, SIM, el);
}

/* ---------- Detailed hourly table ---------- */
function renderDetailedHourly(C, SIM, el){
  const end = Math.min(C.time.length, C.nowIdx + 24*5); const cols = [];
  for(let i=C.nowIdx;i<end;i++){ if(C.cons[i] && SIM[i]) cols.push(i); }
  const days = [...new Set(cols.map(i=>C.time[i].slice(0,10)))];
  // nothing falling reads as a quiet dot, so the hours that do have snow jump out
  const cell = (i, txt) => { if(/^(0(\.0+)?%?|--|—)$/.test(String(txt))) return `<td class="z">·</td>`; const ty = ptype(C.cons[i]); return `<td style="color:${ty==="none"?"var(--text)":PT[ty]}">${txt}</td>`; };
  const ROWS = [
    ["Why", i => hrWhy(C.cons[i], (C.cons[i].snow||0)*3, (C.cons[i].P||0)*3, true) || "—"],
    ["Precip chance", i=>{ const pp=C.pop.get(C.time[i]); return pp&&pp[1]? Math.round(100*pp[0]/pp[1])+"%" : "—"; }],
    [`Precipitation ${imp()?"in":"mm"}`, i=>{ const p=C.cons[i].P; return imp()? (p/25.4).toFixed(2) : p.toFixed(1); }],
    [`Snowfall ${imp()?"in":"cm"}`, i=>{ const v=C.cons[i].snow; return imp()? v.toFixed(2) : (v*2.54).toFixed(1); }],
    ["Snow ratio", i=> C.cons[i].snow>0.01 ? Math.round(C.cons[i].slr)+":1" : "--"],
    [`Snow level ${imp()?"ft":"m"}`, i=>{ const sl=Math.max(0,C.cons[i].sl); return imp()? (Math.round(sl*FT/100)*100).toLocaleString() : Math.round(sl/10)*10; }],
    ["Weather", i=> wxIcon(C.cons[i], +C.time[i].slice(11,13), 20)],
    [`Temperature °${imp()?"F":"C"}`, i=> fmtT(C.cons[i].Te).replace("°","")],
    [`Feels like °${imp()?"F":"C"}`, i=> fmtT(SIM[i].feels).replace("°","")],
    ["Humidity %", i=> isNum(C.cons[i].RH)? Math.round(C.cons[i].RH) : "—"],
    [`Wind ${windU()}`, i=> compass(C.cons[i].WD)+fmtWind(C.cons[i].W)],
    [`Gust ${windU()}`, i=> fmtWind(C.cons[i].G)],
    ["Cloud cover %", i=> isNum(C.cons[i].CC)? Math.round(C.cons[i].CC) : "—"],
  ];
  el.innerHTML = `<div class="jump"><span class="muted">Jump to:</span>${days.map((d,j)=>`<button data-j="${d}">${j===0?"Now":dow(d)}</button>`).join("")}</div>
    <div class="dh" id="dhWrap"><table><thead><tr><th class="m"></th>${cols.map(i=>{ const t=C.time[i], hr=+t.slice(11,13); return `<th data-day="${t.slice(0,10)}" data-hr="${hr}">${hl(hr).replace("a","am").replace("p","pm")}<br><span>${dow(t.slice(0,10))}</span></th>`; }).join("")}</tr></thead>
    <tbody>${ROWS.map(([lab,f])=>`<tr><td class="m">${lab}</td>${cols.map(i=>lab==="Weather"||lab.endsWith("score")||lab==="Surface"? `<td>${f(i)}</td>` : cell(i, f(i))).join("")}</tr>`).join("")}</tbody></table></div>
    <div class="legend"><span class="muted">Precip type:</span><span><i class="dot" style="background:${PT.snow}"></i> Snow</span><span><i class="dot" style="background:${PT.mix}"></i> Snow/rain</span><span><i class="dot" style="background:${PT.rain}"></i> Rain</span><span><i class="dot" style="background:${PT.none}"></i> None</span></div>`;
  el.querySelectorAll(".jump button").forEach(b=>b.onclick=()=>{ const wrap=$("#dhWrap"); const th = b.dataset.j===days[0] ? wrap.querySelector("th[data-day]") : (wrap.querySelector(`th[data-day="${b.dataset.j}"][data-hr="6"]`) || wrap.querySelector(`th[data-day="${b.dataset.j}"]`)); if(th) wrap.scrollTo({left: th.offsetLeft - wrap.querySelector("th.m").offsetWidth, behavior:"smooth"}); });
}

function renderWax(C, SIM){
  const el = $("#waxList"); if(!el) return;
  el.innerHTML = C.days.slice(0,4).map(d=>{
    const rows = [9,14].map(hh=>{ const x=at(C,SIM,d,hh); if(!x || x.i < C.nowIdx || !x.sim) return ""; const w=wax(x.sim,x.c);
      return `<div class="waxrow"><div class="t">${hl(hh)}</div><div>${fmtT(x.c.Te)} · <b style="color:${speedColor(w.speed)}">${w.speed}</b><br><span class="muted">Glide</span> ${w.glide}, ${w.structure}${S.mode==="classic"?`<br><span class="muted">Kick</span> ${w.kick}`:""}</div></div>`; }).join("");
    return rows? `<div class="waxday"><div class="hd"><b>${dayLabel(d)}</b></div>${rows}</div>` : "";
  }).join("") + `<div class="muted">Estimates. Test on the snow.</div>`;
}

function updateSeasonSummary(){
  const el = $("#sv-outlook"); if(!el) return;
  if(!S.season || S.season.loc!==S.loc){ el.textContent = "Weeks 1–5 · season · 6 months"; return; }
  const Z = seasonCalc(bandElev()); if(!Z){ el.textContent=""; return; }
  el.textContent = `${fmtSnow(Z.toDate,0)} so far${isNum(Z.pctNormal)? " · "+Z.pctNormal+"% of normal":""}`;
}

/* ---------- Favorites ---------- */
const SHORT_NAMES = {"Mt. Bachelor, OR":"Mt. Bachelor","Mt. Bachelor Nordic Center, OR":"Bachelor Nordic","Meissner Nordic (Bend), OR":"Meissner","Elk Lake Resort (Nordic), OR":"Elk Lake","Dutchman Flat Sno-Park, OR":"Dutchman Flat","Swampy Lakes Sno-Park, OR":"Swampy Lakes","Wanoga Sno-Park, OR":"Wanoga","Santiam Pass Sno-Park, OR":"Santiam Pass"};
function dispName(n){ return SHORT_NAMES[n] || String(n||"").replace(/,\s*[A-Z]{2}$/,""); }
const DEFAULT_FAVS = ["Mt. Bachelor, OR","Mt. Bachelor Nordic Center, OR","Meissner Nordic (Bend), OR","Hoodoo, OR"];
let bestFav = null;
// One chart, every favorite: running snow total for the week, so "where's the most snow?" is answered at a glance
function favCompareHTML(list, byName){
  const pal = [tk("precip-snow"),tk("quality-epic"),tk("quality-good"),tk("signal-warn"),tk("quality-poor"),tk("quality-great"),tk("signal-warn"),tk("text")], N = 7;
  const rows = list.map(sp => { const r0 = byName.get(sp.name), fc = store.get("fc:" + sp.name, null), own = fc?.full && Date.now() - fc.t < 3*3600e3;
      const v = own? fc.full.vals : r0?.days15; if(!v || v.length < N) return null; let a = 0; return {sp, cum: v.slice(0,N).map(x => a += (x||0))}; })
    .filter(Boolean).map((r,i) => ({...r, c: pal[i % pal.length]}));
  if(rows.length < 2 || Math.max(...rows.map(r => r.cum.at(-1))) < 1) return "";
  const W = 330, H = 120, L = 8, R = 44, T0 = 8, B = 20, mx = Math.max(1, ...rows.map(r => r.cum.at(-1)));
  const X = i => L + i*(W-L-R)/(N-1), Y = v => T0 + (1 - v/mx)*(H-T0-B);
  const days = Array.from({length:N}, (_,i) => dateAdd(todayStr(), i));
  // end labels, nudged apart so they don't overlap
  const ends = rows.map(r => ({r, y: Y(r.cum.at(-1))})).sort((a,b) => a.y - b.y); for(let i=1;i<ends.length;i++) if(ends[i].y - ends[i-1].y < 11) ends[i].y = ends[i-1].y + 11;
  const rank = [...rows].sort((a,b) => b.cum.at(-1) - a.cum.at(-1)), sn = sp => esc(dispName(sp.name)), u = v => fmtSnow(v, v < 1? 1 : 0);
  const say = rank[0].cum.at(-1) - rank.at(-1).cum.at(-1) < 1? `About the same everywhere: around ${u(rank[0].cum.at(-1))} this week.`
    : rank[0].cum.at(-1) - rank[1].cum.at(-1) < 1? `About even this week: ${sn(rank[0].sp)} ${u(rank[0].cum.at(-1))}, ${sn(rank[1].sp)} ${u(rank[1].cum.at(-1))}.`
    : `Most snow this week: <b>${sn(rank[0].sp)}</b> with ${u(rank[0].cum.at(-1))}, then ${sn(rank[1].sp)} ${u(rank[1].cum.at(-1))}.`;
  return `<div class="card fcmp"><div class="card-h"><h2>Where's the snow?</h2><span class="muted">next 7 days</span></div><p class="sl-say" style="margin:2px 0 8px">${say}</p>
    <svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Running snow total for each favorite over the next 7 days">
      ${days.map((d,i) => `<text x="${X(i).toFixed(1)}" y="${H-5}" text-anchor="${i? "middle" : "start"}" class="tr-ax">${i? dow(d).slice(0,2) : "Today"}</text>`).join("")}
      ${rows.map(r => `<path d="${r.cum.map((v,i)=>`${i?"L":"M"}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join("")}" fill="none" stroke="${r.c}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`).join("")}
      ${ends.map(e => `<text x="${W-R+5}" y="${(e.y+3.5).toFixed(1)}" class="tr-ax" style="fill:${e.r.c};font-weight:600">${u(e.r.cum.at(-1))}</text>`).join("")}
    </svg>
    <div class="tr-leg">${rows.map(r => `<span><i class="tr-l" style="border-color:${r.c}"></i>${sn(r.sp)}</span>`).join("")}</div></div>`;
}
// Favorites at a glance: one row per spot. Today's quality, the last 24 h (measured where Snowline has a sensor),
// snow today and tomorrow (the same 6am–6am numbers as each spot's bars), and a dot when it's snowing right now.
// One answer for "how much fell in the last 24 hours" everywhere in the app: the snow plot when it has a fresh
// reading (Bachelor and the Nordic Center), otherwise the model estimate, labeled as one
function last24For(name, model){ const R = /^Mt\. Bachelor/.test(name||"") && reportFor(name); if(R) return {v: +R.h24, meas: true, reported: true, at: bendMs(R.date)};
  const P = /^Mt\. Bachelor/.test(name||"") && LIVE_C.bach?.j?.plot; return P && isNum(P.new24)? {v: P.new24, meas: true, at: P.at} : {v: model, meas: false}; }
function favGlanceHTML(list, byName){
  const td = todayStr(), tm = dateAdd(td, 1);
  const rows = list.map(sp => {
    const fc = store.get("fc:" + sp.name, null), own = fc?.full && Date.now() - fc.t < 3*3600e3, r0 = byName.get(sp.name);
    const dates = own? fc.full.dates : r0?.dates15, vals = own? fc.full.vals : r0?.days15; if(!dates || !vals) return null;
    const v = d => { const k = dates.indexOf(d); return k >= 0 && isNum(vals[k])? vals[k] : null; };
    const L24 = last24For(sp.name, own? fc.full.p24 : r0?.last24), meas = L24.meas, l24 = L24.v, m2 = !meas && own && fc.full.p24m;
    const call = own && fc.call && fc.call.d === td? fc.call : null;
    const nc = Object.entries(S.nc || {}).find(([k]) => k.startsWith(sp.name + "|"))?.[1], live = nc? ncAnalyze(nc.m, nc.off)?.state === "now" : false;
    return { sp, l24, meas: meas || m2, a: v(td), b: v(tm), sc: call?.sc, lab: call?.lab, live };
  }).filter(Boolean);
  if(rows.length < 2) return "";
  const n = x => !isNum(x)? "—" : x < 0.5? "0" : String(Math.round(snowNum(x)));
  return `<div class="card fg"><div class="fg-h"><span></span><span>24 h</span><span>Today</span><span>Tmrw</span></div>
    ${rows.map(r => `<button class="fg-r" data-n="${encodeURIComponent(r.sp.name)}" type="button"><span class="fg-n"><i class="fg-q" style="background:${tk("line-strong")}"></i><b>${esc(dispName(r.sp.name))}</b>${r.live? `<span class="nc-dot" title="Snowing now"></span>` : ""}${false? `<small>${""}</small>` : ""}</span>
      <span class="num ${r.meas? "fg-m" : ""}">${n(r.l24)}${r.meas? "<sup>✓</sup>" : ""}</span><span class="num ${r.a >= 0.5? "fg-s" : ""}">${n(r.a)}</span><span class="num ${r.b >= 0.5? "fg-s" : ""}">${n(r.b)}</span></button>`).join("")}
    <div class="fg-f">${imp()? "Inches" : "cm"} · days run 6am–6am · ✓ measured at the snow plot</div></div>`;
}
async function renderFavs(force){
  const el = $("#view-favs");
  const list = S.favs.length ? S.favs : DEFAULT_FAVS.map(n=>PRESETS.find(p=>p.name===n)).filter(Boolean);
  if(!S.finder || force) el.innerHTML = `<div class="vh"><h1>Favorites</h1></div>${list.map(()=>`<div class="skel" style="height:170px;width:auto;display:block"></div>`).join("")}`;
  let F; try{ F = await loadFinder(force); }catch(e){ el.innerHTML = `<div class="vh"><h1>Favorites</h1></div><div class="card err">Favorites didn't load. Pull down to try again, or give it a minute.</div>`; return; }
  const byName = new Map(F.rows.map(r=>[r.spot.name, r]));
  if(!LIVE_C.bach && list.some(sp => /^Mt\. Bachelor/.test(sp.name))) bachFeed().then(()=>{ if(S.view==="favs") renderFavs(); }).catch(()=>{});   // so Bachelor's 24 h is the measured one
  // and Bachelor's own report, so Favorites shows the same reported number as the spot's page
  const pend = S._grP ||= new Set();
  list.filter(sp => /^Mt\. Bachelor/.test(sp.name) && !(S.extras[sp.name]||{}).groom && !pend.has(sp.name)).forEach(sp => { pend.add(sp.name);
    api(`/groom?spot=${encodeURIComponent(sp.name)}`).then(r => { const X = S.extras[sp.name] ||= {}; if(!X.groom) X.groom = r; if(S.view==="favs" && reportFor(sp.name)) renderFavs(); }).catch(()=>{}).finally(()=>pend.delete(sp.name)); });
  const stale = list.filter(sp => { const f = store.get("fc:" + sp.name, null); return !(f?.full && Date.now() - f.t < 3*3600e3); });
  if(stale.length && !S.favWarming){ S.favWarming = true; S.preT = 0; preloadFavs(true); setTimeout(()=>{ S.favWarming = false; }, 60e3); }   // the cards below update as each spot finishes
  el.innerHTML = `<div class="vh"><h1>Favorites</h1>${S.favs.length? `<span class="row" style="gap:16px;flex-wrap:nowrap"><button class="link" id="favEdit">${S.favEdit?"Done":"Edit"}</button></span>`:""}</div>
    ${a2hsHTML()}
    ${S.favs.length? "" : `<div class="callout">Tap ☆ on any forecast to add it here. Until then, here are some spots near Bend.</div>`}
    ${favGlanceHTML(list, byName)}
    ${weekendHTML(list, F.rows)}
    ${favCompareHTML(list, byName)}
    <div class="seg scroll fav-views" id="favViews">${FAV_VIEWS.map(([k,l])=>`<button data-fv="${k}" class="${(S.favView||"snow")===k?"on":""}">${l}</button>`).join("")}</div>
    ${(()=>{ const cs = list.map(sp=>{ const f = store.get("fc:"+sp.name, null); return f?.call && Date.now()-f.t < 3*3600e3? [sp.name, f.call.sc] : null; }).filter(Boolean).sort((a,b)=>b[1]-a[1]);
      bestFav = cs.length > 1 && cs[0][1] - cs[1][1] >= 0.5 && cs[0][1] >= 5? cs[0][0] : null; return ""; })()}
    ${list.map(sp=>{ const r0 = byName.get(sp.name), fc = store.get("fc:" + sp.name, null), own = fc?.full && Date.now() - fc.t < 3*3600e3;
      const r = own? { past: fc.full.past || [], last24: fc.full.p24, days15: fc.full.vals, dates15: fc.full.dates, d5: fc.full.vals.slice(0,5).reduce((s,v)=>s+(v||0),0) } : r0; if(!r) return "";
      const call = own && fc.call && fc.call.d >= todayStr()? fc.call : null;
      const bandFt = own? (fc.band==="base"? sp.base : fc.band==="summit"? sp.top : (sp.base+sp.top)/2) : sp.base, bandLab = own? ({base:"Base", mid:"Mid", summit:"Summit"}[fc.band] || "Base") : "Base";
      return `<div class="card fc" role="button" tabindex="0" data-n="${encodeURIComponent(sp.name)}">${S.favEdit && S.favs.length? `<div class="fc-edit"><button data-up="${encodeURIComponent(sp.name)}" aria-label="Move up">↑</button><button data-rm="${encodeURIComponent(sp.name)}" aria-label="Remove">Remove</button></div>`:""}<div class="fc-h"><div><b>${esc(dispName(sp.name))}</b><div class="muted">${bandLab} · ${(Math.round(bandFt/10)*10).toLocaleString()} ft</div>${call? `<div class="fv-why">${call.d===todayStr()? "Today" : "Tomorrow"} · likely best ${hl(call.from)}–${hl(call.to)}</div>` : ""}</div>${call? "" : r.d5>=6? `<span class="badge" style="background:${tk("surface-200")};color:${tk("text")}">${fmtSnow(r.d5,0)} 5-day</span>`:""}</div>
        ${(S.favView && S.favView!=="snow" && favBodyHTML(S.favView, sp, r0 || r)) || (L => snowSummaryHTML(L.v, r.days15, r.dates15, {labels:true, h:56, past: r.past || [], measured: L.meas? "Bachelor's snow plot" : null, measAt: L.meas? L.at : null, reported: !!L.reported}))(reportFor(sp.name) || Math.abs(bandFt - PLOT_FT) <= 1500? last24For(sp.name, r.last24) : {v: r.last24, meas: false})}</div>`; }).join("")}
    <div class="muted" style="text-align:center;margin:12px 0;font-size:12px">${stale.length? "Bringing the other spots up to date at your elevation…" : "Forecasts at the base, where you start skiing (change it on any spot)"}</div>`;
  el.querySelectorAll("#wkSeg button").forEach(b=>b.onclick=ev=>{ ev.stopPropagation(); S.wkDay = b.dataset.d; renderFavs(); });
  el.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{ if(S.favEdit) return; const n=decodeURIComponent(b.dataset.n); const sp=[...S.favs,...PRESETS].find(x=>x.name===n); location.hash="forecast"; load(sp); });
  const fe=$("#favEdit"); if(fe) fe.onclick = () => { S.favEdit=!S.favEdit; renderFavs(); };
  const fs=$("#favShare"); if(fs) fs.onclick = () => shareFavs();
  el.querySelectorAll("[data-fv]").forEach(b=>b.onclick=async()=>{ S.favView=b.dataset.fv; store.set("favView", S.favView); renderFavs(); const v=S.favView; await prepFavView(v, list); if(S.favView===v && (location.hash||"")==="#favs") renderFavs(); });
  wireCamStars(el, ()=>renderFavs());
  // open each spot's bars on today (past days are a swipe right), and once, nudge the first one so people learn the 15 days scroll
  el.querySelectorAll(".ss-r").forEach(r=>{ const s = r.querySelector("svg[data-off]"); r.scrollLeft = s? +s.dataset.off : 0; });
  barPeek(el.querySelector(".ss-r"), "peekFav");
  if(!S.favPrepped && S.favView && S.favView!=="snow"){ S.favPrepped=true; prepFavView(S.favView, list).then(()=>{ if((location.hash||"")==="#favs") renderFavs(); }); }
  el.querySelectorAll("[data-rm]").forEach(b=>b.onclick=ev=>{ ev.stopPropagation(); const n=decodeURIComponent(b.dataset.rm); S.favs=S.favs.filter(f=>f.name!==n); store.set("favs",S.favs); if(!S.favs.length) S.favEdit=false; updateTop(); renderFavs(); });
  el.querySelectorAll("[data-up]").forEach(b=>b.onclick=ev=>{ ev.stopPropagation(); const n=decodeURIComponent(b.dataset.up); const i=S.favs.findIndex(f=>f.name===n); if(i>0){ const [x]=S.favs.splice(i,1); S.favs.splice(i-1,0,x); store.set("favs",S.favs); renderFavs(); } });
}

function firstPowDay(C){
  for(let k=0;k<Math.min(7,C.days.length);k++){ const fresh = C.consDays[k].night; if(fresh >= 4 && k+1<C.days.length) return byMode(`Freshest snow: <b>${dow(C.days[k+1])} morning</b> (${fmtSnow(fresh)} overnight).`, `Fresh snow on the trails <b>${dow(C.days[k+1])} morning</b> (${fmtSnow(fresh)} overnight); best once it's groomed.`); }
  return "";
}
function powderScore(C,k){
  const fresh = C.consDays[k-1]? C.consDays[k-1].night : 0; const dayS = C.consDays[k].day;
  const cd = C.consDays[k-1]||C.consDays[k]; const ratio = cd.slrW? cd.slrSum/cd.slrW : 10;
  let s = fresh*0.7 + dayS*0.35 + (ratio>14?1:ratio<9?-1:0) - (C.consDays[k].gmax>65?2:C.consDays[k].gmax>45?1:0);
  return clamp(Math.round(s),0,10);
}
// A storm's snow over days ks: Snowline's number, how the bars add up, and the models' middle range around them
// the daily scoreboard summary, fetched at most every 6 hours
function scoreboardFetch(){ const c = store.get("scoreboard", null); if(S.sbP || (c && Date.now() - c.t < 6*3600e3)) return;
  S.sbP = fetch(API + "/scoreboard").then(r => r.ok? r.json() : null).then(j => { if(j) store.set("scoreboard", { t: Date.now(), days: j.days, hits: j.hits }); }).catch(()=>{}).finally(()=>{ S.sbP = null; }); }
// Home-screen widget feed: the Base forecast this spot shows (today, tomorrow, the day after, and the next storm), at most hourly
function widgetPush(){ const L = S.loc; if(!L || !S.data || S.usedOld) return; const key = "wg|" + L.name; if(Date.now() - (store.get(key, 0)) < 3600e3) return;
  const Cb = cAt(L.base), v = [0,1,2].map(k => { const cd = Cb.consDays[k]; return cd?.n? Math.round((cd.day + cd.night)*10)/10 : 0; });
  let storm = ""; try{ const dv = k => { const cd = Cb.consDays[k]; return cd?.n? cd.day + cd.night : 0; }, s0 = [0,1,2,3,4,5,6].find(k => dv(k) >= 0.5);   // the next run of snowy days, same as "This week"
    if(s0 != null){ let e0 = s0; while(e0 < 6 && dv(e0+1) >= 0.5) e0++; const R = stormRange(Cb, Array.from({length: e0 - s0 + 1}, (_, j) => s0 + j)); if(R.v >= 1) storm = `${snowRangeTxt(R.v, R.lo, R.hi).replace(/^about /, "")} ${s0 === 0? "today" : dow(Cb.days[s0])}${e0 > s0? "–" + dow(Cb.days[e0]) : ""}`; } }catch(e){}
  // for link previews of the Nordic spots: the glide wax band right now and today's best window (both estimates, as in the app)
  let wx = "", win = ""; try{ if(!isAlp() && S.ctx?.SIM){ const C0 = S.ctx.C, i = C0.nowIdx, w = wax(S.ctx.SIM[i], C0.cons[i]); wx = String(w?.glide||"").replace(/\s*\(.*$/, "").replace(/\s*\/.*$/, "");
      const ds = daySummary(C0, S.ctx.SIM, C0.days[0]); if(ds?.best) win = `${hl(ds.best.from)}–${hl(ds.best.to)}`; } }catch(e){}
  store.set(key, Date.now());
  fetch(API + "/widget", {method:"POST", headers:{"content-type":"application/json"}, body: JSON.stringify({spot: L.name, d: Cb.days[0], v, storm, band: "base", wax: wx, win})}).catch(()=>{}); }
function stormRange(C, ks){
  const ids = C.ids || [], q = (a,p) => { const m = a.filter(isNum).sort((x,y)=>x-y); if(!m.length) return null; const k = p*(m.length-1), i = Math.floor(k); return m[i] + ((m[i+1] ?? m[i]) - m[i])*(k-i); };
  const dv = k => { const cd = C.consDays[k]; return cd?.n? cd.day + cd.night : 0; }, rd = x => imp()? Math.round(x) : Math.round(x*2.54)/2.54;
  const v = ks.reduce((a, k) => a + dv(k), 0), vBar = ks.reduce((a, k) => a + rd(dv(k)), 0);
  const mt = ids.map(id => ks.reduce((a, k) => { const y = C.modelDays[id]?.[k]; return a + (y && y.n? y.day + y.night : 0); }, 0));
  return { v, vBar, lo: Math.min(v, vBar, q(mt, 0.25) ?? v), hi: Math.max(v, vBar, q(mt, 0.75) ?? v), split: mt.length >= 3 && mt.filter(m => m >= v*0.5).length < mt.length*0.7 };
}
function snowRangeTxt(v, lo, hi){ const n = x => imp()? Math.round(x) : Math.round(x*2.54), u = imp()? "″" : " cm"; if(n(v) <= 1 && n(hi) <= 1) return imp()? "up to 1″" : "a dusting";
  return n(hi) - n(lo) >= Math.max(2, Math.round(n(v)*0.25)) || (n(hi) - n(lo) === 1 && n(v) <= 4) ? (n(lo) <= 0? `up to ${n(hi)}${u}` : `${n(lo)}–${n(hi)}${u}`) : `about ${n(v)}${u}`; }
const qWord = v => v >= 8? "Epic" : v >= 6.5? "Great" : v >= 5? "Good" : v >= 3.5? "Fair" : "Poor";

// ---- "This week": a few plain sentences, written from the same numbers as the bars, so the words never disagree with
// the chart. Days are the 6am–6am windows. Amounts come with the models' middle range when they disagree, and any
// day the models split on says so. No AI: just rules over the forecast.
/* ---------- Snow plume: every ensemble run's running total over 15 days, with Snowline's line on top ---------- */
function plumeHTML(C, e){
  if(!C || !C.ensDays || C.ensDays.length < 10 || !C.consDays) return "";
  const H = 30, S2 = k => [k>>1, k&1];   // 30 half-days: day (6a–6p), night (6p–6a)
  const half = (m, k) => { const [d,p] = S2(k); return m.cnt[d] > 0? (p? m.totN[d] : m.totD[d]) : null; };
  // each run: cumulative total until its forecast runs out
  const runs = C.ensDays.map(m => { const out = []; let a = 0; for(let k=0;k<H;k++){ const v = half(m,k); if(v==null) break; a += v; out.push(a); } return out; }).filter(r => r.length >= 6);
  if(runs.length < 10) return "";
  const cons = []; { let a = 0; for(let k=0;k<H;k++){ const [d,p] = S2(k), cd = C.consDays[d]; if(!cd || !cd.n) break; a += p? cd.night : cd.day; cons.push(a); } }
  const maxLen = Math.max(...runs.map(r => r.length)), full = runs.filter(r => r.length === maxLen).map(r => r[maxLen-1]).sort((x,y)=>x-y);   // compare runs over the same span
  const likely = cons.length? cons[cons.length-1] : null;
  const mx = Math.max(1, ...runs.map(r => r[r.length-1]), likely || 0);
  if(mx < 1) return "";
  // nice y-axis in the units shown
  const top0 = snowNum(mx), steps = imp()? [2,5,10,20,25,50,100] : [5,10,20,25,50,100,250];
  const step = steps.find(s => top0/s <= 4) || steps[steps.length-1], top = Math.ceil(top0/step)*step;
  const W = 340, PH = 150, L = 34, R = 8, T = 8, x = k => L + (W-L-R) * k/(H-1), y = v => T + PH * (1 - snowNum(v)/top);
  const line = r => r.map((v,k)=>`${x(k).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  let g = "";
  for(let v=0; v<=top; v+=step){ const yy = T + PH*(1 - v/top); g += `<line x1="${L}" x2="${W-R}" y1="${yy}" y2="${yy}" stroke="${tk("line")}" stroke-dasharray="${v? "3 3":"0"}"/><text x="${L-5}" y="${yy+3.5}" text-anchor="end" fill="${tk("text-3")}" font-size="9">${v}${imp()?'"':""}</text>`; }
  const runsSvg = runs.map(r => `<polyline points="${line(r)}" fill="none" stroke="${tk("glacier")}" stroke-opacity=".22" stroke-width="1"/>`).join("");
  const consSvg = cons.length > 1? `<polyline points="${line(cons)}" fill="none" stroke="${tk("text")}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : "";
  // day labels at each day's start
  let lab = ""; C.days.forEach((d,i) => { const xx = x(i*2); if(xx > W-R) return; lab += `<text x="${xx}" y="${T+PH+13}" text-anchor="middle" fill="${tk("text-2")}" font-size="9">${DOW[new Date(d+"T12:00:00Z").getUTCDay()][0]}</text><text x="${xx}" y="${T+PH+24}" text-anchor="middle" fill="${tk("text-2")}" font-size="9" font-weight="600">${+d.slice(8,10)}</text>`; });
  // precip chance per half-day, colored by type
  const ch = Array.from({length:H}, ()=>({w:0, n:0, fr:0, fw:0, te:0, tn:0}));
  for(let i = C.nowIdx; i < C.time.length; i++){ const t = C.time[i], [d,p] = periodOf(t), di = C.days.indexOf(d); if(di < 0) continue; const o = ch[di*2 + (p==="night"?1:0)]; const pp = C.pop.get(t); if(pp && pp[1]) { o.w = Math.max(o.w, pp[0]/pp[1]); o.n = 1; }
    const c = C.cons[i]; if(c){ if(c.P > 0.05){ o.fr += c.frac*c.P; o.fw += c.P; } if(isNum(c.Te)){ o.te += c.Te; o.tn++; } } }
  const BY = T+PH+32, BH = 30, bw = (W-L-R)/(H-1)*0.7;
  let bars = "";
  ch.forEach((o,k) => { if(!o.n || o.w < 0.05) return; const fr = o.fw? o.fr/o.fw : (o.tn && o.te/o.tn <= 0.5? 1 : 0); const col = fr >= 0.75? tk("glacier") : fr >= 0.3? tk("quality-epic") : tk("quality-good"); const h = Math.max(2, BH*o.w);
    bars += `<rect x="${(x(k)-bw/2).toFixed(1)}" y="${(BY+BH-h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="1.5" fill="${col}" opacity=".85"/>`; });
  const svg = `<svg viewBox="0 0 ${W} ${BY+BH+4}" width="100%" role="img" aria-label="Snow plume: running snow totals from ${runs.length} model runs over 15 days">${g}${runsSvg}${consSvg}${lab}<text x="${L-5}" y="${BY+10}" text-anchor="end" fill="${tk("text-3")}" font-size="8">chance</text>${bars}</svg>`;
  const row = (dot, k, v, sub) => `<div class="pl-r"><span><i style="background:${dot}"></i>${k}${sub? `<small>${sub}</small>` : ""}</span><b>${isNum(v)? fmtSnow(v,0) : "—"}</b></div>`;
  return `<details class="plume" id="plume"${store.get("plumeOpen", 1)? " open" : ""}><summary><span><b>Snow plume</b> · ${Math.round(maxLen/2)} days</span><span class="muted">${runs.length} runs · ${fmtEl(e)}</span></summary>
    <div class="pl-svg">${svg}</div>
    <div class="pl-key"><span><i style="background:${tk("glacier")}"></i>Snow</span><span><i style="background:${tk("quality-epic")}"></i>Mix</span><span><i style="background:${tk("quality-good")}"></i>Rain</span></div>
    ${row(tka("glacier",0.4), "Wettest run", full[full.length-1])}
    ${row(tk("text"), "Snowline", likely, "the forecast")}
    ${row(tka("glacier",0.4), "Driest run", full[0])}
    ${isNum(likely) && full.length && (likely < full[0] - 1 || likely > full[full.length-1] + 1)? `<div class="muted pl-n" style="color:${tk("quality-fair")}">Snowline's forecast leans on the main high-resolution models, which are ${likely < full[0]? "drier" : "snowier"} than every ensemble run right now.</div>` : ""}
    <div class="muted pl-n">Each thin line is one model run's running total. A tight bundle means the models agree; a wide fan means trust the range, not one number.</div>
  </details>`;
}
document.addEventListener("toggle", e => { if(e.target?.id === "plume") store.set("plumeOpen", e.target.open? 1 : 0); }, true);
/* ---------- Snow on the drive up: when snow starts and stops on the road, next 3 days ---------- */
// ODOT's road-weather stations (TripCheck) report chain and traction-tire requirements. The question every Central
// Oregon driver has before the drive up; fetched once per spot every 10 minutes and shown on the road line.
function roadRestr(L){
  S.roadR ||= {}; const k = L.name, c = S.roadR[k];
  if(!c || Date.now() - c.t > 10*60e3){ S.roadR[k] = {t: Date.now(), v: c?.v ?? null};
    api(`/roads?spot=${encodeURIComponent(k)}&lat=${L.lat}&lon=${L.lon}`).then(r => {
      const st = (r?.stations || []).find(x => x.restriction), v = st? {txt: st.restriction, at: st.name} : null;
      const was = JSON.stringify(S.roadR[k]?.v ?? null); S.roadR[k] = {t: Date.now(), v};
      if(JSON.stringify(v) !== was && S.loc?.name === k){ const el = document.querySelector(".wk-drive"), html = (() => { try{ return driveHTML(); }catch(e){ return ""; } })();
        if(el) el.outerHTML = html || ""; else if(html) mAlertsAdd(html, "road"); }
    }).catch(() => {}); }
  return S.roadR[k]?.v || null;
}
/* This week, one row per stretch: the amount leads (in snow blue), the rest of the line is quieter, and the details
   (snow level, snow in Bend) sit on a small second line. Dry stretches fade back so the snowy ones stand out. */
function wkRow(w, t){
  const txt = String(t||"").trim(), up = txt? txt[0].toUpperCase() + txt.slice(1) : "";
  const parts = up.split(/\.\s+/).map(x => x.replace(/\.$/, "").trim()).filter(Boolean), head = parts.shift() || "";
  const dry = /^dry\b/i.test(head) || /^(mostly )?dry$/i.test(head);
  const amt = /(~?\d+(?:\.\d+)?(?:[–-]\d+(?:\.\d+)?)?(?:″|"| cm))/g;
  let bend = false;
  const rest = parts.map(x => { if(/low enough for snow in Bend/i.test(x)){ bend = true; x = x.replace(/,?\s*low enough for snow in Bend/i, ""); }
    return x.replace(/^Snow level down to /i, "Snow level as low as "); }).filter(Boolean);
  const h = esc(head).replace(amt, '<em class="wk-a">$1</em>');
  return `<li class="wk-row${dry? " wk-dry" : ""}"><b>${w}</b><span><span class="wk-hd">${h}</span>${rest.length || bend? `<small class="wk-dt">${rest.map(esc).join(" · ")}${bend? `${rest.length? " " : ""}<i class="wk-bend">Snow in Bend</i>` : ""}</small>` : ""}</span></li>`;
}
function driveHTML(){
  const L = S.loc; if(!L || !OREGON(L.name) || !S.data) return "";
  const rr = roadRestr(L), rrH = rr? `<span class="wk-rr">${ico(ICONS.warn,14)} ${esc(rr.txt)}${rr.at? ` · ${esc(String(rr.at).toLowerCase().replace(/\b\w/g, c => c.toUpperCase()))}` : ""}</span>` : "";
  const roadFt = Math.min(5000, L.base), R = cAt(roadFt); if(!R?.cons) return "";
  const end = Math.min(R.time.length, R.nowIdx + 72), wet = i => (R.cons[i]?.snow || 0) >= 0.04;
  let a = -1, b = -1;
  for(let i = R.nowIdx; i < end; i++){ if(!wet(i)) continue; if(a < 0){ a = b = i; continue; } if(i - b <= 4) b = i; else break; }
  const rrOnly = () => rr? `<a class="wk-drive" href="https://www.tripcheck.com/" target="_blank" rel="noopener"><span class="ico">${ico(ICONS.car,18)}</span><span><b>Road up: ODOT restriction in place</b>${rrH}<small>TripCheck ›</small></span></a>` : "";
  if(a < 0) return rrOnly();
  let tot = 0, slMin = Infinity; for(let i = a; i <= b; i++){ const c = R.cons[i]; tot += c.snow || 0; if((c.snow||0) >= 0.04 && isNum(c.sl)) slMin = Math.min(slMin, c.sl); }
  if(tot < 0.5) return rrOnly();
  const when = t => { const d = DOW[new Date(t.slice(0,10)+"T12:00:00Z").getUTCDay()], h = +t.slice(11,13); return `${d} ${h===12? "noon" : h===0? "midnight" : (h%12)+(h<12? "a":"p")}`; };
  const now = a <= R.nowIdx + 1, slFt = isFinite(slMin)? Math.max(0, Math.round(slMin*FT/100)*100) : null;
  const head = now? `Snowing on the road up now, until about ${when(R.time[b+1] || R.time[b])}` : `Snow on the road up: ${when(R.time[a])} → about ${when(R.time[b+1] || R.time[b])}`;
  const sub = `${fmtSnow(tot,0)} at ${fmtEl(roadFt/FT)} on the way${slFt == null || slFt >= roadFt? "" : slFt <= 3700? " · snow down to Bend's level too" : ` · snow level down to ${slFt.toLocaleString()} ft`}`;
  return `<a class="wk-drive" href="https://www.tripcheck.com/" target="_blank" rel="noopener"><span class="ico">${ico(ICONS.car,18)}</span><span><b>${head}</b>${rrH}<small>${fmtSnow(tot,0).replace('"',"″")} on the way · TripCheck ›</small></span></a>`;
}
let WK_X = () => "";
function weekHTML(C, SIM){
  const L = S.loc; if(!C?.consDays?.length || !L) return "";
  const N = Math.min(7, C.days.length), ids = C.ids || [], q = (a,p) => { const m = a.filter(isNum).sort((x,y)=>x-y); if(!m.length) return null; const k = p*(m.length-1), i = Math.floor(k); return m[i] + ((m[i+1] ?? m[i]) - m[i])*(k-i); };
  const nordic = !isAlp(), spread = L.top - L.base > 800;
  const round500 = m => imp()? Math.round(m*FT/500)*500/FT : Math.round(m/100)*100;
  // per-day facts
  const day = C.days.slice(0, N).map((d, k) => {
    const cd = C.consDays[k], snow = cd.n? cd.day + cd.night : 0, mv = ids.map(id => { const x = C.modelDays[id]?.[k]; return x && x.n >= x.exp*0.8? x.day + x.night : null; }).filter(isNum);
    let rain = 0, slMin = Infinity, slMax = -Infinity, wet = 0;
    for(let i = Math.max(C.nowIdx, 0); i < C.time.length; i++){ const [pd] = periodOf(C.time[i]); if(pd !== d) continue; const c = C.cons[i]; if(!c) continue;
      if(c.P >= 0.1 || c.snow >= 0.02){ wet++; slMin = Math.min(slMin, c.sl); slMax = Math.max(slMax, c.sl); }   /* light snow counts too */ rain += Math.max(0, (1 - (c.frac ?? 1)) * (c.P || 0)); }
    rain /= 25.4;
    const kind = snow >= 0.5 ? (rain >= 0.15 ? "mix" : "snow") : rain >= 0.1 ? "rain" : snow >= 0.2 ? "flurry" : "dry";   // 0.5″ rounds to 1″ on the bars, so it counts as a snow day here too
    return { d, k, snow, mv, rain, slMin, slMax, wet, kind, tmax: cd.tmaxD ?? cd.tmax };
  }).filter(x => !(x.d < todayStr() && (x.kind === "dry" || x.kind === "flurry")));   // the last dry hours before 6am aren't worth a row
  // group runs of the same weather (snow and mix together count as one storm)
  const grp = x => x.kind === "mix" ? "snow" : x.kind;
  const runs = []; for(const x of day){ const r = runs.at(-1); if(r && grp(r.xs[0]) === grp(x)) r.xs.push(x); else runs.push({ xs:[x] }); }
  // names follow the calendar: before 6am the first snow day is still yesterday's, so it reads "Overnight", not "Today"
  const tdS = todayStr(), tmS = dateAdd(tdS, 1), nm = x => x.d === tdS? "Today" : x.d === tmS? "Tomorrow" : x.d < tdS? "Overnight" : dow(x.d);
  const when = xs => { const a = xs[0], b = xs.at(-1); if(xs.length === 1) return nm(a);
    const A = a.d <= tdS? "Today" : dow(a.d), B = b.d <= tdS? "Today" : dow(b.d); return A === B? A : `${A}–${B}`; };   // the overnight hours before 6am count as today
  const amt = snowRangeTxt;
  const lines = [];
  for(const r of runs){
    const xs = r.xs, g = grp(xs[0]), far = xs[0].k >= 4;
    if(g === "snow"){
      const { v, lo, hi, split } = stormRange(C, xs.map(x => x.k));
      let t = `${amt(v, lo, hi)} ${nordic? "on the trails" : spread? "at " + {base:"the base", mid:"mid-mountain", summit:"the top"}[S.band] : ""}`.trim();
      if(!nordic && spread){ const other = S.band === "summit"? cAt(L.base) : cAt(L.top), ov = xs.reduce((a, x) => { const cd = other.consDays[x.k]; return a + (cd?.n? cd.day + cd.night : 0); }, 0);
        if(Math.abs(ov - v) >= 1) t += `, ${amt(ov, ov*0.8, ov*1.2).replace(/^about /,"")} at the ${S.band === "summit"? "base" : "top"}`; }
      const sl = Math.min(...xs.map(x => x.slMin)), slHi = Math.max(...xs.map(x => x.slMax));
      if(isNum(sl) && isFinite(sl)) t += sl < L.base/FT - 150 ? `. Snow level down to ${fmtEl(Math.round(sl*FT/100)*100/FT)}${/Bachelor|Meissner|Elk Lake|Bend/.test(S.loc?.name||"") && round500(sl) <= 3600? ", low enough for snow in Bend" : ""}` : "";   // the question every Bend local asks
      if(xs.some(x => x.kind === "mix") && isFinite(slHi) && slHi > L.base/FT) t += nordic? ". Some rain mixed in at times" : `. Rain at times below ${fmtEl(round500(slHi))}`;
      if(split) t += ". Models split on this one, so it could come in higher or lower";
      else if(far) t += ". Still a few days out";
      lines.push([when(xs), t, xs.at(-1).k]);
    } else if(g === "rain"){
      const sl = Math.max(...xs.map(x => x.slMax));
      const top = L.top/FT, txt = !isFinite(sl) ? "Rain" : sl > top - 100 ? (nordic? "Rain, wet on all the trails" : "Rain, snow level above the summit") : sl > L.base/FT ? `Rain below ${fmtEl(round500(sl))}, snow above` : "Rain and snow mixed";
      lines.push([when(xs), `${txt}${far? ". Still a few days out" : ""}`, xs.at(-1).k]);
    } else {
      const fl = xs.some(x => x.kind === "flurry"), warm = xs.every(x => isNum(x.tmax) && x.tmax > 1);
      const cold = xs.every(x => isNum(x.tmax) && x.tmax <= -3);
      lines.push([when(xs), `${fl? "Mostly dry" : "Dry"}${warm? ", mild afternoons" : cold? " and cold" : ""}${fl? ", a few flurries" : ""}`, xs.at(-1).k]);
    }
  }
  // keep it short: today's weather and the next few changes
  const shown = lines.slice(0, 4);
  // From Wednesday on, make sure the weekend is covered, even when the list above stops short of it
  const td = new Date(C.days[0] + "T12:00:00Z").getUTCDay(), sat = day.find(x => new Date(x.d + "T12:00:00Z").getUTCDay() === 6), sun = day.find(x => new Date(x.d + "T12:00:00Z").getUTCDay() === 0 && x.k > (sat?.k ?? -1));
  if(td >= 3 && td <= 5 && sat && sun && (shown.at(-1)?.[2] ?? -1) < sun.k){
    const say = x => x.kind === "snow" || x.kind === "mix" ? snowRangeTxt(...(r => [r.v, r.lo, r.hi])(stormRange(C, [x.k]))) : x.kind === "rain" ? "rain" : x.kind === "flurry" ? "flurries" : "dry";
    const a = say(sat), b = say(sun);
    const last = shown.at(-1)?.[2] ?? -1;
    if(sat.k <= last) shown.push(["Sun", b, sun.k]);   // Saturday is already above
    else shown.push(["Weekend", a === b ? (a === "dry" ? "Dry both days" : `${a[0].toUpperCase() + a.slice(1)} each day`) : `Sat ${a}, Sun ${b}`, sun.k]);
  }
  // The best day to go: the best 3-hour ski window in the next week, by the same score as the hourly chart
  let best = null;
  if(SIM) for(const x of day){ const ds = daySummary(C, SIM, x.d); if(ds?.best && (!best || ds.best.avg > best.b.avg + 0.2)) best = { x, b: ds.best }; }
  const bestHTML = best ? `<div class="wk-best"><span class="wk-star">★</span><span><b>Forecast favors ${best.x.d === todayStr()? "today" : best.x.d === dateAdd(todayStr(),1)? "tomorrow" : dow(best.x.d)} ${hl(best.b.from)}–${hl(best.b.to)}</b>${tipI("best")}</span></div>` : "";
  // beyond the week: one honest line about the pattern
  const lrIdx = C.consDays.slice(N, 15).findIndex(d => d.n && d.day + d.night >= 1);
  const lr = C.consDays.slice(N, 15).reduce((a, d) => a + (d.n? d.day + d.night : 0), 0);
  const tail = lr >= 6 && lrIdx >= 0 ? `Longer range looks more active after ${md(C.days[N + lrIdx])}, but that far out the models often change.`
    : lr < 1 ? `Nothing significant shows up through ${md(C.days[Math.min(14, C.days.length - 1)])}.` : `A few light chances after that; nothing big yet.`;
  // When snow is in play this week, one line from the National Weather Service's own forecasters (public domain), opening
  // their full discussion further down: a human read on the storm, free
  const afdLine = (()=>{ try{ const F = extrasFor(S.loc).nws?.afd, L = F?.sections?.find(x=>x.key==="KEY MESSAGES") || F?.sections?.find(x=>x.key==="SYNOPSIS"); if(!L || !day.some(x => x.snow >= 1)) return "";
    const one = L.text.replace(/\s+/g," ").replace(/^[-*•\d.\s]+/,"").split(/(?<=[.!?])\s/)[0].slice(0, 170), when = F.issued? new Date(F.issued).toLocaleTimeString([], {hour:"numeric", minute:"2-digit"}) : "";
    return `<details class="wk-nws"><summary><b>NWS forecasters</b>${when? ` · ${when}` : ""}</summary><p>${esc(one === one.toUpperCase()? one.charAt(0) + one.slice(1).toLowerCase() : one)}${one.length >= 170? "…" : ""} <button class="link" type="button" onclick="openAFD()">Full discussion ›</button></p></details>`; }catch(e){ return ""; } })();
  const SB = /^Mt\. Bachelor/.test(S.loc?.name||"")? store.get("scoreboard", null) : null; scoreboardFetch();
  WK_X = () => `<div class="wk wk-x"><p class="wk-lr">${tail}</p>${sbLine}</div>`;   // the fine print lives under Details
  const VS = SB?.vsNws, sbLine = SB && SB.days >= 7? `<a class="wk-sb" href="/accuracy.html">Last ${SB.days} mornings: within 1″ on <b>${SB.hits}</b>${VS && VS.days >= 7? ` · vs NWS <b>${VS.snowline}</b>–${VS.nws}` : ""} · see every day ›</a>` : "";
  // How much to trust the week: do the separate weather models agree on the next 7 days' snow?
  const agreeHTML7 = (()=>{ const ks = Array.from({length: Math.min(7, C.days.length)}, (_, k) => k), R7 = stormRange(C, ks), n = x => imp()? Math.round(x) : Math.round(x*2.54), u = imp()? "″" : " cm";
    const mt = (C.ids||[]).map(id => ks.reduce((a, k) => { const y = C.modelDays[id]?.[k]; return a + (y && y.n? y.day + y.night : 0); }, 0)).filter(isNum).sort((x, y) => x - y);
    if(mt.length < 3 || (R7.v < 1 && mt.at(-1) < 2)) return "";
    const mn = mt[0], mx = mt.at(-1), tight = (R7.hi - R7.lo) <= Math.max(2, 0.4*R7.v) && (mx - mn) <= Math.max(3, R7.v);
    // one calm word for how much to trust the week: High, Mixed or Low. Never the scary full spread
    const wide = (mx - mn) > Math.max(6, 1.5*Math.max(R7.v, 1)) || (R7.hi - R7.lo) > Math.max(4, R7.v);
    const [lv, cls, why] = tight? ["High", "hi", "models agree"] : wide? ["Low", "lo", "could change a lot"] : ["Mixed", "mx", "models differ on amounts"];
    return ""; })();   // the week sentence already says how sure ("models agree" / "models split")
  return `<div class="wk"><div class="wk-h"><span>This week</span><a class="wk-gr" href="/accuracy.html">Graded daily ›</a></div>${agreeHTML7}<ul>${shown.map(([w, t]) => wkRow(w, t)).join("")}</ul></div>`;   /* the NWS forecasters line lives in Details; the road line in Right Now */
}

function renderDisc(C, e, winTot, lo, hi, modelTots, SIM){
  const N = 5, D = S.data, L = S.loc;   // same 5-day window as the totals passed in, so the words match Snow Summary
  const daily = C.consDays.map(d=>d.day+d.night);
  const parts = [];
  if(SIM){ const keys = C.days.slice(0,Math.min(N,7)).map(d=>[at(C,SIM,d,10)?.sim, d]).filter(x=>x[0]);
    }
  // storm detection
  const storms = []; let cur=null;
  for(let k=0;k<daily.length;k++){ if(daily[k]>=1){ if(!cur) cur={s:k,e:k,tot:0}; cur.e=k; cur.tot+=daily[k]; } else if(cur){ storms.push(cur); cur=null; } }
  if(cur) storms.push(cur);
  const conf = confidence(modelTots);
  if(winTot < 0.5){
    const nextStorm = storms.find(s=>s.s>=N);
    parts.push(`<p><b>Dry stretch.</b> Models show little or no snow at ${fmtEl(e)} over the next ${N} days. ${nextStorm? `The next real chance shows up around <b>${dow(C.days[nextStorm.s])} ${md(C.days[nextStorm.s])}</b>, with about ${fmtSnow(nextStorm.tot)} in the consensus. That's far enough out that confidence is low.` : `Nothing significant shows up through the end of the 15-day window.`}</p>`);
  } else {
    const s0 = storms[0];
    if(s0) parts.push(`<p><b>${s0.e>s0.s? `${dow(C.days[s0.s])}–${dow(C.days[s0.e])}`: dow(C.days[s0.s])+" "+md(C.days[s0.s])}:</b> the consensus brings about <b>${fmtSnow(s0.tot)}</b> to ${fmtEl(e)}. The ${N}-day consensus is ${fmtSnow(winTot)}${fmtSnow(lo)!==fmtSnow(hi)? `, likely ${fmtSnow(lo)}–${fmtSnow(hi)}` : ""}. ${conf.lvl==="hi"?"The models agree closely, so this is a solid forecast.":conf.lvl==="md"?"The models agree on the overall picture but differ on amounts.":"The models disagree a lot. Expect this forecast to change."}</p>`);
    // model extremes
    const ranked = Object.keys(D.models).filter(id=>S.enabled[id]).map(id=>({id, v:modelWindow(C,id,N)})).filter(x=>isNum(x.v)).sort((a,b)=>b.v-a.v);
    if(ranked.length>=3){ const nm = id=>MODELS.find(m=>m.id===id).name; parts.push(`<p><b>Model check:</b> ${nm(ranked[0].id)} is the most aggressive at ${fmtSnow(ranked[0].v)}; ${nm(ranked.at(-1).id)} is the lightest at ${fmtSnow(ranked.at(-1).v)}. ${D.models.ecmwf && isNum(modelWindow(C,"ecmwf",N))? `The ECMWF, usually the most skillful global model, has ${fmtSnow(modelWindow(C,"ecmwf",N))}.`:""}</p>`); }
    // snow level
    const slArr = C.cons.slice(C.nowIdx, C.nowIdx+24*N).filter(c=>c && c.P>0.25).map(c=>c.sl);
    if(slArr.length){ const sMin=Math.min(...slArr), sMax=Math.max(...slArr);
      const baseM=L.base/FT, topM=L.top/FT;
      let msg = `While it's precipitating, snow levels range from ${fmtEl(sMin)} to ${fmtEl(sMax)}. `;
      if(sMax > topM) msg += byMode(`At times the rain line goes above the summit, so expect rain on the whole mountain during the warm part of the storm.`, `At times the rain line goes above the highest trails, so expect rain on the whole trail system during the warm part of the storm.`);
      else if(sMax > baseM) msg += byMode(`At times the rain line climbs above the base, so lower runs may get wet while the upper mountain stays white.`, `At times the rain line climbs above the trailhead, so lower trails may get wet while higher loops stay white.`);
      else msg += byMode(`It stays below the base, so it's all snow top to bottom.`, `It stays below the trailhead, so it's all snow on the trails.`);
      parts.push(`<p><b>Snow level:</b> ${msg}</p>`);
    }
    // quality
    const totW = C.consDays.slice(0,N).reduce((a,d)=>a+d.slrW,0), totR = C.consDays.slice(0,N).reduce((a,d)=>a+d.slrSum,0);
    if(totW>0.5){ const r = totR/totW; parts.push(`<p><b>Snow quality:</b> the average snow-to-liquid ratio is about ${Math.round(r)}:1. ${byMode(
      r>=15?"Expect light, cold smoke that skis deep.":r>=11?"Expect a fairly average density that skis well.":"Expect dense, heavy snow (Cascade concrete). Good for the base, but it'll be work on the legs.",
      r>=15?"Light, dry snow: soft and slow until it's groomed, then fast corduroy.":r>=11?"Average density: it should groom up into firm, fast lanes.":"Dense, wet snow: slow and sticky until it's groomed and sets up.",
      r>=15?"Light, dry snow: great kick in fresh tracks, with slower glide until they're set.":r>=11?"Average density: classic tracks should set nicely after grooming.":"Dense, wet snow: an icing risk for kick wax; think klister or skin skis.")}</p>`); }
  }
  const windy = C.consDays.slice(0,N).map((d,k)=>({k,g:d.gmax})).filter(x=>x.g>55);
  if(windy.length) parts.push(`<p><b>Wind:</b> gusts above ${imp()?"35 mph":"55 km/h"} at the model's 10 m level on ${windy.map(x=>dow(C.days[x.k])).join(", ")}. ${S.mode==="bc"? "Strong wind moves snow onto lee slopes near ridgelines and strips windward ones." : byMode("Upper lifts could go on wind hold, and exposed terrain will get wind-affected.", "Expect drifting in open sections and filled-in tracks; sheltered trails will ski best.")}</p>`);
  // long-range
  const lr = windowTotal(daily.slice(N), 15-N);
  if(N<10) parts.push(`<p><b>Further out (days ${N+1}–15):</b> the consensus adds about ${fmtSnow(lr)}. ${lr>12?"The pattern looks active.":lr>3?"There are some chances.":"It looks quiet."} Don't trust long-range amounts much; use the 10-day view and the ensembles for the trend.</p>`);
  // headline, written from the same numbers
  let head;
  if(winTot < 0.5){ const nx = storms.find(s=>s.s>=N); head = nx? `Dry for now; snow returns around ${dow(C.days[nx.s])}` : `Dry stretch: little snow in the next ${N} days`; }
  else { const s0 = storms[0]; head = s0? `${fmtSnow(s0.tot)} ${s0.e>s0.s? `${dow(C.days[s0.s])}–${dow(C.days[s0.e])}` : dow(C.days[s0.s])}, ${fmtSnow(winTot)} over ${N} days` : `${fmtSnow(winTot)} over the next ${N} days`; }
  if(S.mode==="bc") parts.push(`<p class="bc-alert">${ico(ICONS.warn)} This write-up describes weather only. It does not assess avalanche danger or recommend where or whether to go. Read the avalanche center's forecast.</p>`);
  if(!$("#disc")) return; $("#disc").innerHTML = `<div class="fx-head"><p>${head}.</p><span class="badge b-${conf.lvl} fx-c">${conf.label}</span></div>
    <div class="fx-more">${parts.join("")}</div>`;
}

const chartBase = () => ({
  responsive:true, maintainAspectRatio:false, animation:false,
  plugins:{ legend:{position:"bottom",labels:{color:tk("text-2"),boxWidth:8,boxHeight:8,usePointStyle:true,padding:12,font:{size:11}}}, tooltip:{mode:"index",intersect:false, callbacks:{ label: it => { const v = it.parsed?.x!=null && it.chart.options.indexAxis==="y"? it.parsed.x : it.parsed?.y; return ` ${it.dataset.label}: ${isNum(v)? (Math.abs(v)>=10? Math.round(v) : Math.round(v*10)/10).toLocaleString() : "—"}`; } }} },
  scales:{ x:{ticks:{color:tk("text-3"),font:{size:11},maxRotation:0,autoSkipPadding:6},grid:{display:false}}, y:{ticks:{color:tk("text-3"),font:{size:11},maxTicksLimit:5},grid:{color:tk("line")},border:{display:false},beginAtZero:true} }
});


function renderModelTable(C){
  const D = S.data, days = C.days.slice(0,10);
  let h = `<tr><th class="m">Model</th>${days.map((d,k)=>`<th>${k===0?"Today":dow(d)}<br>${md(d)}</th>`).join("")}<th>5-day</th><th>10-day</th></tr>`;
  for(const m of MODELS){
    const has = !!D.models[m.id];
    const row = days.map((d,k)=>{ if(!has) return `<td>—</td>`; const x=C.modelDays[m.id][k]; if(x.n < x.exp*0.75) return `<td>—</td>`; const v=x.day+x.night; return `<td><span class="cell" style="background:${snowColor(v)}">${v<0.1?"0":fmtSnow(v).replace('"','')}</span></td>`; }).join("");
    const t5 = has? modelWindow(C,m.id,5):null, t10 = has? modelWindow(C,m.id,10):null;
    h += `<tr class="${S.enabled[m.id]&&has?'':'off'}"><td class="m"><label class="chip"><input type="checkbox" data-m="${m.id}" ${S.enabled[m.id]?'checked':''} ${has?'':'disabled'}><span class="dot" style="background:${m.c}"></span>${m.name}</label></td>${row}<td><b>${has&&isNum(t5)?fmtSnow(t5):'—'}</b></td><td><b>${has&&isNum(t10)?fmtSnow(t10):'—'}</b></td></tr>`;
  }
  const cd = C.consDays;
  h += `<tr class="cons"><td class="m">Snowline</td>${days.map((d,k)=>{const v=cd[k].day+cd[k].night; return `<td><span class="cell" style="background:${snowColor(v)}">${v<0.1?"0":fmtSnow(v).replace('"','')}</span></td>`}).join("")}<td>${fmtSnow(windowTotal(cd.map(x=>x.day+x.night),5))}</td><td>${fmtSnow(windowTotal(cd.map(x=>x.day+x.night),10))}</td></tr>`;
  $("#mTable").innerHTML = h;
  const missing = MODELS.filter(m=>!D.models[m.id]).map(m=>m.name);
  $("#mStatus").textContent = missing.length? `Not available for this location: ${missing.join(", ")} (HRRR and NBM cover the US only).` : "All models loaded.";
  $("#mTable").querySelectorAll("input[data-m]").forEach(cb=>cb.onchange=()=>{ S.enabled[cb.dataset.m]=cb.checked; store.set("enabled",S.enabled); render(); });
}

function renderAccum(C){
  const D=S.data; const start=C.nowIdx, end=Math.min(C.time.length, start+24*10);
  const labels = C.time.slice(start,end).map(t=>t.slice(11,13)==="00"? dow(t.slice(0,10)) : "");
  const ds = MODELS.filter(m=>D.models[m.id]).map(m=>{ let s=0; const arr=[]; for(let i=start;i<end;i++){ const v=C.per[m.id][i]; if(v){ s+=v.snow; arr.push(snowNum(s)); } else arr.push(null); } return {label:m.name, data:arr, borderColor:m.c, borderWidth:S.enabled[m.id]?1.6:0.6, pointRadius:0, spanGaps:false, borderDash:S.enabled[m.id]?[]:[3,3]}; });
  ds.forEach(d=>{ d.borderWidth = 1.2; d.borderColor = tka("text-2",0.45); d.pointRadius = 0; });
  let s=0; ds.push({label:"Snowline forecast", data:C.cons.slice(start,end).map(c=>{ if(c) s+=c.snow; return snowNum(s); }), borderColor:tk("precip-snow"), borderWidth:3.5, pointRadius:0});
  { const tot = ds[ds.length-1].data.filter(isNum).pop() || 0, u = imp()? '"' : " cm"; let half = null; ds[ds.length-1].data.forEach((v,i)=>{ if(half==null && v >= tot/2 && tot > 0.5) half = i; });
    const el = $("#accumSay"); if(el) el.textContent = tot < 0.5? "Little or no snow adding up over the next 10 days." : `About ${Math.round(tot*10)/10 >= 3? Math.round(tot) : Math.round(tot*10)/10}${u} over the next 10 days${half!=null && labels[half]!==undefined? `, half of it by ${dow(C.time[start+half].slice(0,10))}` : ""}.`; }
  const o = chartBase(); o.scales.x.ticks.autoSkip=false; o.scales.x.ticks.maxRotation=0; o.scales.x.grid.display=false; o.plugins.tooltip.enabled=false; o.plugins.legend = {display:false};
  S.charts.accum = new Chart($("#cAccum"), {type:"line", data:{labels, datasets:ds}, options:o});
}

function renderProbs(C){
  const thr = imp()? [1,6,12,24] : [3,15,30,60]; // display units
  const tot5 = (w => { const v = ensWindowTotals(C, w), r = ensScale(v, windowTotal(C.consDays.map(d=>d? d.day+d.night : 0), w)); return v.map(x => snowNum(x*r)); })(Math.min(S.win,10));
  const unit = imp()? '"' : " cm";
  $("#probs").innerHTML = tot5.length? thr.map(t=>{ const p=Math.round(100*tot5.filter(v=>v>=t).length/tot5.length); return `<div class="prob"><div class="k">≥ ${t}${unit} in ${S.win} days</div><div class="v">${p}%</div><div class="bar"><i style="width:${p}%"></i></div></div>`; }).join("") : `<div class="sub">The odds aren't available for this spot right now. Check back in a bit.</div>`;
  { const box = $("#cProb")?.parentElement; if(box) box.style.display = C.ensDays.length? "" : "none"; }
  if(!C.ensDays.length) return;
  const labels = C.days.map((d,k)=>k===0?"Today":dow(d));
  const mk = (t,col)=>({label:`≥${t}${unit}`, data:C.days.map((d,k)=>{ const v=C.ensDays.filter(m=>m.cnt[k]>0).map(m=>snowNum(m.tot[k])); return v.length? Math.round(100*v.filter(x=>x>=t).length/v.length):null; }), borderColor:col, backgroundColor:col+"33", fill:true, pointRadius:2, tension:.3});
  const o = chartBase(); o.scales.y.max=100; o.scales.y.ticks.callback=v=>v+"%";
  S.charts.prob = new Chart($("#cProb"), {type:"line", data:{labels, datasets:[mk(thr[0],tk("quality-great")), mk(thr[1],tk("quality-epic")), mk(thr[2],tk("quality-poor"))]}, options:o});
}

function renderElevChart(C0){
  const L=S.loc, N=S.win, D=S.data;
  const loFt = Math.max(0, L.base - 2000), hiFt = L.top + 1000, steps = 18;
  const levels = Array.from({length:steps+1},(_,i)=>loFt + (hiFt-loFt)*i/steps);
  const cons=[], mn=[], mx=[];
  for(const ft of levels){
    const C = liveAdj(computeAt(ft/FT), S.loc?.name);
    cons.push(snowNum(windowTotal(C.consDays.map(d=>d.day+d.night), N)));
    const v = Object.keys(D.models).filter(id=>S.enabled[id]).map(id=>modelWindow(C,id,N)).filter(isNum).map(snowNum);
    mn.push(v.length?Math.min(...v):null); mx.push(v.length?Math.max(...v):null);
  }
  const yl = levels.map(ft=> imp()? Math.round(ft/100)*100 : Math.round(ft/FT/10)*10);
  const marks = {id:"marks", afterDatasetsDraw(ch){ const {ctx, chartArea:a, scales:{y}} = ch; ctx.save(); ctx.font="11px Inter"; ctx.setLineDash([4,4]);
    [[L.base,"Base"],[L.top,"Summit"],[bandElev()*FT,"▶ You"]].forEach(([ft,lab],i)=>{ const v = imp()? ft : ft/FT; const yy=y.getPixelForValue(v); if(yy<a.top||yy>a.bottom) return; ctx.strokeStyle=i===2?tk("signal-warn"):tk("text-2"); ctx.beginPath(); ctx.moveTo(a.left,yy); ctx.lineTo(a.right,yy); ctx.stroke(); ctx.fillStyle=ctx.strokeStyle; ctx.fillText(lab, a.right-48, yy-4); }); ctx.restore(); }};
  const o = chartBase();
  o.indexAxis = "y";
  o.scales = { y:{type:"linear", min:imp()?loFt:loFt/FT, max:imp()?hiFt:hiFt/FT, ticks:{color:tk("text-2"),callback:v=>v.toLocaleString()+(imp()?" ft":" m")}, grid:{color:tk("line")}},
               x:{beginAtZero:true, ticks:{color:tk("text-2")}, grid:{color:tk("line")}, title:{display:true,text:`${N}-day snow (${imp()?"in":"cm"})`,color:tk("text-2")}} };
  o.plugins.tooltip = {mode:"nearest", intersect:false, axis:"y", callbacks:{ title: it => `${Math.round(it[0].parsed.y).toLocaleString()} ${imp()? "ft" : "m"}`, label: it => ` ${it.dataset.label}: ${fmtSnow(imp()? it.parsed.x : it.parsed.x/2.54, 0)}` }};
  const pts = arr => arr.map((v,i)=>({x:v, y: imp()? levels[i] : levels[i]/FT}));
  S.charts.elev = new Chart($("#cElev"), {type:"line", data:{datasets:[
    {label:"Highest model", data:pts(mx), borderColor:"transparent", backgroundColor:tka("precip-snow",0.15), pointRadius:0, fill:"+1"},
    {label:"Lowest model", data:pts(mn), borderColor:"transparent", pointRadius:0, fill:false},
    {label:"Snowline forecast", data:pts(cons), borderColor:tk("precip-snow"), borderWidth:3, pointRadius:2, fill:false, tension:.3}
  ]}, options:{...o, plugins:{...o.plugins, legend:{...(o.plugins.legend||{}), labels:{...(o.plugins.legend?.labels||{}), filter: it => it.text === "Snowline forecast"}}}}, plugins:[marks]});
  { const near = ft => { let k = 0; levels.forEach((l,i)=>{ if(Math.abs(l-ft) < Math.abs(levels[k]-ft)) k = i; }); return cons[k]; }, u = imp()? '"' : " cm", f = v => (v < 1? (Math.round(v*10)/10) : Math.round(v)) + u;
    const el = $("#elevSay"); if(el) el.textContent = `Next ${N} days: about ${f(near(L.top))} at the summit, ${f(near(bandElev()*FT))} where you are, and ${f(near(L.base))} at the base.`; }
}

// Where the snow level is headed, in words: "Drops to the base by Mon 6am", "Climbs above the summit Tue afternoon"
function slTrend(C, hrs = 72){
  const L = S.loc, start = C.nowIdx, end = Math.min(C.cons.length, start + hrs), at = i => C.cons[i]?.sl, base = L.base/FT, top = L.top/FT;
  const t = i => { const s = C.time[i]; return `${dow(s.slice(0,10))} ${hl(+s.slice(11,13)).replace("a","am").replace("p","pm")}`; };
  const s0 = at(start); if(!isNum(s0)) return null;
  const holds = (i, f) => { for(let j=i; j<Math.min(end, i+6); j++) if(!(isNum(at(j)) && f(at(j)))) return false; return true; };   // 6 hours in a row, so one wobble doesn't count
  if(s0 > base) for(let i=start+1; i<end; i++) if(holds(i, v => v <= base)) return {dir:-1, txt:`Snow level drops to the base by ${t(i)}`};
  if(s0 > top)  for(let i=start+1; i<end; i++) if(holds(i, v => v <= top))  return {dir:-1, txt:`Snow level drops below the summit by ${t(i)}`};
  if(s0 <= top) for(let i=start+1; i<end; i++) if(holds(i, v => v > top))   return {dir: 1, txt:`Snow level climbs above the summit by ${t(i)}`};
  if(s0 <= base) for(let i=start+1; i<end; i++) if(holds(i, v => v > base)) return {dir: 1, txt:`Snow level rises above the base by ${t(i)}`};
  return null; }
function renderSL(C, cv = $("#cSL"), sayEl = $("#slSay"), days = S.slDays || 5, key = "sl"){
  try{ S.charts[key]?.destroy?.(); }catch(e){} if(!cv) return;
  const L = S.loc, D = S.data, start = C.nowIdx, end = Math.min(C.time.length, start + 24*days);
  const slice = C.cons.slice(start, end), times = C.time.slice(start, end);
  const conv = m => imp()? m*FT : m, unit = imp()? "ft" : "m";
  // one snow-level line per weather model (freezing level less ~1,000 ft, same as the blend)
  const ids = Object.keys(D.models).filter(id=>S.enabled[id]);
  const lines = ids.map(id=>{ const m = D.models[id], ix = new Map(m.time.map((t,i)=>[t,i]));
    return {id, data: times.map(t=>{ const i = ix.get(t); const fl = i==null? null : m.FL?.[i]; return isNum(fl) && fl > 0? conv(fl - 300) : null; })}; })
    .filter(l=>l.data.filter(v=>v!=null).length > 12);
  const blend = slice.map(c=>c && isNum(c.sl)? conv(c.sl) : null);
  const base = conv(L.base/FT), top = conv(L.top/FT);
  const all = lines.flatMap(l=>l.data).concat(blend).filter(isNum);
  const lo = Math.min(base - conv(500), ...all.map(v=>v)), hi = Math.max(top + conv(600), ...all);
  const yMin = Math.max(0, Math.floor(lo/1000)*1000), yMax = Math.ceil(hi/1000)*1000;
  // where the models disagree most while it's actually precipitating
  let worst = null;
  times.forEach((t,k)=>{ const c = slice[k]; if(!c || (c.P||0) < 0.3) return; const v = lines.map(l=>l.data[k]).filter(isNum); if(v.length < 3) return;
    v.sort((a,b)=>a-b); const s = v[Math.floor(v.length*0.85)] - v[Math.floor(v.length*0.15)]; if(!worst || s > worst.s) worst = {k, s, lo: v[Math.floor(v.length*0.15)], hi: v[Math.floor(v.length*0.85)]}; });
  const wet = times.map((t,k)=>[t,slice[k]]).filter(([t,c])=>c && (c.P||0) >= 0.3);
  const rainBase = wet.filter(([t,c])=>conv(c.sl) > base), rainTop = wet.filter(([t,c])=>conv(c.sl) > top);
  const r10 = v => Math.round(v/(imp()? 100 : 50))*(imp()? 100 : 50), f = v => r10(v).toLocaleString()+" "+unit;
  const when = t => `${dow(t.slice(0,10))} ${+t.slice(11,13) < 12? "morning" : +t.slice(11,13) < 17? "afternoon" : "night"}`;
  let say = !wet.length? "Dry stretch: no rain or snow to speak of." :
    !rainBase.length? "Snow to the base whenever it's precipitating." :
    rainTop.length? `Rain reaches the summit at times, first ${when(rainTop[0][0])}.` :
    `Rain at the base at times (first ${when(rainBase[0][0])}); snow up top.`;
  if(worst && worst.s >= conv(450)) say += ` Models split most ${when(times[worst.k])}: ${f(worst.lo)} to ${f(worst.hi)}.`;
  else if(wet.length) say += " The models mostly agree.";
  { const tr = slTrend(C, 24*days); if(tr) say = tr.txt + ". " + say; }
  sayEl && (sayEl.textContent = say);
  const labels = times.map(t=>t.slice(11,13)==="12"? dow(t.slice(0,10)) : "");
  const o = chartBase();
  o.scales.x.ticks.autoSkip = false; o.scales.x.ticks.maxRotation = 0; o.scales.x.ticks.font = {size:11, weight:"600"}; o.scales.x.ticks.color = tk("text-2");
  o.scales.x.grid = {display:true, drawTicks:false, color: ctx => times[ctx.index]?.slice(11,13)==="00"? tk("line") : "transparent"};
  o.plugins.legend = {display:false};
  o.plugins.tooltip.filter = it => it.dataset.label === "Snowline blend" || it.dataset.label === "Precip";
  o.plugins.tooltip.callbacks = { title: it => { const t = times[it[0].dataIndex]; return t? `${dow(t.slice(0,10))} ${hl(+t.slice(11,13))}` : ""; },
    label: it => it.dataset.label==="Precip"? ` ${["Snow","Mix","Rain"][it.dataset.kind[it.dataIndex]]} ${it.parsed.y.toFixed(imp()? 2 : 1)}${imp()? '"' : " mm"}/hr` : ` Snow level ${f(it.parsed.y)}` };
  o.scales.y = {position:"left", min:yMin, max:yMax, ticks:{color:tk("text-2"), maxTicksLimit:7, callback:v=>imp()? (v/1000)+"k" : Math.round(v).toLocaleString()}, grid:{color:tk("line")}};
  o.scales.y2 = {position:"right", beginAtZero:true, max: Math.max(0.15, ...slice.map(c=>c? (imp()? c.P/25.4 : c.P) : 0))*3.2, display:false};
  const kind = slice.map(c=>!c? 2 : (c.frac??(conv(c.sl) < conv(bandElev())? 1 : 0)) >= 0.85? 0 : (c.frac??0) <= 0.15? 2 : 1);
  const kc = [tk("glacier"),tk("quality-epic"),tk("quality-good")];
  // Summit / Base labels drawn on the chart, like a trail map
  const tags = {id:"sltags", afterDatasetsDraw(ch){ const g = ch.ctx, y = ch.scales.y, x0 = ch.chartArea.left;
    [["Summit", top], ["Base", base]].forEach(([t,v])=>{ const py = y.getPixelForValue(v); if(py < ch.chartArea.top || py > ch.chartArea.bottom) return;
      g.save(); g.font = "700 10.5px Inter, system-ui, sans-serif"; const w = g.measureText(t).width + 10; g.fillStyle = tk("ink-000"); g.strokeStyle = tk("text"); g.lineWidth = 1;
      g.beginPath(); g.roundRect? g.roundRect(x0+2, py-8, w, 16, 4) : g.rect(x0+2, py-8, w, 16); g.fill(); g.stroke(); g.fillStyle = tk("text"); g.fillText(t, x0+7, py+4); g.restore(); });
    g.save(); g.font = "700 11px Inter, system-ui, sans-serif"; g.fillStyle = tka("precip-snow",0.75); g.fillText("Snow", ch.chartArea.right - 36, ch.chartArea.top + 14); g.fillStyle = tka("quality-good",0.75); g.fillText("Rain", ch.chartArea.right - 34, Math.min(y.getPixelForValue(yMin) - 40, (y.getPixelForValue(base) + y.getPixelForValue(yMin))/2)); g.restore(); }};
  S.charts[key] = new Chart(cv, {plugins:[tags], data:{labels, datasets:[
    {type:"line", label:"_snowzone", data:blend, borderWidth:0, pointRadius:0, fill:"end", backgroundColor:tka("glacier",0.13), yAxisID:"y", tension:.35},
    {type:"line", label:"_rainzone", data:blend, borderWidth:0, pointRadius:0, fill:"start", backgroundColor:tka("quality-good",0.08), yAxisID:"y", tension:.35},
    ...lines.map(l=>({type:"line", label:"_"+l.id, data:l.data, borderColor:tka("precip-snow",0.32), borderWidth:1.2, pointRadius:0, yAxisID:"y", tension:.35, spanGaps:true})),
    {type:"line", label:"Snowline blend", data:blend, borderColor:tk("precip-snow"), borderWidth:3.5, pointRadius:0, yAxisID:"y", tension:.35},
    {type:"line", label:"_summit", data:times.map(()=>top), borderColor:tka("text",0.85), borderWidth:1.5, pointRadius:0, yAxisID:"y"},
    {type:"line", label:"_base", data:times.map(()=>base), borderColor:tka("text",0.85), borderWidth:1.5, pointRadius:0, yAxisID:"y"},
    {type:"bar", label:"Precip", kind, data:slice.map(c=>c? (imp()? c.P/25.4 : c.P) : null), backgroundColor:kind.map(k=>kc[k]), yAxisID:"y2", barPercentage:1, categoryPercentage:.9}
  ]}, options:o});
}

/* What's driving this 3-hour block, in weather words (not a score, not a surface call): falling snow and how cold it is,
   rain, the freezing line, gusts. Quiet when nothing stands out. */
function hrWhy(c, s3, P3, short){ const T = c.Te, w = [];
  if(s3 >= 0.1) w.push(T <= -4? (short? "Cold snow" : "Fresh cold snow") : T > -1.5? (short? "Wet snow" : "Wet snow near freezing") : "Snowing");
  else if(P3 >= 0.5 && T > 0.5) w.push("Rain");
  else if(T > 2) w.push(short? "Thawing" : "Above freezing");
  else if(T >= -1) w.push(short? "Near 32°" : "Near freezing");
  else if(T <= -12) w.push("Very cold");
  if(isNum(c.G) && c.G >= 50) w.push(short? "gusty" : `gusts ${fmtWind(c.G)}`);
  const t = w.join(" · "); return t? t[0].toUpperCase() + t.slice(1) : ""; }
function renderHourly(C, SIM){
  const alp = isAlp();
  let h = `<tr><th class="m">Time</th><th>Sky</th><th>Temp</th><th>Snow</th><th>Sky</th><th>Wind</th>${alp?"<th>Ridge</th>":""}</tr>`;
  const end = Math.min(C.time.length, C.nowIdx + 24*(S.hrDays||5)); let lastDay = "";
  for(let i=C.nowIdx;i<end;i+=3){
    let s=0, ok=false;
    let P3 = 0; for(let j=i;j<i+3 && j<end;j++){ const c=C.cons[j]; if(!c) continue; ok=true; s+=c.snow; P3 += c.P || 0; }
    const c=C.cons[i], sim=SIM[i]; if(!ok || !c || !sim) continue;
    const t=C.time[i], d=t.slice(0,10), hr=+t.slice(11,13);
    if(d!==lastDay){ h += `<tr><td class="m" colspan="${alp?7:6}" style="color:var(--mute);font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.5px;padding-top:12px">${dayLabel(d)}</td></tr>`; lastDay=d; }
    h += `<tr><td class="m">${hl(hr)}</td><td>${wxIcon(c, hr, 16)} ${SKY_TEXT[skyKind(c)]}${(w => w? `<small class="hr-why">${w}</small>` : "")(hrWhy(c, s, P3))}</td><td>${fmtT(c.Te)}<span class="muted"> ${fmtT(sim.feels)}</span></td><td><span class="cell" style="background:${snowColor(s*2)}">${s<0.05?"–":fmtSnow(s,1)}</span></td><td>${sim.light.icon}</td><td>${fmtWind(c.W)}<span class="muted">/${fmtWind(c.G)}</span></td>${alp?`<td>${fmtWind(c.RW)}</td>`:""}</tr>`;
  }
  $("#hTable").innerHTML = h;
}

/* ================= Ski surface model ================= */
const SURF = {
  rain:    {label:"Wet / raining",          icon:ico(ICONS.rain), a:1,   s:1,   c:1,   d:"Rain on snow: soaked and slow. Better if it's snowing higher up.", sk:"Rain on the trails: wet, slow tracks and soft skate lanes. Better if it's snowing higher up.", cl:"Rain on the trails: wet, slow tracks. Wet klister or skin skis if you go."},
  slush:   {label:"Slush",                  icon:ico(ICONS.drop), a:3,   s:2,   c:2,   d:"Warm, saturated snow that's grabby and slow. Earlier is usually better before it turns to mashed potatoes.", sk:"Saturated snow: slow and grabby. Ski early before the lanes break down; warm wax and coarse structure.", cl:"Saturated snow: slow and grabby, and the tracks break down fast. Universal or wet klister; ski early."},
  corn:    {label:"Corn",                   icon:ico(ICONS.corn), a:7.5, s:5,   c:4,   d:"A melt-freeze surface softening in the sun. Smooth, edgeable spring snow, but the good window is short.", sk:"A softening crust: fast early, then slow and mushy. Ski it before late morning.", cl:"A softening crust: icy tracks early, mushy later. Klister for kick; best in the late morning window."},
  soft:    {label:"Soft / wet",             icon:ico(ICONS.drop), a:4,   s:4,   c:3,   d:"The surface is above freezing. Heavy and sticky, worst on sunny aspects.", sk:"Above freezing: soft, sticky lanes, slowest on sunny stretches. Warm glide wax.", cl:"Above freezing: soft, sticky tracks, slowest on sunny stretches. Klister for kick."},
  ice:     {label:"Ice / rain crust",       icon:ico(ICONS.ice), a:1.5, s:4.5, c:2.5, d:"Rain or meltwater refroze into a hard crust. Keep your edges sharp and stick to groomed runs.", sk:"Refrozen and icy: very fast but hard to hold an edge. Careful on downhill corners.", cl:"Refrozen, icy tracks: fast glide, hard kick. Blue (ice) klister and careful on the descents."},
  firm:    {label:"Firm / refrozen",        icon:ico(ICONS.rock), a:3,   s:7.5, c:4.5, d:"A melt-freeze crust. Chattery until the sun softens it, then it turns to corn.", sk:"A melt-freeze crust: fast and stable. Great for skating, and often supportive off-trail early in the day.", cl:"A melt-freeze crust: fast but icy in the tracks. Klister or klister binder for kick until it softens."},
  powder:  {label:"Powder",                 icon:"❄️", a:7,   s:4,   c:6,   d:"Light, dry new snow. The good stuff.", sk:"Light, dry new snow: soft and slow until it's groomed, then excellent.", cl:"Light, dry new snow: easy kick in fresh tracks, slower glide until the tracks are set."},
  heavy:   {label:"Heavy new snow",         icon:ico(ICONS.cloudsnow), a:5, s:3.5, c:5.5, d:"Dense new snow with a lot of water in it. Supportive but tiring.", sk:"Dense, wet new snow: slow and draggy until it's groomed and sets up.", cl:"Dense, wet new snow: slow, with an icing risk for kick wax. Better once it's groomed."},
  fresh:   {label:"Fresh snow",             icon:ico(ICONS.cloudsnow), a:6.3,   s:5,   c:7,   d:"Medium-density new snow over the base. Skis well everywhere.", sk:"New snow over the base: soft lanes until they're groomed, then fast corduroy.", cl:"New snow over the base: classic tracks set nicely once groomed, with easy kick."},
  wind:    {label:"Wind-affected",          icon:ico(ICONS.wind), a:4.5, s:5.5, c:5,   d:"New snow moved by the wind: scoured, crusty or drifted. Look for sheltered trees and lee pockets.", sk:"Wind-blown new snow: drifts across open sections. Sheltered, tree-lined trails ski best.", cl:"Wind-blown new snow: drifted and filled-in tracks in the open. Sheltered trails ski best."},
  damp:    {label:"Heat-affected new snow", icon:ico(ICONS.partsun), a:5,   s:4.5, c:4,   d:"New snow that got warmed. Sticky on sunny aspects, still decent on shaded ones.", sk:"New snow that got warmed: sticky in the sun, better in the shade.", cl:"New snow that got warmed: sticky in the sun and an icing risk for kick wax. Better in the shade."},
  packed:  {label:"Packed powder",          icon:ico(ICONS.ski), a:6, s:8,   c:8,   d:"Settled, dry snow. Great groomer conditions, fast and consistent.", sk:"Settled, dry snow: firm, fast and consistent. Usually good for skating.", cl:"Settled, dry snow: firm, consistent tracks with reliable kick. Usually good for classic."},
  cold:    {label:"Cold packed",            icon:ico(ICONS.thermo), a:5.5, s:6,   c:7.5, d:"Very cold, dry snow. Squeaky and grippy, but glide is slow (dry friction).", sk:"Very cold, dry snow: squeaky and slow to glide (dry friction). Cold wax, fine structure.", cl:"Very cold, dry snow: great grip for kick but slow glide. Cold (green/polar) wax."},
  softpack:{label:"Soft packed",            icon:ico(ICONS.ski), a:6.2,   s:6.5, c:7.5, d:"A few inches of settled new snow over a firm base. Forgiving and fun.", sk:"A few inches of settled snow over a firm base: forgiving, a little slower than packed.", cl:"A few inches of settled snow over a firm base: good kick, slightly slower glide."},
};
// one or two words for tight spots (chips, the day timeline); the full label stays everywhere there's room
const SURF_SHORT = {"Wet / raining":"Rain", "Slush":"Slush", "Corn":"Corn", "Soft / wet":"Soft", "Ice / rain crust":"Icy", "Firm / refrozen":"Firm",
  "Powder":"Powder", "Heavy new snow":"Heavy snow", "Fresh snow":"Fresh snow", "Wind-affected":"Wind-blown", "Heat-affected new snow":"Damp snow",
  "Packed powder":"Packed", "Cold packed":"Cold packed", "Soft packed":"Soft packed"};
const surfShort = l => SURF_SHORT[l] || String(l||"").split(/\s*[\/(,]/)[0].trim();
const MODE_KEY = {alpine:"a", skate:"s", classic:"c"};
const byMode = (a, sk, cl) => isAlp() ? a : S.mode==="skate" ? sk : (cl ?? sk);
const MODE_NAME = {alpine:"Alpine", skate:"Skate", classic:"Classic", bc:"Backcountry"};
const isAlp = () => S.mode==="alpine" || S.mode==="bc";   // backcountry skis like alpine (no grooming, no wax), without lifts
function windChill(T, V){ if(!isNum(T)) return null; if(!isNum(V) || T>10 || V<4.8) return T; const v=Math.pow(V,0.16); return 13.12+0.6215*T-11.37*v+0.3965*T*v; }
function lightOf(c){ const cc = c.CC; if(!isNum(cc)) return {k:"?",icon:"",label:"—"}; if(c.snow>0.08) return {k:"storm",icon:ico(ICONS.cloudsnow),label:"Storm"}; if(cc<25) return {k:"blue",icon:ico(ICONS.sun),label:"Bluebird"}; if(cc<65) return {k:"part",icon:ico(ICONS.partsun),label:"Partly sunny"}; return {k:"flat",icon:ico(ICONS.cloud),label:"Flat light"}; }

function simulate(C, aspect){
  const out = new Array(C.time.length).fill(null);
  const st = {snowSinceWind:0, newSnow:0, age:999, slrAcc:0, slrW:0, wet:false, coldH:0, refrozen:false, rainOn:false, rainCrust:false, windH:0, windAff:false, corn:false, damp:false, lastSnow24:[]};
  for(let i=0;i<C.time.length;i++){
    const c = C.cons[i]; if(!c){ out[i] = i? out[i-1] : null; continue; }
    const liquid = Math.max(0, c.P*(1 - (isNum(c.frac)?c.frac:1)));
    if(c.snow >= 0.1){
      st.newSnow += c.snow; st.age = 0; st.snowSinceWind += c.snow;
      if(st.windAff && st.snowSinceWind >= 3 && (!isNum(c.G) || c.G < 40)){ st.windAff=false; st.windH=0; } st.slrAcc += c.slr*c.snow; st.slrW += c.snow;
      if(c.snow >= 0.3){ st.rainCrust=false; st.refrozen=false; st.corn=false; st.rainOn=false; st.damp=false; if(liquid<0.2) st.wet=false; }
    } else st.age++;
    st.newSnow *= st.age > 72 ? 0.97 : 0.996;           // settlement
    if(st.newSnow < 0.3){ st.newSnow=0; st.slrAcc=0; st.slrW=0; st.windH=0; st.windAff=false; st.damp=false; }
    const sun = aspect==null ? (isNum(c.SW) ? c.SW : 0) : aspectSun(C, i, c, aspect);
    const melting = c.Te > 0.5 || (c.Te > -1 && sun > 500) || liquid > 0.2;
    if(melting){
      if(st.refrozen && liquid <= 0.2) st.corn = true;
      st.wet = true; st.refrozen = false; st.coldH = 0;
      if(liquid > 0.2) st.rainOn = true;
      if(st.newSnow > 0) st.damp = true;
    } else if(c.Te < -1.5){
      st.coldH++;
      if(st.wet && st.coldH >= 3){ st.wet=false; st.refrozen=true; if(st.rainOn){ st.rainCrust=true; st.rainOn=false; } }
    }
    if(isNum(c.G) && c.G > 50 && st.newSnow > 0.5 && st.age < 72){ st.windH++; if(st.windH >= 3 && !st.windAff){ st.windAff = true; st.snowSinceWind = 0; } }
    const slrAvg = st.slrW ? st.slrAcc/st.slrW : 10;
    out[i] = classify(st, c, liquid, slrAvg);
  }
  return out;
}
function classify(st, c, liquid, slrAvg){
  let key;
  if(liquid > 0.3) key = "rain";
  else if(st.wet){ key = (c.Te > 3 && st.age > 12) ? "slush" : st.corn ? "corn" : (st.newSnow >= 1 && st.age < 48) ? "damp" : "soft"; }
  else if(st.rainCrust && st.newSnow < 2) key = "ice";
  else if(st.newSnow >= 2 && st.age < 48 && !(st.refrozen && st.damp)) key = st.windAff ? "wind" : st.damp ? "damp" : slrAvg >= 13 ? "powder" : slrAvg < 9.5 ? "heavy" : "fresh";
  else if(st.refrozen) key = "firm";
  else if(st.newSnow >= 1) key = "softpack";
  else key = c.Te < -12 ? "cold" : "packed";
  const S0 = SURF[key], light = lightOf(c), G = c.G;
  let a = S0.a, s = S0.s, cl = S0.c;
  if(["powder","fresh","heavy","softpack","wind"].includes(key)) a += Math.min(2.6, st.newSnow/4.5) * (st.age<=12? 1 : st.age<=30? 0.7 : 0.4);
  if(light.k==="flat") a -= 0.75; else if(light.k==="storm") a -= 0.25; else if(light.k==="blue") a += 0.4;
  if(isNum(G)){ if(G > 70) a -= 2; else if(G > 50) a -= 1; if(G > 50){ s -= 0.5; cl -= 0.5; } }
  if(c.Te < -20) { a -= 1; cl -= 1; }
  if(c.Te >= -12 && c.Te <= -3) s += 0.5;
  if(c.Te < -18) s -= 1.5;
  if(c.snow > 0.2){ s -= 1.5; cl -= 0.5; }
  if(key==="fresh" && st.newSnow>=4){ s -= 0.5; }
  const r = x => Math.round(clamp(x,0,10)*10)/10;
  return { key, ...S0, a:r(a), s:r(s), c:r(cl), light, newSnow:st.newSnow, age:st.age, slrAvg, Te:c.Te, feels:windChill(c.Te, c.W), G };
}
// after dark, surfaces described by what the sun is doing get their night wording
const NIGHT_DESC = { corn: { d: "Spring snow that softened in today's sun. It firms up as it cools tonight, then softens again once tomorrow's sun gets on it.",
  sk: "Today's softened crust, firming up as it cools tonight. Fast and firm early tomorrow.", cl: "Today's softened crust, firming up tonight. Icy tracks early tomorrow; klister for kick." } };
const descOf = (sim, night) => { if(!sim) return ""; const n = night && NIGHT_DESC[sim.key]; const x = n || sim; return byMode(x.d, x.sk || x.d, x.cl || x.sk || x.d); };
const scoreOf = sim => sim ? personal(sim[MODE_KEY[S.mode]], sim.label) : null;
/* Tuned to you: after you rate a few days, scores nudge toward what YOU call good (up to ±1.5), per ski style and surface. */
function personal(v, label){ if(!isNum(v)) return v; const P = S.pers ||= personalTable(); const k = P[S.mode+"|"+label] ?? P[S.mode] ?? 0; return k? Math.max(0, Math.min(10, Math.round((v + k)*10)/10)) : v; }
function personalTable(){ const R = store.get("ratings", []), g = {}, add = (k, d) => { (g[k] ||= []).push(d); };
  R.forEach(r=>{ if(!isNum(r.pred) || !isNum(r.r)) return; const d = r.r - r.pred; add(r.mode+"|"+r.lab, d); add(r.mode, d); });
  const out = {}; for(const [k, a] of Object.entries(g)){ const m = a.reduce((s,x)=>s+x,0)/a.length, sh = a.length/(a.length + (k.includes("|")? 3 : 5)); out[k] = Math.max(-1.5, Math.min(1.5, Math.round(m*sh*10)/10)); }
  return out; }
// The dashes under each day in Snow Summary: one green, strong to faint, so they never look like the snow bars
// (whose purple and orange mean big snow days)
function dashColor(v){ const g = tk("quality-good"); return !isNum(v) || v < 5? tk("line") : v >= 8? g : `color-mix(in srgb, ${g} ${v >= 6.5? 72 : 48}%, ${tk("surface-100")})`; }
function scoreColor(v){ if(!isNum(v)) return tk("line"); if(v>=8) return tk("quality-epic"); if(v>=6.5) return tk("quality-great"); if(v>=5) return tk("quality-good"); if(v>=3.5) return tk("quality-fair"); return tk("quality-poor"); }
/* ---------- One icon set: thin line icons, currentColor, so nothing looks pasted in ---------- */

const scoreChip = v => "";   // Snowline shows conditions, not a score: people make their own call
const hl = h => h===0?"12a":h<12?h+"a":h===12?"12p":(h-12)+"p";
const todayStr = () => nowKey().slice(0,10);
const dayLabel = d => d===todayStr()? "Today" : d===dateAdd(todayStr(),1)? "Tomorrow" : dow(d)+" "+md(d);
// Press and slide across the storm chart: read any hour (snow that hour, running total, temperature, snow level)
// without leaving the card. A plain tap still opens the full chart.
function smScrubWire(){
  const cw = document.querySelector("#stormMini .sm-cw"); if(!cw) return; const cur = cw.querySelector(".sm-cur"), rd = cw.querySelector(".sm-rdo");
  let x0 = null, on = false, hideT;
  const show = cx => { const D = S.smScrub, C = S.ctx?.C; if(!D || !C) return; const r = cw.getBoundingClientRect(), fr = Math.min(1, Math.max(0, (cx - r.left)/r.width)), k = Math.round(fr*(D.T.length - 1)), t = D.T[k], i = idxOf(C).get(t), c = i != null? C.cons[i] : null;
    const day = t.slice(0,10) === todayStr()? "" : dow(t.slice(0,10)) + " ";
    const bits = [`<b>${day}${hl(+t.slice(11,13))}</b>`, D.live? `+${D.f(D.cum[k])} from now` : `${D.f(D.cum[k])} by then`];
    if(c && c.snow >= 0.05) bits.push(`${fmtSnow(c.snow, 1).replace('"', "″")}/hr`); if(c && isNum(c.Te)) bits.push(fmtT(c.Te)); if(c && c.P >= 0.1 && isNum(c.sl)) bits.push(`snow level ${fmtEl(c.sl)}`);
    rd.innerHTML = bits.join(" · "); cur.style.left = (fr*100) + "%"; cur.hidden = rd.hidden = false; };
  cw.addEventListener("pointerdown", e => { x0 = e.clientX; on = false; clearTimeout(hideT); });
  cw.addEventListener("pointermove", e => { if(x0 == null || (e.pointerType === "mouse" && !(e.buttons & 1))) return; if(!on && Math.abs(e.clientX - x0) > 6){ on = true; S.smScrubbed = true; try{ navigator.vibrate?.(4); }catch(_){} } if(on) show(e.clientX); });
  const end = () => { const was = on; x0 = null; on = false; if(was){ hideT = setTimeout(() => { cur.hidden = rd.hidden = true; }, 1600); setTimeout(() => { S.smScrubbed = false; }, 350); } };
  cw.addEventListener("pointerup", end); cw.addEventListener("pointercancel", () => { x0 = null; on = false; S.smScrubbed = false; cur.hidden = rd.hidden = true; });
}
function idxOf(C){ if(!C._idx) C._idx = new Map(C.time.map((t,i)=>[t,i])); return C._idx; }
const at = (C, SIM, d, h) => { const i = idxOf(C).get(`${d}T${String(h).padStart(2,"0")}:00`); return i==null? null : {i, sim:SIM[i], c:C.cons[i]}; };
function daySummary(C, SIM, d){
  const hrs = [];
  for(let h=8; h<=16; h++){ const x = at(C,SIM,d,h); if(x && x.i >= C.nowIdx && x.sim) hrs.push({h, s:scoreOf(x.sim), sim:x.sim}); }
  if(!hrs.length) return null;
  let best = null;
  for(let j=0;j<hrs.length;j++){ const w = hrs.slice(j,j+3); const avg = w.reduce((a,b)=>a+b.s,0)/w.length; if(!best || avg > best.avg + 0.05) best = {avg, from:w[0].h, to:w.at(-1).h+1, sim:w[0].sim}; }
  const am = at(C,SIM,d,9)?.sim, pm = at(C,SIM,d,14)?.sim;
  return { best, am: (at(C,SIM,d,9)?.i >= C.nowIdx ? am : null), pm, hrs, peak: Math.max(...hrs.map(x=>x.s)) };
}
function crustCruise(C, SIM, d){
  const am = at(C,SIM,d,8); if(!am || !am.sim || am.sim.key!=="firm") return false;
  const prev = dateAdd(d,-1); let pmax=-99, nmin=99;
  for(let h=10;h<=17;h++){ const x=at(C,SIM,prev,h); if(x?.c) pmax=Math.max(pmax,x.c.Te); }
  for(let h=20;h<=31;h++){ const dd = h<24?prev:d, hh=h%24; const x=at(C,SIM,dd,hh); if(x?.c) nmin=Math.min(nmin,x.c.Te); }
  return pmax > 1 && nmin < -4 && isNum(am.c.CC) && am.c.CC < 50;
}

/* ================= Wax ================= */
function wax(sim, c){
  if(!sim || !c) return null;
  const T = c.Te, snowT = Math.min(T, 0), k = sim.key;
  const wetSnow = ["slush","rain"].includes(k) || (["soft","corn","damp"].includes(k) && T > -2);   // fresh "soft" snow at −3° is dry snow: no warm wax   // wet snow needs warm wax even if the air is a touch below freezing
  const glide = cTxt(wetSnow? (T > 2 || k==="slush" || k==="rain"? "Wet / very warm (+2°C & up)" : "Warm (−1 to +2°C)") : snowT <= -12 ? "Cold (−12°C & colder)" : snowT <= -5 ? "Mid-cold (−12 to −5°C)" : snowT <= -1 ? "Mid (−5 to −1°C)" : T <= 2 ? "Warm (−1 to +2°C)" : "Wet / very warm (+2°C & up)");
  const structure = (T > 0 || ["slush","soft","corn","rain"].includes(k)) ? "coarse structure" : snowT < -10 ? "fine structure" : "medium structure";
  let kick;
  if(k==="rain") kick = "Wet klister, or skin skis";
  else if(k==="ice") kick = "Blue (ice) klister";
  else if(k==="firm") kick = T > 0 ? "Violet / universal klister" : "Blue klister, or klister binder + hard wax";
  else if(k==="slush" || (["corn","soft"].includes(k) && T > -2)) kick = "Red / universal (wet) klister";
  else if(T < -15) kick = "Polar / extra-green hard wax";
  else if(T < -8) kick = "Green hard wax";
  else if(T < -3) kick = sim.age > 120 ? "Extra blue over binder (old snow)" : "Blue hard wax";
  else if(T < -1) kick = "Violet hard wax";
  else if(T <= 1) kick = sim.newSnow > 0.5 ? "Red / yellow wet hard wax (icing risk; skins are safer)" : "Klister-wax combo or skins";
  else kick = "Universal klister";
  let speed, why;
  if(["firm","packed","ice"].includes(k) && T >= -14 && T <= -1){ speed = "Fast"; why = "firm, dry and in the sweet-spot temperature range"; }
  else if(T < -15){ speed = "Slow"; why = "very cold snow is sandpapery (dry friction)"; }
  else if(["powder","heavy","fresh","damp"].includes(k)){ speed = "Slow"; why = "new snow is soft until it's groomed and set"; }
  else if(["slush","soft","rain"].includes(k)){ speed = "Slow"; why = "wet suction"; }
  else { speed = "Medium"; why = "decent glide"; }
  return { glide, structure, kick, speed, why };
}
const speedColor = s => s==="Fast" ? tk("quality-good") : tk("text");   // slow skis aren't a warning: no red

const BIRKIE = { date:"2027-02-27", start:new Date("2027-02-27T08:00:00-06:00"), loc:"Birkie Trail (Cable, WI)" };
/* ================= Season history ================= */
function seasonStartYear(){ const t = todayStr(); const y=+t.slice(0,4), m=+t.slice(5,7); return m >= 9 ? y : y-1; }
const SEASON_DAYS = 243; // Oct 1 → May 31
function seasonIdx(dateStr, sy){ return Math.round((Date.parse(dateStr+"T12:00:00Z") - Date.parse(`${sy}-10-01T12:00:00Z`))/864e5); }
async function loadSeason(loc, ref){
  const sy = seasonStartYear(), today = todayStr(), yest = dateAdd(today,-1), eraEnd = dateAdd(today,-6);
  const base = `latitude=${loc.lat}&longitude=${loc.lon}&elevation=${ref.toFixed(0)}&timezone=auto`;
  const cur = yest >= `${sy}-10-01` ? getJSON(`https://historical-forecast-api.open-meteo.com/v1/forecast?${base}&hourly=temperature_2m,precipitation,freezing_level_height&start_date=${sy}-10-01&end_date=${yest}`).catch(()=>null) : Promise.resolve(null);
  const hist = getJSON(`https://archive-api.open-meteo.com/v1/archive?${base}&hourly=temperature_2m,precipitation&start_date=${sy-10}-10-01&end_date=${eraEnd}`).catch(()=>null);
  const [c, h] = await Promise.all([cur, hist]);
  return { sy, ref, cur: c?.hourly || null, hist: h?.hourly || null, eraEnd };
}
function dailySnow(H, e, ref){ // -> Map(date -> inches)
  const out = new Map(); if(!H) return out;
  const P = getVar(H,"precipitation"), T = getVar(H,"temperature_2m"), FL = H.freezing_level_height ? getVar(H,"freezing_level_height") : null;
  H.time.forEach((t,i)=>{ const v = snowAt(P[i], T[i], FL?.[i], ref, e); if(!v) return; const d=t.slice(0,10); out.set(d, (out.get(d)||0) + v.snow); });
  return out;
}
function seasonCalc(e){
  const Z = S.season; if(!Z) return null;
  const sy = Z.sy, today = todayStr();
  const curD = dailySnow(Z.cur, e, Z.ref), histD = dailySnow(Z.hist, e, Z.ref);
  const series = y => { const arr = new Array(SEASON_DAYS).fill(null); let cum=0, any=false;
    for(let k=0;k<SEASON_DAYS;k++){ const d = dateAdd(`${y}-10-01`, k); const src = (y===sy && Z.cur) ? curD : histD; if(!src.has(d)) { if(any && d < today && y!==sy) arr[k]=cum; continue; } any=true; cum += src.get(d); arr[k] = cum; }
    return arr; };
  const past = []; for(let y=sy-10; y<sy; y++){ const s = series(y); if(s.some(isNum)) past.push({y, s}); }
  const current = series(sy);
  const idxToday = Math.min(SEASON_DAYS-1, seasonIdx(today, sy) - 1);
  const lastCur = (()=>{ for(let k=Math.min(idxToday,SEASON_DAYS-1);k>=0;k--) if(isNum(current[k])) return k; return -1; })();
  const toDate = lastCur>=0 ? current[lastCur] : 0;
  // % of normal: ERA5 vs ERA5 at the same day index (bias-consistent)
  const eraCur = (()=>{ let cum=0, k=-1; for(let j=0;j<SEASON_DAYS;j++){ const d=dateAdd(`${sy}-10-01`,j); if(d > Z.eraEnd) break; if(histD.has(d)){ cum+=histD.get(d); k=j; } } return {cum,k}; })();
  const pastAt = k => past.map(p=>p.s[k]).filter(isNum);
  const normAtEra = eraCur.k>=0 ? pct(pastAt(eraCur.k), .5) : null;
  const pctNormal = (normAtEra && normAtEra > 0.5) ? Math.round(100*eraCur.cum/normAtEra) : null;
  const median = Array.from({length:SEASON_DAYS},(_,k)=>{ const v=pastAt(k); return v.length>=3? pct(v,.5):null; });
  const fullTotals = past.map(p=>({y:p.y, total:p.s[SEASON_DAYS-1] ?? Math.max(...p.s.filter(isNum)), atDate: lastCur>=0? p.s[lastCur]:null}));
  const normalFull = pct(fullTotals.map(x=>x.total).filter(isNum), .5);
  // season stats from current
  const curDays = [...curD.entries()].filter(([d])=>d >= `${sy}-10-01`);
  const big = curDays.reduce((b,[d,v])=>v>b.v?{d,v}:b,{d:null,v:0});
  const days6 = curDays.filter(([,v])=>v>=6).length;
  const rank = eraCur.k>=0 ? 1 + past.filter(p=>isNum(p.s[eraCur.k]) && p.s[eraCur.k] > eraCur.cum).length : null;
  return { sy, past, current, median, lastCur, toDate, pctNormal, normalFull, fullTotals, big, days6, rank, idxToday };
}
function renderSeason(C){
  const el = $("#seasonPanel"); if(!el) return;
  if(S.charts.season){ S.charts.season.destroy(); delete S.charts.season; }
  if(!S.season || S.season.loc !== S.loc){ el.innerHTML = `<div class="loading"><div class="spin"></div>Loading 10 winters of history…</div>`; ensureSeason(); return; }
  const e = bandElev(), Z = seasonCalc(e);
  if(!Z || (!S.season.cur && !S.season.hist)){ el.innerHTML = `<div class="muted">Season history isn't available for this spot right now.</div>`; return; }
  const consDaily = C.consDays.map(d=>d.day+d.night);
  const next10 = windowTotal(consDaily, 10);
  const proj = Z.toDate + next10;
  const label = y => `${y}–${String(y+1).slice(2)}`;
  el.innerHTML = `<div class="muted" style="margin-bottom:12px">${label(Z.sy)} season · Since Oct 1, modeled at ${fmtEl(e)} with the same snow model as the forecast. Past winters come from ERA5 reanalysis, which tends to run low in the mountains, so % of normal and rank compare ERA5 against ERA5.</div>
    <div class="statgrid">
      <div class="stat big"><div class="k">Season to date</div><div class="v">${fmtSnow(Z.toDate,0)}</div><div class="r">+${fmtSnow(next10,0)} forecast next 10 days → ${fmtSnow(proj,0)}</div></div>
      <div class="stat"><div class="k">% of normal</div><div class="v" style="color:${!isNum(Z.pctNormal)?'var(--text)':Z.pctNormal>=100?tk("quality-good"):Z.pctNormal>=70?tk("quality-fair"):tk("quality-poor")}">${isNum(Z.pctNormal)? Z.pctNormal+"%":"—"}</div><div class="r">vs. the 10-season median to date</div></div>
      <div class="stat"><div class="k">Normal full season</div><div class="v">${fmtSnow(Z.normalFull,0)}</div><div class="r">median Oct–May total</div></div>
      <div class="stat"><div class="k">Biggest day</div><div class="v">${Z.big.d? fmtSnow(Z.big.v,0):"—"}</div><div class="r">${Z.big.d? dow(Z.big.d)+" "+md(Z.big.d):""} · ${Z.days6} day${Z.days6===1?"":"s"} ≥ 6"${isNum(Z.rank)?` · ranks #${Z.rank} of ${Z.fullTotals.length+1} to date`:""}</div></div>
    </div>
    <div class="chartbox tall" style="margin-top:12px"><canvas id="cSeason"></canvas></div>
    <div class="tablewrap" style="margin-top:12px"><table id="sTable"></table></div>`;
  const labels = Array.from({length:SEASON_DAYS},(_,k)=>{ const d=dateAdd(`${Z.sy}-10-01`,k); return d.slice(8,10)==="01"? ["Oct","Nov","Dec","Jan","Feb","Mar","Apr","May"][(+d.slice(5,7)+2)%12] : ""; });
  const fc = new Array(SEASON_DAYS).fill(null);
  if(Z.lastCur>=0){ let cum=Z.toDate; fc[Z.lastCur]=snowNum(cum); for(let k=0;k<10;k++){ const j=Z.lastCur+1+k; if(j>=SEASON_DAYS) break; cum += consDaily[k]||0; fc[j]=snowNum(cum); } }
  const ds = Z.past.map(p=>({label:label(p.y), data:p.s.map(v=>isNum(v)?snowNum(v):null), borderColor:tka("text-2",0.28), borderWidth:1, pointRadius:0}));
  ds.push({label:"Median", data:Z.median.map(v=>isNum(v)?snowNum(v):null), borderColor:tk("text"), borderDash:[6,4], borderWidth:1.6, pointRadius:0});
  ds.push({label:"This season", data:Z.current.map(v=>isNum(v)?snowNum(v):null), borderColor:tk("quality-great"), borderWidth:3, pointRadius:0});
  ds.push({label:"+ forecast", data:fc, borderColor:tk("quality-epic"), borderDash:[4,3], borderWidth:3, pointRadius:0});
  const o = chartBase(); o.scales.x.ticks.autoSkip=false; o.scales.x.ticks.maxRotation=0; o.scales.x.grid.display=false;
  o.plugins.legend.labels.filter = it => ["Median","This season","+ forecast"].includes(it.text);
  o.plugins.tooltip = {enabled:false};
  o.scales.y.title={display:true,text:imp()?"cumulative inches":"cumulative cm",color:tk("text-2")};
  S.charts.season = new Chart($("#cSeason"), {type:"line", data:{labels, datasets:ds}, options:o});
  const rows = [...Z.fullTotals].sort((a,b)=>b.y-a.y);
  $("#sTable").innerHTML = `<tr><th class="m">Season</th><th>By ${md(todayStr())}</th><th>Full season</th></tr>
    <tr class="cons"><td class="m">${label(Z.sy)} (now)</td><td>${fmtSnow(Z.toDate,0)}</td><td>${fmtSnow(proj,0)} with forecast</td></tr>` +
    rows.map(r=>`<tr><td class="m">${label(r.y)}</td><td>${fmtSnow(r.atDate,0)}</td><td><span class="cell" style="background:${r.total>=Z.normalFull*1.2?tk("surface-200"):r.total<=Z.normalFull*0.8?tk("line"):'transparent'}">${fmtSnow(r.total,0)}</span></td></tr>`).join("");
}

/* ================= Views / tabs ================= */
const VIEWS = ["forecast","favs","maps","alerts"];
function showView(){
  let v = (location.hash||"").slice(1); if(v==="finder"){ history.replaceState(null,"","#maps"); v = "maps"; } if(!VIEWS.includes(v)) v = "forecast";
  if(v==="maps" && !(window.L && window.L.map)){ needMap().then(showView, ()=>toast("Couldn't load the map. Check your connection.")); return; }
  VIEWS.forEach(x=>{ const el=$("#view-"+x); if(el) el.style.display = x===v? "" : "none"; });
  document.querySelectorAll("#tabs a").forEach(a=>a.classList.toggle("on", a.dataset.v===v));
  if(S.view && S.view !== v){ saveSpot(); S.prevView = S.view; }
  const same = S.view === v; S.view = v; updateTop(); if(v!=="forecast") fallSet(0); else if(!same) fallFromForecast(); if(!same && !restoreSpot(v)) window.scrollTo(0,0);
  const ve = $("#view-"+v); if(ve){ ve.classList.remove("enter"); void ve.offsetWidth; ve.classList.add("enter"); }
  if(v==="maps"){ initBigMap(); renderFinder(); mgFocus(); }
  if(v==="favs") renderFavs();
  if(v==="alerts") renderAlerts();
}
window.addEventListener("hashchange", showView);

/* ================= Ridgetop wind ================= */
function ridgeWind(raw, e){ // free-air wind interpolated by elevation (850 hPa ≈ 1,500 m, 700 hPa ≈ 3,000 m)
  const a = raw?.W8, b = raw?.W7; if(!isNum(a) && !isNum(b)) return null;
  if(!isNum(b)) return a; if(!isNum(a)) return b;
  const f = clamp((e-1500)/1500, 0, 1); return a + (b-a)*f;
}
function liftHold(rw, g){ const v = Math.max(isNum(rw)?rw:0, isNum(g)?g*0.9:0); return v >= 72 ? {k:"lo", label:"Wind holds likely"} : v >= 50 ? {k:"md", label:"Wind holds possible"} : {k:"hi", label:"Wind below hold levels"}; }

/* ================= Powder Finder ================= */
function regionOf(name){
  if(PRESETS.find(p=>p.name===name)?.bc) return ["Backcountry", regionOf2(name)];
  if(/Nordic|Trails|Lodge|XC|Birkie/i.test(name)) return ["Nordic", regionOf2(name)];
  return [regionOf2(name)];
}
function regionOf2(name){ const st = (name.match(/,\s*([A-Z]{2})\)?$/)||[])[1] || (name.match(/\(.*,\s*([A-Z]{2})\)/)||[])[1];
  if(st==="OR") return "Oregon"; if(st==="WA"||st==="BC") return "Washington & BC"; if(["WI","MN","MI"].includes(st)) return "Midwest"; return "Other"; }
function finderSpots(){ const seen = new Set(); return [...S.favs, ...PRESETS].filter(p=>{ if(seen.has(p.name)) return false; seen.add(p.name); return true; }); }
async function loadFinder(force){
  if(S.finder && !force && Date.now()-S.finder.at < 30*60e3) return S.finder;
  const spots = finderSpots();
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${spots.map(s=>s.lat).join(",")}&longitude=${spots.map(s=>s.lon).join(",")}&elevation=${spots.map(s=>(s.base/FT).toFixed(0)).join(",")}&hourly=temperature_2m,precipitation,freezing_level_height,cloud_cover,wind_speed_10m,wind_direction_10m&timezone=auto&past_days=1&forecast_days=16`;
  let j = await getJSON(url); if(!Array.isArray(j)) j = [j];
  const rows = spots.map((sp,i)=>{
    const r = j[i]; if(!r) return null; const H = r.hourly, ref = sp.base/FT;   /* the base, where you start skiing: same height as the rest of the app */
    const nk = new Date(Date.now() + r.utc_offset_seconds*1000).toISOString().slice(0,13)+":00";
    const i0 = Math.max(0, H.time.findIndex(t=>t>=nk));
    const sum = (hrs, e) => { let s=0; for(let k=i0;k<i0+hrs && k<H.time.length;k++){ const v=snowAt(H.precipitation[k], H.temperature_2m[k], H.freezing_level_height?.[k], ref, e); if(v) s+=v.snow; } return s; };
    const daily = {}; for(let k=i0;k<H.time.length;k++){ const [d]=periodOf(H.time[k]); const v=snowAt(H.precipitation[k], H.temperature_2m[k], H.freezing_level_height?.[k], ref, ref); if(v) daily[d]=(daily[d]||0)+v.snow; }
    const peak = Object.entries(daily).reduce((b,[d,v])=>v>b.v?{d,v}:b,{d:null,v:0});
    const d0 = periodOf(H.time[i0])[0]; const dates15 = Array.from({length:15},(_,k)=>dateAdd(d0,k)); const days15 = dates15.map(d=>daily[d]||0);
    let last24 = 0; for(let k=Math.max(0,i0-24); k<i0; k++){ const v=snowAt(H.precipitation[k], H.temperature_2m[k], H.freezing_level_height?.[k], ref, ref); if(v) last24+=v.snow; }
    const dnMap = {}; for(let k=i0;k<H.time.length;k++){ const [d,part]=periodOf(H.time[k]); const x = dnMap[d] ||= {d, day:0, night:0, hi:-99, lo:99, cc:0, n:0, wmax:0, rain:0, slrS:0, slrW:0}; const v=snowAt(H.precipitation[k], H.temperature_2m[k], H.freezing_level_height?.[k], ref, ref); if(v){ x[part]+=v.snow; if(v.snow > 0.02){ x.slrS += v.slr*v.snow; x.slrW += v.snow; } }
      const T=H.temperature_2m[k], h=+H.time[k].slice(11,13); if(isNum(T)){ if(h>=6&&h<18) x.hi=Math.max(x.hi,T); else x.lo=Math.min(x.lo,T); } if(isNum(H.cloud_cover?.[k])){ x.cc+=H.cloud_cover[k]; x.n++; }
      if(h>=8 && h<=16){ if(isNum(H.wind_speed_10m?.[k])) x.wmax=Math.max(x.wmax, H.wind_speed_10m[k]); if(!v && H.precipitation[k]>0.2) x.rain+=H.precipitation[k]; } }
    const dn = dates15.slice(0,7).map(d=>dnMap[d]).filter(Boolean).map(x=>({...x, cc:x.n? x.cc/x.n : 50, hi:x.hi>-90? x.hi : x.lo, lo:x.lo<90? x.lo : x.hi}));
    const now = { T:H.temperature_2m[i0], W:H.wind_speed_10m?.[i0], WD:H.wind_direction_10m?.[i0], CC:H.cloud_cover?.[i0], P:H.precipitation[i0] };
    return { dn, now, spot:sp, days15, dates15, last24, h24:sum(24,ref), d3:sum(72,ref), d5:sum(120,ref), d10:sum(240,ref), b5:sum(120, sp.base/FT), t5:sum(120, sp.top/FT), peak, regions:regionOf(sp.name) };
  }).filter(Boolean);
  S.finder = { at:Date.now(), rows };
  return S.finder;
}
/* Why a spot shows up in Powder Finder, in plain words. Built only from what the row actually has (one model run, the base
   height); model agreement isn't known here, so it says so rather than guessing. Never a safety statement. */
function finderWhy(r, key){
  const days = {h24:1, d3:3, d5:5, d10:10}[key] || 5, dn = (r.dn || []).slice(0, Math.min(days, 7)), tot = r[key] || 0, out = [];
  if(tot < 1) return "Little or no snow in the forecast";   // inches, whatever the display units
  const first = dn.find(x => x.day + x.night >= 1); if(first) out.push(first.d === todayStr()? "snowing now or today" : `starts ${dow(first.d)}`);
  const sw = dn.reduce((a, x) => a + (x.slrW||0), 0), ss = dn.reduce((a, x) => a + (x.slrS||0), 0), ratio = sw? ss/sw : null;
  if(isNum(ratio)) out.push(ratio >= 14? "light, dry snow" : ratio >= 10? "average density" : "dense, wet snow");
  const wind = Math.max(0, ...dn.map(x => x.wmax || 0)); if(wind >= 40) out.push(`windy (${fmtWind(wind)} ${windU()})`);
  if(dn.some(x => x.rain >= 2)) out.push("some rain at the base");
  if(isNum(r.t5) && isNum(r.b5) && days === 5 && r.t5 >= r.b5 * 1.5 && r.t5 - r.b5 >= 2) out.push(`${fmtSnow(r.t5, 0)} up top`);
  return out.join(" · ");
}
async function renderFinder(force){
  const el = $("#view-finder");
  if(!S.finder || force) el.innerHTML = `<div class="card"><h2>Powder Finder</h2><div class="loading"><div class="spin"></div>Checking ${finderSpots().length} spots…</div></div>`;
  let F; try{ F = await loadFinder(force); }catch(e){ el.innerHTML = `<div class="card"><h2>Powder Finder</h2><div class="err" style="margin-top:8px">Couldn't load the Powder Finder. Pull to refresh in a minute.</div></div>`; return; }
  const reg = S.finderRegion || "All", sortK = S.finderSort || "d5";
  const regions = ["All","Oregon","Washington & BC","Nordic","Backcountry"];
  const W = {h24:"Next 24h", d3:"3d", d5:"5d", d10:"10d"};
  const rows = F.rows.filter(r=>reg==="All"||r.regions.includes(reg)).sort((a,b)=>b[sortK]-a[sortK]);
  el.innerHTML = `<div class="card">
    <div class="card-h"><h2>Powder Finder</h2><button class="link" id="fRefresh" style="padding:0">Refresh</button></div><div class="muted" style="margin:-4px 0 12px">Sorted by forecast snow only. The line under each spot says what kind of snow and when, so the order is not a verdict.</div>
    <div class="row" style="justify-content:space-between;margin-bottom:8px"><div class="seg sm" id="sortSeg">${Object.entries(W).map(([k,l])=>`<button data-s="${k}" class="${k===sortK?'on':''}">${l}</button>`).join("")}</div><span class="muted">snow at the base</span></div>
    <div class="seg sm scroll" id="regSeg">${regions.map(r=>`<button data-r="${r}" class="${r===reg?'on':''}">${r}</button>`).join("")}</div>
    <div class="list" style="margin-top:8px">${rows.map((r,i)=>`<button class="li" data-n="${encodeURIComponent(r.spot.name)}"><span class="rk">${i+1}</span><span class="nm"><b>${S.favs.some(f=>f.name===r.spot.name)?"★ ":""}${r.spot.name}</b><small>${esc(finderWhy(r, sortK))}</small></span><span class="spark">${miniBars(r.days15.slice(0,10))}</span><span class="num" style="font-size:20px;min-width:52px;text-align:right;color:${r[sortK]>=6?'var(--deep)':r[sortK]>=1?'var(--ice)':'var(--mute)'}">${fmtSnow(r[sortK])}</span></button>`).join("")}</div>
    <div class="muted" style="margin-top:12px">Snow at each spot's base from one forecast model (Open-Meteo's best match for that place) run through Snowline's snow model. Whether the models agree isn't checked here: open a spot for its full multi-model forecast and range. Updated ${new Date(F.at).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}. Tap a spot for the full multi-model forecast.</div></div>`;
  el.querySelectorAll("#regSeg button").forEach(b=>b.onclick=()=>{ S.finderRegion=b.dataset.r; renderFinder(); });
  el.querySelectorAll("#sortSeg button").forEach(b=>b.onclick=()=>{ S.finderSort=b.dataset.s; renderFinder(); });
  el.querySelectorAll("[data-n]").forEach(tr=>tr.onclick=()=>{ const sp = finderSpots().find(s=>s.name===decodeURIComponent(tr.dataset.n)); location.hash="forecast"; load(sp); });
  $("#fRefresh").onclick = () => renderFinder(true);
}

/* ================= Alerts ================= */
function alertRules(){ return store.get("alerts", []); }
// "Powder alert" switch turns the any-favorite rules on or off; rules for a specific spot stay as they are
function activeRules(){ const off = store.get("powderOn", !bachFollow()) === false; return alertRules().filter(r=> !(off && r.spot==="*favs")); }
async function checkAlerts(){
  if(!activeRules().length){ $("#alertBanner").innerHTML=""; return; }
  try{ const F = await loadFinder(); const hits = evalAlerts(F);
    document.querySelector('#tabs a[data-v="alerts"]').classList.toggle("has", hits.length>0);
    // No banner on the forecast page: the page is the forecast, and alerts live in the Alerts tab (red dot) and as notifications.
    $("#alertBanner").innerHTML = "";
  }catch(e){}
}
/* ================= Avalanche ================= */
async function loadAvy(){
  if(S.avy) return S.avy;
  try{ S.avy = await getJSON("https://api.avalanche.org/v2/public/products/map-layer"); }catch(e){ S.avy = {features:[], failed:true}; }
  return S.avy;
}
function inRing(x, y, ring){ let inside=false; for(let i=0,j=ring.length-1;i<ring.length;j=i++){ const [xi,yi]=ring[i],[xj,yj]=ring[j]; if(((yi>y)!==(yj>y)) && (x < (xj-xi)*(y-yi)/(yj-yi)+xi)) inside=!inside; } return inside; }
function inGeom(lon, lat, g){ if(!g) return false; const polys = g.type==="Polygon"? [g.coordinates] : g.type==="MultiPolygon"? g.coordinates : []; return polys.some(p=>inRing(lon,lat,p[0]) && !p.slice(1).some(h=>inRing(lon,lat,h))); }
const AVY = {1:["Low","#50b848"],2:["Moderate","#fff200"],3:["Considerable","#f7941e"],4:["High","#ed1c24"],5:["Extreme","#231f20"]};
/* ================= Maps ================= */
let bigMap, gridLayer, radarLayers = [], radarTimer, avyLayer, mapLegend;
function initBigMap(){
  if(!(window.L && window.L.map)){ needMap().then(()=>{ if(S.view==="maps") initBigMap(); }, ()=>{}); return; }
  if(!bigMap){
    bigMap = L.map("bigmap", {zoomControl:true, maxZoom:16}).setView([S.loc?.lat||44, S.loc?.lon||-121.6], 9);
    bigMapChrome();
    // back to the spot: one tap re-centers after panning around (sits under the zoom buttons)
    try{ const Rc = L.Control.extend({ options:{position:"topleft"}, onAdd(){ const b = L.DomUtil.create("a", "leaflet-bar mp-reset"); b.href = "#"; b.title = "Back to this spot"; b.setAttribute("role", "button"); b.setAttribute("aria-label", "Back to this spot");
        b.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>`;
        L.DomEvent.on(b, "click", e => { L.DomEvent.stop(e); if(S.loc) bigMap.flyTo([S.loc.lat, S.loc.lon], 9, {duration: .6}); }); return b; } });
      bigMap.addControl(new Rc()); }catch(e){}
    $("#gridGo").onclick = () => drawGrid(true);
    // a tap on open map asks first (a small bubble) instead of throwing up the whole pin form; panning taps stay harmless
    bigMap.on("click", e=>{ const {lat, lng} = e.latlng, box = document.createElement("div");
      box.innerHTML = `<button type="button" class="link" style="font-weight:600;padding:2px 0">Forecast for this spot ›</button>`;
      box.querySelector("button").onclick = () => { bigMap.closePopup(); openPicker(lat, lng, "Custom spot", null); };
      L.popup({closeButton:false, autoPan:false, offset:[0,-2]}).setLatLng(e.latlng).setContent(box).openOn(bigMap); });
    bigMap.on("zoomend", ()=>applyBackcountry()); bigMap.on("moveend", ()=>{ if(document.querySelector('#mapLayers [data-l="lyCams"]')?.classList.contains("on")) showCams(); if(document.querySelector('#mapLayers [data-l="lySnotel"]')?.classList.contains("on")) showSnotel(); });
  }
  setTimeout(()=>bigMap.invalidateSize(), 60);
  document.querySelectorAll("#mapWin button").forEach(b=>b.classList.toggle("on", +b.dataset.w===S.win));
  if(S.loc && (!S.mapFor || S.mapFor !== S.loc)){ bigMap.setView([S.loc.lat, S.loc.lon], 9); S.mapFor = S.loc; drawGrid(); }
  applyLayers();
}
// Map layers come in three groups (Snow, Weather, Terrain); one group's layers show at a time, and a dot marks
// any other group with a layer switched on
function mgSync(g){ const box = $("#mapLayers"); if(!box) return; if(g) box.dataset.g = g;
  document.querySelectorAll("#mapGroups button").forEach(b=>{ b.classList.toggle("on", b.dataset.g===box.dataset.g); b.classList.toggle("has", b.dataset.g!==box.dataset.g && !!box.querySelector(`button.on[data-g="${b.dataset.g}"]`)); }); }
document.querySelectorAll("#mapGroups button").forEach(b=>b.onclick=()=>mgSync(b.dataset.g));
// arriving on Maps: show the group whose layer was just switched on (the avalanche shortcut, the cams button), else stay put
function mgFocus(){ const box=$("#mapLayers"); if(!box) return; if(!box.querySelector(`button.on[data-g="${box.dataset.g}"]`)){ const f=box.querySelector("button.on[data-g]"); mgSync(f? f.dataset.g : null); } else mgSync(); }
function applyLayers(){ setTimeout(renderMapKey); setTimeout(()=>mgSync());
  const on = id => !!document.querySelector(`#mapLayers [data-l="${id}"]`)?.classList.contains("on");
  if(gridLayer){ on("lyGrid") ? gridLayer.addTo(bigMap) : gridLayer.remove(); }
  on("lyRadar") ? startRadar() : stopRadar();
  on("lyAvy") ? showAvy() : (avyLayer && avyLayer.remove());
  on("lySnotel") ? showSnotel() : (snotelLayer && snotelLayer.remove());
  on("lyPowder") ? showPowder() : (powderLayer && powderLayer.remove());
  on("lyCams") ? showCams() : (camLayer && camLayer.remove());
  on("lySat") ? startSat() : stopSat();
  on("lyFcRadar") ? startFcRadar() : stopFcRadar();
  applyBackcountry();
}

/* ---------- Big map: Topo / Satellite basemap and full screen ---------- */
function bigMapChrome(){
  const layers = { dark: L.layerGroup([L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Elevation/World_Hillshade_Dark/MapServer/tile/{z}/{y}/{x}",{maxZoom:16, maxNativeZoom:15, attribution:"Esri, USGS"}), L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",{maxZoom:16, maxNativeZoom:15, opacity:.55}), L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}",{maxZoom:16, maxNativeZoom:15, pane:"labelsTop"})]),
    topo: L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",{maxZoom:16, maxNativeZoom:15, attribution:"© OpenStreetMap, SRTM | © OpenTopoMap"}),
    sat: L.layerGroup([L.tileLayer(SAT_TILES,{maxZoom:16, maxNativeZoom:15, attribution:SAT_ATTR}), L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",{maxZoom:16, maxNativeZoom:15, opacity:.9})]) };
  if(!bigMap.getPane("labelsTop")){ bigMap.createPane("labelsTop"); bigMap.getPane("labelsTop").style.zIndex = 450; bigMap.getPane("labelsTop").style.pointerEvents = "none"; }
  let cur = store.get("bigBase2", document.documentElement.dataset.theme==="light"? "topo" : "dark"); if(!layers[cur]) cur="dark"; layers[cur].addTo(bigMap);
  const Base = L.Control.extend({ onAdd(){ const d=L.DomUtil.create("div","map-base"); L.DomEvent.disableClickPropagation(d);
    d.innerHTML=[["dark","Dark"],["topo","Topo"],["sat","Satellite"]].map(([k,l])=>`<button type="button" data-b="${k}">${l}</button>`).join("");
    const paint=()=>d.querySelectorAll("button").forEach(b=>b.classList.toggle("on", b.dataset.b===cur));   // toggle classes only: replacing the buttons would let the tap fall through to the map
    d.querySelectorAll("button").forEach(b=>b.onclick=()=>{ if(b.dataset.b===cur) return; bigMap.removeLayer(layers[cur]); cur=b.dataset.b; store.set("bigBase2",cur); layers[cur].addTo(bigMap); (layers[cur].eachLayer? layers[cur].eachLayer(x=>x.bringToBack()) : layers[cur].bringToBack()); paint(); });
    paint(); return d; } });
  new Base({position:"topright"}).addTo(bigMap);
  const Fs = L.Control.extend({ onAdd(){ const b=L.DomUtil.create("button","map-fsb"); b.type="button"; b.setAttribute("aria-label","Full screen map"); b.textContent="⤢"; L.DomEvent.disableClickPropagation(b);
    b.onclick=()=>{ const w=$("#mapWrap"), on=w.classList.toggle("full"); b.textContent = on? "✕" : "⤢"; document.body.style.overflow = on? "hidden" : ""; setTimeout(()=>{ bigMap.invalidateSize(); },80); }; return b; } });
  new Fs({position:"topright"}).addTo(bigMap);
}
/* ---------- Big map: smooth snow field with a timeline you can scrub or play ---------- */
const SNOW_STOPS = [[0.1,[125,211,252]],[1,[56,189,248]],[3,[29,111,176]],[6,[79,70,229]],[12,[124,58,237]],[24,[192,38,211]],[36,[244,63,94]],[60,[251,191,36]]];
function snowRGBA(v){ if(!isNum(v) || v < 0.1) return null; let i=0; while(i<SNOW_STOPS.length-1 && v >= SNOW_STOPS[i+1][0]) i++;
  const [a,ca]=SNOW_STOPS[i], nx=SNOW_STOPS[i+1]; let c=ca; if(nx){ const t=(v-a)/(nx[0]-a); c=ca.map((x,k)=>Math.round(x+(nx[1][k]-x)*t)); }
  return [...c, Math.round(255*Math.min(.78, .3 + .48*Math.min(1, v/1.5)))]; }
function snowLegendHTML(){ const unit = imp()? '"' : "cm"; const ticks=[1,3,6,12,24,36,60];
  return `<div class="sbar"><div class="sbar-g" style="background:linear-gradient(90deg,${SNOW_STOPS.map((s,i)=>`rgb(${s[1].join(",")}) ${Math.round(i/(SNOW_STOPS.length-1)*100)}%`).join(",")})"></div><div class="sbar-t">${["in",...ticks].map((t,i)=>`<span style="left:${i? Math.round((SNOW_STOPS.findIndex(s=>s[0]===t))/(SNOW_STOPS.length-1)*100) : 0}%">${i? (imp()? t : Math.round(t*2.54)) : (imp()? "in":"cm")}</span>`).join("")}</div></div>`; }
let snowField = null, snowFieldCanvas = null; S.tl = { mode:"fc", h:120, playing:false, timer:null };
function fieldImage(G, valOf){
  const N = G.N, sc = 12, W = (N-1)*sc+1; const cv = snowFieldCanvas ||= document.createElement("canvas"); cv.width=W; cv.height=W;
  const g = cv.getContext("2d"), img = g.createImageData(W, W), D = img.data;
  const vals = G.pts.map((_,i)=>valOf(i));
  for(let y=0;y<W;y++){ const fy=y/sc, iy=Math.min(N-2,Math.floor(fy)), ty=fy-iy;
    for(let x=0;x<W;x++){ const fx=x/sc, ix=Math.min(N-2,Math.floor(fx)), tx=fx-ix;
      // row 0 of the canvas is the north edge
      const r0=(N-1-iy), r1=(N-2-iy); const a=vals[r0*N+ix], b=vals[r0*N+ix+1], c=vals[r1*N+ix], d=vals[r1*N+ix+1];
      const v = (a*(1-tx)+b*tx)*(1-ty) + (c*(1-tx)+d*tx)*ty; const col = snowRGBA(v); if(!col) continue; const o=(y*W+x)*4; D[o]=col[0]; D[o+1]=col[1]; D[o+2]=col[2]; D[o+3]=col[3]; } }
  g.putImageData(img,0,0); return cv.toDataURL("image/png");
}
function tlTotals(G, h){ return G.pts.map((_,i)=>{ const s=G.snow?.[i] || [];   // a grid point whose batch didn't come back counts as no data, not a crash
 if(S.tl.mode==="past"){ let t=0; for(let k=Math.max(0,G.i0-24);k<G.i0;k++) t+=s[k]||0; return t; } let t=0; for(let k=G.i0;k<G.i0+h && k<s.length;k++) t+=s[k]||0; return t; }); }
function paintField(){
  const G = S.grid; if(!G || !bigMap) return; const tot = tlTotals(G, S.tl.h);
  const url = fieldImage(G, i=>tot[i]);
  const b = [[G.lat0, G.lon0],[G.lat0 + (G.N-1)*G.step, G.lon0 + (G.N-1)*G.step*1.35]];
  if(!snowField){ snowField = L.imageOverlay(url, b, {opacity:1, interactive:false, className:"snowfield"}); }
  else { snowField.setUrl(url); snowField.setBounds(L.latLngBounds(b)); }
  if(document.querySelector('#mapLayers [data-l="lyGrid"]')?.classList.contains("on")) snowField.addTo(bigMap);
  gridLayer = snowField;
  const mx = Math.max(...tot), t = G.times[Math.min(G.times.length-1, G.i0 + S.tl.h)];
  const lab = $("#tlLabel"); if(lab) lab.innerHTML = S.tl.mode==="past"
    ? `<b>Snowfall, last 24 hours</b> <span class="u">Estimated</span><small>From the model's last 24 hours · up to ${fmtSnow(mx)}</small>`
    : `<b>Forecast total snowfall</b><small>Now to ${t? `${dow(t.slice(0,10))} ${md(t.slice(0,10))} ${hl(+t.slice(11,13))}`:"—"} · up to ${fmtSnow(mx)}</small>`;
  const sl = $("#tlSlider"); if(sl){ sl.max = G.maxH; if(+sl.value !== S.tl.h) sl.value = S.tl.h; }
  const lg = $("#tlLegend"); if(lg && lg.dataset.u !== S.units){ lg.innerHTML = snowLegendHTML(); lg.dataset.u = S.units; }
  document.querySelectorAll("#mapWin button").forEach(b=>b.classList.toggle("on", S.tl.mode==="fc" && +b.dataset.w*24===S.tl.h));
}
function tlStop(){ if(S.tl.playing) S.tl.paused = true; S.tl.playing=false; clearInterval(S.tl.timer); const p=$("#tlPlay"); if(p) p.innerHTML = PLAY_SVG; }
const PLAY_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>`, PAUSE_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>`;
function tlPlay(){ if(S.tl.playing) return tlStop(); if(!S.grid) return; if(S.tl.mode==="past") setTlMode("fc");
  const max = S.grid.maxH; if(!S.tl.paused || S.tl.h >= max) S.tl.h = 3; S.tl.paused = false; S.tl.playing = true; $("#tlPlay").innerHTML = PAUSE_SVG;
  S.tl.timer = setInterval(()=>{ S.tl.h = Math.min(max, S.tl.h + 6); paintField(); if(S.tl.h >= max) tlStop(); }, 180); }
function setTlMode(m){ S.tl.mode = m; document.querySelectorAll("#tlMode button").forEach(b=>b.classList.toggle("on", b.dataset.m===m)); const tl=$("#tlRow"); if(tl) tl.classList.toggle("dim", m==="past"); paintField(); }
function wireTimeline(){
  const sl = $("#tlSlider"); if(!sl || sl.dataset.w) return; sl.dataset.w = 1;
  sl.oninput = ()=>{ tlStop(); S.tl.paused = false; if(S.tl.mode!=="fc") setTlMode("fc"); S.tl.h = +sl.value; paintField(); };
  $("#tlPlay").onclick = tlPlay;
  $("#tlBack").onclick = ()=>{ tlStop(); S.tl.h = Math.max(3, S.tl.h - 24); paintField(); };
  $("#tlFwd").onclick = ()=>{ tlStop(); S.tl.h = Math.min(S.grid?.maxH||240, S.tl.h + 24); paintField(); };
  document.querySelectorAll("#tlMode button").forEach(b=>b.onclick=()=>{ tlStop(); setTlMode(b.dataset.m); });
}
async function drawGrid(){
  if(!S.loc || !bigMap) return; tlStop();
  const bnd = bigMap.getBounds(), c = bigMap.getCenter(); const N = 11;
  const span = Math.min(3.2, Math.max(0.5, Math.max(bnd.getNorth()-bnd.getSouth(), (bnd.getEast()-bnd.getWest())/1.35) * 1.1));
  const step = span/(N-1); const lat0 = c.lat - span/2, lon0 = c.lng - span*1.35/2;
  const pts = []; for(let a=0;a<N;a++) for(let b=0;b<N;b++) pts.push([lat0 + a*step, lon0 + b*step*1.35]);
  const gk = [lat0.toFixed(2), lon0.toFixed(2), span.toFixed(2), new Date().toISOString().slice(0,13)].join(",");
  if(S.gridCache?.k === gk){ S.grid = S.gridCache.g; paintField(); wireTimeline(); applyLayers(); return; }
  $("#mapStatus").textContent = "Modeling the snow map…";
  try{
    let j = await getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${pts.map(p=>p[0].toFixed(3)).join(",")}&longitude=${pts.map(p=>p[1].toFixed(3)).join(",")}&hourly=temperature_2m,precipitation,freezing_level_height&timezone=auto&past_days=1&forecast_days=10`);
    if(!Array.isArray(j)) j=[j];
    const H0 = j[0].hourly; const nk = new Date(Date.now()+j[0].utc_offset_seconds*1000).toISOString().slice(0,13)+":00"; const i0 = Math.max(0, H0.time.findIndex(t=>t>=nk));
    const snow = j.map(r=>{ const H=r.hourly, ref=r.elevation; return H.time.map((_,k)=>{ const v=snowAt(H.precipitation[k],H.temperature_2m[k],H.freezing_level_height?.[k],ref,ref); return v? v.snow : 0; }); });
    S.grid = { N, step, lat0, lon0, pts, snow, times:H0.time, i0, maxH: Math.min(240, H0.time.length - i0 - 1) }; S.gridCache = {k:gk, g:S.grid};
    S.tl.h = Math.min(S.grid.maxH, S.tl.h || S.win*24);
    paintField(); wireTimeline();
    $("#mapStatus").textContent = "Each point is modeled at its real elevation. Move the map, then tap Model this view.";
    applyLayers();
  }catch(e){ console.warn("snow map", e); $("#mapStatus").textContent = S.omLimited? "The free weather service has hit its hourly limit for this network. Try the snow map again later." : "The snow map didn't load. Pull down to try again."; }
}

async function startRadar(){
  if(radarTimer) return;
  try{
    const j = await getJSON("https://api.rainviewer.com/public/weather-maps.json");
    const frames = [...(j.radar?.past||[]), ...(j.radar?.nowcast||[])].slice(-12);
    if(!frames.length) throw 0;
    radarLayers = frames.map(f=>L.tileLayer(`${j.host}${f.path}/256/{z}/{x}/{y}/2/1_1.png`, {opacity:0, maxNativeZoom:7, maxZoom:16, attribution:"Radar © RainViewer"}).addTo(bigMap));
    let k = 0;
    radarTimer = setInterval(()=>{ radarLayers.forEach((l,i)=>l.setOpacity(i===k? .7 : 0)); const t = new Date(frames[k].time*1000); $("#radarTime").textContent = "Radar " + t.toLocaleTimeString([], {hour:'numeric', minute:'2-digit'}); k = (k+1) % radarLayers.length; }, 600);
  }catch(e){ $("#radarTime").textContent = "Radar isn't loading right now. It usually comes back within a few minutes."; }
}
/* ---------- Morning card: what the morning brief opens. The whole morning on one card, all from what the page already
   shows: the call and best window, overnight snow, temperature, wax (estimate), grooming and the road. */


/* Full-screen radar loop around the spot: the same RainViewer radar as the Maps tab, the last two hours plus its short nowcast. */

function stopRadar(){ clearInterval(radarTimer); radarTimer=null; radarLayers.forEach(l=>l.remove()); radarLayers=[]; const t=$("#radarTime"); if(t) t.textContent=""; }
async function showAvy(){
  const A = await loadAvy(); if(avyLayer) avyLayer.remove();
  avyLayer = L.geoJSON(A, { style: f => ({ color:tk("surface-100"), weight:1, fillColor:(AVY[+f.properties.danger_level]||[0,tk("line-strong")])[1], fillOpacity:.35 }),
    onEachFeature:(f,l)=>l.bindPopup(`<b>${f.properties.name}</b><br>${f.properties.center||""}<br>${(AVY[+f.properties.danger_level]||["No rating"])[0]}${f.properties.link?`<br><a href="${f.properties.link}" target="_blank">Forecast</a>`:""}`) }).addTo(bigMap);
}

/* ================= Extended outlook ================= */
async function loadOutlook(loc){
  const ref = ((loc.base+loc.top)/2)/FT; const base = `latitude=${loc.lat}&longitude=${loc.lon}&elevation=${ref.toFixed(0)}&timezone=auto`;
  const extU = m => `https://ensemble-api.open-meteo.com/v1/ensemble?${base}&hourly=temperature_2m,precipitation&models=${m}&forecast_days=35`;
  const ext = getJSON(extU("gfs05")).catch(()=>getJSON(extU("gfs_seamless"))).catch(()=>null);
  const seas = getJSON(`https://seasonal-api.open-meteo.com/v1/seasonal?${base}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&forecast_days=183`)
    .catch(()=>getJSON(`https://seasonal-api.open-meteo.com/v1/seasonal?${base}&six_hourly=temperature_2m,precipitation&forecast_days=183`).catch(()=>null));
  const [e, s] = await Promise.all([ext, seas]);
  return { loc, ref, ext: e?.hourly || null, seas: s ? (s.daily ? {kind:"daily", d:s.daily} : s.six_hourly ? {kind:"6h", d:s.six_hourly} : null) : null };
}
function membersOf(H, name){ return Object.keys(H).filter(k=>k===name || k.startsWith(name+"_")).map(k=>H[k]).filter(a=>Array.isArray(a) && a.some(isNum)); }
async function renderOutlook(){
  let el = $("#lrWeeks") || $("#view-outlook"); if(!S.loc) return;
  if(!S.data){ el.innerHTML = `<div class="card"><h2>Extended outlook</h2><div class="skel" style="height:22px;margin:12px 0 8px;border-radius:10px"></div><div class="skel" style="height:150px;border-radius:10px"></div></div>`; return; }
  if(!S.outlook || S.outlook.loc !== S.loc){
    el.innerHTML = `<div class="panel"><h2>Extended outlook</h2><div class="loading"><div class="spin"></div>Loading the 35-day ensemble and seasonal models…</div></div>`;
    const L0 = S.loc; const o = await loadOutlook(L0); if(S.loc !== L0) return; S.outlook = o; if(S.data) S.data.outlookCache = o; el = $("#lrWeeks") || $("#view-outlook"); if(!el) return;
  }
  if(S.charts.week){ S.charts.week.destroy(); } if(S.charts.month){ S.charts.month.destroy(); }
  ensureSeason();
  const O = S.outlook, e = bandElev(), today = todayStr();
  // weekly from GFS ensemble (35d)
  let weekHTML = `<div class="sub">The 35-day ensemble isn't available right now.</div>`, weeks = [];
  if(O.ext){
    const H = O.ext, P = Object.keys(H).filter(k=>k.startsWith("precipitation"));
    const mem = P.map(k=>({P:H[k], T:H["temperature_2m"+k.slice("precipitation".length)]})).filter(m=>m.T);
    for(let w=0; w<5; w++){
      const a = dateAdd(today, w*7), b = dateAdd(today, w*7+7);
      const tots = mem.map(m=>{ let s=0, n=0; H.time.forEach((t,i)=>{ const d=t.slice(0,10); if(d>=a && d<b){ const v=snowAt(m.P[i], m.T[i], null, O.ref, e); if(v){ s+=v.snow; n++; } } }); return n>100? s : null; }).filter(isNum);
      if(!tots.length) continue;
      // normal from ERA5 history for the same calendar window
      let norm = null; const Z = S.season && S.season.loc===S.loc ? S.season : null;
      if(Z?.hist){ const hd = dailySnow(Z.hist, e, Z.ref); const yrs=[]; for(let y=Z.sy-10;y<Z.sy;y++){ let s=0,n=0; for(let k=0;k<7;k++){ const d0 = dateAdd(a,k), d = (+d0.slice(0,4) + (y - Z.sy)) + d0.slice(4); if(hd.has(d)){ s+=hd.get(d); n++; } } if(n>=6) yrs.push(s); } if(yrs.length>=5) norm = pct(yrs,.5); }
      weeks.push({w, a, lo:pct(tots,.1), med:pct(tots,.5), hi:pct(tots,.9), p6:Math.round(100*tots.filter(v=>v>=6).length/tots.length), norm, n:tots.length});
    }
    weekHTML = `<div class="tablewrap"><table><tr><th class="m">Week of</th><th>Snow</th><th>6"+ odds</th><th>vs normal</th></tr>${weeks.map(x=>{ const r = isNum(x.norm)&&x.norm>0.3 ? x.med/x.norm : null; const sig = r==null? "—" : (r>=1.3? `<i class="sdot" style="background:${tk("quality-epic")}"></i>` : r<=0.7? `<i class="sdot" style="background:${tk("signal-warn")}"></i>` : `<i class="sdot" style="background:${tk("text-3")}"></i>`) + Math.round(r*100)+"%";
      return `<tr><td class="m"><b>${x.w===0?"This week":x.w===1?"Next week":dow(x.a)+" "+md(x.a)}</b></td><td><b>${fmtSnow(x.med)}</b><div class="muted">${fmtSnow(x.lo)}–${fmtSnow(x.hi)}</div></td><td>${x.p6}%</td><td>${sig}</td></tr>`; }).join("")}</table></div>
      <div class="muted" style="margin-top:8px">Normal is the 10-winter median for the same week. Treat weeks 3–5 as a trend (stormy or dry), not as amounts.</div>`;
  }
  // seasonal monthly
  let monthHTML = `<div class="sub">Seasonal model data isn't available right now.</div>`; let months = [];
  if(O.seas){
    const D = O.seas.d, t = D.time; const isD = O.seas.kind==="daily";
    const tmx = isD? membersOf(D,"temperature_2m_max") : membersOf(D,"temperature_2m"), tmn = isD? membersOf(D,"temperature_2m_min") : null, pr = isD? membersOf(D,"precipitation_sum") : membersOf(D,"precipitation");
    const byM = {};
    t.forEach((tt,i)=>{ const m = tt.slice(0,7); if(m < today.slice(0,7)) return; const o = byM[m] ||= {T:[], P:0, n:0};
      const tv = tmx.map((a,k)=> isD ? (a[i] + (tmn[k]?.[i] ?? a[i]))/2 : a[i]).filter(isNum); const pv = pr.map(a=>a[i]).filter(isNum);
      if(tv.length) o.T.push(tv.reduce((x,y)=>x+y,0)/tv.length); if(pv.length){ o.P += pv.reduce((x,y)=>x+y,0)/pv.length; o.n++; } });
    // climatology from ERA5 history
    const Z = S.season && S.season.loc===S.loc ? S.season : null; const clim = {};
    if(Z?.hist){ const H = Z.hist; H.time.forEach((tt,i)=>{ const mm = tt.slice(5,7), y = tt.slice(0,4); const c = clim[mm] ||= {T:0,Tn:0,P:{}}; if(isNum(H.temperature_2m[i])){ c.T+=H.temperature_2m[i]; c.Tn++; } if(isNum(H.precipitation[i])) c.P[y]=(c.P[y]||0)+H.precipitation[i]; }); }
    months = Object.entries(byM).slice(0,6).map(([m,o])=>{ const c = clim[m.slice(5,7)]; const Tm = o.T.length? o.T.reduce((a,b)=>a+b,0)/o.T.length : null;
      const Tc = c && c.Tn ? c.T/c.Tn - LAPSE*0 : null; const Pc = c ? pct(Object.values(c.P),.5) : null;
      const dim = new Date(Date.UTC(+m.slice(0,4), +m.slice(5,7), 0)).getUTCDate(); const Pm = o.n ? o.P * (isD? dim/o.n : dim*4/o.n) : null;
      return {m, Tm, Tc, Pm, Pc}; });
    const MN = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    monthHTML = `<div class="tablewrap"><table><tr><th class="m">Month</th><th>Temp</th><th>Precip</th><th>Snow lean</th></tr>${months.map(x=>{ const dT = isNum(x.Tm)&&isNum(x.Tc)? x.Tm-x.Tc : null; const pP = isNum(x.Pm)&&isNum(x.Pc)&&x.Pc>5? Math.round(100*x.Pm/x.Pc) : null;
      const lean = dT==null||pP==null ? "—" : (pP>=110 && dT<=0.5) ? `<i class="sdot" style="background:${tk("quality-good")}"></i>Good` : (pP<=85 || dT>=1.5) ? `<i class="sdot" style="background:${tk("signal-warn")}"></i>Poor` : `<i class="sdot" style="background:${tk("text-3")}"></i>Neutral`;
      return `<tr><td class="m"><b>${MN[+x.m.slice(5,7)-1]}</b></td><td>${dT==null?"—":(dT>0?"+":"")+(imp()? (dT*9/5).toFixed(1)+"°" : dT.toFixed(1)+"°")}</td><td>${pP==null?"—":pP+"%"}</td><td>${lean}</td></tr>`; }).join("")}</table></div>
      <div class="muted" style="margin-top:8px">Seasonal model vs. this spot's 10-winter normal. Treat ±1° and ±10% as noise; this is a lean, not a forecast.</div>`;
  }
  el.innerHTML = `<div class="card"><h2>Next 5 weeks</h2><div class="sub">${fmtEl(e)} · GFS 35-day ensemble</div>${weekHTML}
     ${weeks.length? `<div class="chartbox" style="height:220px;margin-top:12px"><canvas id="cWeek"></canvas></div>`:""}</div>`;
  const mh = `<div class="card"><h2>Next 6 months</h2><div class="sub">Is the winter leaning cold and stormy, or warm and dry?</div>${monthHTML}</div>`; const mb = $("#lrMonths"); if(mb) mb.innerHTML = mh; else el.insertAdjacentHTML("beforeend", mh);
  if(weeks.length){ const o = chartBase(); const lab = weeks.map(x=>md(x.a));
    S.charts.week = new Chart($("#cWeek"), {type:"bar", data:{labels:lab, datasets:[
      {label:"Median", data:weeks.map(x=>snowNum(x.med)), backgroundColor:tk("quality-great"), borderRadius:4},
      {label:"90th pct", data:weeks.map(x=>snowNum(x.hi)), backgroundColor:tka("quality-epic",0.35), borderRadius:4},
      {type:"line", label:"Normal", data:weeks.map(x=>isNum(x.norm)?snowNum(x.norm):null), borderColor:tk("text"), borderDash:[5,4], pointRadius:3}
    ]}, options:o}); }
}


/* ================= Polish helpers ================= */
// The last good forecast page for each spot, kept in Cache Storage (the old localStorage copy outgrew its ~5 MB limit
// and silently stopped saving). Shown instantly on open while fresh data loads.
const SNAP_CACHE = "snowline-snaps", snapKey = n => "/__snap/" + encodeURIComponent(n);
const SNAPS = new Map();   // in-memory copy so a spot opens with zero wait
function saveSnap(loc){ if(S.data && Object.keys(S.data.models).filter(id=>id!=="hrrr").length < 4) return;   // only keep complete forecasts as the fallback copy
  const html = $("#app").innerHTML, s = {t: Date.now(), html}; SNAPS.set(loc.name, s);
  try{ caches.open(SNAP_CACHE).then(async c=>{ await c.put(snapKey(loc.name), new Response(html, {headers:{"content-type":"text/html","x-at":String(s.t)}}));
    const keys = await c.keys(); if(keys.length > 8){ const ages = await Promise.all(keys.map(async k=>[k, +((await c.match(k))?.headers.get("x-at"))||0])); ages.sort((a,b)=>a[1]-b[1]).slice(0, keys.length-8).forEach(([k])=>c.delete(k)); } }).catch(()=>{}); }catch(e){} }
async function getSnap(name){ if(SNAPS.has(name)) return SNAPS.get(name);
  try{ const c = await caches.open(SNAP_CACHE), r = await c.match(snapKey(name)); if(r){ const s = {t: +r.headers.get("x-at")||0, html: await r.text()}; SNAPS.set(name, s); return s; } }catch(e){} return null; }
try{ localStorage.removeItem("snowline_snap"); }catch(e){}   // free the space the old copies took
(async()=>{ try{ const c = await caches.open(SNAP_CACHE); for(const k of await c.keys()){ const r = await c.match(k); if(r) SNAPS.set(decodeURIComponent(new URL(k.url).pathname.slice(8)), {t:+r.headers.get("x-at")||0, html: await r.text()}); } }catch(e){} })();
function toast(msg){ const t=$("#toast"); t.textContent=msg; t.classList.add("on"); clearTimeout(toast._t); toast._t=setTimeout(()=>t.classList.remove("on"),2200); }
/* A new version was saved in the background: offer it without interrupting. */
if("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", e=>{ if(e.data?.type!=="app-updated" || document.querySelector(".upd-bar")) return;
  // just opened and not touched yet: switch to the new version straight away (once), instead of asking
  if(performance.now() < 6000 && !window.__touched && (window.scrollY||0) < 80 && !sessionStorage.getItem("sl_autoReload")){ try{ sessionStorage.setItem("sl_autoReload","1"); }catch(_){} location.reload(); return; }
  const b = document.createElement("button"); b.className = "upd-bar"; b.innerHTML = `<b>Snowline was updated</b><span>Tap to refresh</span>`; b.onclick = ()=>location.reload();
  document.body.appendChild(b); setTimeout(()=>b.classList.add("on"), 30); });
const localToday = () => spotDate();
function miniBars(vals){ const w=4, gap=2, H=18; const mx=Math.max(4,...vals); return `<svg width="${vals.length*(w+gap)}" height="${H}" viewBox="0 0 ${vals.length*(w+gap)} ${H}">${vals.map((v,i)=>{ const h=Math.max(1.5, v/mx*H); return `<rect x="${i*(w+gap)}" y="${H-h}" width="${w}" height="${h}" rx="1" fill="${v<0.05?tk("surface-200"):barColor(v)}"/>`; }).join("")}</svg>`; }
function a2hsHTML(){
  if(APP.standalone){   // opened from the Home Screen: point to snow alerts if they're off, but only on the forecast when a real storm is coming
    if(store.get("pushOn") || store.get("hiAlerts") || (location.hash||"#forecast")==="#forecast" && !S.snowSoon) return "";
    return `<div class="callout tip ih" id="a2hs"><span class="ih-ic">${ico(ICONS.bell,20)}</span><div><b>Get a heads-up when snow is coming</b><br><span class="muted">Plus a short morning brief on snow days.</span><br><button class="link ih-go" onclick="store.set('hiAlerts',1);location.hash='alerts'">Turn on snow alerts</button></div><button class="ih-x" aria-label="Dismiss" onclick="store.set('hiAlerts',1);this.parentElement.remove()">✕</button></div>`; }
  if(!APP.mobile || (store.get("visits",0) < 2 && !S.favs.length) || Date.now() < store.get("a2hsSnooze",0)) return "";
  return `<div class="callout tip ih" id="a2hs"><img src="/icon-192.png" alt="" width="40" height="40"><div><b>Add Snowline to your Home Screen</b><br><span class="muted">Opens like an app, one tap to your spots.</span><br><button class="link ih-go" onclick="openInstall()">Show me how</button></div><button class="ih-x" aria-label="Not now" onclick="store.set('a2hsSnooze',Date.now()+21*864e5);this.parentElement.remove()">✕</button></div>`;
}
async function refreshView(){ S.freshAsk = Date.now() + 30e3; const v=S.view||"forecast"; if(v==="forecast" && S.loc){ MEM.delete(S.loc.name); await load(S.loc); } else if(v==="favs") await renderFavs(true); else if(v==="finder") await renderFinder(true); else if(v==="maps") await drawGrid(); }
// scroll: compact title + auto-hide controls
(function(){ let lastY=0; addEventListener("scroll",()=>{ const y=scrollY; $("#top").classList.toggle("scrolled", y>44);
  const c=$("#ctrl"); if(c){ if(y>lastY+6 && y>220) c.classList.add("hide"); else if(y<lastY-6 || y<160) c.classList.remove("hide"); } lastY=y; }, {passive:true}); })();
// pull to refresh
(function(){ let y0=null, dy=0; const ind=$("#ptr");
  addEventListener("touchstart",e=>{ if(scrollY<=0 && !document.querySelector(".sheet.on") && !e.target.closest("#bigmap,.ss-r,.hs,.dh,.tablewrap")){ y0=e.touches[0].clientY; dy=0; } else y0=null; },{passive:true});
  addEventListener("touchmove",e=>{ if(y0==null) return; dy=e.touches[0].clientY-y0; if(dy>0){ const h=Math.min(84,dy*.45); ind.style.height=h+"px"; ind.classList.toggle("ready",h>=64); } },{passive:true});
  addEventListener("touchend",()=>{ if(y0==null) return; const ready=ind.classList.contains("ready"); ind.classList.remove("ready"); y0=null;
    if(ready){ ind.classList.add("busy"); ind.style.height="56px"; refreshView().catch(()=>{}).finally(()=>{ ind.classList.remove("busy"); ind.style.height="0"; }); } else ind.style.height="0"; });
})();

/* ================= NEXT-LEVEL: shared ================= */
const API = "/api";
// The same read asked for twice within a minute (often by two redraws) goes out once; each caller gets its own copy,
// and any write to an endpoint forgets what was saved for it.
const apiMemo = new Map();
const apiCopy = j => { try{ return structuredClone(j); }catch(e){ return JSON.parse(JSON.stringify(j)); } };
async function api(path, opts){
  if(opts){ const base = path.split("?")[0]; for(const k of apiMemo.keys()) if(k.split("?")[0] === base) apiMemo.delete(k); return apiRaw(path, opts); }
  const m = apiMemo.get(path); if(m && Date.now() - m.t < 60e3) return m.p.then(apiCopy);
  const p = apiRaw(path); apiMemo.set(path, {t: Date.now(), p}); p.catch(() => apiMemo.delete(path));
  return p.then(apiCopy);
}
async function apiRaw(path, opts){ const r = await fetch(API+path, opts); if(!r.ok && r.status!==200) { const e = new Error(r.status); e.status=r.status; try{ e.body = await r.json(); }catch(_){} throw e; } return r.json(); }
S.disc = {}; S.learnOn = store.get("learnOn", true);
const SNOTEL_MAX_KM = 30;

/* ---------- Sun geometry & slope aspects ---------- */
function sunPos(date, lat, lon){
  const rad=Math.PI/180, d=(date.getTime() - Date.UTC(2000,0,1,12))/864e5;
  const g=(357.529+0.98560028*d)*rad, q=280.459+0.98564736*d;
  const Lm=(q+1.915*Math.sin(g)+0.020*Math.sin(2*g))*rad, ec=(23.439-0.00000036*d)*rad;
  const ra=Math.atan2(Math.cos(ec)*Math.sin(Lm), Math.cos(Lm)), dec=Math.asin(Math.sin(ec)*Math.sin(Lm));
  const gmst=((18.697374558+24.06570982441908*d)%24+24)%24; const H=(gmst*15+lon)*rad-ra, la=lat*rad;
  const elev=Math.asin(Math.sin(la)*Math.sin(dec)+Math.cos(la)*Math.cos(dec)*Math.cos(H));
  const az=Math.atan2(-Math.sin(H), Math.tan(dec)*Math.cos(la)-Math.sin(la)*Math.cos(H));
  return {elev, az:(az+2*Math.PI)%(2*Math.PI)};
}
function aspectFactor(sun, aspectDeg, slopeDeg=30){
  if(sun.elev<=0.03) return 0; const rad=Math.PI/180, s=slopeDeg*rad, a=aspectDeg*rad;
  const cosi=Math.cos(s)*Math.sin(sun.elev)+Math.sin(s)*Math.cos(sun.elev)*Math.cos(sun.az-a);
  return Math.min(3, Math.max(0,cosi)/Math.max(0.08,Math.sin(sun.elev)));
}
// solar input on a 30° slope of the given aspect, relative to flat ground
function aspectSun(C, i, c, aspect){
  const sw = isNum(c.SW)? c.SW : 0; if(aspect==null || !sw) return sw;
  const t = new Date(Date.parse(C.time[i]+":00Z") - S.data.offset*1000);
  const sp = sunPos(t, S.loc.lat, S.loc.lon); const dir = 0.1 + 0.8*(1 - (isNum(c.CC)? c.CC : 50)/100);
  return sw*((1-dir) + dir*aspectFactor(sp, aspect));
}
const WETK = new Set(["corn","soft","slush","damp","rain"]);
function aspectNote(C, d){
  const N = S.ctx.SIMN, So = S.ctx.SIMS; if(!N || !So) return null;
  let sWet=null, nWet=null, sAM=null, nAM=null;
  for(let h=7; h<=16; h++){ const q=at(C,So,d,h), r=at(C,N,d,h); if(!q?.sim||!r?.sim) continue;
    if(h===8){ sAM=q.sim; nAM=r.sim; }
    if(sWet==null && WETK.has(q.sim.key)) sWet={h, sim:q.sim}; if(nWet==null && WETK.has(r.sim.key)) nWet={h, sim:r.sim}; }
  if(!sAM) return null;
  const nordic = !isAlp();
  const sTxt = sWet ? (nordic? `Sunny stretches soften by ${hl(sWet.h)}` : `South faces soften by ${hl(sWet.h)}`) : (nordic? "Sunny stretches don't soften" : "South faces don't soften");
  const nTxt = nWet ? (nordic? `shaded trail softens by ${hl(nWet.h)}` : `north softens by ${hl(nWet.h)}`) : (nordic? "shaded trail doesn't" : "north doesn't");
  if(sWet && nWet && sWet.h === nWet.h) return { line: `Every aspect ${nordic? "is soft" : "softens"} by ${hl(sWet.h)}.`, sAM, nAM, sWet, nWet };
  return { line: `${sTxt}; ${nTxt}.`, sAM, nAM, sWet, nWet };
}

/* ---------- Storm timeline ---------- */
function findStorms(C){
  const out=[]; let cur=null, gap=0;
  for(let i=C.nowIdx;i<C.time.length;i++){
    const c=C.cons[i]; const s=c? c.snow : 0, wet = c && c.P>=0.3;
    if(s>=0.05 || wet){ if(!cur) cur={a:i,b:i,tot:0,rainMm:0,peak:{v:0,i}}; cur.b=i; cur.tot+=s; cur.rainMm += c? Math.max(0,(1-(c.frac??1))*c.P) : 0; if(s>cur.peak.v) cur.peak={v:s,i}; gap=0; }
    else if(cur){ if(++gap>6){ out.push(cur); cur=null; gap=0; } }
  }
  if(cur) out.push(cur);
  return out.filter(x=>x.tot>=2);
}
const tLabel = (C,i) => { const t=C.time[i]; return `${dow(t.slice(0,10))} ${hl(+t.slice(11,13))}`; };
function renderStorm(C, SIM, e){
  const el = $("#stormCard"); if(!el) return;
  const st = findStorms(C)[0]; if(!st){ el.remove(); return; }
  const a0 = Math.max(C.nowIdx, st.a-3), b0 = Math.min(C.time.length-1, st.b+3);
  let dayHrs=0, dayTot=0, slMin=Infinity, slMax=-Infinity, slrA=0, slrW=0, maxG=0;
  for(let i=st.a;i<=st.b;i++){ const c=C.cons[i]; if(!c) continue; const h=+C.time[i].slice(11,13);
    if(h>=9 && h<16 && c.snow>=0.2){ dayHrs++; dayTot+=c.snow; }
    if(c.P>0.2){ slMin=Math.min(slMin,c.sl); slMax=Math.max(slMax,c.sl); }
    if(c.snow>0.02){ slrA+=c.slr*c.snow; slrW+=c.snow; } if(isNum(c.G)) maxG=Math.max(maxG,c.G); }
  const endD = C.time[st.b].slice(0,10), endH = +C.time[st.b].slice(11,13);
  const after = endH < 7 ? endD : dateAdd(endD,1);
  const ratio = slrW? slrA/slrW : 10;
  const verdict = S.mode==="bc"
    ? `<b>Snow ends around ${tLabel(C,st.b)}.</b> New snow${maxG>=50? " and strong wind" : ""} add weight to the snowpack, and avalanche danger often rises during and after storms. Check the avalanche center's forecast for each day you plan to go.`
    : isAlp()
    ? (dayHrs>=3 && maxG<70
      ? `<b>Ski the storm:</b> about ${fmtSnow(dayTot)} falls during lift hours, ${ratio>=13?"light and deep":"heavier and supportive"}. Then hit the <b>morning after</b> on ${dow(after)}.`
      : `<b>Wait for the morning after:</b> most of it falls ${dayHrs? "outside lift hours" : "overnight"}${maxG>=70? " with strong winds" : ""}, so it's on the ground by ${dow(after)} morning.`)
    : (dayHrs>=3
      ? `<b>Expect soft, slow trails while it snows</b> (about ${fmtSnow(dayTot)} during the day)${maxG>=60? ", with wind drifting the open sections" : ""}. The forecast favors <b>${dow(after)}</b> for ${S.mode==="skate"? "skating" : "classic skiing"}, once the trails are groomed.`
      : `<b>Most of it falls overnight.</b> ${dow(after)} morning should bring fresh snow on the trails; it skis best once it's groomed${S.mode==="classic"? " and the tracks are set" : ""}.`);
  const rainNote = st.rainMm > 3 ? ` · <span style="color:${PT.rain}">some rain at this elevation</span>` : "";
  el.innerHTML = `<div class="card-h"><h2>Storm Timeline${tipI("storm")}</h2><span class="muted">${fmtEl(e)}</span></div>
    <div class="storm-h"><div><div class="muted">Next storm</div><b>${tLabel(C,st.a)} → ${tLabel(C,st.b)}</b></div><div style="text-align:right"><div class="num" style="font-size:26px;color:var(--ice)">${fmtSnow(st.tot)}</div><div class="muted">storm total</div></div></div>
    <div class="kv" style="margin:12px 0">
      <div><div class="l">Peak rate</div><div class="v">${fmtSnow(st.peak.v,1)}/hr · ${tLabel(C,st.peak.i)}</div></div>
      <div><div class="l">Quality</div><div class="v">${ratio>=15?"Light & fluffy":ratio>=11?"Average":"Heavy & dense"} <small class="muted">${Math.round(ratio)}:1</small>${tipI("ratio")}</div></div>
      <div><div class="l">Wind</div><div class="v">gusts to ${fmtWind(maxG)} ${windU()}</div></div>
    </div>
    <div class="callout" style="margin:0 0 12px">${verdict}${rainNote}</div>
    <div class="mtn-wrap"><svg id="mtnSvg" viewBox="0 0 340 170" width="100%"></svg></div>
    <div class="row" style="flex-wrap:nowrap;gap:12px;margin-top:8px"><button class="ibtn" id="stormPlay" aria-label="Play">▶</button><input type="range" id="stormRange" min="${a0}" max="${b0}" value="${st.a}" style="flex:1"></div>
    <div class="muted" style="font-size:12px;margin:12px 0 2px">How hard it snows, hour by hour · tap a bar to see that moment</div>
    <div class="chartbox" style="height:150px"><canvas id="cStorm"></canvas></div>`;
  const L0=S.loc, lo=Math.min(L0.base-1500, isFinite(slMin)? slMin*FT-500 : L0.base-1500), hi=Math.max(L0.top+800, isFinite(slMax)? slMax*FT+500 : L0.top+800);
  const yOf = ft => 150 - (ft-lo)/(hi-lo)*130;
  let acc = 0; const accAt = {}; for(let i=a0;i<=b0;i++){ acc += C.cons[i]?.snow||0; accAt[i]=acc; }
  let draw = (i) => {
    const c = C.cons[i]; if(!c) return; const slFt = Math.max(lo, Math.min(hi, c.sl*FT)), y = yOf(slFt);
    const peakY = yOf(L0.top), baseY = yOf(L0.base), meY = yOf(bandElev()*FT); const ty = ptype(c);
    const flakes = c.snow>=0.05 ? Array.from({length:Math.min(40, Math.round(c.snow*30)+4)},(_,k)=>`<circle cx="${(k*53+i*17)%340}" cy="${(k*37+i*29)%Math.max(10,y)}" r="1.6" fill="${y<peakY? PT.rain : tk("text")}" opacity=".8"/>`).join("") : "";
    $("#mtnSvg").innerHTML = `
      <defs><clipPath id="mclip"><path d="M0 160 L60 ${baseY} L120 ${yOf((L0.base+L0.top)/2)} L175 ${peakY} L230 ${yOf((L0.base+L0.top)/2+300)} L290 ${baseY} L340 160 Z"/></clipPath>
      <linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tk("surface-200")}"/><stop offset="1" stop-color="${tk("surface-200")}"/></linearGradient></defs>
      <rect width="340" height="170" fill="${tk("surface-100")}" rx="10"/>${flakes}
      <path d="M0 160 L60 ${baseY} L120 ${yOf((L0.base+L0.top)/2)} L175 ${peakY} L230 ${yOf((L0.base+L0.top)/2+300)} L290 ${baseY} L340 160 Z" fill="url(#mg)"/>
      <rect x="0" y="0" width="340" height="${y}" fill="${tk("text")}" opacity=".92" clip-path="url(#mclip)"/>
      <line x1="0" x2="340" y1="${y}" y2="${y}" stroke="${PT.mix}" stroke-dasharray="5 4" stroke-width="1.5"/>
      <text x="6" y="${Math.max(12,y-4)}" fill="${PT.mix}" font-size="10" font-weight="700">snow level ${fmtEl(c.sl)}</text>
      <line x1="150" x2="200" y1="${meY}" y2="${meY}" stroke="${tk("signal-warn")}" stroke-width="2"/><text x="204" y="${meY+3}" fill="${tk("signal-warn")}" font-size="10">you</text>
      <text x="334" y="16" text-anchor="end" fill="${tk("text")}" font-size="12" font-weight="700">${tLabel(C,i)}</text>
      <text x="334" y="30" text-anchor="end" fill="${ty==="none"?tk("text-2"):PT[ty]}" font-size="11">${c.snow>=0.05? fmtSnow(c.snow,1)+"/hr" : ty==="rain"? "rain" : "—"} · ${fmtT(c.Te)}</text>
      <text x="334" y="44" text-anchor="end" fill="${tk("glacier")}" font-size="10.5">${fmtSnow(accAt[i]||0)} so far</text>`;
  };
  const rng=$("#stormRange"); rng.oninput=()=>draw(+rng.value); draw(+rng.value);
  let timer=null; $("#stormPlay").onclick=()=>{ if(timer){ clearInterval(timer); timer=null; $("#stormPlay").textContent="▶"; return; }
    $("#stormPlay").textContent="❚❚"; if(+rng.value>=b0) rng.value=a0; timer=setInterval(()=>{ let v=+rng.value+1; if(v>b0){ clearInterval(timer); timer=null; $("#stormPlay").textContent="▶"; return; } rng.value=v; draw(v); }, 140); };
  // rate + snow level chart
  const idx=[]; for(let i=a0;i<=b0;i++) idx.push(i);
  const o = chartBase(); o.plugins.legend.display=false; o.scales.x.ticks.autoSkip=false;
  // One idea per chart: how hard it snows each hour (snow level already moves on the mountain above). Tap a bar to scrub there.
  o.scales.y.title={display:true,text:imp()?"inches per hour":"cm per hour",color:tk("text-2"),font:{size:10}};
  o.onClick = (ev, els) => { const k = els?.[0]?.index; if(k==null) return; rng.value = a0 + k; draw(a0 + k); };
  S.charts.storm = new Chart($("#cStorm"), {data:{labels:idx.map(i=>{ const h=+C.time[i].slice(11,13); return h===0? dow(C.time[i].slice(0,10)) : h%6===0? hl(h) : ""; }), datasets:[
    {type:"bar", data:idx.map(i=>snowNum(C.cons[i]?.snow||0)), backgroundColor:idx.map(i=>{ const t=ptype(C.cons[i]); return t==="none"? tk("glacier") : PT[t]; }), yAxisID:"y", borderRadius:2}
  ]}, options:o});
  // The bar for the moment on the mountain stays bright; the rest dim, so the chart and the picture move together.
  const cols = idx.map(i=>{ const t=ptype(C.cons[i]); return t==="none"? tk("glacier") : PT[t]; });
  const mark = i => { const ch = S.charts.storm; if(!ch?.data?.datasets) return; ch.data.datasets[0].backgroundColor = idx.map((j,k)=> j===i? cols[k] : (/^#[0-9a-f]{6}$/i.test(cols[k])? cols[k]+"66" : cols[k])); ch.update("none"); };
  const draw0 = draw; draw = i => { draw0(i); mark(i); }; setTimeout(()=>mark(+rng.value), 600);
}

/* ---------- Extras: measured snow, resort/grooming report, learned blend, avalanche detail ---------- */
S.extras = {};
function extrasFor(loc){ return S.extras[loc.name] ||= {}; }
function loadExtras(loc){
  const X = extrasFor(loc); if(X.started && Date.now()-X.started < 15*60e3) return; X.started = Date.now();
  const q = `lat=${loc.lat.toFixed(4)}&lon=${loc.lon.toFixed(4)}`;
  const done = () => { if(S.loc===loc && S.data) scheduleRender(loc); };
  api(`/obs?${q}`).then(r=>{ X.obs=r; done(); }).catch(()=>{});
  if(loc.name==="Meissner Nordic (Bend), OR") api("/meissner").then(r=>{ X.mx=r; if(S.loc===loc) renderMeissner(); }).catch(()=>{ X.mx={stations:[]}; if(S.loc===loc) renderMeissner(); });
  api(`/season?${q}`).then(r=>{ X.season=r; if(S.loc===loc) renderSeasonCard(); }).catch(()=>{});
  api(`/verify?${q}`).then(r=>{ X.verify=r; done(); if(S.loc===loc) try{ renderReceipt(); renderTrust(); renderStormLog(); }catch(err){} setTimeout(()=>saveScore(loc), 1500); }).catch(()=>{});
  api(`/report?spot=${encodeURIComponent(loc.name)}`).then(r=>{ X.report=r; done(); }).catch(()=>{});
  api(`/avy?${q}`).then(r=>{ X.avy=r; if(S.loc===loc) renderAvy(); }).catch(()=>{ X.avyFailed=true; });
  api(`/nws?${q}`).then(r=>{ X.nws=r; if(S.loc===loc){ renderNwsAlerts(); renderAFD(); } }).catch(()=>{});
  if(GROOM_SPOTS.includes(loc.name)) api(`/groom?spot=${encodeURIComponent(loc.name)}`).then(r=>{ X.groom=r; if(S.loc===loc){ renderGroom(); renderNews(r?.report); } }).catch(()=>{});
  if(loc.bc || PRESETS.find(p=>p.name===loc.name)?.bc || S.mode==="bc") loadAvyObs(loc);
}
// The nearest SNOTEL gauge. Stations do go quiet for days; an old reading is never passed off as today's:
// past 6 hours its "new snow" numbers drop out (the summary falls back to an estimate), past 2 days the station is skipped.
function nearObs(){ const X = S.loc && S.extras[S.loc.name]; const st = X?.obs?.stations?.[0]; if(!st || st.km > SNOTEL_MAX_KM) return null;
  const at = st.updated? Date.parse(String(st.updated).replace(" ", "T")) : NaN, age = isNum(at)? Date.now() - at : Infinity;
  if(age > 48*3600e3) return null;
  return age > 6*3600e3? {...st, at, near: true, stale: true, new12: null, new24: null, new72: null, density: null} : {...st, at, near: true}; }
function learned(){ const X = S.loc && S.extras[S.loc.name]; const v = X?.verify; return v && v.status==="ok" ? v : null; }
function learnedW(id, L=1){ if(!S.learnOn) return 1;
  // Mt. Bachelor: tomorrow's blend leans on the models that have been right at the snow plot itself, on snow
  const pw = /^Mt\. Bachelor/.test(S.loc?.name||"") && L === 1? S.extras[S.loc.name]?.verify?.resort?.plotW?.w : null; if(pw?.[id]) return pw[id];
  const v = learned(); return v ? (v.wLead?.[L]?.[id] ?? v.weights?.[id] ?? 1) : 1; }

function renderReport(){
  const el = $("#reportCard"); if(!el) return;
  const X = S.extras[S.loc.name] || {}; const st = X.obs?.stations || []; const rep = X.report || {};
  const blocks = [];
  const PO = plotObs();
  if(PO){ blocks.push(`<div class="rep"><div class="rep-h"><b>Snow plot · Mt. Bachelor</b>${provChip("meas")}</div><div class="muted" style="margin:-4px 0 8px">Bachelor's own depth sensor · about ${PLOT_FT.toLocaleString()} ft · hourly</div>
      <div class="kv k3">
        <div><div class="l">New 24h</div><div class="v num">${isNum(PO.new24)? fmtSnow(PO.new24) : "—"}</div></div>
        <div><div class="l">Last 3h</div><div class="v num">${isNum(PO.new3)? fmtSnow(PO.new3) : "—"}</div></div>
        <div><div class="l">Snow depth</div><div class="v num">${isNum(PO.depth)? fmtSnow(PO.depth,0) : "—"}</div></div>
      </div>${st.length? nearbyStationsHTML(st) : ""}</div>`); }
  else if(st.length){
    const s = st[0], mi = Math.round(s.km*0.621*10)/10;
    const dens = s.density ? `${s.density}% water · ${s.density<8?"light, dry":s.density<12?"average":"dense, wet"}` : "—";
    const hist = (s.hist||[]).filter(h=>isNum(h.depth));
    const spark = hist.length>2 && Math.max(...hist.map(h=>h.depth)) >= 1 ? (()=>{ const mx=Math.max(...hist.map(h=>h.depth),1), mn=Math.min(...hist.map(h=>h.depth)); const W=120,H=28; return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><polyline fill="none" stroke="${tk("glacier")}" stroke-width="2" points="${hist.map((h,i)=>`${i*W/(hist.length-1)},${H-2-(h.depth-mn)/Math.max(1,mx-mn)*(H-6)}`).join(" ")}"/></svg>`; })() : "";
    blocks.push(`<div class="rep"><div class="rep-h"><b>Live snow</b>${provChip("meas")}</div><div class="muted" style="margin:-4px 0 8px">SNOTEL · ${s.name} · ${mi} mi · ${Math.round(s.elevFt).toLocaleString()} ft</div>
      <div class="kv k3">
        <div><div class="l">New 24h</div><div class="v num">${isNum(s.new24)? fmtSnow(s.new24) : "—"}</div></div>
        <div><div class="l">New 72h</div><div class="v num">${isNum(s.new72)? fmtSnow(s.new72) : "—"}</div></div>
        <div><div class="l">Snow depth</div><div class="v num">${isNum(s.depth)? fmtSnow(s.depth,0) : "—"}</div></div>
        <div><div class="l">Snow water</div><div class="v num">${isNum(s.swe)? (imp()? s.swe.toFixed(1)+'"' : (s.swe*2.54).toFixed(0)+" cm") : "—"}</div></div>
        <div><div class="l">New-snow density</div><div class="v">${dens}</div></div>
        <div><div class="l">Air temp</div><div class="v">${isNum(s.tempF)? (imp()? Math.round(s.tempF)+"°" : Math.round((s.tempF-32)*5/9)+"°") : "—"}</div></div>
      </div>${spark? `<div class="row" style="margin-top:8px;gap:8px"><span class="muted">Depth, last week</span>${spark}</div>`:""}
      ${stationChartSVG(s)}${nearbyStationsHTML(st)}<div class="muted" style="margin-top:8px">Station is ${s.elevFt < S.loc.top - 800 ? "below the summit, so expect more up high" : "near this elevation"} · updated ${s.updated? String(s.updated).slice(5,16).replace("-","/") : "—"}</div></div>`);
  }
  // When the grooming card already shows the mountain's own report, don't repeat a second (third-party) one here.
  const R = extrasFor(S.loc).groom?.report ? null : rep.resort;
  if(R && !R.error && (R.base!=null || R.comment)){
    blocks.push(`<div class="rep"><div class="rep-h"><b>Resort report</b><span>${provChip("rep", R.date||"")}${statusPill(rep)}</span></div>
      <div class="kv k3">
        ${R.new24!=null? `<div><div class="l">24h reported</div><div class="v num">${fmtSnow(R.new24)}</div></div>`:""}
        ${R.base!=null? `<div><div class="l">Base</div><div class="v num">${fmtSnow(R.base,0)}</div></div>`:""}
        ${R.summit!=null? `<div><div class="l">Summit</div><div class="v num">${fmtSnow(R.summit,0)}</div></div>`:""}
        ${R.lifts && S.mode==="alpine"? `<div><div class="l">Lifts</div><div class="v">${R.liftsOpen}/${R.lifts}</div></div>`:""}
        ${R.runs && isAlp()? `<div><div class="l">Runs</div><div class="v">${R.runsOpen}/${R.runs}</div></div>`:""}
      </div>${R.comment? `<p class="clamp3 muted" style="margin:8px 0 0">${R.comment}</p>`:""}
      <a class="muted" href="${R.url}" target="_blank" rel="noopener">${R.source} ↗</a></div>`);
  } else if(R && R.url) blocks.push(`<div class="rep"><div class="rep-h"><b>Resort report</b></div><a href="${R.url}" target="_blank" rel="noopener">Open the latest resort report ↗</a></div>`);
  // The best snow gauge near Bachelor: OSU's snow pillow (6,375 ft), every 10 minutes on the Weather Service's free viewer
  if(/^Mt\. Bachelor/.test(S.loc.name)) blocks.unshift(`<a class="li" href="https://www.weather.gov/wrh/timeseries?site=OSUSP&hours=72" target="_blank" rel="noopener"><span class="nm"><b>OSU snow pillow · live</b><small>Snow depth and new snow every 10 min · 6,375 ft, by the Nordic Center</small></span><span style="color:${tk("precip-snow")}">↗</span></a>`);
  const G = !isAlp() ? rep.grooming : null;
  if(G) blocks.push(`<a class="li" href="${G.url}" target="_blank" rel="noopener"><span class="nm"><b>Nordic grooming report</b><small>Today's grooming on ${G.source}</small></span><span style="color:var(--ice)">↗</span></a>`);
  const cl = "";
  if(!blocks.length && !cl){ el.remove(); return; }
  el.innerHTML = `<div class="card-h"><h2>Snow Report</h2><span class="muted">observed</span></div>${blocks.join("")}${cl}`; wireCamLinks();
}

function learnedHTML(){
  const v = learned(); const X = S.extras[S.loc.name]||{};
  if(!v){ const st = X.verify?.status; return `<h3>How models score here</h3><div class="muted">${st==="no-station"? "No SNOTEL station nearby, so Snowline uses its default model weights." : st==="too-dry" || st==="insufficient-obs"? "Not enough recent storms to score the models yet. Learning starts with the next storm." : "Scoring models against nearby measurements…"}</div>`; }
  const rows = Object.entries(v.scores).sort((a,b)=>a[1].mae-b[1].mae);
  const nm = id => MODELS.find(m=>m.id===id)?.name || id;
  return `<div class="card-h" style="margin-top:16px"><h3 style="margin:0">How models score here</h3><label class="chip"><input type="checkbox" id="learnTog" ${S.learnOn?"checked":""}> Use learned blend</label></div>
    <div class="muted" style="margin-bottom:8px">Each model's next-day forecast vs. what ${v.station.name} SNOTEL measured, over the last ${v.days} days (${v.wetDays} wet). Better scores get more weight in the blend.</div>
    <div class="tablewrap"><table><tr><th class="m">Model</th><th>Avg miss</th><th>vs. others</th><th>Weight</th></tr>
    ${(()=>{ const mb = pct(rows.map(r=>r[1].bias),.5)||1; return rows.map(([id,s],k)=>{ const rb = s.bias/mb; return `<tr><td class="m">${k===0?"★ ":""}${nm(id)}</td><td>${(imp()? (s.mae/25.4).toFixed(2)+'"' : s.mae.toFixed(1)+" mm")}</td><td>${rb>1.15? `<span style="color:${tk("signal-warn")}">${Math.round((rb-1)*100)}% wetter</span>` : rb<0.87? `<span style="color:${tk("glacier")}">${Math.round((1-rb)*100)}% drier</span>` : "typical"}</td><td><b>×${(v.weights[id]||1).toFixed(2)}</b></td></tr>`; }).join(""); })()}</table></div><div class="muted" style="margin-top:8px">Bias is relative to the other models. Snow gauges under-catch, so every model looks wet in absolute terms.</div>`;
}

/* ---------- forecast facts (used by the Tour card and share text) ---------- */
function buildFacts(C, SIM, e){
  const days = C.days.slice(0,7).map((d,k)=>{ const cd=C.consDays[k]; const x=daySummary(C,SIM,d); const memb=C.ensDays.filter(m=>m.cnt[k]>0).map(m=>m.tot[k]);
    return { day: dayLabel(d), snow: fmtSnow(cd.day+cd.night), dayPart: fmtSnow(cd.day), night: fmtSnow(cd.night), high: fmtT(cd.tmaxD), low: fmtT(cd.tminN),
      snowLevel: cd.slN? fmtEl(cd.slSum/cd.slN) : null, snowRatio: cd.slrW? Math.round(cd.slrSum/cd.slrW)+":1" : null,
      chance6in: memb.length? Math.round(100*memb.filter(v=>v>=6).length/memb.length)+"%" : null, gustMax: fmtWind(cd.gmax)+" "+windU(),
      ski: x? { score: +x.best.avg.toFixed(1), best: `${hl(x.best.from)}-${hl(x.best.to)}`, am: x.am?.label, pm: x.pm?.label, sky: x.best.sim.light.label } : null,
      aspects: aspectNote(C,d)?.line || null }; });
  const st = findStorms(C)[0]; const ob = nearObs(); const v = learned(); const X = S.extras[S.loc.name]||{};
  const consDaily = C.consDays.map(d=>d.day+d.night); const ensT = ensWindowTotals(C,5);
  return { elevation: fmtEl(e), units: imp()? "inches/°F" : "cm/°C", next5: fmtSnow(windowTotal(consDaily,5)), next10: fmtSnow(windowTotal(consDaily,10)),
    range5: ensT.length? (R => `${fmtSnow(R[0])}-${fmtSnow(R[1])}`)(likelyRange(ensT, windowTotal(consDaily,5)) || [0,0]) : null, days,
    storm: st? { start: tLabel(C,st.a), end: tLabel(C,st.b), total: fmtSnow(st.tot), peak: `${fmtSnow(st.peak.v,1)}/hr ${tLabel(C,st.peak.i)}` } : null,
    measured: ob? { station: ob.name, last24: fmtSnow(ob.new24||0), depth: isNum(ob.depth)? fmtSnow(ob.depth,0) : null } : null,
    bestModel: v? MODELS.find(m=>m.id===v.best)?.name : null, nowSurface: SIM[C.nowIdx]?.label,
    avalancheDanger: X.avy?.zone?.danger || null, mode: S.mode, modeDescription: S.mode==="bc"? "backcountry ski touring: climbing on skins with no lifts, in or near avalanche terrain" : byMode("alpine (downhill) skiing at a resort", "skate (nordic cross-country) skiing on groomed trails", "classic (nordic cross-country) skiing in set tracks") };
}




function qualityExplainHTML(){
  const m = S.mode==="skate"? "skate skiing" : S.mode==="classic"? "classic skiing" : S.mode==="bc"? "touring" : "alpine skiing";
  const likes = S.mode==="skate"? "Firm, fast, packed snow scores highest. Fresh unpacked snow, slush and very cold, slow-gliding snow score lower."
    : S.mode==="classic"? "Packed snow and settled new snow with easy grip score highest. Ice, slush and rain score lowest."
    : "Fresh powder scores highest, more so the deeper and newer it is. Packed groomers are good; ice, slush and rain score lowest.";
  return `<p><b>The little color under each day is how the snow should ski for ${m}</b> during that day's best 3 hours (8am–5pm), from the forecast at the elevation you picked.</p>
    <p>Snowline plays the weather forward hour by hour (new snow, settling, melting and refreezing, rain, wind) to guess the surface: powder, packed, corn, crust, slush and so on. Some surfaces suit your sport better than others. ${likes.replace(/scores? highest/g, "rates best").replace(/scores? lower/g, "rates lower").replace(/scores? lowest/g, "rates lowest")}</p>
    <p>Then it adjusts for <b>wind</b> (gusts over 30 mph knock it down), <b>light</b> (sun helps, flat light hurts alpine), <b>cold</b> (below about −4°F hurts) and <b>snow falling</b> (slows skating).</p>
    <p class="muted">Epic, Great, Good, then gray for fair or worse. It's an estimate of the surface, and conditions are predictions: a gray day can still be a great day out. It's not a grooming report or a safety rating.${S.mode==="bc"? " <b>It says nothing about avalanche danger.</b>" : ""}</p>`;
}


/* ================= First visit: welcome, favorites, Home Screen ================= */
const APP = (()=>{ const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
  return { ios, android, mobile: ios || android,
    inApp: /FBAN|FBAV|FB_IAB|Instagram|Line\/|Snapchat|LinkedInApp|Pinterest|musical_ly|TikTok/.test(ua),
    iosOther: ios && /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/.test(ua),
    standalone: !!(navigator.standalone || matchMedia("(display-mode: standalone)").matches) }; })();
let BIP = null;   // Android/desktop Chrome's own install prompt, kept for our button
addEventListener("beforeinstallprompt", e => { e.preventDefault(); BIP = e; if($("#installSheet")?.classList.contains("on")) renderInstall(); });
addEventListener("appinstalled", () => { BIP = null; store.set("installed", 1); closeSheet("installSheet"); $("#a2hs")?.remove(); toast("Snowline is on your Home Screen"); });
store.set("visits", store.get("visits",0) + 1);

const IC = {
  share: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7.5 7.5L12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/></svg>`,
  dots: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>`,
  vdots: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>`,
  home: `<img src="/icon-192.png" width="22" height="22" alt="" style="border-radius:6px">` };
const stepHTML = steps => `<ol class="ig">${steps.map(([ic, html], i)=>`<li><span class="ig-n">${i+1}</span><span class="ig-ic">${ic}</span><span class="ig-t">${html}</span></li>`).join("")}</ol>`;

function installGuideHTML(){
  if(APP.standalone) return `<div class="ig-done">${ico('<path d="M5 12.5l4.5 4.5L19 7.5"/>',16)} Snowline is already on your Home Screen. You're opening it like an app right now.</div>`;
  const why = `<p class="muted" style="margin:0 0 16px">It opens full screen like a regular app, starts faster, works with weak signal, and${APP.ios? " is needed on iPhone for" : " can send"} snow alerts on your lock screen. Free, nothing to download from the App Store.</p>`;
  if(APP.inApp) return why + `<div class="callout rain" style="margin-bottom:12px">You're in another app's built-in browser, which can't add to the Home Screen. Open Snowline in ${APP.ios? "Safari" : "Chrome"} first:</div>`
    + stepHTML([[IC.dots, `Tap the <b>•••</b> menu (usually top right).`], [ico('<path d="M7 17 17 7M9 7h8v8"/>',20), `Choose <b>Open in ${APP.ios? "Safari" : "browser"}</b>.`], [IC.home, `Then tap <b>Settings ⚙︎ › Add to Home Screen</b> in Snowline for the last steps.`]])
    + `<button class="btn wide" style="margin-top:12px" onclick="copyAppLink()">Copy the link instead</button>`;
  if(APP.ios) return why + stepHTML(APP.iosOther ? [
      [IC.share, `Tap the <b>Share</b> button in the address bar.`],
      [IC.plus, `Scroll down and tap <b>Add to Home Screen</b>. (Don't see it? Open snowline-forecast.netlify.app in Safari instead.)`],
      [IC.home, `Tap <b>Add</b>. Snowline is now on your Home Screen.`] ] : [
      [IC.share, `Tap the <b>Share</b> button. It's at the bottom of Safari, or inside the <b>•••</b> button next to the address bar on newer iPhones.`],
      [IC.plus, `Scroll down the list and tap <b>Add to Home Screen</b>.`],
      [IC.home, `Leave <b>Open as Web App</b> on if you see it, then tap <b>Add</b>. Snowline appears on your Home Screen.`] ])
    + `<div class="ig-arrow">${IC.share}<span>The Share button looks like this</span></div>`;
  if(APP.android) return why + (BIP ? `<button class="btn primary wide ig-big" onclick="doInstall()">${ico(ICONS.phone)} Install Snowline</button><p class="muted" style="text-align:center;margin:8px 0 0">One tap, then <b>Install</b>.</p>`
    : stepHTML([[IC.vdots, `Tap the <b>⋮</b> menu at the top right of Chrome.`], [IC.plus, `Tap <b>Add to Home screen</b> or <b>Install app</b>.`], [IC.home, `Tap <b>Install</b>. Snowline shows up with your other apps.`]]));
  return why + (BIP ? `<button class="btn primary wide ig-big" onclick="doInstall()">Install Snowline on this computer</button>`
    : `<p>On your phone, open <b>snowline-forecast.netlify.app</b> and come back here for the steps. On a computer: in Chrome or Edge, click the install icon at the right end of the address bar; in Safari on a Mac, choose <b>File › Add to Dock</b>.</p>`);
}
function openInstall(){ renderInstall(); openSheet("installSheet"); }
function renderInstall(){ $("#installBox").innerHTML = installGuideHTML(); }
async function doInstall(){ if(!BIP) return renderInstall(); BIP.prompt(); const r = await BIP.userChoice.catch(()=>null); BIP = null; if(r?.outcome==="accepted") store.set("installed",1); renderInstall(); }
function copyAppLink(){ navigator.clipboard?.writeText(location.origin).then(()=>toast("Link copied. Paste it into Safari or Chrome."), ()=>toast(location.origin)); }

const WELCOME_SPOTS = ["Mt. Bachelor, OR", "Mt. Bachelor Nordic Center, OR", "Meissner Nordic (Bend), OR", "Elk Lake Resort (Nordic), OR", "Hoodoo, OR", "Willamette Pass, OR", "Tumalo Mountain, OR"];
const WL_PICKS = { alpine: ["Mt. Bachelor, OR"], skate: ["Mt. Bachelor Nordic Center, OR", "Meissner Nordic (Bend), OR"], classic: ["Mt. Bachelor Nordic Center, OR", "Meissner Nordic (Bend), OR"] };
// steps: 0 what you ski · 1 your spots · 2 alerts (where the phone can do them) · 3 Home Screen (if not installed)
const wlSteps = () => [0, 1, ...(("PushManager" in window) && ("Notification" in window) && Notification.permission !== "denied" && !store.get("pushOn") && (APP.standalone || !APP.ios)? [2] : []), ...(APP.standalone? [] : [3])];
const W = { step:0, picks:new Set(), mode:null };


async function enableAlerts(fromWelcome){
  try{
    if(fromWelcome){ const add = [...W.picks].filter(n=>!S.favs.some(f=>f.name===n)).map(n=>PRESETS.find(p=>p.name===n)).filter(Boolean); if(add.length){ S.favs = S.favs.concat(add.map(p=>({...p}))); store.set("favs", S.favs); } }
    const perm = await Notification.requestPermission(); if(perm!=="granted"){ toast("No problem. You can turn alerts on later from the bell."); return false; }
    const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:b64u(VAPID_PUBLIC)});
    await api("/push", {method:"POST", headers:{"content-type":"application/json"}, body: JSON.stringify({action:"subscribe", sub, spots:pushSpots(), rules:pushRules(), prefs:{brief: store.get("brief","off"), units: S.units, watch: store.get("watch", false), health: store.get("health", false), powder: store.get("powderOn", !bachFollow()), band: store.get("alertBand","base"), nowcast: store.get("ncOn", false), eve: store.get("eveOn", false), pmorn: store.get("powOn", true), groom: store.get("groomOn", false), lock: store.get("lockOn", true)}})});
    store.set("pushOn", true); toast("Alerts on"); return true;
  }catch(e){ toast("Couldn't turn on alerts. Try again from the bell."); return false; }
}

/* ---------- Keeping score: save this morning's Snowline forecast at the gauge so it can be graded after the storm ---------- */
function saveScore(loc){
  try{
    const v = S.extras[loc.name]?.verify, st = v?.station; if(!st?.id || !st.elevFt || S.loc!==loc || !S.data) return;
    if(Object.keys(S.data.models).filter(id=>id!=="hrrr").length < 5) return;   // only complete forecasts
    if(S.usedOld || S.refreshFailed || !S.data.fetched || Date.now() - +S.data.fetched > 2*3600e3) return;   // never a saved copy or an old download
    const D = S.data, C = computeAt(st.elevFt/FT), issued = C.time[C.nowIdx]?.slice(0,10); if(!issued) return;
    const key = `score-${st.id}`; if(store.get(key) === issued) return;
    const tot = {}; C.time.forEach((t,i)=>{ const c = C.cons[i]; if(!c || i < C.nowIdx) return; const d = t.slice(0,10); if(d <= issued) return; const o = tot[d] ||= [0,0,0]; o[0] += c.snow; o[1] += (c.P||0)/25.4; o[2]++; });
    const fc = Object.entries(tot).filter(([d,o])=>o[2]>=22).sort().slice(0,5).map(([d,o])=>[d, Math.round(o[0]*10)/10, Math.round(o[1]*100)/100]);
    if(!fc.length) return;
    fetch(API+"/score", {method:"POST", headers:{"content-type":"application/json"}, body: JSON.stringify({station: st.id, issued, fc})}).then(r=>{ if(r.ok) store.set(key, issued); }).catch(()=>{});
    // The daily scoreboard: Snowline's forecast at the snow plot's height (~Base), in Snowline's own 6am–6am days,
    // saved the first time anyone opens Bachelor each day, then graded against the plot (and the pillow) once each day is over
    if(/^Mt\. Bachelor/.test(loc.name) && store.get("score-plot-bachelor") !== issued){
      S.noStormFix = 1; let Cp; try{ Cp = computeAt(PLOT_FT/FT); } finally { S.noStormFix = 0; }   // graded before the storm-type correction, so it learns from the raw misses
      const wat = {}; Cp.time.forEach((t,i)=>{ const c = Cp.cons[i]; if(c) { const [pd] = periodOf(t); wat[pd] = (wat[pd]||0) + (c.P||0)/25.4; } });
      const fp = Cp.days.slice(1, 4).map((d, k) => { const cd = Cp.consDays[k+1]; // the confidence label shown that morning rides along, so the accuracy page can check that "High" really is more reliable
        const conf = confidence(Object.keys(Cp.modelDays).map(id=>{ const m = Cp.modelDays[id][k+1]; return m && m.n >= m.exp*0.75? m.day + m.night : null; })).lvl;
        return cd?.n >= 20? [d, Math.round((cd.day + cd.night)*10)/10, Math.round((wat[d]||0)*100)/100, conf, stormType(Cp, d)] : null; }).filter(Boolean);
      if(fp.length) fetch(API+"/score", {method:"POST", headers:{"content-type":"application/json"}, body: JSON.stringify({station:"plot:bachelor", issued, fc:fp})}).then(r=>{ if(r.ok) store.set("score-plot-bachelor", issued); }).catch(()=>{});
    }
    if(/^Mt\. Bachelor/.test(loc.name) && store.get("score-resort-bachelor2") !== issued){
      const Cm = computeAt(PLOT_FT/FT), tm = {};   // Bachelor's daily report reads its West Village snow stake (6,300 ft)
      Cm.time.forEach((t,i)=>{ const c = Cm.cons[i]; if(!c || i < Cm.nowIdx) return; const d = t.slice(0,10); if(d <= issued) return; const o = tm[d] ||= [0,0,0]; o[0] += c.snow; o[1] += (c.P||0)/25.4; o[2]++; });
      const fr = Object.entries(tm).filter(([d,o])=>o[2]>=22).sort().slice(0,5).map(([d,o])=>[d, Math.round(o[0]*10)/10, Math.round(o[1]*100)/100]);
      if(fr.length) fetch(API+"/score", {method:"POST", headers:{"content-type":"application/json"}, body: JSON.stringify({station:"resort:bachelor2", issued, fc:fr})}).then(r=>{ if(r.ok) store.set("score-resort-bachelor2", issued); }).catch(()=>{});
    }
  }catch(e){}
}
const MNAME = id => MODELS.find(m=>m.id===id)?.name || id;
function trustLineHTML(){
  const v = S.loc && S.extras[S.loc.name]?.verify; if(!v || !S.learnOn) return "";
  const R = v.record;
  if(R && R.storms >= 1) return `<button class="trust" data-open="g-acc"><span>${ico(ICONS.target,18)}</span><span><b>Snowline here: within 2″ on ${R.within} of ${R.storms} storm${R.storms>1?"s":""}</b><small>Graded against ${esc(v.station.name)} · tap for the scorecard</small></span></button>`;
  if(v.status !== "ok") return "";
  const b = v.bestByLead || {}, b1 = b[1], b5 = b[5];
  return `<button class="trust" data-open="g-acc"><span>${ico(ICONS.target,18)}</span><span><b>Tuned to ${esc(v.station.name)}</b><small>${b1? `${MNAME(b1)} has been closest 1 day out` : ""}${b5 && b5!==b1? `, ${MNAME(b5)} 5 days out` : ""}${v.basis==="last-season"? " (last winter)" : ""}</small></span></button>`;
}
document.addEventListener("click", e=>{ if(e.target.closest("#qStrip")){ openSheet("dhSheet"); renderSection("hourly"); } else if(e.target.closest("#glSL")) openSL(); else if(e.target.closest("#fxOpen")) openFX("tot"); else if(e.target.closest("#wkShare")) openShareSheet(); });
document.addEventListener("click", e=>{ const b = e.target.closest("[data-open]"); if(!b) return; const g = document.querySelector(`details[data-sec="${b.dataset.open}"]`); if(!g) return; g.open = true; setTimeout(()=>g.scrollIntoView({behavior:"smooth", block:"start"}), 50); });

/* ---------- Jump tabs: one tap to each part of the page, and they follow your scroll ---------- */
(()=>{ const nav = $("#jtabs"); if(!nav) return;
  const offset = () => (document.querySelector(".top")?.getBoundingClientRect().height || 56) + nav.offsetHeight + 8;   // where the tabs sit once stuck
  let lock = 0;
  const mark = b => { nav.querySelectorAll("button").forEach(x=>x.classList.toggle("on", x===b)); if(b){ const l = b.offsetLeft - 12; nav.scrollTo({left: l - nav.clientWidth/2 + b.offsetWidth/2, behavior:"smooth"}); } };
  nav.onclick = e => { const b = e.target.closest("button"); if(!b) return;
    if(b.dataset.g){ const g = document.querySelector(`details[data-sec="${b.dataset.g}"]`); if(g) g.open = true; }
    const el = document.getElementById(b.dataset.j); if(!el) return;
    mark(b); lock = Date.now() + 900;
    scrollTo({top: scrollY + el.getBoundingClientRect().top - offset() + 4, behavior:"smooth"}); };
  const sync = () => { if(Date.now() < lock || $("#view-forecast").style.display==="none") return;
    // hide tabs whose section isn't on this page (e.g. no cams)
    let cur = null;
    nav.querySelectorAll("button").forEach(b=>{ const el = document.getElementById(b.dataset.j); const has = el && !el.hidden && !!(el.firstElementChild || el.textContent.trim()) && !el.closest("details.gsec")?.hidden;
      b.hidden = !has; if(!has) return;
      const top = (el.closest("details.gsec:not([open])") || el).getBoundingClientRect().top;
      if(top - offset() <= 12) cur = b; });
    const first = [...nav.querySelectorAll("button")].find(b=>!b.hidden);
    if(cur !== nav._cur){ nav._cur = cur; mark(cur || first); } };
  let q = 0; const soon = () => { if(!q) q = requestAnimationFrame(() => { q = 0; sync(); }); };   // at most once per frame
  addEventListener("scroll", soon, {passive:true});
  new MutationObserver(soon).observe($("#app"), {childList:true});
  setInterval(() => { if(!document.hidden) soon(); }, 2000);
})();

/* ---------- Season so far: snowpack vs normal at the nearest gauge ---------- */
function renderSeasonCard(){
  const el = $("#seasonCard"); if(!el || !S.loc) return; const Z = extrasFor(S.loc).season;
  if(!Z || Z.status!=="ok"){ el.innerHTML = ""; return; }
  const N = Z.now, P = N.med >= 2? N.pct : null, sr = Z.series.filter(r=>r[1]!=null || r[3]!=null);
  const PO = plotObs(), depth = PO && isNum(PO.depth) && !(N.depth > PO.depth)? PO.depth : N.depth;
  el.dataset.sv = `${fmtSnow(Z.fallen||0,0)} this season`;
  // the season up top in Snow Summary: a running total, never a "% below normal"

// chart: this season's snow water vs the median for each date
  const W = 320, H = 110, n = sr.length, mx = Math.max(1, ...sr.map(r=>Math.max(r[1]||0, r[3]||0)))*1.1;
  const X = i => i/(Math.max(1,n-1))*W, Y = v => H - v/mx*H;
  const line = k => sr.map((r,i)=> r[k]==null? null : `${X(i).toFixed(1)},${Y(r[k]).toFixed(1)}`).filter(Boolean).join(" ");
  const area = sr.some(r=>r[1]!=null)? `M0,${H} L${sr.map((r,i)=>`${X(i).toFixed(1)},${Y(r[1]??0).toFixed(1)}`).join(" L")} L${W},${H}Z` : "";
  const months = sr.map((r,i)=>[r[0],i]).filter(([d])=>d.slice(8)==="01").map(([d,i])=>`<span style="left:${(X(i)/W*100).toFixed(1)}%">${new Date(d+"T12:00:00Z").toLocaleString([], {month:"short", timeZone:"UTC"})}</span>`).join("");
  const unit = imp()? "″" : " cm", sw = v => v==null? "—" : imp()? v.toFixed(1)+"″" : Math.round(v*2.54)+" cm";
  el.innerHTML = `<div class="card-h"><h2>Season so far${tipI("season")}</h2><span class="muted">water in the snowpack vs normal</span></div>
    ${seasonGaugeHTML(Z)}
    <div class="fr se-fr"><div><b class="num">${depth!=null? fmtSnow(depth,0) : "—"}</b><small>On the ground${depth!==N.depth? " · Bachelor snow plot" : ""}</small></div><div><b class="num">${fmtSnow(Z.fallen,0)}</b><small>Measured since Oct 1</small></div><div><b class="num">${sw(N.swe)}</b><small>Snow water${N.med!=null? ` · normal ${sw(N.med)}` : ""}</small></div></div>
    <svg viewBox="0 -4 ${W} ${H+4}" width="100%" height="120" preserveAspectRatio="none" class="se-ch"><defs><linearGradient id="seG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tk("quality-great")}" stop-opacity=".45"/><stop offset="1" stop-color="${tk("quality-great")}" stop-opacity="0"/></linearGradient></defs>
      ${area? `<path d="${area}" fill="url(#seG)"/>` : ""}<polyline points="${line(3)}" fill="none" stroke="${tk("text-2")}" stroke-width="1.5" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/><polyline points="${line(1)}" fill="none" stroke="${tk("precip-snow")}" stroke-width="2.2" vector-effect="non-scaling-stroke"/><rect class="se-band" x="0" y="-4" width="0" height="${H+4}" fill="${tk("glacier")}" fill-opacity=".16" stroke="${tk("glacier")}" stroke-opacity=".6" vector-effect="non-scaling-stroke"/></svg><div class="se-m">${months}</div>
    <div class="se-sel" aria-live="polite"><span>Drag across the chart to total any stretch of days.</span></div>
    <div class="qleg" style="margin-top:4px"><span><i style="background:${tk("precip-snow")}"></i>This season</span><span><i style="background:${tk("text-2")}"></i>Normal</span></div>
    <div class="muted" style="font-size:12px;margin-top:8px">${esc(Z.station.name)} snow gauge, ${fmtEl(Z.station.elevFt/FT)}</div>`;
  seDrag(el, sr, W);
}
/* Drag across the season chart to total any stretch: new snow = the rises in measured snow depth, as for the season total. */
function seDrag(el, sr, W){
  const svg = el.querySelector(".se-ch"), band = el.querySelector(".se-band"), out = el.querySelector(".se-sel"); if(!svg || !band || !out || sr.length < 3) return;
  const n = sr.length, hint = out.innerHTML, X = i => i/(n-1)*W;
  const idx = e => { const r = svg.getBoundingClientRect(); return Math.max(0, Math.min(n-1, Math.round((e.clientX - r.left)/r.width*(n-1)))); };
  const day = d => new Date(d+"T12:00:00Z").toLocaleDateString([], {month:"short", day:"numeric", timeZone:"UTC"});
  const rise = k => { const a = sr[k-1]?.[2], b = sr[k]?.[2]; return a!=null && b!=null && b > a && b - a < 40? b - a : 0; };
  let i0 = null;
  const paint = (a, b) => { const lo = Math.min(a,b), hi = Math.max(a,b);
    band.setAttribute("x", (X(lo) - (lo===hi? 1.5 : 0)).toFixed(1)); band.setAttribute("width", Math.max(3, X(hi) - X(lo)).toFixed(1));
    let tot = 0, days = 0; for(let k = Math.max(1, lo); k <= hi; k++){ const r = rise(k); tot += r; if(r >= 0.5) days++; }
    const dep = sr[hi]?.[2];
    out.innerHTML = lo===hi
      ? `<b>${day(sr[lo][0])}</b> · ${fmtSnow(rise(lo),0)} new${dep!=null? ` · ${fmtSnow(dep,0)} on the ground` : ""}`
      : `<b>${day(sr[lo][0])} – ${day(sr[hi][0])}</b> · ${fmtSnow(tot,0)} of new snow${days? ` on ${days} day${days>1?"s":""}` : ""}<button class="se-x" type="button" aria-label="Clear">✕</button>`;
    out.classList.add("on"); const x = out.querySelector(".se-x"); if(x) x.onclick = clear; };
  const clear = () => { band.setAttribute("width", 0); out.innerHTML = hint; out.classList.remove("on"); };
  svg.style.touchAction = "pan-y"; svg.style.cursor = "crosshair";
  svg.addEventListener("pointerdown", e => { i0 = idx(e); svg.setPointerCapture?.(e.pointerId); paint(i0, i0); });
  svg.addEventListener("pointermove", e => { if(i0 != null) paint(i0, idx(e)); });
  const up = () => { i0 = null; }; svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
}

/* ---------- Data source status (from the daily health check) ---------- */
async function openStatus(){
  $("#tipTitle").textContent = "Data source status"; $("#tipBox").innerHTML = `<div class="loading"><div class="spin"></div>Checking every source…</div>`; openSheet("tipSheet");
  try{ const r = await api("/health");
    $("#tipBox").innerHTML = `<p class="muted" style="margin:0 0 12px">Checked ${new Date(r.at).toLocaleString([], {weekday:"short", hour:"numeric", minute:"2-digit"})}</p>
      <div class="list">${r.results.map(x=>`<div class="li" style="min-height:44px"><span class="nm"><b>${esc(x.name)}</b>${x.ok? "" : `<small style="color:${tk("quality-poor")}">${esc(x.error||"failing")}</small>`}</span><span style="color:${x.ok? tk("quality-good") : tk("quality-poor")};font-weight:600">${x.ok? "OK" : "Down"}</span></div>`).join("")}</div>`;
    try{ const f = await api("/feedback"); if(f.items?.length) $("#tipBox").insertAdjacentHTML("beforeend", `<div class="grp">Forecast reports from users</div><div class="list">${f.items.slice(0,25).map(x=>`<div class="li" style="min-height:44px"><span class="nm"><b>${esc(x.spot)} · ${esc(x.kind)}</b><small>${new Date(x.at).toLocaleString([], {month:"short", day:"numeric", hour:"numeric", minute:"2-digit"})}${x.fc?.next24!=null? ` · showed ${x.fc.next24}″ next 24h` : ""}${x.note? ` · “${esc(x.note)}”` : ""}</small></span></div>`).join("")}</div>`); }catch(e){}
  }catch(e){ $("#tipBox").innerHTML = `<p>The check didn't finish. Try again in a minute.</p>`; }
}
if(location.hash==="#status"){ history.replaceState(null, "", location.pathname + location.search + "#forecast"); setTimeout(openStatus, 1200); }

/* ---------- This weekend: which favorite to ski, with drive time from Bend ---------- */
const HOME = {name:"Bend", lat:44.058, lon:-121.315};
const driveMin = sp => { const k = km(HOME.lat, HOME.lon, sp.lat, sp.lon); return k > 900? null : Math.round(k*1.3/72*60 + 8); };
const fmtDrive = m => m==null? "" : m < 60? `${m} min` : `${Math.floor(m/60)} h ${String(m%60).padStart(2,"0")}`;
function weekendDays(){ const t0 = todayStr(), dw = new Date(t0+"T12:00:00Z").getUTCDay(); const sat = dw===6? t0 : dw===0? dateAdd(t0,-1) : dateAdd(t0, 6-dw); return [sat, dateAdd(sat,1)].filter(d=>d>=t0); }
function rankWeekend(rows, d){
  const nordic = S.mode==="skate" || S.mode==="classic";
  return rows.map(r=>{ const D = r.dn.find(x=>x.d===d), P = r.dn.find(x=>x.d===dateAdd(d,-1)); if(!D) return null;
    const fresh = (P? P.night : 0) + D.day, hiF = D.hi*9/5+32, windy = D.wmax >= 40, rain = D.rain >= 2;
    let s = nordic? 6 + Math.min(fresh,4)*.4 - Math.max(0, fresh-6)*.2 : 4 + Math.min(fresh,14)*.45;
    if(rain) s -= 3; if(windy) s -= nordic? 1.5 : 1; if(hiF < 5) s -= 1; if(hiF > 40) s -= nordic? 1.5 : 1; if(D.cc < 40) s += .4;
    const why = [fresh>=1? `${fmtSnow(fresh,0)} fresh` : "no new snow", `${fmtT(D.hi)}`, rain? "rain" : windy? "windy" : D.cc<40? "sunny" : D.cc>80? "cloudy" : "some sun"];
    return {r, s: Math.max(0, Math.min(10, s)), why: why.join(" · "), drive: driveMin(r.spot)}; }).filter(Boolean).sort((a,b)=>(a.drive??999)-(b.drive??999));   // by drive time, not ranked
}
function weekendHTML(list, rows){
  const days = weekendDays(); if(list.length < 2 || !days.length) return "";
  const pick = days.includes(S.wkDay)? S.wkDay : days[0], R = rankWeekend(rows.filter(r=>list.some(s=>s.name===r.spot.name)), pick);
  if(!R.length) return "";
  return `<div class="card wk"><div class="card-h"><h2>This weekend</h2>${days.length>1? `<div class="seg sm" id="wkSeg">${days.map(d=>`<button data-d="${d}" class="${d===pick?"on":""}">${d===todayStr()? "Today" : dow(d)}</button>`).join("")}</div>` : `<span class="muted">${dayLabel(pick)}</span>`}</div>
    ${R.slice(0,5).map((x,i)=>`<button class="wk-r" data-n="${encodeURIComponent(x.r.spot.name)}"><span class="wk-t"><b>${esc(x.r.spot.name.replace(/, [A-Z]{2}$/,""))}</b><small>${x.why}${x.drive!=null? ` · ${fmtDrive(x.drive)} from ${HOME.name}` : ""}</small></span>${scoreChip(x.s)}</button>`).join("")}
    <div class="muted" style="font-size:12px;margin-top:8px">Nearest first. Drive times are estimates.</div></div>`;
}

/* ---------- "Forecast look wrong?" reports: quick taps, saved with what Snowline showed ---------- */
function openFeedback(){
  if(!S.ctx || !S.loc) return; const {C, e} = S.ctx, daily = C.consDays.map(d=>d.day+d.night); let sel = null;
  const K = [["more","More snow than shown"],["less","Less snow than shown"],["rain","It was rain"],["windier","Windier"],["colder","Colder"],["warmer","Warmer"],["other","Something else"]];
  $("#tipTitle").textContent = "Forecast look wrong?";
  $("#tipBox").innerHTML = `<p class="muted" style="margin:0 0 12px">Tell us what you're seeing at ${esc(S.loc.name)}. Reports show where the forecast misses so it can get better. Nothing personal is saved.</p>
    <div class="fb-k">${K.map(([k,l])=>`<button data-k="${k}">${l}</button>`).join("")}</div>
    <textarea id="fbNote" rows="2" class="sh-msg" placeholder="Anything to add? (optional) e.g. 6 inches at the lodge, rain below 6,000 ft"></textarea>
    <button class="btn primary wide" id="fbSend" style="margin-top:12px" disabled>Send report</button>`;
  $("#tipBox").querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{ sel = b.dataset.k; $("#tipBox").querySelectorAll("[data-k]").forEach(x=>x.classList.toggle("on", x===b)); $("#fbSend").disabled = false; });
  $("#fbSend").onclick = async () => { if(!sel) return; $("#fbSend").disabled = true;
    const c = C.cons[C.nowIdx], next24 = C.cons.slice(C.nowIdx, C.nowIdx+24).reduce((a,x)=>a+(x?.snow||0),0);
    try{ await api("/feedback", {method:"POST", headers:{"content-type":"application/json"}, body: JSON.stringify({spot:S.loc.name, lat:S.loc.lat, lon:S.loc.lon, elevFt: e*FT, mode:S.mode, kind:sel, note:$("#fbNote").value,
      fc:{last24: S.ctx.last24 ?? null, today: daily[0], next24, tempF: c? c.Te*9/5+32 : null}})}); closeSheet("tipSheet"); toast("Thanks! Report sent"); }
    catch(e){ $("#fbSend").disabled = false; toast("Couldn't send. Try again"); } };
  openSheet("tipSheet");
}



/* ---------- At a glance: the three numbers people check first ---------- */
function glanceHTML(C, slNow){
  const st = findStorms(C)[0];
  const wk = d => { const l = dayLabel(d); return /\d/.test(l)? new Date(d+"T12:00").toLocaleDateString([], {weekday:"short"}) : l; };
  const endW = () => { const d2 = C.time[st.b].slice(0,10); return d2===todayStr()? "tonight" : new Date(d2+"T12:00").toLocaleDateString([], {weekday:"short"}); };
  const stTxt = !st? "None soon" : (st.a - C.nowIdx <= 3? `${fmtSnow(st.tot,0)} <small>now–${endW()}</small>` : (()=>{ const d1 = C.time[st.a].slice(0,10), d2 = C.time[st.b].slice(0,10), w = d => new Date(d+"T12:00").toLocaleDateString([], {weekday:"short"});
      return `${fmtSnow(st.tot,0)} ${d1===d2? wk(d1) : (d1===todayStr()? "now" : w(d1))+"–"+w(d2)}`; })());
  return `<div class="glance">
    ${/* "This week" right above already names the next storm (with its range), so it isn't repeated here */""}
    <button class="gl-sl" id="glSL" type="button"${C.cons.slice(C.nowIdx, C.nowIdx+24).some(c => c && c.P >= 0.1)? "" : " hidden"} aria-label="Open the snow level chart"><span>Snow level ›</span><b class="num">${fmtEl(slNow)}${(t => t? ` <i class="sl-ar ${t.dir<0? "dn" : "up"}">${t.dir<0? "↓" : "↑"}</i>` : "")(slTrend(C, 24))}</b></button><div id="glPack" hidden><span>Snowpack</span><b class="num"></b></div></div>`;
}
/* ---------- Confidence, in plain words: how sure we are about the next 5 days, and the realistic range ---------- */
function agreeHTML(C, N, winTot, conf){
  const v = MODELS.filter(m=>m.id!=="hrrr" && S.enabled[m.id] && C.modelDays[m.id]).map(m=>modelWindow(C, m.id, N)).filter(isNum).sort((a,b)=>a-b);
  if(v.length < 3 || v[v.length-1] < 1 || !isNum(winTot)) return "";
  const q = f => { const x = f*(v.length-1), i = Math.floor(x); return v[i] + (v[Math.min(i+1, v.length-1)] - v[i])*(x-i); };
  const lo = Math.min(q(.2), winTot), hi = Math.max(q(.8), winTot), max = Math.max(v[v.length-1], hi) * 1.05 || 1, pos = x => Math.max(0, Math.min(100, x/max*100));
  const word = {hi:"High", md:"Medium", lo:"Low"}[conf.lvl] || "Medium";
  const note = conf.lvl==="hi"? "The weather models agree." : conf.lvl==="md"? "The weather models mostly agree." : "The weather models disagree, so this may change.";
  const r = fmtSnow(lo,0) === fmtSnow(hi,0)? fmtSnow(hi,0) : `${fmtSnow(lo,0).replace(/"|\s?cm/,"")}–${fmtSnow(hi,0)}`;   /* "2–2″" reads like a typo */
  return `<button class="conf-b" data-tip="conf" aria-label="About forecast confidence">
    <div class="cf-h"><span class="cf-l c-${conf.lvl}">${word} confidence</span><span class="cf-r">Next ${N} days: <b>${fmtSnow(winTot,0)}</b>, likely ${r}</span></div>
    <div class="cf-bar"><i class="cf-rng" style="left:${pos(lo)}%;width:${Math.max(2, pos(hi)-pos(lo))}%"></i><i class="cf-me" style="left:${pos(winTot)}%"></i></div>
    <div class="cf-n">${note} <span>ⓘ</span></div></button>`;
}






/* Powder-day burst: a quick shower of flakes from the verdict the first time you open an 8+ day (once per spot per day). */
function powderBurst(){
  const v = document.querySelector("#app .verdict"), chip = v?.querySelector(".v-sc, .sc, .chip"); if(!v || !chip) return;
  const sc = parseFloat(chip.textContent); if(!(sc >= 8)) return;
  const key = "burst_" + S.loc.name + "_" + todayStr(); if(store.get(key) || matchMedia("(prefers-reduced-motion: reduce)").matches) return; store.set(key, 1);
  const r = v.getBoundingClientRect(), box = document.createElement("div"); box.className = "pb-box";
  for(let i=0; i<26; i++){ const f = document.createElement("i"); f.textContent = i%3? "❄" : "✦";
    f.style.cssText = `left:${r.left + Math.random()*r.width}px;top:${r.top + 10}px;font-size:${10 + Math.random()*12}px;animation-delay:${Math.random()*0.35}s;--dx:${(Math.random()-0.5)*90}px;--dy:${120 + Math.random()*160}px`;
    box.appendChild(f); }
  document.body.appendChild(box); setTimeout(()=>box.remove(), 2200);
}

/* =====================  Snowflake forecast + falling snow  ===================== */
// A snowflake's shape is set by the temperature (and moisture) of the cloud it grows in. One small extra request per spot
// gets temperature and humidity at 4 heights (about 5,000 to 18,000 ft); the storm's flakes are classified from the
// layers that are saturated, weighted by how much snow falls each hour.
const FLAKES = {
  dendrite: {name:"Stellar dendrites", line:"Big, feathery six-armed stars. The fluffiest, lightest powder there is.", fluff:5},
  plate:    {name:"Plates and stars", line:"Flat six-sided plates and simple stars. Light, soft snow.", fluff:4},
  column:   {name:"Columns and needles", line:"Tiny needles and columns. Packs down into denser, smooth snow.", fluff:2},
  rimed:    {name:"Rimed flakes and graupel", line:"Flakes coated in frozen droplets, some like little foam pellets. Heavier, grippy snow.", fluff:2},
  broken:   {name:"Wind-broken crystals", line:"Strong wind snaps flakes into fragments, which pack into firm, wind-pressed snow.", fluff:1},
  cold:     {name:"Cold bullets and columns", line:"Small, very cold crystals. Light and dry, but not much loft.", fluff:3},
};
function flakeSVG(k, s=44){
  const c = tk("text"), arm = (a, inner) => `<g transform="rotate(${a} 50 50)">${inner}</g>`, six = inner => [0,60,120,180,240,300].map(a=>arm(a, inner)).join("");
  const body = {
    dendrite: six(`<line x1="50" y1="50" x2="50" y2="10" /><line x1="50" y1="30" x2="40" y2="21"/><line x1="50" y1="30" x2="60" y2="21"/><line x1="50" y1="20" x2="43" y2="13"/><line x1="50" y1="20" x2="57" y2="13"/><line x1="50" y1="40" x2="44" y2="34"/><line x1="50" y1="40" x2="56" y2="34"/>`),
    plate: `<polygon points="50,18 78,34 78,66 50,82 22,66 22,34" fill="${tka("text",0.15)}"/>` + six(`<line x1="50" y1="50" x2="50" y2="24"/>`),
    column: `<polygon points="38,22 62,22 68,30 68,70 62,78 38,78 32,70 32,30" fill="${tka("text",0.12)}"/><line x1="44" y1="24" x2="44" y2="76"/><line x1="56" y1="24" x2="56" y2="76"/>`,
    rimed: `<circle cx="50" cy="50" r="22" fill="${tka("text",0.18)}"/>` + [0,40,80,120,160,200,240,280,320].map(a=>`<circle cx="${50+22*Math.cos(a*Math.PI/180)}" cy="${50+22*Math.sin(a*Math.PI/180)}" r="5" fill="${c}"/>`).join("") + `<circle cx="44" cy="45" r="4" fill="${c}"/><circle cx="56" cy="54" r="4" fill="${c}"/>`,
    broken: `<line x1="30" y1="28" x2="46" y2="42"/><line x1="38" y1="30" x2="34" y2="38"/><line x1="58" y1="60" x2="72" y2="74"/><line x1="64" y1="64" x2="70" y2="60"/><line x1="56" y1="26" x2="66" y2="38"/><line x1="28" y1="64" x2="40" y2="70"/>`,
    cold: `<polygon points="44,26 56,26 60,32 60,62 56,68 44,68 40,62 40,32" fill="${tka("text",0.12)}"/><polygon points="50,70 44,82 56,82" fill="${c}"/>`,
  }[k] || "";
  return `<svg width="${s}" height="${s}" viewBox="0 0 100 100" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" aria-hidden="true">${body}</svg>`;
}
async function loadFlakes(loc){
  const k = loc.name; S.flk ||= {}; if(S.flk[k]?.at && Date.now() - S.flk[k].at < 60*60e3) return S.flk[k];
  const L = [850,700,600,500], v = L.flatMap(p=>[`temperature_${p}hPa`, `relative_humidity_${p}hPa`]).join(",");
  try{ const j = await getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&hourly=${v}&forecast_days=10&timezone=auto&models=gfs_seamless`);
    const h = j.hourly, idx = new Map(h.time.map((t,i)=>[t,i]));
    S.flk[k] = {at: Date.now(), get: t => { const i = idx.get(t); if(i==null) return null; return L.map(p=>({p, T: h[`temperature_${p}hPa`]?.[i], RH: h[`relative_humidity_${p}hPa`]?.[i], z: {850:1500,700:3000,600:4200,500:5600}[p]})); }};
  }catch(e){ S.flk[k] = {at: Date.now() - 50*60e3, get: ()=>null}; }
  return S.flk[k];
}
function flakeType(lay, c, e){
  if(!lay || (isNum(c?.Te) && c.Te > 0.5)) return null; const cloud = lay.filter(x=>x.z > e - 200 && isNum(x.T) && isNum(x.RH) && x.RH >= 85); if(!cloud.length) return null;
  if(windM(c) >= 60) return "broken";
  if(cloud.some(x=>x.T <= -12 && x.T >= -18)) return "dendrite";
  const warm = cloud.reduce((a,b)=>b.T > a.T? b : a, cloud[0]);
  if(isNum(c?.Te) && c.Te > -3 && warm.T > -8 && (c.snow||0) >= 0.25) return "rimed";
  if(warm.T > -4 || (warm.T <= -10 && warm.T > -12) || (warm.T < -18 && warm.T >= -25)) return "plate";
  if(warm.T <= -4 && warm.T > -10) return "column";
  return "cold";
}
function flakeForecast(C, e){
  const F = S.flk?.[S.loc?.name]; if(!F?.get) return null;
  const st = findStorms(C)[0], snowingNow = (C.cons[C.nowIdx]?.snow||0) > 0.02;
  const a = snowingNow? C.nowIdx : st?.a, b = snowingNow? C.nowIdx + 12 : st?.b; if(a==null) return null;
  const w = {}; let tot = 0;
  for(let i=a; i<=Math.min(b, C.cons.length-1); i++){ const c = C.cons[i], s = c?.snow||0; if(s < 0.03) continue; const k = flakeType(F.get(C.time[i]), c, e); if(!k) continue; w[k] = (w[k]||0) + s; tot += s; }
  if(tot < 0.3) return null; const k = Object.entries(w).sort((x,y)=>y[1]-x[1])[0][0];
  return {k, share: w[k]/tot, now: snowingNow, when: snowingNow? "Falling now" : `Next storm's flakes`};
}
function flakeHTML(C, e){ const f = flakeForecast(C, e); if(!f) return ""; const F = FLAKES[f.k];
  return `<button class="flk" data-tip="flakes" aria-label="About the snowflake forecast">${flakeSVG(f.k)}<div><span class="muted">${f.when}</span><b>${F.name}</b><small>${F.line}</small></div></button>`; }

// The app snows when it snows: flakes drift behind the forecast at the real intensity and wind angle.
const Fall = { cv:null, ctx:null, P:[], raf:0, rate:0, dx:0, last:0 };
function fallSet(rateInHr, windKmh, fromDeg){
  const off = !rateInHr || rateInHr < 0.03 || matchMedia("(prefers-reduced-motion: reduce)").matches || localStorage.getItem("sl_fall")==="0" || document.documentElement.dataset.theme==="light" || (S.view||"forecast")!=="forecast";
  if(off){ Fall.rate = 0; if(Fall.cv) Fall.cv.style.opacity = 0; cancelAnimationFrame(Fall.raf); Fall.raf = 0; return; }
  if(!Fall.cv){ Fall.cv = document.createElement("canvas"); Fall.cv.id = "flakes"; document.body.prepend(Fall.cv); Fall.ctx = Fall.cv.getContext("2d"); addEventListener("resize", fallSize); fallSize(); }
  Fall.rate = rateInHr; const to = ((fromDeg??270) + 180) * Math.PI/180; Fall.dx = Math.sin(to) * Math.min(1, (windKmh||0)/45);
  const n = Math.round(rateInHr >= 1? 80 : rateInHr >= 0.4? 55 : 30);   // a hint of weather, not static over the numbers
  while(Fall.P.length < n) Fall.P.push(fallFlake(true)); Fall.P.length = n;
  Fall.cv.style.opacity = 1; if(!Fall.raf){ Fall.last = performance.now(); Fall.raf = requestAnimationFrame(fallTick); }
}
function fallSize(){ const d = devicePixelRatio || 1; Fall.cv.width = innerWidth*d; Fall.cv.height = innerHeight*d; Fall.ctx.setTransform(d,0,0,d,0,0); }
function fallFlake(any){ const r = Math.random()*1.8 + 0.8; return {x: Math.random()*innerWidth, y: any? Math.random()*innerHeight : -8, r, v: 28 + r*22 + Math.random()*20, ph: Math.random()*6.28, o: 0.18 + Math.random()*0.3}; }
function fallTick(now){
  if(now - Fall.last < 30){ Fall.raf = requestAnimationFrame(fallTick); return; }   // ~30 fps: smooth for slow flakes, half the battery
  const dt = Math.min(0.05, (now - Fall.last)/1000); Fall.last = now; const g = Fall.ctx;
  if(document.hidden || !Fall.rate){ Fall.raf = 0; return; }
  g.clearRect(0, 0, innerWidth, innerHeight); g.fillStyle = tk("text");
  for(const f of Fall.P){ f.ph += dt*1.3; f.y += f.v*dt; f.x += (Fall.dx*f.v*1.4 + Math.sin(f.ph)*10)*dt;
    if(f.y > innerHeight + 8 || f.x < -20 || f.x > innerWidth + 20){ Object.assign(f, fallFlake(false)); if(Fall.dx > 0.3) f.x = Math.random()*innerWidth*0.7 - 10; else if(Fall.dx < -0.3) f.x = innerWidth*0.3 + Math.random()*innerWidth*0.7 + 10; }
    g.globalAlpha = f.o; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.283); g.fill(); }
  g.globalAlpha = 1; Fall.raf = requestAnimationFrame(fallTick);
}
document.addEventListener("visibilitychange", ()=>{ if(!document.hidden && Fall.rate && !Fall.raf){ Fall.last = performance.now(); Fall.raf = requestAnimationFrame(fallTick); } });
function fallFromForecast(){
  if(!S.ctx?.C) return fallSet(0); const C = S.ctx.C, c = C.cons[C.nowIdx];
  const nc = S.nc?.[S.loc.name+"|"+Math.round(S.ctx.e)], n = nc? ncAnalyze(nc.m, nc.off) : null;
  const rate = n? (n.state==="now"? Math.max(n.nowRate, 0.05) : 0) : (c?.snow||0);
  fallSet(rate, c?.W, c?.WD);
}

/* =====================  Getting around: back gestures, remembered places, tappable snow bars  ===================== */

// A swipe in from the left edge goes back: closes the open sheet, or returns to the screen you came from.
(()=>{ let x0 = null, y0 = 0;
  addEventListener("touchstart", e=>{ const t = e.touches[0]; x0 = (t.clientX < 22 && e.touches.length===1)? t.clientX : null; y0 = t.clientY; }, {passive:true});
  addEventListener("touchend", e=>{ if(x0==null) return; const t = e.changedTouches[0], dx = t.clientX - x0, dy = Math.abs(t.clientY - y0); x0 = null;
    if(dx < 70 || dy > 60) return;
    const sh = [...document.querySelectorAll(".sheet.on")].pop(); if(sh){ closeSheet(sh.id); return; }
    if(S.prevView && S.prevView !== (S.view||"forecast")) history.back(); }, {passive:true});
})();

// Remember where you were on each screen: coming back to Forecast (same spot), Favorites, Maps or Alerts
// returns to the same place on the page instead of the top.
S.sp = {};
function saveSpot(force){ if(!force && Date.now() - (S.spAt||0) < 800) return; const v = S.view || "forecast"; S.sp[v] = {y: scrollY, loc: S.loc?.name}; S.spAt = Date.now(); }
// Save the spot on the tap itself: changing the address jumps the page to the top before the screen switches.
document.addEventListener("click", e=>{ const a = e.target.closest('a[href^="#"], a[href^="/#"], #tabs a, [data-v]'); if(a) saveSpot(true); }, true);
function restoreSpot(v){ const s = S.sp[v]; if(!s || (v==="forecast" && s.loc !== S.loc?.name)) return false;
  const go = () => scrollTo({top: s.y}); requestAnimationFrame(go); setTimeout(go, 120); setTimeout(()=>{ if(Math.abs(scrollY - s.y) > 40) go(); }, 500); return true; }

// Tap a day in the Snow Summary bars: jump to that day in the Daily list, opened.
/* ---- Good morning: on the first open of the day before 10am, one line at the very top ---- */
/* ---------- Elevation strip: Top, Mid and Base side by side for the next 3 days, in 6-hour blocks ----------
   Each row is computed at its own height with the same blend as the rest of the page (cAt), so the strip never disagrees with
   the Base/Mid/Top views. Shade = snow, mix or rain; darker = more snow. Tapping a row switches the page to that height. */
function elevStripHTML(){
  const L = S.loc; if(!L || !isNum(L.top) || !isNum(L.base) || L.top - L.base < 600 || !S.ctx?.C) return "";
  const rows = [["Top", L.top, "summit"], ["Mid", (L.base + L.top) / 2, "mid"], ["Base", L.base, "base"]];
  const N = 12, cells = [], heads = [];
  const out = rows.map(([lab, ft, b]) => { const C = cAt(ft), i0 = C.nowIdx; let tot = 0, tLo = 99, tHi = -99; const cs = [];
    for(let j = 0; j < N; j++){ let P = 0, sn = 0, fr = 0, fw = 0, frz = 0;
      for(let h = 0; h < 6; h++){ const c = C.cons[i0 + j*6 + h]; if(!c) continue; P += c.P || 0; sn += c.snow || 0; if((c.P||0) > 0.05){ fr += (c.frac ?? 1) * c.P; fw += c.P; } if(c.frz >= 0.5) frz++; if(isNum(c.Te)){ tLo = Math.min(tLo, c.Te); tHi = Math.max(tHi, c.Te); } }
      tot += sn; const f = fw? fr/fw : 1, k = P < 0.3? "dry" : frz >= 2? "frz" : f >= 0.85? "snow" : f <= 0.15? "rain" : "mix";
      cs.push(`<i class="es-c es-${k}" style="${k==="snow"? `opacity:${(0.35 + 0.65*Math.min(1, sn/(imp()? 3 : 7.5))).toFixed(2)}` : ""}" title="${k==="dry"? "Dry" : k==="frz"? "Freezing rain or sleet possible" : k==="snow"? fmtSnow(sn) + " snow" : k==="mix"? "Rain and snow mixed" : "Rain"}"></i>`); }
    return `<button class="es-r${S.band===b? " on" : ""}" type="button" data-b="${b}" aria-label="${lab} ${Math.round(ft).toLocaleString()} ft: ${fmtSnow(tot)} in 3 days, ${fmtT(tLo)} to ${fmtT(tHi)}"><span class="es-l"><b>${lab}</b><small>${fmtEl(ft/FT)}</small></span>${cs.join("")}<span class="es-v"><b class="num">${fmtSnow(tot,0)}</b><small>${fmtT(tLo)}/${fmtT(tHi)}</small></span></button>`; });
  const C0 = cAt(L.base), i0 = C0.nowIdx;
  for(let j = 0; j < N; j++){ const t = C0.time[i0 + j*6]; if(!t) { heads.push("<i></i>"); continue; } const h = +t.slice(11,13), d = t.slice(0,10), first = j === 0 || h < 6;
    heads.push(`<i>${first || h <= 5? (d === todayStr()? "Today" : new Date(d+"T12:00").toLocaleDateString([], {weekday:"short"})) : ""}</i>`); }
  return `<section class="es" aria-label="Snow by elevation, next 3 days"><div class="es-h"><span class="es-l"></span>${heads.join("")}<span class="es-v">3 days</span></div>${out.join("")}
    <div class="es-k"><span><i class="es-c es-snow"></i>Snow</span><span><i class="es-c es-mix"></i>Mix</span><span><i class="es-c es-rain"></i>Rain</span><span><i class="es-c es-frz"></i>Ice possible</span><span class="es-n">6-hour blocks · low/high temp</span></div></section>`;
}
document.addEventListener("click", e => { const r = e.target.closest(".es-r"); if(!r) return; const b = document.querySelector(`#bandSeg [data-b="${r.dataset.b}"]`); if(b) b.click(); });

/* ---------- Nordic morning briefing: did it refreeze, when does it soften, how cold tonight ----------
   Air temperatures at this height from the blend; the snow surface itself isn't measured, so these read as estimates. */
function nordicBriefHTML(C){
  if(isAlp() || S.mode==="bc" || !C) return "";
  const i0 = C.nowIdx, T = k => C.cons[k]?.Te, H = k => +C.time[k]?.slice(11,13), D = k => C.time[k]?.slice(0,10), today = todayStr();
  const late = H(i0) >= 15, dayD = late? dateAdd(today, 1) : today, nightEnd = late? dateAdd(today, 1) : today;
  // the night that matters: last night in the morning, tonight in the evening
  let lo = null; const nFrom = late? i0 : Math.max(0, i0 - 18), nTo = late? i0 + 18 : i0;
  for(let k = nFrom; k <= Math.min(nTo, C.time.length - 1); k++){ const h = H(k), d = D(k); if(((h >= 18 && d < nightEnd) || (h <= 8 && d === nightEnd)) && isNum(T(k))) lo = lo == null? T(k) : Math.min(lo, T(k)); }
  let thaw = null, peak = null;
  for(let k = i0; k < Math.min(C.time.length, i0 + 40); k++){ const h = H(k), t = T(k); if(!isNum(t) || D(k) !== dayD || h < 7 || h > 17) continue; if(thaw == null && t > 0.5) thaw = h; peak = peak == null? t : Math.max(peak, t); }
  const rows = [];
  if(isNum(lo)) rows.push([late? "Tonight" : "Last night", lo <= -1? `${late? "Freezes" : "Refroze"} · low ${fmtT(lo)}` : lo <= 0.5? `${late? "Barely freezes" : "Barely froze"} · low ${fmtT(lo)}` : `No refreeze · low ${fmtT(lo)}`]);
  if(isNum(peak)) rows.push([late? "Tomorrow" : "Today", peak <= 0? `Stays below freezing` : thaw != null && (lo > 0.5 || (!late && thaw <= H(i0)))? (lo > 0.5? "Above freezing from the start" : "Above freezing now") : thaw != null? `Softens around ${hl(thaw)}` : `Right around freezing`]);   // no "softens at 10" after a night that never froze   // the high is in the card's headline
  if(!rows.length) return "";
  return `<div class="nb">${rows.map(([k, v]) => `<div class="nb-r"><span>${k}</span><b>${v}</b></div>`).join("")}</div>`;
}

/* ---------- Tour mode weather timeline: today's daylight hours on the climb ----------
   Weather only. The avalanche center's rating stays first and unchanged; nothing here says a slope or route is safe. */
function tourStripHTML(C){
  if(S.mode!=="bc" || !C) return "";
  const i0 = C.nowIdx, startH = +C.time[i0]?.slice(11,13), day = startH >= 15? dateAdd(todayStr(), 1) : todayStr();
  const ks = []; for(let k = i0; k < Math.min(C.time.length, i0 + 40); k++){ const t = C.time[k]; const h = +t.slice(11,13); if(t.slice(0,10) === day && h >= 6 && h <= 18 && h % 2 === 0) ks.push(k); }
  if(ks.length < 3) return "";
  const cell = (k, f) => `<td>${f(C.cons[k] || {})}</td>`;
  const row = (lab, f) => `<tr><th>${lab}</th>${ks.map(k => cell(k, f)).join("")}</tr>`;
  return `<section class="card ts"><div class="card-h"><h2>${day === todayStr()? "Today" : "Tomorrow"}, hour by hour</h2><span class="muted">${fmtEl(S.ctx?.e)} · weather only</span></div>
    <div class="ts-w"><table><thead><tr><th></th>${ks.map(k => `<th>${hl(+C.time[k].slice(11,13))}</th>`).join("")}</tr></thead><tbody>
    ${row("Temp", c => fmtT(c.Te))}
    ${row(`Ridge wind <small>${windU()}</small>`, c => isNum(c.RW)? `<span class="${c.RW >= 50? "ts-hi" : ""}">${fmtWind(c.RW)}</span>` : "—")}
    ${row("Snow level", c => isNum(c.sl)? (imp()? (Math.round(c.sl*FT/100)/10).toFixed(1) + "k" : (Math.round(c.sl/100)/10).toFixed(1) + "km") : "—")}
    <tr><th>New snow <small>2 h</small></th>${ks.map(k => { const v = (C.cons[k]?.snow||0) + (C.cons[k+1]?.snow||0); return `<td>${v >= 0.05? fmtSnow(v, 1) : "·"}</td>`; }).join("")}</tr>
    ${row("Cloud", c => isNum(c.CC)? Math.round(c.CC) + "%" : "—")}
    </tbody></table></div>
    <div class="nb-n">Visibility isn't forecast directly; heavy cloud and snowfall together usually mean flat light. Check the avalanche forecast above before choosing terrain.</div></section>`;
}
function goodMorningHTML(C, SIM){
  try{
    const now = new Date(), key = "gm|" + todayStr(); if(spotHour(now) >= 10 || spotHour(now) < 4) return "";
    S.gmSession ||= String(Date.now()); const seen = store.get(key, null); if(seen && seen !== S.gmSession) return "";   // once per day: only during the visit that first showed it
    store.set(key, S.gmSession);
    const ob0 = resortObs() || plotObs() || nearObs(), ob = ob0 && (!isNum(ob0.elevFt) || Math.abs(ob0.elevFt - S.ctx?.e*FT) <= 1500)? ob0 : null, c = C.cons[C.nowIdx];
    const parts = [];
    if(ob && ob.disagree) parts.push("snow sensors disagree overnight, check the cams");
    else if(ob && isNum(ob.new24)) parts.push(ob.new24 >= 0.5? (ob.near? `about ${fmtSnow(ob.new24, 0)} overnight at a nearby station` : `<b>${fmtSnow(ob.new24, 0)}</b> overnight at ${/snow plot/i.test(ob.name)? "the plot" : "the sensor"}`) : ob.near? "little or no new snow at a nearby station" : "no new snow overnight");
    else if(isNum(C.past24) && C.past24 >= 0.5) parts.push(`about ${fmtSnow(C.past24, 0)} overnight (est.)`);
    if(c && isNum(c.Te)) parts.push(fmtT(c.Te));
    const ds = SIM? daySummary(C, SIM, C.days[0]) : null; if(ds?.best) parts.push(`likely best ${hl(ds.best.from)}–${hl(ds.best.to)}`);   /* only worth saying when it's good */
    if(!parts.length) return "";
    return `<div class="gm" id="gm"><span class="gm-h">Good morning</span><span>${parts.join(" · ")}</span></div>`;
  }catch(e){ return ""; }
}
// The header picks up a faint wash of today's quality color (purple Epic, blue Great); plain when it's poor
function tintTop(C, SIM){ const top = $("#top"); if(!top) return; let sc = null;
  try{ const ds = SIM? daySummary(C, SIM, C.days[0]) || daySummary(C, SIM, C.days[1]) : null; sc = ds?.best?.avg; }catch(e){}
  top.style.setProperty("--tint", isNum(sc) && sc >= 6.5? (sc >= 8? tka("quality-epic",0.16) : tka("quality-great",0.12)) : isNum(sc) && sc >= 5? tka("quality-good",0.07) : "transparent"); }

/* ---- A page that adapts: cards you never touch start folded (one tap opens them, and that counts as use).
   Counted on this phone only. Core cards never fold. ---- */
const FOLDABLE = ["camCard","fxCard","mtnCard","glideCard","newsCard","groomCard","hourCard","mxCard"];
function useStats(){ return store.get("cardUse", {opens:0, used:{}}); }
function noteOpen(){ const u = useStats(); u.opens = (u.opens||0) + 1; store.set("cardUse", u); }
function noteUse(id){ const u = useStats(); u.used[id] = (u.used[id]||0) + 1; store.set("cardUse", u); }
function applyFold(){ const u = useStats(); if((u.opens||0) < 12) return;   // learn for about two weeks of opens first
  for(const id of FOLDABLE){ const c = document.getElementById(id); if(!c || c.dataset.foldSet || !c.querySelector(":scope > .card-h")) continue; c.dataset.foldSet = 1;
    if(!(u.used[id] > 0)) { c.classList.add("auto-min"); } } }
document.addEventListener("click", e => { const c = e.target.closest?.("section.card[id]"); if(!c || !FOLDABLE.includes(c.id)) return;
  if(c.classList.contains("auto-min")){ e.preventDefault(); e.stopPropagation(); c.classList.remove("auto-min"); }
  noteUse(c.id); }, true);

/* ---- First open: the bars rise and the numbers count up (once per visit). Powder days: a short snowfall burst. ---- */
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function countUp(el, ms = 650){ const m = el.textContent.match(/^(\D*)(\d+)(.*)$/s); if(!m) return; const to = +m[2]; if(to < 2) return; const t0 = performance.now();
  const step = now => { const f = Math.min(1, (now - t0)/ms), e = 1 - Math.pow(1 - f, 3); el.textContent = m[1] + Math.round(to*e) + m[3]; if(f < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
function introAnim(){
  if(!S.grown && !reduceMotion() && !$("#app").classList.contains("stale")){ const ss = $("#snowCard .ss"); if(ss){ S.grown = true;
    const go = () => { ss.classList.add("grow"); countUp(ss.querySelector(".ss-big")); ss.querySelectorAll(".t-tot").forEach(t => { if(t.childElementCount === 0) countUp(t); }); setTimeout(()=>ss.classList.remove("grow"), 1400); };
    // grow when it's on screen (right away on first open; on scroll if it starts below the fold)
    if("IntersectionObserver" in window){ const io = new IntersectionObserver(es => { if(es.some(e => e.isIntersecting)){ io.disconnect(); go(); } }, {threshold: 0.35}); io.observe(ss); } else go(); } }
  measuredBurst();
  barsTip();
}
function barsTip(){ return;   // no tutorial boxes: the design should explain itself
  if(store.get("tipBars") || document.querySelector(".sheet.on") || !$("#snowCard .ss-r")) return;
  setTimeout(()=>{ if(store.get("tipBars") || document.querySelector(".sheet.on") || $("#barTip")) return; const ss = $("#snowCard .ss"); if(!ss) return; store.set("tipBars", 1);
    const t = document.createElement("div"); t.id = "barTip"; t.className = "bar-tip"; t.innerHTML = `<span><b>Tap a day</b> for details, or <b>hold and slide</b> to scrub through them</span><button aria-label="Got it">Got it</button>`;
    ss.after(t); const bye = () => { t.classList.add("out"); setTimeout(()=>t.remove(), 250); }; t.querySelector("button").onclick = bye; setTimeout(bye, 9000);
    document.addEventListener("click", e => { if(e.target.closest?.("#snowCard [data-bd]")) bye(); }, {once:true}); }, 1800);
}
function measuredBurst(){
  const ob0 = resortObs() || plotObs() || nearObs(), ob = ob0 && (!isNum(ob0.elevFt) || Math.abs(ob0.elevFt - (S.ctx?.e||0)*FT) <= 1500)? ob0 : null;
  if(!ob || ob.disagree || (ob.near && !ob.confirmed) || !isNum(ob.new24) || ob.new24 < (imp()? 6 : 6)) return;            // measured, not forecast: 6″+ in 24 h
  const key = `pb|${S.loc.name}|${todayStr()}`; if(store.get(key)) return; store.set(key, 1);
  setTimeout(()=>{ toast(`${fmtSnow(ob.new24, 0).replace('"',"″")} fresh at ${/snow plot/i.test(ob.name)? "the snow plot" : "the snow sensor"} · measured`);
    if(reduceMotion()) return; fallSet(1.2, 0, 270); setTimeout(()=>fallFromForecast(), 3200); }, 700);
}

/* ---- Tap a bar for that day; press and slide across the bars to scrub through the days ---- */
/* Hour-by-hour snow as a slim bar strip: the shape of a storm (when it starts, when it dumps, when it quits) that a
   daily total hides. Used two ways in Snow Summary: the next 24 hours while snow is coming, and inside a tapped day. */
function hourStrip(C, i0, n, o = {}){
  const hs = []; for(let i = i0; i < Math.min(C.time.length, i0 + n); i++){ const c = C.cons[i]; hs.push({i, s: Math.max(0, c?.snow || 0), wet: c && (c.P||0) >= 0.2 && (c.frac ?? 1) < 0.5}); }
  if(hs.length < 6) return "";
  const W = 300, H = 34, bw = W / hs.length, mx = Math.max(imp()? 0.4 : 0.4, ...hs.map(h => h.s)), pk = hs.reduce((a, h) => h.s > a.s? h : a, hs[0]);
  let g = "";
  hs.forEach((h, k) => { const x = k*bw + bw*0.14, w = bw*0.72;
    if(h.s >= 0.02){ const hh = Math.max(2, h.s/mx*H); g += `<rect x="${x.toFixed(1)}" y="${(H-hh).toFixed(1)}" width="${w.toFixed(1)}" height="${hh.toFixed(1)}" rx="1.5" fill="${tk("precip-snow")}" opacity="${h.i < C.nowIdx? .45 : 1}"/>`; }
    else if(h.wet) g += `<rect x="${x.toFixed(1)}" y="${H-3}" width="${w.toFixed(1)}" height="3" rx="1.5" fill="${tk("precip-rain") || tk("text-3")}"/>`;
    else g += `<rect x="${x.toFixed(1)}" y="${H-1.5}" width="${w.toFixed(1)}" height="1.5" rx=".75" fill="${tka("text",0.12)}"/>`; });
  const nk = C.nowIdx - i0; if(nk > 0 && nk < hs.length) g += `<line x1="${(nk*bw).toFixed(1)}" x2="${(nk*bw).toFixed(1)}" y1="0" y2="${H}" stroke="${tka("text",0.35)}" stroke-dasharray="2 2"/>`;
  let sky = "";
  if(o.sky){ hs.forEach((h, k) => { const cc = C.cons[h.i]?.CC; if(!isNum(cc)) return; sky += `<rect x="${(k*bw).toFixed(1)}" y="0" width="${(bw+0.3).toFixed(1)}" height="5" fill="${tka("text", 0.04 + 0.22*cc/100)}"/>`; }); }
  const long = hs.length > 48;   // several days: one label per day at noon instead of every 6 hours
  const labs = hs.map((h, k) => { const t = C.time[h.i], hr = +t.slice(11,13); return (long? hr === 12 : hr % 6 === 0) && k > 0 && k < hs.length - 1? `<span style="left:${(k*bw/W*100).toFixed(1)}%">${long? (t.slice(0,10) === todayStr()? "Today" : dow(t.slice(0,10))) : hl(hr)}</span>` : ""; }).join("");
  const pkH = Math.max(2, pk.s/mx*H), pkL = pk.s >= 0.15? `<span class="hst-pk" style="top:${Math.round(H - pkH)}px;left:${Math.min(92, Math.max(8, ((hs.indexOf(pk)+0.5)*bw)/W*100)).toFixed(1)}%">${fmtSnow(pk.s, 1).replace('"', "″")}/hr</span>` : "";
  return `<div class="hst${o.cls? " " + o.cls : ""}">${o.head || ""}<div class="hst-p${pkL? " has-pk" : ""}">${pkL}<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${g}</svg></div>${sky? `<svg class="hst-sky" viewBox="0 0 ${W} 5" preserveAspectRatio="none" aria-hidden="true">${sky}</svg>` : ""}<div class="hst-x">${labs}</div></div>`;
}
// The next 24 hours, only when snow is actually coming: tap it to open today's (or tomorrow's) full day.
// "Since you last looked": one line of what changed since your last visit to this spot (snow at the plot, the storm
// forecast, Bachelor's report, fresh grooming). Only when something did, and only after an hour away.
function sinceLine(){
  const el = $("#sinceLine"); if(!el || !S.loc) return; const name = S.loc.name, k = "look:" + name, now = Date.now();
  S.lookPrev ||= {}; if(!(name in S.lookPrev)) S.lookPrev[name] = store.get(k, null);
  const stNow = (store.get("stTrack:" + name, []) || []).at(-1), R = extrasFor(S.loc).groom?.report, G = extrasFor(S.loc).groom;
  store.set(k, {t: now, storm: stNow && now - stNow.t < 3*3600e3? stNow.v : null});
  const P = S.lookPrev[name]; el.hidden = true; el.innerHTML = ""; if(!P || now - P.t < 3600e3 || now - P.t > 4*86400e3) return;
  const out = [], hero = !!document.querySelector(".storm-h, [data-l24]");   // the big snow headline already says what fell: don't say it again here
  const plot = /^Mt\. Bachelor/.test(name) && !hero? plotSince(P.t) : 0; if(plot >= 1) out.push(`<b>+${fmtSnow(plot,0).replace('"',"″")}</b> at the snow plot`);
  if(isNum(P.storm) && stNow && now - stNow.t < 3*3600e3){ const d = fxIn(stNow.v) - fxIn(P.storm); if(Math.abs(d) >= (imp()? 2 : 5)) out.push(`storm forecast <b>${d > 0? "up" : "down"} ${fmtSnow(Math.abs(stNow.v - P.storm),0).replace('"',"″")}</b>`); }
  if(!hero && R?.updated && R.updated > P.t && /^Mt\. Bachelor/.test(name)){ const n = v => isNum(+v) && v !== "" && v != null? +v : -1, v = Math.max(n(R.h24), n(R.overnight)); if(v >= 1) out.push(`Bachelor reported <b>${fmtSnow(v,0).replace('"',"″")}</b>`); }
  const gr = (G?.nordic?.trails || G?.trails || []).filter(x => x.updated && +new Date(x.updated) > P.t).length; if(!isAlp() && gr) out.push(`<b>${gr}</b> trail${gr === 1? "" : "s"} groomed`);
  if(!out.length) return;
  const t = new Date(P.t), when = spotDate(t) === spotDate()? t.toLocaleTimeString([], {hour:"numeric", minute:"2-digit"}).replace(":00","").replace(" ","").toLowerCase() : spotDate(t) === dateAdd(spotDate(), -1)? "yesterday" : t.toLocaleDateString([], {weekday:"short"});
  el.innerHTML = `<span class="sl-k">Since ${when}</span><span>${out.join(" · ")}</span>`; el.hidden = false;
}
function hourRibbon(){
  const card = $("#snowCard"), C = S.ctx?.C; card?.querySelector(".hst-next")?.remove(); if(!card || !C) return;
  let tot = 0; for(let i = C.nowIdx; i < Math.min(C.time.length, C.nowIdx + 24); i++) tot += C.cons[i]?.snow || 0;
  let pk = 0; for(let i = C.nowIdx; i < Math.min(C.time.length, C.nowIdx + 24); i++) pk = Math.max(pk, C.cons[i]?.snow || 0);
  if(tot < 1.5 || pk < 0.15) return;   // a few flurries don't earn a strip: only when there's a storm shape to see
  const h = hourStrip(C, C.nowIdx, 24, {cls: "hst-next", head: `<div class="hst-h"><b>Next 24 hours</b><span>${fmtSnow(tot, 0).replace('"', "″")} · hour by hour</span></div>`});
  card.querySelector(".ss")?.insertAdjacentHTML("afterend", h);
  const el = card.querySelector(".hst-next"); if(el){ el.setAttribute("role", "button"); el.tabIndex = 0; el.onclick = () => peekDay(periodOf(C.time[C.nowIdx])[0]); }
}
// What that day actually got at Bachelor (its report the next morning) next to what Snowline said for it the day before
function dayMeasured(d){ const r = extrasFor(S.loc).verify?.resort?.daily?.[d]; if(!r || !isNum(r.rep) || !/^Mt\. Bachelor/.test(S.loc?.name||"")) return "";
  const ok = isNum(r.said)? Math.abs(r.said - r.rep) <= Math.max(2, 0.25*r.rep) : null;
  return `<div class="dp-m">${ico(ICONS.receipt||ICONS.check, 14)} Bachelor report <b>${fmtSnow(r.rep,0)}</b>${isNum(r.said)? ` · Snowline said <b>${fmtSnow(r.said,0)}</b> <span class="${ok? "ok" : "off"}">${ok? "✓" : "off"}</span>` : ""}</div>`; }
// Falling-snow density from the snow-to-water ratio Snowline already computes: light and dry vs dense and heavy
function snowType(C, i0, n){ let s = 0, r = 0; for(let i = i0; i < Math.min(C.time.length, i0+n); i++){ const c = C.cons[i]; if(c && c.snow >= 0.02 && isNum(c.slr)){ s += c.snow; r += c.slr*c.snow; } }
  if(s < 0.5) return null; const q = Math.round(r/s); return {q, t: q >= 15? "Light, dry snow" : q >= 10.5? "Medium-density snow" : "Dense, heavy snow"}; }
// When the sky clears (cloud cover under 40% for 2+ hours after being cloudy), in daylight
function clearsAt(C, i0){ let was = false; for(let i = i0; i < Math.min(C.time.length, i0+12); i++){ const cc = C.cons[i]?.CC, cn = C.cons[i+1]?.CC; if(!isNum(cc)) continue;
  const dry = (C.cons[i]?.snow||0) < 0.02 && (C.cons[i+1]?.snow||0) < 0.02 && (C.cons[i]?.P||0) < 0.1;
  if(cc >= 70) was = true; else if(was && dry && cc < 40 && isNum(cn) && cn < 40) return +C.time[i].slice(11,13); } return null; }
// Upper-lift wind for the ski day (9a–4p), as an estimate; only when holds are possible
function liftWindDay(C, i0){ let best = null; for(let i = i0 + 3; i < Math.min(C.time.length, i0 + 10); i++){ const c = C.cons[i]; if(!c) continue; const v = Math.max(isNum(c.RW)? c.RW : 0, isNum(c.G)? c.G*0.9 : 0); if(!best || v > best.v) best = {v, i, g: Math.max(c.RW||0, c.G||0)}; }
  if(!best) return null; const L = liftHold(best.v, null); return L.k === "hi"? null : {...L, g: best.g, h: +C.time[best.i].slice(11,13)}; }
// The same day at the other two of the Big 3, as plain numbers (never which is better): saves switching spots to compare
function sameDayHTML(d){
  if(!BIG3.includes(S.loc?.name)) return ""; const byName = new Map((S.finder?.rows || []).map(r => [r.spot.name, r]));
  const bits = BIG3.filter(n => n !== S.loc.name).map(n => { const fc = store.get("fc:" + n, null), own = fc?.full && Date.now() - fc.t < 3*3600e3, r0 = byName.get(n);
    const dates = own? fc.full.dates : r0?.dates15, vals = own? fc.full.vals : r0?.days15; if(!dates || !vals) return null; const i = dates.indexOf(d); if(i < 0 || !isNum(vals[i])) return null;
    return `${BIG3_SHORT[n]} <b>${vals[i] < 0.5? "0″" : fmtSnow(vals[i], 0).replace('"', "″")}</b>`; }).filter(Boolean);
  return bits.length? `<div class="dp-o"><span class="muted">Same day</span> ${bits.join(" · ")}</div>` : ""; }
function pastPeekHTML(d){
  const C = S.ctx?.C; if(!C) return ""; const i6 = C.time.indexOf(d + "T06:00"); let snow = 0; if(i6 >= 0) for(let i = i6; i < i6 + 24 && i < C.time.length; i++) snow += C.cons[i]?.snow || 0;
  return `<div class="dp-h"><b>${dayLabel(d)}</b><span class="muted">6am–6am</span><button class="dp-x" aria-label="Close">✕</button></div>
    ${i6 >= 0 && snow >= 0.2? hourStrip(C, i6, 24, {cls: "hst-day"}) : ""}
    ${dayMeasured(d) || `<div class="dp-m muted">${snow >= 0.5? `About ${fmtSnow(snow,0)} by the models · no measured report for this day` : "Little or no snow by the models"}</div>`}`;
}
function dayPeekHTML(d){
  const ctx = S.ctx; if(!ctx) return ""; const { C, SIM } = ctx, k = C.days.indexOf(d); if(k < 0) return d < todayStr()? pastPeekHTML(d) : "";
  const cd = C.consDays[k], R = stormRange(C, [k]), snow = cd.n? cd.day + cd.night : 0;
  let slMin = Infinity, rain = 0, wet = 0;
  for(let i = C.nowIdx; i < C.time.length; i++){ if(periodOf(C.time[i])[0] !== d) continue; const c = C.cons[i]; if(!c) continue; if(c.P >= 0.1 || c.snow >= 0.02){ wet++; slMin = Math.min(slMin, c.sl); } rain += Math.max(0, (1 - (c.frac ?? 1))*(c.P || 0)); }
  const ds = SIM? daySummary(C, SIM, d) : null, hi = cd.tmaxD ?? (cd.tmax > -90? cd.tmax : null), lo = cd.tminN ?? (cd.tmin < 90? cd.tmin : null);
  const snowTxt = snow >= 0.5 ? snowRangeTxt(R.v, R.lo, R.hi).replace(/^about /, "") : rain/25.4 >= 0.1 ? "Rain" : snow >= 0.2 ? "Flurries" : "Dry";
  const cell = (k2, v, x="") => `<div class="dp-c"><span>${k2}</span><b class="num">${v}</b>${x? `<small>${x}</small>` : ""}</div>`;
  return `<div class="dp-h"><b>${k===0? "Today" : k===1? "Tomorrow" : dayLabel(d)}</b><span class="muted">${k<=1? md(d)+" · " : ""}6am–6am</span><button class="dp-x" aria-label="Close">✕</button></div>
    ${(i6 => i6 >= 0 && snow >= 0.2? hourStrip(C, i6, 24, {cls: "hst-day"}) : "")(C.time.indexOf(d + "T06:00"))}
    <div class="dp-g">${cell("Snow", snowTxt, R.split && snow >= 0.5? "models split · could be more or less" : "")}${cell("Snow level", isFinite(slMin)? fmtEl(slMin) : "—", isFinite(slMin)? "lowest while wet" : "dry")}${cell("High / low", `${fmtT(hi)} / ${fmtT(lo)}`)}${cell("Gusts", cd.gmax? fmtWind(cd.gmax) + (imp()? " mph" : " km/h") : "—")}</div>
    ${(() => { const i6 = C.time.indexOf(d + "T06:00"); if(i6 < 0) return ""; const n = [];
      const st = snowType(C, i6, 24); if(st) n.push(`${ico(ICONS.snow,14)} ${st.t} <span class="muted">· about ${st.q}:1</span>`);
      const ch = clearsAt(C, i6); if(ch != null && ch < 17) n.push(`${ico(ICONS.sun||ICONS.cloud,14)} Clears around ${hl(ch)}`);
      if(isAlp()){ const lw = liftWindDay(C, i6); if(lw) n.push(`${ico(ICONS.wind,14)} ${lw.label} on upper lifts around ${hl(lw.h)} <span class="muted">· estimate</span>`); }
      else { const i9 = i6 + 3, w = SIM?.[i9] && C.cons[i9]? wax(SIM[i9], C.cons[i9]) : null;
        if(w) n.push(`${ico(ICONS.tool||ICONS.snow,14)} 9am wax: glide ${esc(String(w.glide).replace(/\s*\(.*\)$/, ""))}${S.mode==="classic" && w.kick? ` · kick ${esc(String(w.kick))}` : ""} <span class="muted">· estimate</span>`); }
      return n.length? `<div class="dp-n">${n.map(x => `<div>${x}</div>`).join("")}</div>` : ""; })()}
    ${sameDayHTML(d)}
    ${ds?.best? `<div class="dp-q">Best ${hl(ds.best.from)}–${hl(ds.best.to)}<button class="link dp-full" data-full="${d}">Full day ›</button></div>` : `<div class="dp-q"><button class="link dp-full" data-full="${d}">Full day ›</button></div>`}`;
}
// Tap "Last 24 Hours": Bachelor's whole report in place (overnight, 24 h, 48 h, 7 days, base, when it posted),
// what the snow plot has added since, and the latest snow stake photo. Saves a trip to their site and the stake cam.
// Tap "Next 1–5 Days": the block's story in one place (total and likely range, the biggest day, the lowest snow
// level, whether the models agree), instead of adding up bars and opening each day.
function blockPeek(d1, d2){
  const C = S.ctx?.C, card = $("#snowCard"); if(!C || !card) return; const k1 = C.days.indexOf(d1), k2 = C.days.indexOf(d2); if(k1 < 0 || k2 < k1) return;
  let box = $("#dayPeek"); if(!box){ box = document.createElement("div"); box.id = "dayPeek"; box.className = "dp"; card.querySelector(".ss")?.after(box); }
  const key = "bk:" + d1; if(S.peek === key && box.classList.contains("on")){ closePeek(); return; }
  const ks = []; for(let k = k1; k <= k2; k++) ks.push(k); const R = stormRange(C, ks), dv = k => { const cd = C.consDays[k]; return cd?.n? cd.day + cd.night : 0; };
  const shown = k => { const d = snowNum(dv(k)); return d < 0.5? 0 : Math.round(d); }, disp = ks.reduce((a, k) => a + shown(k), 0);
  const big = ks.reduce((a, k) => dv(k) > dv(a)? k : a, ks[0]), snowy = ks.filter(k => shown(k) >= 1).length;
  const unit = imp()? "″" : " cm", rgTxt = R.v >= 0.5 && isNum(R.lo) && isNum(R.hi) && Math.round(snowNum(R.hi)) > Math.round(snowNum(R.lo))? `models ${Math.round(snowNum(R.lo))}–${Math.round(snowNum(R.hi))}${unit}` : "";
  let sl = Infinity, i0 = C.time.indexOf(d1 + "T06:00"); const i1 = C.time.indexOf(dateAdd(d2, 1) + "T06:00");
  for(let i = Math.max(i0, C.nowIdx); i >= 0 && i < (i1 < 0? C.time.length : i1); i++){ const c = C.cons[i]; if(c && c.P >= 0.2 && isNum(c.sl)) sl = Math.min(sl, c.sl); }
  const cell = (k, v, x="") => `<div class="dp-c"><span>${k}</span><b class="num">${v}</b>${x? `<small>${x}</small>` : ""}</div>`;
  const nm = d => d === todayStr()? "Today" : dayLabel(d).split(" ")[0];
  box.innerHTML = `<div class="dp-h"><b>${nm(d1)}–${nm(d2)}</b><span class="muted">${ks.length} days</span><button class="dp-x" aria-label="Close">✕</button></div>
    <div class="dp-g">${cell("Snow · sum of bars", disp >= 1? `${disp}${unit}` : "Dry", R.v < 0.5? "" : rgTxt? `${rgTxt}${R.split? " · split, could be more or less" : ""}` : R.split? "models split · could be more or less" : "models agree")}${cell("Biggest day", dv(big) >= 0.5? fmtSnow(dv(big), 0) : "—", dv(big) >= 0.5? nm(C.days[big]) : "")}${cell("Snowy days", String(snowy), `of ${ks.length}`)}${cell("Snow level", isFinite(sl)? fmtEl(sl) : "—", isFinite(sl)? "lowest while wet" : "dry")}</div>
    ${hourStrip(C, Math.max(i0, C.nowIdx), Math.min(120, (i1 < 0? C.time.length : i1) - Math.max(i0, C.nowIdx)), {cls: "hst-day hst-blk"})}`;
  S.peek = key; box.classList.add("on"); card.querySelectorAll("[data-bd].bd-on").forEach(r => r.classList.remove("bd-on"));
}
function reportPeek(){
  const R = extrasFor(S.loc).groom?.report; if(!R || !/^Mt\. Bachelor/.test(S.loc?.name||"")) return false;
  const card = $("#snowCard"); let box = $("#dayPeek"); if(!box){ box = document.createElement("div"); box.id = "dayPeek"; box.className = "dp"; card.querySelector(".ss")?.after(box); }
  if(S.peek === "rep" && box.classList.contains("on")){ closePeek(); return true; }
  const n = v => v !== null && v !== "" && v !== undefined && isNum(+v)? +v : null, ov = n(R.overnight), h24 = Math.max(n(R.h24) ?? -1, ov ?? -1);
  const cell = (k, v) => v == null || v < 0? "" : `<div class="dp-c"><span>${k}</span><b class="num">${fmtSnow(v, 0)}</b></div>`;
  const at = R.updated || null, since = at && Date.now() - at > 2*3600e3? plotSince(at) : 0;
  const cam = (RESORT_CAMS[S.loc.name] || []).find(c => c.id === "mtb-14");
  box.innerHTML = `<div class="dp-h"><b>${esc(R.from || "Mt. Bachelor")} report</b><span class="muted">${at? new Date(at).toLocaleTimeString([], {hour:"numeric", minute:"2-digit"}).replace(" ","").toLowerCase() : ""}</span><button class="dp-x" aria-label="Close">✕</button></div>
    <div class="dp-g">${cell("Overnight", ov)}${cell("24 hours", h24)}${cell("48 hours", n(R.h48))}${cell("7 days", n(R.d7))}${cell("Base", n(R.base))}${cell("Season", n(R.season))}</div>
    ${since >= 1? `<div class="dp-m">${ico(ICONS.snow,14)} <b>+${fmtSnow(since,0)}</b> at the snow plot since the report</div>` : ""}
    ${cam? `<img class="dp-cam" src="${camSrc(cam)}" alt="Mt. Bachelor snow stake, latest photo" loading="lazy" onerror="this.remove()"><div class="dp-cr muted">Snow stake · latest photo · Mt. Bachelor</div>` : ""}`;
  S.peek = "rep"; box.classList.add("on"); card.querySelectorAll("[data-bd].bd-on").forEach(r => r.classList.remove("bd-on")); return true;
}
function peekDay(d, keep){
  const card = $("#snowCard"); if(!card || !d) return; let box = $("#dayPeek");
  if(!box){ box = document.createElement("div"); box.id = "dayPeek"; box.className = "dp"; card.querySelector(".ss")?.after(box); }
  if(!keep && S.peek === d && box.classList.contains("on")){ closePeek(); return; }
  S.peek = d; box.innerHTML = dayPeekHTML(d); box.classList.add("on");
  card.querySelectorAll("[data-bd]").forEach(r => r.classList.toggle("bd-on", r.dataset.bd === d));
}
function closePeek(){ S.peek = null; $("#dayPeek")?.classList.remove("on"); document.querySelectorAll("#snowCard [data-bd].bd-on").forEach(r=>r.classList.remove("bd-on")); }
document.addEventListener("click", e=>{
  if(e.target.closest("#dayPeek .dp-x")){ closePeek(); return; }
  // "Full day": the Daily list sits in a fold, so open the folds first, then open that day's row and bring it into view
  const f = e.target.closest("#dayPeek [data-full]"); if(f){ const d = f.dataset.full;
    const card = $("#dailyCard"); for(let p = card?.parentElement; p; p = p.parentElement) if(p.tagName === "DETAILS" && !p.open) p.open = true;
    let n = 0; const go = () => { const row = document.querySelector(`#dailyList .dl-day[data-d="${d}"]`);
      if(!row){ if(++n < 20) return setTimeout(go, 50); return; }
      if(S.selDay !== d) row.click?.();
      setTimeout(() => scrollTo({top: row.getBoundingClientRect().top + scrollY - 90, behavior: "smooth"}), 80); };
    closePeek(); requestAnimationFrame(go); return; }
  if(e.target.closest("#snowCard .ss-l") && reportPeek()) return;
  const bk = e.target.closest("#snowCard [data-bk]"); if(bk){ blockPeek(...bk.dataset.bk.split("|")); return; }
  const r = e.target.closest("#snowCard [data-bd]"); if(!r || S.scrubbed) return; peekDay(r.dataset.bd);
});
// Scrub: hold a finger on the bars for a moment, then slide; a quick swipe still scrolls the past days into view
(function(){ let t = null, on = false, x0 = 0, y0 = 0;
  const dayAt = (x, y) => { const el = document.elementFromPoint(x, y)?.closest?.("#snowCard [data-bd]"); return el?.dataset.bd; };
  // Every new touch starts clean. If the bars were redrawn under a finger (the forecast refreshing right after the app
  // opens), that touch's "end" never reaches us; without this reset, scrolling stayed blocked everywhere afterwards.
  document.addEventListener("touchstart", e=>{ on = false; clearTimeout(t); const r = e.target.closest?.("#snowCard .ss-r"); if(!r) return; const p = e.touches[0]; x0 = p.clientX; y0 = p.clientY; S.scrubbed = false;
    clearTimeout(t); t = setTimeout(()=>{ if(!r.isConnected) return; on = true; S.scrubbed = true; const d = dayAt(x0, y0); if(d) peekDay(d, true); try{ navigator.vibrate?.(8); }catch(_){} }, 260); }, {passive:true});
  document.addEventListener("touchmove", e=>{ const p = e.touches[0]; if(on && !document.body.contains(document.querySelector("#snowCard .ss-r"))) on = false; if(!on){ if(Math.hypot(p.clientX - x0, p.clientY - y0) > 8) clearTimeout(t); return; }
    e.preventDefault(); const d = dayAt(p.clientX, y0); if(d && d !== S.peek){ peekDay(d, true); try{ navigator.vibrate?.(4); }catch(_){} } }, {passive:false});
  const end = () => { clearTimeout(t); if(on) setTimeout(()=>{ S.scrubbed = false; }, 50); on = false; };
  document.addEventListener("touchend", end, {passive:true}); document.addEventListener("touchcancel", end, {passive:true});
  // mouse: drag with the button down
  let md0 = false; document.addEventListener("mousedown", e=>{ if(e.target.closest("#snowCard .ss-r")) md0 = true; });
  document.addEventListener("mousemove", e=>{ if(!md0 || !(e.buttons & 1)) return; const d = dayAt(e.clientX, e.clientY); if(d && d !== S.peek){ S.scrubbed = true; peekDay(d, true); } });
  document.addEventListener("mouseup", ()=>{ md0 = false; setTimeout(()=>{ S.scrubbed = false; }, 50); });
})();

/* =====================  Everyday polish  ===================== */
// 1) Fresh when you come back: a Home Screen app can sit frozen in the background for hours. Returning after 15+ minutes
//    reloads the forecast (and the snow countdown) on its own.
try{ navigator.clearAppBadge?.().catch(()=>{}); }catch(e){}   // cold start clears the icon badge too
// Pull down at the top to refresh (installed app only, where there's no browser pull-to-refresh): a snowflake that
// turns as you pull, then "Up to date" with the time. The daily storm-checker's ritual, made satisfying.
(()=>{ const sa = matchMedia("(display-mode: standalone)").matches || navigator.standalone; if(!sa) return;
  const ind = document.createElement("div"); ind.id = "ptr"; ind.innerHTML = `<span class="ptr-f">❄\uFE0E</span><span class="ptr-t"></span>`; document.body.appendChild(ind);
  let y0 = null, dy = 0, busy = false; const T = ind.querySelector(".ptr-t"), F = ind.querySelector(".ptr-f");
  addEventListener("touchstart", e => { if(busy || scrollY > 0 || (S.view||"forecast") !== "forecast" || e.target.closest(".sheet,.dp,.npl,.leaflet-container,input,select")) return; y0 = e.touches[0].clientY; dy = 0; }, {passive: true});
  addEventListener("touchmove", e => { if(y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); if(scrollY > 0){ y0 = null; ind.classList.remove("on"); return; }
    const k = Math.min(1, dy / 80); ind.style.transform = `translate(-50%, ${Math.min(70, dy*0.55) - 40}px)`; ind.style.opacity = k; F.style.transform = `rotate(${dy*2}deg)`; ind.classList.add("on"); T.textContent = dy > 80? "Release to refresh" : ""; }, {passive: true});
  addEventListener("touchend", () => { if(y0 == null) return; y0 = null;
    if(dy <= 80 || !S.loc){ ind.classList.remove("on"); ind.style.opacity = 0; return; }
    busy = true; ind.classList.add("busy"); T.textContent = "Updating"; ind.style.transform = "translate(-50%, 18px)";
    MEM.delete(S.loc.name); Promise.resolve(load(S.loc)).catch(()=>{}).finally(() => { ind.classList.remove("busy"); T.textContent = `Up to date · ${new Date().toLocaleTimeString([], {hour:"numeric", minute:"2-digit"}).replace(" ","").toLowerCase()}`;
      setTimeout(() => { ind.classList.remove("on"); ind.style.opacity = 0; ind.style.transform = "translate(-50%, -40px)"; busy = false; }, 1400); }); });
})();
// sheets swipe down to close: drag from the top of any sheet (when it's scrolled to the top) and let go past 90px
(()=>{ let sh = null, y0 = 0, dy = 0;
  addEventListener("touchstart", e => { const b = e.target.closest(".sheet.on .sheet-b"); if(!b || b.scrollTop > 0 || e.target.closest("input,textarea,select,.leaflet-container,canvas,[data-noswipe]")) return; sh = b; y0 = e.touches[0].clientY; dy = 0; }, {passive: true});
  addEventListener("touchmove", e => { if(!sh) return; dy = e.touches[0].clientY - y0; if(dy <= 0 || sh.scrollTop > 0){ if(dy < -4){ sh.style.transform = ""; sh = null; } return; } sh.classList.add("drag"); sh.style.transform = `translateY(${dy*0.85}px)`; }, {passive: true});
  addEventListener("touchend", () => { if(!sh) return; const b = sh, id = b.closest(".sheet")?.id; sh = null; b.classList.remove("drag"); b.style.transform = "";
    if(dy > 90 && id){ try{ navigator.vibrate?.(5); }catch(_){} closeSheet(id); } });
})();
// the tab bar hides while you read down the forecast and comes back the moment you scroll up (or reach the end)
(()=>{ let last = scrollY, raf = 0; addEventListener("scroll", () => { if(raf) return; raf = requestAnimationFrame(() => { raf = 0; const tb = document.getElementById("tabs"); if(!tb) return;
  const y = scrollY, end = y + innerHeight >= document.documentElement.scrollHeight - 40;
  // reading down: the bar steps out of the way entirely (nothing under it is ever covered); any scroll up, or the end, brings it back
  if(y < 120 || end || y < last - 6) tb.classList.remove("mini", "away"); else if(y > last + 6) tb.classList.add("away"); last = y; }); }, {passive: true}); })();
(()=>{ let hid = 0; document.addEventListener("visibilitychange", ()=>{
  if(document.visibilityState === "hidden"){ hid = Date.now(); return; }
  try{ if(!document.hidden) navigator.clearAppBadge?.().catch(()=>{}); }catch(e){}   // opened: the icon badge has done its job
  if(hid && Date.now() - hid > 3600e3){ S.lookPrev = {}; S.grPrev = {}; }   // back after an hour: "since you last looked" and the groomed dots start from that visit
  if(hid && Date.now() - hid > 15*60e3 && (S.view||"forecast") === "forecast" && S.loc && navigator.onLine !== false){ MEM.delete(S.loc.name); load(S.loc).catch(()=>{}); }
  hid = 0; }); })();

// 2) Favorites one tap away: a row of your spots under the name, and swipe left/right on the forecast to move between them.
// The Big 3 are always pinned first (Mt. Bachelor, Bachelor Nordic, Meissner); your other starred spots follow. Adding a
// spot is one line in BIG3 or a star on any forecast, so nothing is locked to three.
const BIG3 = ["Mt. Bachelor, OR", "Mt. Bachelor Nordic Center, OR", "Meissner Nordic (Bend), OR"];
const BIG3_SHORT = {"Mt. Bachelor, OR":"Bachelor", "Mt. Bachelor Nordic Center, OR":"Nordic", "Meissner Nordic (Bend), OR":"Meissner"};
function pinList(){ const b = BIG3.map(n => (S.favs||[]).find(f=>f.name===n) || PRESETS.find(p=>p.name===n)).filter(Boolean); return [...b, ...(S.favs||[]).filter(f=>!BIG3.includes(f.name))]; }
// what a pinned spot's chip shows: its own saved forecast, no older than 6 hours, or nothing
function pinFacts(name){ const r = store.get("fc:" + name, null); if(!r || Date.now() - r.t > 6*3600e3) return null;
  let td; try{ td = todayStr(); }catch(e){ td = new Date().toLocaleDateString("en-CA"); }
  const snow3 = [0,1,2].reduce((a, k) => a + (r.d?.[dateAdd(td, k)] || 0), 0), call = r.call && r.call.d >= td? r.call : null;
  return { snow3, sc: call?.sc, lab: call?.lab, d: call?.d, from: call?.from, to: call?.to, t: r.t }; }
/* Storm moment: after a real dump (3″+ in 24 h), the first thing on screen is the number, counting up, with snow falling.
   Measured at the snow plot / nearby station when there is one; otherwise the models' last 24 h, labeled as such. */
/* The morning read, at the very top (from the design concept): what the sky is doing now, the one number about what's
   coming, what fell (measured or reported, with its source), and today's quality word with the likely best window.
   Every number says where it comes from; nothing here is a verdict. Drawn ridge behind it, light snow when it's snowing. */
/* Compact banners under Snow Summary: only things that change a decision (the road up, lift wind holds). One row each. */
function mAlertsAdd(html, key){ const box = $("#mAlerts"); if(!box || !html) return; box.querySelector(`[data-ma="${key}"]`)?.remove();
  box.insertAdjacentHTML(key === "road"? "afterbegin" : "beforeend", `<div class="ma-r" data-ma="${key}">${html}</div>`); box.hidden = false; }
function mAlertsLifts(C){ if(!isAlp() || !/^Mt\. Bachelor, OR$/.test(S.loc?.name||"")) return; let L = [];
  try{ const d = spotHour() >= 15? dateAdd(todayStr(), 1) : todayStr(); L = liftHolds(d).filter(x => x.p >= 0.5).sort((a,b) => b.p - a.p); }catch(e){ return; }
  if(!L.length) return; const top = L.slice(0, 3).map(x => x.n).join(", ") + (L.length > 3? ` +${L.length - 3}` : ""), likely = L[0].p >= 0.75;
  mAlertsAdd(`<button class="ma-b" type="button" onclick="document.getElementById('nowCard')?.scrollIntoView({behavior:'smooth', block:'center'})"><span class="ma-i">${ico(ICONS.wind, 18)}</span><span class="ma-t"><b>Wind holds ${likely? "likely" : "possible"} · ${esc(top)}</b><small>gusts to ${fmtWind(L[0].gust)} ${windU()} · estimate</small></span><span class="ma-x">›</span></button>`, "lifts"); }
function mHeroHTML(C, SIM, quality){
  const i = C.nowIdx, c = C.cons[i] || {}, rate = c.snow || 0, snowing = rate >= 0.05 && (c.P || 0) >= 0.1;
  const H = spotHour(), late = H >= 15, endH = H < 16? 16 : 24, today = todayStr();
  let rest = 0; for(let j = i + 1; j < C.time.length && C.time[j].slice(0,10) === today && +C.time[j].slice(11,13) < endH; j++) rest += C.cons[j]?.snow || 0;
  const unit = v => `${fmtSnow(v, v < 1? 1 : 0).replace('"', "")}<span class="mh-u">″</span>`;
  let big, cap;
  if(rest >= 0.5){ big = `<span class="mh-t">~</span>${unit(rest)}`; cap = `more today<br>by ${endH === 16? "4p" : "midnight"} · forecast`; }
  else { let k = -1; for(let j = 1; j < Math.min(5, C.consDays.length); j++){   /* today's rest is already counted above: look from tomorrow */ const d = C.consDays[j]; if(d?.n && d.day + d.night >= 1){ k = j; break; } }
    if(k >= 0){ const d = C.consDays[k], v = d.day + d.night, nm = k === 0? "today" : k === 1? "tomorrow" : dow(C.days[k]);
      big = `<span class="mh-t">~</span>${unit(v)}`; cap = `${nm}<br>forecast`; }
    else { big = `Dry`; cap = `next 5 days<br>forecast`; } }
  // what fell: the report or a measured sensor near this height, else the models' estimate
  const ob0 = resortObs() || plotObs() || nearObs(), ob = ob0 && (!isNum(ob0.elevFt) || Math.abs(ob0.elevFt - S.ctx.e*FT) <= 1500) && !ob0.disagree? ob0 : null;
  const l24 = ob && isNum(ob.new24)? ob.new24 : C.past24, src = ob? (ob.reported? (/Nordic/.test(S.loc.name)? "Nordic report" : "Bachelor report") : ob.near? "nearby station · est." : /snow plot/i.test(ob.name)? "snow plot" : "measured") : "estimate";
  const approx = !ob || (ob.near && !ob.confirmed);
  const facts = [];
  if(isNum(l24)) facts.push([`${approx && l24 >= 0.5? "~" : ""}${fmtSnow(l24 || 0, 0).replace('"', "″")}`, `last 24 h · ${src}`]);
  if(/^Mt\. Bachelor/.test(S.loc.name)){ const sp = H >= 7? plotSince(Date.now() - (H - 6)*3600e3 - new Date().getMinutes()*60e3) : 0; if(sp >= 0.1) facts.push([fmtSnow(sp, 1).replace('"', "″"), "since 6a · snow plot"]); }
  // quality word + likely best window (today, or tomorrow after 3pm), never in Tour mode
  let chip = "";
  if(S.mode !== "bc"){ const k = late? 1 : 0, q = quality?.[k], d = C.days[k]; let win = "";
    try{ const ds = daySummary(C, SIM, d); if(ds?.best) win = `${hl(ds.best.from)}–${hl(ds.best.to)}`; }catch(e){}
    if(isNum(q)){ const w = qWord(q), n = {Epic:4, Great:3, Good:2, Fair:1, Poor:0}[w], col = tk({Epic:"quality-epic", Great:"quality-great", Good:"quality-good", Fair:"quality-fair", Poor:"quality-poor"}[w]) || dashColor(q);
      chip = `<div class="mh-q"><span class="mh-chip" style="--qc:${col}"><b>${w}</b><span class="mh-d" aria-hidden="true">${[0,1,2,3].map(j => `<i${j < n? "" : ' class="off"'}></i>`).join("")}</span></span>${win? `<span class="mh-w">${late? "Tomorrow · " : ""}Likely best <b class="num">${win}</b></span>` : ""}</div>`; } }
  const status = snowing? `<span class="mh-live"></span><b>Snowing now</b><span>· ${fmtSnow(rate, 1).replace('"', "″")}/hr</span>`
    : `<b>${esc(SKY_TEXT[skyKind(c)] || "Now")}</b><span>· ${fmtT(c.Te ?? c.T)}</span>`;
  const flakes = snowing? `<g class="mh-fl">${[[24,20,1.6],[58,90,2.2],[92,40,1.3],[130,150,1.8],[166,70,1.4],[204,12,2.4],[236,120,1.5],[270,60,1.9],[306,170,1.3],[338,30,2.1],[370,110,1.6],[110,230,1.4],[250,210,1.7],[18,190,1.5],[356,236,1.3]].map(([x,y,r], j) => `<circle class="${j % 2? "b" : ""}" cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>` : "";
  return `<section class="m-hero"${isNum(l24) && l24 >= 0.5? ' data-l24="1"' : ""} aria-label="This morning">
    <svg class="mh-art" viewBox="0 0 390 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path class="r1" d="M0 252 L60 204 L104 224 L168 162 L214 198 L252 178 L320 224 L390 192 L390 300 L0 300 Z"/><path class="r2" d="M0 272 L46 252 L120 262 L196 224 L236 244 L300 236 L352 258 L390 246 L390 300 L0 300 Z"/>${flakes}</svg>
    <div class="mh-in">
      <div class="mh-s">${status}</div>
      <div class="mh-big"><span class="mh-n num">${big}</span><span class="mh-c">${cap}</span></div>
      ${facts.length? `<div class="mh-f">${facts.map(([v, l]) => `<div><b class="num">${v}</b><small>${l}</small></div>`).join("")}</div>` : ""}
      ${chip}
    </div></section>`;
}
function stormHeroHTML(C){
  // cross-check: a report of 0″ while the snow plot measured 3″+ is a report that hasn't caught up; show the measurement
  const rO0 = resortObs(), pO = plotObs(), rO = rO0 && !(rO0.new24 < 0.5 && pO?.new24 >= 3)? rO0 : null, ob0 = rO || pO || nearObs(), ob = ob0 && (!isNum(ob0.elevFt) || Math.abs(ob0.elevFt - (S.ctx?.e||0)*FT) <= 1500) && isNum(ob0.new24)? ob0 : null;
  const v = ob? ob.new24 : C.past24; if(!isNum(v) || v < 3 || (ob && ob.disagree)) return "";
  // a station miles away, on its depth sensor alone, is a hint, not a number to headline
  if(ob?.near && !ob.confirmed) return "";
  const isPlot = !!ob && !rO && ob.name === "Bachelor's snow plot", K = extrasFor(S.loc).verify?.resort?.settle?.k;
  // the depth sensor counts how much the snowpack ROSE; fresh snow settles as it piles up, so what fell (the stake,
  // Bachelor's report) is more. Say so, and when Snowline has learned how much more, give that as an estimate.
  const est = isPlot && K > 1.05 && v*K - v >= 1? fmtSnow(v*K, 0) : "";
  const src = isPlot? (est? `Snow plot sensor · settles as it piles up, so about ${est} fell (est.) · Bachelor's report ~6am` : "Snow plot sensor · fresh snow settles, so the stake usually reads more")
    : ob?.near? `nearby station · ${esc(ob.name)}${isNum(ob.km)? `, ${Math.round(ob.km*0.621)} mi away` : ""} · an estimate, not a report`
    : rO? `Mt. Bachelor report${isNum(rO.at)? ` · ${new Date(rO.at).toLocaleTimeString([], {hour:"numeric", minute:"2-digit"}).replace(":00","").replace(" ","").toLowerCase()}` : ""}`
    : ob? (ob.confirmed? `${esc(ob.name)} · confirmed by the snow pillow` : `measured · ${esc(ob.name)}`) : "estimated from the weather models";
  const ttl = isPlot? "Snowpack up in 24 hours" : rO? "New snow in 24 hours" : ob?.near? "New snow nearby in 24 hours" : "New snow in 24 hours";
  const n = imp()? Math.round(v) : Math.round(v*2.54), u = imp()? "″" : " cm";
  const flakes = Array.from({length: 16}, (_, i) => `<i style="left:${(i*61)%100}%;animation-delay:${-(i*0.37)%5}s;animation-duration:${4 + (i%5)*0.8}s;--s:${0.6 + (i%3)*0.35}"></i>`).join("");
  // a measured 6″+ morning gets its moment: a "Powder morning" tag, and the first time you see it, a burst of snow
  const pow = !!rO && v >= 6, bk = "boom:" + S.loc?.name + ":" + todayStr(), boom = pow && !store.get(bk, false) && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(boom) store.set(bk, true);
  const burst = boom? `<div class="sh-burst" aria-hidden="true">${Array.from({length: 34}, (_, i) => `<i style="left:${(i*37)%100}%;animation-delay:${(i%9)*0.07}s;--s:${0.7 + (i%4)*0.3};--x:${((i*53)%40) - 20}px"></i>`).join("")}</div>` : "";
  // it arrives after the report loads: the first time, it opens smoothly instead of shoving the page down
  S.heroSeen ||= {}; const hk = S.loc?.name + ":" + n, fresh = S.heroSeen[S.loc?.name] !== hk; S.heroSeen[S.loc?.name] = hk;
  return `<div class="storm-h${pow? " pow" : ""}${boom? " boom" : ""}${fresh? " sh-in" : ""}" data-n="${n}"><div class="sh-fx" aria-hidden="true">${flakes}</div>${burst}<div class="sh-n"><b class="sh-v">${n}</b><span>${u.trim()}</span></div><div class="sh-t">${pow? `<span class="sh-pow">Powder morning</span>` : ""}<b>${ttl}</b><small>${src}</small></div></div>`;
}
function stormHeroAnim(){
  const el = $(".storm-h"); if(!el) return; const n = +el.dataset.n, v = el.querySelector(".sh-v"), k = "sh:" + S.loc.name + ":" + todayStr() + ":" + n;
  if(sessionStorage.getItem(k) || matchMedia("(prefers-reduced-motion: reduce)").matches){ v.textContent = n; return; }
  try{ sessionStorage.setItem(k, "1"); }catch(e){}
  const t0 = performance.now(), D = 1100, ease = t => 1 - Math.pow(1 - t, 3);
  const step = t => { const f = Math.min(1, (t - t0)/D); v.textContent = Math.round(n*ease(f)); if(f < 1) requestAnimationFrame(step); else el.classList.add("land"); };
  v.textContent = "0"; requestAnimationFrame(step);
}
/* The hero photo: a live picture from the spot's own camera above the day's answer. Daylight only, live cams only,
   and only once the picture has actually loaded, so it is never a stale or blank frame. */
const HERO_CAM = {"Mt. Bachelor, OR":"mtb-12", "Mt. Bachelor Nordic Center, OR":"mtb-16"};
function renderHeroPic(){
  const el = $("#vPic"); if(!el || !S.loc || !S.data) return; const L0 = S.loc;
  const rc = (RESORT_CAMS[L0.name] || []).filter(c => c && c.live && !/stake/i.test(c.name)); if(!rc.length) return;
  const cam = rc.find(c => c.id === HERO_CAM[L0.name]) || rc[0];
  const st = sunTimes(todayStr()), now = Date.now();
  if(!st.rise || !st.set || now < st.rise.getTime() + 30*60e3 || now > st.set.getTime() - 20*60e3) return;
  const img = new Image(); img.decoding = "async";
  img.onload = () => { if(S.loc !== L0 || !el.isConnected || img.naturalWidth < 320) return;
    el.style.backgroundImage = `url("${img.src}")`; el.href = cam.page || cam.img;
    // tap: every cam for this spot, full screen, starting on this one (swipe or arrows for the rest)
    el.onclick = e => { const all = (RESORT_CAMS[L0.name] || []).filter(c => c?.img); if(!all.length) return; e.preventDefault(); camView(all, Math.max(0, all.indexOf(cam))); };
    el.innerHTML = `<span class="vp-l"><i></i>Live · ${esc(cam.name)}</span>`; el.hidden = false;
    // on a storm day the new-snow number sits on the live picture itself: one hero, not two
    const sh = $(".storm-h"); if(sh){ sh.classList.add("on-pic"); el.classList.add("w-storm"); el.appendChild(sh); }
    requestAnimationFrame(() => el.classList.add("in")); };
  img.src = camSrc(cam);
}
// "by Wed": the snow total covers today through the day after tomorrow
function b3By(){ return new Date(dateAdd(todayStr(), 2) + "T12:00").toLocaleDateString([], {weekday:"short"}); }
function favRowRender(){
  const el = $("#favRow"); if(!el) return;
  if((S.view||"forecast") !== "forecast"){ el.innerHTML = ""; el.hidden = true; return; }
  el.hidden = false;
  const P = pinList(), big = P.filter(f=>BIG3.includes(f.name)), rest = P.filter(f=>!BIG3.includes(f.name));
  const facts = Object.fromEntries(big.map(f => [f.name, pinFacts(f.name)]));
  const scored = big.filter(f => isNum(facts[f.name]?.sc)).sort((a,b) => facts[b.name].sc - facts[a.name].sc);
  const best = scored.length >= 2 && facts[scored[0].name].sc - facts[scored[1].name].sc >= 0.5 && facts[scored[0].name].sc >= 5? scored[0].name : null;
  const card = f => { try{ return card0(f); }catch(e){ return `<button class="b3" data-fav="${esc(f.name)}"><span class="b3-n">${esc(BIG3_SHORT[f.name] || dispName(f.name))}</span></button>`; } };
  const card0 = f => { const x = facts[f.name], on = f.name === S.loc?.name, when = x?.d && x.d !== todayStr()? "tmrw" : "today";
    // a small dot when this spot's number moved 2″+ since you last opened it (same "by" day, so it's a real change)
    const by = b3By(), sk = "seen:" + f.name, seen = store.get(sk, null); if(on && x) store.set(sk, {v: +x.snow3.toFixed(1), by});
    const moved = !on && x && seen && seen.by === by && Math.abs(x.snow3 - seen.v) >= 2;
    return `<button class="b3${on? " on" : ""}" data-fav="${esc(f.name)}"${x? ` data-v="${(+x.snow3).toFixed(1)}"` : ""} aria-label="${esc(dispName(f.name))}${moved? " · changed since you looked" : ""}">${moved? `<i class="b3-dot"></i>` : ""}
      <span class="b3-n">${BIG3_SHORT[f.name] || esc(dispName(f.name))}</span>
      <span class="b3-r"><span class="b3-s${x && x.snow3 >= 0.5? " sn" : ""}">${x? (x.snow3 >= 0.5? `${fmtSnow(x.snow3, 0)} <small>by ${b3By()}</small>` : `<small>Dry thru ${b3By()}</small>`) : `<i class="shim lg" aria-label="updating"></i>`}</span></span>
      </button>`; };
  const chip = f => { const x = pinFacts(f.name); return `<button data-fav="${esc(f.name)}" class="${f.name===S.loc?.name? "on" : ""}">${esc(dispName(f.name))}${x && x.snow3 >= 0.5? `<i class="fv-s${x.snow3 >= 6? " big" : ""}">${fmtSnow(x.snow3, 0)}</i>` : ""}</button>`; };
  // remember each card's number, so a refresh that moves it can show the move (the little "+2″" tick)
  const prevN = {}; el.querySelectorAll(".b3[data-fav]").forEach(b => { const v = b.dataset.v; if(v != null) prevN[b.dataset.fav] = +v; });
  el.innerHTML = `<div class="b3-row">${big.map(card).join("")}${P.filter(f=>!BIG3.includes(f.name)).map(card).join("")}<button class="b3 b3-add" data-add aria-label="Find or add a spot"><span class="b3-n">More spots</span><span class="b3-r"><span class="b3-s">${ico(ICONS.map || ICONS.search, 18)}</span></span></button></div>${`<div class="b3-more" hidden>`}`;
  el.querySelectorAll(".b3[data-fav]").forEach(b => { const was = prevN[b.dataset.fav], v = +b.dataset.v; if(!isNum(was) || !isNum(v)) return;
    const d = fxIn(v) - fxIn(was); if(Math.abs(d) < (imp()? 1 : 2.5) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const sn = b.querySelector(".b3-s"); sn?.classList.add("bump"); b.insertAdjacentHTML("beforeend", `<i class="b3-tick ${d > 0? "up" : "dn"}">${d > 0? "+" : "−"}${fmtSnow(Math.abs(v - was), 0).replace('"', "″")}</i>`);
    setTimeout(() => { sn?.classList.remove("bump"); b.querySelector(".b3-tick")?.remove(); }, 2600); });
  el.querySelectorAll("[data-fav]").forEach(b=>b.onclick=()=>{ const f = P.find(x=>x.name===b.dataset.fav); if(f && f.name !== S.loc?.name){ keepPlace(() => load(f)); } });
  el.querySelector("[data-add]")?.addEventListener("click", () => $("#ltBtn")?.click());
  try{ localStorage.setItem("snowline_favrowHTML", el.innerHTML.replace(/ on"/g, '"')); }catch(e){}   // so the next open can show the row before the app loads
  const on = el.querySelector(".b3-row .on"); if(on && on.offsetLeft + on.offsetWidth > on.parentElement.clientWidth) on.parentElement.scrollTo({left: on.offsetLeft - 12});
}
setTimeout(() => { try{ favRowRender(); }catch(e){} }, 0);   // at startup, without waiting for a location or a forecast
// Switching spots keeps you at the same card (Snow Summary, the storm, Right Now…) so two spots compare at a glance;
// from near the top it simply stays at the top.
const KEEP_IDS = ["snowCard", "stormMini", "stakeCard", "groomCard", "nowCard", "hourCard", "dailyCard"];
function keepPlace(go){
  const hb = $("header")?.getBoundingClientRect().bottom || 0;
  let anchor = null; if(scrollY > 250) for(const id of KEEP_IDS){ const e = document.getElementById(id); if(!e || !e.offsetParent) continue; const r = e.getBoundingClientRect();
    if(r.bottom > hb + 60 && (!anchor || Math.abs(r.top - hb) < Math.abs(anchor.dy - hb))) anchor = {id, dy: r.top}; }   // the card nearest the top of the screen
  if(!anchor) scrollTo({top: 0});
  const p = go(); if(!anchor) return p;
  const back = () => { const e = document.getElementById(anchor.id); if(e && e.offsetParent) scrollTo({top: Math.max(0, scrollY + e.getBoundingClientRect().top - anchor.dy)}); };
  Promise.resolve(p).then(() => { back(); setTimeout(back, 120); setTimeout(back, 600); }).catch(() => {});
  return p;
}
function favStep(dir){
  const F = pinList(); if(F.length < 2) return; let i = F.findIndex(f=>f.name===S.loc?.name);
  const f = F[i < 0? 0 : (i + dir + F.length) % F.length]; const a = $("#app");
  a.classList.remove("sw-l","sw-r"); void a.offsetWidth; a.classList.add(dir > 0? "sw-l" : "sw-r");
  keepPlace(() => load(f)); toast(dispName(f.name));
}
(()=>{ let x0 = null, y0 = 0, t0 = 0;
  const skip = "#bigmap,.ss-r,.hs,.dh,.tablewrap,.fav-row,.leaflet-container,iframe,.np-f,.gl-strip,.jtabs,.elv,.seg,.cf-bar,canvas,.mx-cam,input,.sheet";
  addEventListener("touchstart", e=>{ if((S.view||"forecast")!=="forecast" || e.touches.length>1 || e.target.closest(skip) || document.querySelector(".sheet.on")){ x0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now(); }, {passive:true});
  addEventListener("touchend", e=>{ if(x0==null) return; const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
    if(Date.now() - t0 < 600 && Math.abs(dx) > 80 && Math.abs(dy) < 45) favStep(dx < 0? 1 : -1); }, {passive:true});
})();

// 3) Works with no signal at the trailhead: once the forecast is up, quietly fetch your other favorites so switching is
//    instant and still works offline (answers are kept on the phone for a day as a fallback).
/* Work out each favorite's forecast in the background with the exact same code as its page, so:
   tapping it opens instantly (ready in memory), its chip shows its snow, and alerts quote the same number. */
function callFor(C, SIM){ try{ const td = todayStr(), d = spotHour() < 14? td : dateAdd(td, 1), x = daySummary(C, SIM, d);
  return x?.best? { d, sc: Math.round(x.best.avg*10)/10, lab: x.best.sim.label, from: x.best.from, to: x.best.to } : null; }catch(e){ return null; } }
function fcFull(C, name = S.loc?.name){ return { past: pastDaysSnow(C), dates: C.days.slice(0,15), vals: C.consDays.slice(0,15).map(x=>x.n? Math.round((x.day+x.night)*10)/10 : null), p24: meas24(C, false, name), p24m: meas24(C, true, name), hr: hrNext(C) }; }
// Last 24 h for saved forecasts: measured (snow plot / nearby sensor near this elevation) when Snowline has it, like Snow Summary
function meas24(C, flag, name){ try{ if(name !== S.loc?.name) return flag? false : isNum(C.past24)? Math.round(C.past24*10)/10 : null;   /* a sensor reading belongs to the spot on screen only */
  const ob0 = resortObs() || plotObs() || nearObs(), e = S.ctx?.e ?? bandElev(), ob = ob0 && !ob0.disagree && (!isNum(ob0.elevFt) || Math.abs(ob0.elevFt - e*FT) <= 1500)? ob0 : null;
  if(ob && isNum(ob.new24)) return flag? !(ob.near && !ob.confirmed) : Math.round(ob.new24*10)/10; }catch(err){} return flag? false : isNum(C.past24)? Math.round(C.past24*10)/10 : null; }
// The next 36 hours, hour by hour, for the night-before alert: Snowline's own snow plus each model's, so the alert says what the app says
function hrNext(C){ const a = C.nowIdx, b = Math.min(C.time.length, a+36), r = x => Math.round((x||0)*20)/20; if(b <= a) return null;
  const m = {}; for(const id of C.ids||[]){ if(id === "hrrr" || !C.per?.[id]) continue; const v = C.per[id].slice(a,b); if(v.filter(Boolean).length >= (b-a)*0.8) m[id] = v.map(x=>r(x?.snow)); }
  return { t0: C.time[a], v: C.cons.slice(a,b).map(c=>r(c?.snow)), m }; }
function warmFav(f, ref, det, ens){
  if(S.loc?.name === f.name) return;   // the spot on screen saves its own forecast (your elevation, live-tuned); never overwrite it
  const models = {}; det.forEach((d,i)=>{ if(d) models[MODELS[i].id] = d; });
  const first = Object.values(models).sort((a,b)=>b.time.length-a.time.length)[0]; if(!first || Object.keys(models).length < 4) return;
  const data = { ref, models, ens: ens.filter(Boolean), ensNames: ens.map((e,i)=>e?ENS[i].name:null).filter(Boolean), time:first.time, offset:first.offset, tz:first.tz, fetched:new Date(), ensPending:false };
  if(!MEM.has(f.name) || Date.now() - MEM.get(f.name).t > 5*60e3) MEM.set(f.name, {t:Date.now(), data});
  const ok = modesFor(f), ln = store.get("lastNordic","skate"), mode = ok.includes(S.mode)? S.mode : ok.includes(ln)? ln : ok[0];
  const keep = {data:S.data, loc:S.loc, band:S.band, ctx:S.ctx, mode:S.mode}; let C, call = null;
  try{ S.data = data; S.loc = f; S.mode = mode; S.band = bandFor(mode); S.ctx = {...(S.ctx||{}), zc:{}}; C = liveAdj(computeAt(bandElev()), f.name); call = callFor(C, simulate(C)); if(call) call.mode = mode; }
  finally{ const fb = S.band; Object.assign(S, keep); if(C) store.set("fc:" + f.name, (()=>{ const d = {}; C.days.slice(0,7).forEach((dd,k)=>{ const x = C.consDays[k]; if(x?.n) d[dd] = Math.round((x.day+x.night)*10)/10; }); return {t:Date.now(), d, band:fb, full: fcFull(C, f.name), call}; })()); }
  favRowRender();
}
function preloadFavs(now){
  if(S.preT && Date.now() - S.preT < 40*60e3) return; S.preT = Date.now();
  const fresh = n => { const r = store.get("fc:" + n, null); return r?.full && Date.now() - r.t < 30*60e3; };
  const list = pinList().filter(f=>f.name!==S.loc?.name && !fresh(f.name) && isNum(f.lat) && isNum(f.base) && isNum(f.top)).slice(0,6); let k = 0;   // the Big 3 first, then starred spots
  const next = async () => { const f = list[k++]; if(!f) return; if(document.visibilityState !== "visible"){ S.preT = 0; return; }
    const ref = ((f.base+f.top)/2)/FT;
    const ensP = Promise.all(ENS.map(m=>fetchEns(m, f, ref).catch(()=>null)));
    const det = await Promise.all(MODELS.map(m=>fetchDet(m, f, ref).catch(()=>null)));
    try{ warmFav(f, ref, det, []); if(S.view === "favs") renderFavs(); }catch(e){}
    // ensembles (odds and range) patch into the warmed page when they land; never hold up the next spot for them
    ensP.then(ens=>{ const m = MEM.get(f.name); if(ens && m && !m.data.ens.length){ m.data.ens = ens.filter(Boolean); m.data.ensNames = ens.map((e,i)=>e?ENS[i].name:null).filter(Boolean); } });
    setTimeout(next, 1500); };
  setTimeout(next, now? 200 : 5000);
}

// 4) Directions to the right lot, in Apple Maps on iPhone and Google Maps elsewhere.
const DIR_PLACE = {"Mt. Bachelor, OR":"Mt. Bachelor West Village Lodge, Bend, OR", "Mt. Bachelor Nordic Center, OR":"Mt. Bachelor Nordic Center, Bend, OR", "Meissner Nordic (Bend), OR":"Virginia Meissner Sno-Park, Bend, OR"};
const DIR_NONE = new Set(["Elk Lake Resort (Nordic), OR"]);   // no winter road to the resort itself
function dirURL(L){
  if(!L || DIR_NONE.has(L.name)) return null; const q = DIR_PLACE[L.name], ios = /iPhone|iPad|Macintosh/.test(navigator.userAgent);
  if(ios) return q? `https://maps.apple.com/?daddr=${encodeURIComponent(q)}&dirflg=d` : `https://maps.apple.com/?daddr=${L.lat},${L.lon}&dirflg=d`;
  return `https://www.google.com/maps/dir/?api=1&destination=${q? encodeURIComponent(q) : `${L.lat},${L.lon}`}`;
}

// 5) Display: Auto follows the phone, or pick Dark or Light. Switching re-reads the tokens and redraws.
function applySun(redraw){ const t = themeNow(), root = document.documentElement; const changed = root.dataset.theme !== t;
  root.dataset.theme = t; _tkc = {}; chartTheme();
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", tk("ink-000"));
  document.querySelectorAll("#sunSeg button").forEach(b=>b.classList.toggle("on", b.dataset.s===themePref()));
  if(changed && redraw){ try{ render(); }catch(e){} } }
document.addEventListener("click", e=>{ const b = e.target.closest("#sunSeg button"); if(!b) return; try{ localStorage.setItem("sl_theme", b.dataset.s); localStorage.removeItem("sl_sun"); }catch(_){} applySun(true); fallFromForecast(); });
matchMedia("(prefers-color-scheme: light)").addEventListener?.("change", ()=>{ if(themePref()==="auto") applySun(true); });
function syncFallSeg(){ const on = localStorage.getItem("sl_fall")!=="0"; document.querySelectorAll("#fallSeg button").forEach(b=>b.classList.toggle("on", (b.dataset.f==="1")===on)); }
document.addEventListener("click", e=>{ const b = e.target.closest("#fallSeg button"); if(!b) return; localStorage.setItem("sl_fall", b.dataset.f); syncFallSeg(); fallFromForecast(); });
syncFallSeg();
applySun();

/* =====================  Snow countdown (live) + storm receipts  ===================== */
// Same engine as the push alert: Open-Meteo's 15-minute forecast says when snow starts, how hard, and when it lets up.
function ncAnalyze(m, off, now = Date.now()){
  if(!m?.time?.length) return null;
  const S = m.time.map((t,i)=>({ms: Date.parse(t+":00Z") - off*1000, sn: m.snowfall?.[i]||0, p: m.precipitation?.[i]||0, T: m.temperature_2m?.[i]}));
  const snowy = s => s && (s.sn >= 0.05 || (s.p >= 0.1 && s.T != null && s.T <= 0.5)), wet = s => s && s.p >= 0.1 && !snowy(s);
  let k0 = S.findIndex(s=>s.ms > now) - 1; if(k0 < 0) k0 = 0;
  const inch = cm => cm/2.54, rate = s => inch(s.sn)*4;
  const endFrom = j => { let k = j; while(k < S.length && (snowy(S[k]) || snowy(S[k+1]))) k++; return k; };
  const pack = (a, b) => { const sl = S.slice(a, b), pk = sl.reduce((x,s)=>rate(s)>rate(x)? s : x, sl[0]); return {endMs: b < S.length? S[b].ms : null, totIn: inch(sl.reduce((x,s)=>x+s.sn,0)), peakMs: pk?.ms, peakRate: pk? rate(pk) : 0, nowRate: rate(S[k0]||{sn:0})}; };
  if(snowy(S[k0]) || (snowy(S[k0-1]) && snowy(S[k0+1]))) return {state:"now", ...pack(k0, endFrom(k0))};
  for(let j=k0+1; j<S.length && S[j].ms-now <= 6*3600e3; j++){
    if(snowy(S[j])) return {state:"soon", startMs:S[j].ms, ...pack(j, endFrom(j))};
    if(wet(S[j])){ let k = j; while(k < S.length && !snowy(S[k]) && S[k].ms-now <= 6*3600e3) k++; return {state:"rain", startMs:S[j].ms, snowMs: k < S.length && snowy(S[k])? S[k].ms : null}; }
  }
  return {state:"dry"};
}
const ncClock = ms => new Date(ms).toLocaleTimeString([], {hour:"numeric", minute:"2-digit"}).replace(":00","").replace(/\s?(AM|PM)/i, (x,a)=>a.toLowerCase());
const ncIn = ms => { const m = Math.max(0, Math.round((ms - Date.now())/60e3)); return m < 60? `${m} min` : `${Math.floor(m/60)} h ${String(m%60).padStart(2,"0")} min`; };
async function loadNowcast(){
  const loc = S.loc; if(!loc || !S.ctx) return; const e = Math.round(S.ctx.e), k = loc.name+"|"+e;
  S.nc ||= {}; const c = S.nc[k];
  if(!c || Date.now() - c.at > 10*60e3){
    try{ const j = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&elevation=${e}&minutely_15=snowfall,precipitation,temperature_2m&past_minutely_15=2&forecast_minutely_15=28&timezone=auto`).then(r=>r.json());
      S.nc[k] = {at: Date.now(), m: j.minutely_15, off: j.utc_offset_seconds||0}; }catch(err){ return; }
  }
  if(S.loc === loc) renderNowcast();
}
function renderNowcast(){
  const el = $("#ncStrip"); if(!el || !S.ctx) return; const c = S.nc?.[S.loc.name+"|"+Math.round(S.ctx.e)]; if(!c){ el.innerHTML = ""; return; }
  const n = ncAnalyze(c.m, c.off); const hard = r => r >= 1? "heavy" : r >= 0.4? "steady" : "light";
  // the top of the page says the same thing as this line: the 15-minute nowcast beats the hourly model for "is it snowing right now"
  { const hs = $(".m-hero .mh-s"); if(hs && n){ if(n.state === "soon") hs.innerHTML = `<b>Snow in <span class="num">${ncIn(n.startMs)}</span></b><span>· nowcast</span>`;
      else if(n.state === "now") hs.innerHTML = `<span class="mh-live"></span><b>Snowing now</b><span>· ${fmtSnow(Math.max(n.nowRate, 0.05), 1).replace('"', "″")}/hr</span>`; } }
  let h = "";
  const line = (cls, ic, t, x) => `<div class="nc ${cls}"><div class="nc-i">${ic}</div><div class="nc-t">${t}${x? `<span class="nc-x"> · ${x}</span>` : ""}</div></div>`;
  if(n?.state==="soon" && (n.totIn >= 0.3)){   // when it starts (a countdown inside 90 min, the clock time after), when it's heaviest, how much by when
    const far = n.startMs - Date.now() > 90*60e3, pk = n.peakRate >= 0.4 && n.peakMs > n.startMs + 30*60e3? `heaviest around ${ncClock(n.peakMs)}` : "";
    const amt = n.totIn >= 0.5? `about ${fmtSnow(n.totIn, n.totIn<1?1:0)}${n.endMs? ` by ${ncClock(n.endMs)}` : " in the next 7 h"}` : "";
    h = line("nc-soon", ico(ICONS.snow,20), far? `Snow starts around <b class="num">${ncClock(n.startMs)}</b>` : `Snow in <b class="num" data-nc="${n.startMs}">${ncIn(n.startMs)}</b>`, [pk, amt].filter(Boolean).join(" · ")); }
  else if(n?.state==="now"){
    // Live storm tracker: what's measured so far (snow plot at Bachelor, the nearest snow sensor elsewhere, only when it's
    // near this elevation) + what's still coming + when it comes down hardest
    const ob0 = resortObs() || plotObs() || nearObs(), ob = ob0 && (!isNum(ob0.elevFt) || Math.abs(ob0.elevFt - S.ctx.e*FT) <= 1500)? ob0 : null;
    const fell = !document.querySelector(".storm-h, [data-l24], .sm-live") && ob && !ob.disagree && isNum(ob.new24) && ob.new24 >= 0.5 ? (ob.near? `about ${fmtSnow(ob.new24, 0)} in 24 h nearby` : `<b>${fmtSnow(ob.new24, 0)}</b> in the last 24 h at ${esc(/snow plot/i.test(ob.name)? "the snow plot" : "the snow sensor")}`) : "";
    const more = n.totIn >= 0.3? `${fmtSnow(n.totIn, n.totIn<1?1:0)} more${n.endMs? ` by ${ncClock(n.endMs)}` : ""}` : hard(n.nowRate);
    const peak = n.peakRate >= 0.4 && n.peakMs > Date.now() + 30*60e3 ? `heaviest around ${ncClock(n.peakMs)}` : "";
    h = `<div class="nc nc-now nc-live"><div class="nc-i">${ico(ICONS.snow,20)}</div><div class="nc-t"><span class="nc-live-h"><span class="nc-dot"></span>Snowing now</span><span class="nc-x">${[fell, more, peak].filter(Boolean).join(" · ")}</span></div></div>`;
  }
  else if(n?.state==="rain") h = line("nc-rain", ico(ICONS.rain,20), `Rain in <b class="num" data-nc="${n.startMs}">${ncIn(n.startMs)}</b>`, n.snowMs? `snow by ${ncClock(n.snowMs)}` : "");
  el.innerHTML = h; fallFromForecast();
  clearInterval(S.ncTick); if(h.includes("data-nc")) S.ncTick = setInterval(()=>{ const b = $("#ncStrip [data-nc]"); if(!b){ clearInterval(S.ncTick); return; } const ms = +b.dataset.nc; if(ms <= Date.now()) { clearInterval(S.ncTick); renderNowcast(); } else b.textContent = ncIn(ms); }, 30e3);
}

// Storm receipt: for 3 days after a storm, a slim strip at the top shows how Snowline did, with one-tap share.
function renderReceipt(){
  const el = $("#rcptStrip"); if(!el || !S.loc) return; const R = recapData(); if(!R){ el.innerHTML = ""; return; }
  const end = R.st.end || R.st.start; const key = S.loc.name+"|"+end;
  // Every storm gets its receipt for 3 days, hits and misses alike: showing the misses is what makes the hits believable.
  if(!end || end < dateAdd(todayStr(), -3) || store.get("rcptHide","")===key){ el.innerHTML = ""; return; }
  const got = R.st.obsSnow, mark = R.nailed? "✓ Nailed it" : R.close? "Close" : got > R.said? "More than forecast" : "Less than forecast";
  el.innerHTML = `<div class="rc"><div class="rc-b"><div class="rc-h">${ico(ICONS.receipt,14)} Storm receipt · ${esc(R.range)} · ${esc((R.fell||"measured").replace(" reported","").replace(/ measured$/i,""))}</div>
      <div class="rc-n"><span>Said <b>${fmtSnow(R.said,0)}</b> · got <b>${fmtSnow(got,0)}</b></span><span class="rc-v ${R.close? "ok" : ""}">${mark}</span></div></div>
    <a class="rc-dt" href="/accuracy.html" aria-label="How Snowline did, storm by storm">›</a><button class="rc-x" aria-label="Hide">✕</button></div>`;
  el.querySelector(".rc-x").onclick = ()=>{ store.set("rcptHide", key); el.innerHTML = ""; };
}

/* =====================  Mt. Bachelor: wind holds, where it's skiing best · Nordic: glide  ===================== */
const isBach = () => S.loc?.name === "Mt. Bachelor, OR";
const tgtDay = (cutHr) => { const h = +S.ctx.C.time[S.ctx.C.nowIdx].slice(11,13); return h >= cutHr ? dateAdd(todayStr(), 1) : todayStr(); };
const dayWord = d => d===todayStr()? "Today" : d===dateAdd(todayStr(),1)? "Tomorrow" : dayLabel(d);
function cAt(ft){ const k = Math.round(ft/500)*5;   /* 500 ft steps: plenty for wind and crowd reads, far fewer full computes */ S.ctx.zc ||= {}; return S.ctx.zc[k] ||= computeAt(ft/FT); }
const windM = c => c? Math.max(c.RW||0, (c.G||0)*0.8) : 0;

/* Lift wind holds. Each lift's tipping point starts from how exposed it is, then is replaced by what Snowline has
   learned from Bachelor's own lift reports (logged every 30 minutes all season). */
const BACH_LIFTS = [
  {n:"Summit", ft:9000, mid:55}, {n:"Northwest", ft:7900, mid:70}, {n:"Outback", ft:7700, mid:72}, {n:"Cloudchaser", ft:7700, mid:72},
  {n:"Pine Marten", ft:7750, mid:80}, {n:"Skyliner", ft:7650, mid:82}, {n:"Alpenglow", ft:7300, mid:88}, {n:"Rainbow", ft:7100, mid:92},
  {n:"Red Chair", ft:7000, mid:92}, {n:"Sunrise", ft:6900, mid:95}, {n:"Early Riser", ft:6700, mid:98}, {n:"Little Pine", ft:6700, mid:100}];
function liftHolds(d){
  const learned = S.liftwx?.lifts || {};
  return BACH_LIFTS.map(L=>{
    const C = cAt(L.ft), learnedMid = Object.entries(learned).find(([k])=>k.toLowerCase().startsWith(L.n.toLowerCase()))?.[1]?.mid;
    const mid = learnedMid || L.mid; let am = 0, pm = 0;
    for(let h=9; h<16; h++){ const i = idxOf(C).get(`${d}T${String(h).padStart(2,"0")}:00`); if(i==null) continue; const m = windM(C.cons[i]); if(h<12) am = Math.max(am, m); else pm = Math.max(pm, m); }
    const p = m => 1/(1+Math.exp(-(m-mid)/7)), pa = p(am), pp = p(pm);
    return {...L, pa, pp, p:Math.max(pa,pp), when: pa>=0.35 && pp>=0.35? "all day" : pa>=pp? "morning" : "afternoon", gust: Math.max(am,pm), learned: !!learnedMid};
  });
}


// the next 3 open days for the most wind-exposed lifts, plus how much Snowline has learned from Bachelor's own reports
function holdOutlook(d0){
  const days = []; for(let k=0, d=d0; days.length < 3 && k < 6; k++, d = dateAdd(d,1)) if(!closedOn(d) && idxOf(cAt(9000)).get(`${d}T12:00`) != null) days.push(d);
  if(days.length < 2) return "";
  const KEY = ["Summit","Northwest","Outback","Pine Marten"], per = days.map(d => liftHolds(d));
  const cell = h => { const p = h.p, [c, t] = p >= 0.65? ["hi","Likely hold"] : p >= 0.35? ["md","Possible hold"] : ["ok","No hold"]; return `<span class="ho ho-${c}" title="${t} · gusts to ${fmtWind(h.gust)} ${windU()}"></span>`; };
  const learnedN = S.liftwx?.days || 0, learnedL = Object.values(S.liftwx?.lifts||{}).filter(x=>x.mid).length;
  return `<div class="mt-row"><div class="mt-k">Next days</div><div class="mt-v"><table class="hold3"><tr><th></th>${days.map(d=>`<th>${d===todayStr()? "Today" : dayLabel(d).split(" ")[0]}</th>`).join("")}</tr>
    ${KEY.map(n => `<tr><td>${n}</td>${per.map(L => cell(L.find(x=>x.n===n))).map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</table>
    <div class="ho-k"><span><span class="ho ho-ok"></span>No hold</span><span><span class="ho ho-md"></span>Possible hold</span><span><span class="ho ho-hi"></span>Likely hold</span></div>
    <div class="muted" style="font-size:11px;margin-top:4px">${learnedL? `Tipping points learned from ${learnedN} days of Bachelor's lift reports (${learnedL} lift${learnedL>1?"s":""} so far).` : learnedN? `Learning from Bachelor's lift reports: ${learnedN} day${learnedN>1?"s":""} logged, a few windy days needed per lift.` : ""}</div></div></div>`;
}
function renderMtn(){
  const el = $("#mtnCard"); if(!el || !isBach() || !S.ctx) return;
  const d = tgtDay(14), holds = liftHolds(d).sort((a,b)=>b.p-a.p);
  const risky = holds.filter(h=>h.p >= 0.35), top = holds[0], learnedN = S.liftwx?.days || 0;
  const tag = p => p >= 0.65? ["Likely hold", "hi"] : ["Possible hold", "md"];
  const preseason = !(extrasFor(S.loc).groom?.lifts||[]).some(l=>l.status==="open");
  if(closedOn(d)){ el.innerHTML = ""; el.hidden = true; return; } el.hidden = false;
  el.innerHTML = `<div class="card-h"><h2>${dayWord(d)} at Mt. Bachelor</h2>${preseason? `<span class="muted">Preview</span>` : ""}</div>
    <div class="mt-row"><div class="mt-k">Wind holds</div><div class="mt-v">
      ${risky.length? risky.slice(0,4).map(h=>{ const [t,c] = tag(h.p); return `<div class="wh"><b>${esc(h.n)}</b><span class="wh-t w-${c}">${t}</span><span class="muted">${h.when}</span></div>`; }).join("") + (risky.length>4? `<div class="muted" style="font-size:12px">+${risky.length-4} more lifts at risk</div>` : "")
        : `<div class="wh ok"><b>No wind holds expected</b><span class="muted">Summit gusts to ${fmtWind(top.gust)} ${windU()}</span></div>`}
    </div></div>
    ${(()=>{ try{ return holdOutlook(d); }catch(e){ return ""; } })()}
    <div class="muted mt-foot">Snowline's estimates <button class="tipbtn" data-tip="mtnest" aria-label="How these are estimated">ⓘ</button> · <a href="https://www.mtbachelor.com/the-mountain/lift-trail-report/" target="_blank" rel="noopener">Lift report ↗</a></div>`;
}

/* Nordic glide forecast: how fast skis will run, hour by hour, from air temperature, humidity, sun and new snow. */
function glideAt(C, i){
  const c = C.cons[i]; if(!c || !isNum(c.Te)) return null; const T = c.Te, RH = c.RH ?? 70, sun = (c.SW||0) > 350 && (c.CC??100) < 50, snowing = (c.snow||0) > 0.04;
  let new12 = 0; for(let j=Math.max(0,i-12); j<=i; j++) new12 += C.cons[j]?.snow||0;
  if(T >= 1.5) return (RH >= 85 || snowing || (c.P||0) > 0.2)? {r:1, t:"Wet and grabby"} : {r:2, t:"Slushy"};
  if(T > -1.5) return (sun || RH >= 90 || snowing)? {r:1, t:"Sticky"} : {r:2, t:"Medium"};
  if(new12 >= 1 && T < -6) return {r:1, t:"Slow: fresh, cold snow"};
  if(T <= -12) return {r:1, t:"Slow: very cold, dry snow"};
  if(new12 >= 1) return {r:2, t:"Medium: new snow"};
  return {r:3, t:"Fast"};
}
function renderGlide(){
  const el = $("#glideCard"); if(!el || !S.ctx) return; const {C, SIM} = S.ctx;
  const d = tgtDay(14), hrs = [8,9,10,11,12,13,14,15,16];
  const G = hrs.map(h=>{ const i = idxOf(C).get(`${d}T${String(h).padStart(2,"0")}:00`); return i==null? null : {h, i, g: glideAt(C, i)}; }).filter(x=>x?.g);
  if(G.length < 4){ el.remove(); return; }
  const best = Math.max(...G.map(x=>x.g.r)); let run = [], cur = [];
  G.forEach(x=>{ if(x.g.r===best){ cur.push(x); if(cur.length > run.length) run = [...cur]; } else cur = []; });
  const word = {3:"Fast", 2:"Medium", 1:"Slow"}, col = {3:tk("quality-great"), 2:tk("quality-fair"), 1:tk("quality-poor")};
  const w = wax(SIM[run[0].i], C.cons[run[0].i]);
  const all = run.length === G.length;
  const head = all? `${word[best]} glide all day` : best===3? `Fastest ${hl(run[0].h)}–${hl(run[run.length-1].h+1)}` : best===2? `Medium glide at best, ${hl(run[0].h)}–${hl(run[run.length-1].h+1)}` : `Slow all day`;
  el.innerHTML = `<div class="card-h"><h2>Glide${tipI("glide")}</h2><span class="muted">${dayWord(d)} · ${fmtEl(S.ctx.e)}</span></div>
    <div class="gl-h"><b>${head}</b><span class="muted">${esc(run[0].g.t)}${w? ` · wax estimate: ${esc(w.glide.split(" (")[0].toLowerCase())}` : ""}</span></div>
    <div class="gl-strip">${G.map(x=>`<div class="gl-c" title="${esc(x.g.t)}"><i style="background:${col[x.g.r]}"></i><span>${hl(x.h)}</span></div>`).join("")}</div>
    <div class="gl-key"><span><i style="background:${tk("quality-great")}"></i>Fast</span><span><i style="background:${tk("quality-fair")}"></i>Medium</span><span><i style="background:${tk("quality-poor")}"></i>Slow / sticky</span></div>`;
}

/* ---------- Nordic Pulse live grooming, shown as Nordic Pulse's own page inside Snowline (nothing copied or stored) ---------- */
const NP_PAGES = { "Meissner Nordic (Bend), OR": "https://nordic-pulse.com/ski-areas/US/OR/Meissner-Sno-Park", "Elk Lake Resort (Nordic), OR": "https://nordic-pulse.com/ski-areas/US/OR/Elk-Lake-Resort", "Mt. Bachelor Nordic Center, OR": "https://nordic-pulse.com/ski-areas/US/OR/Mt-Bachelor-Nordic-Center" };
/* Nordic Pulse's own embed mode (the one ski areas use on their websites: ?embed=true&header=false&footer=false).
   Snowline only shows their page as they publish it; it never reads or stores anything from it. */
const NP_BEND = ["Mt. Bachelor Nordic Center, OR", "Meissner Nordic (Bend), OR", "Elk Lake Resort (Nordic), OR"];
const NP_SHORT = { "Mt. Bachelor Nordic Center, OR": "Bachelor", "Meissner Nordic (Bend), OR": "Meissner", "Elk Lake Resort (Nordic), OR": "Elk Lake" };
const npDark = () => document.documentElement.dataset.theme !== "light";
// print=true is Nordic Pulse's own clean map view (no controls, fitted to the trails, last-groomed time in the corner):
// right for the small preview, which can't be touched anyway. Full screen gets the interactive map.
function npUrl(name, view, print){ const u = NP_PAGES[name]; if(!u) return "";
  return `${u}${view==="trails"? "/trails" : view==="report"? "" : "/map"}?embed=true&header=false&footer=false&hideAppLink=true${print? "&print=true" : ""}${npDark()? "&dark=true" : ""}`; }
function npName(u){ return Object.keys(NP_PAGES).find(k => NP_PAGES[k] === u || u === k) || null; }
function npEmbed(name){
  if(!NP_PAGES[name]) return "";
  // Nordic Pulse's clean map view as a preview: nothing drawn over it (their logo, time and credits stay visible), tap to explore.
  return `<div class="npl" data-npn="${esc(name)}" role="button" tabindex="0" aria-label="Open the live groomer map">
    <div class="np-ph"><div class="spin"></div><span>Loading the live groomer map…</span></div>
    <iframe data-src="${npUrl(name,"map",true)}" title="Live groomer map from Nordic Pulse" tabindex="-1" referrerpolicy="strict-origin-when-cross-origin"></iframe>
  </div><button class="np-c npl-go" type="button" data-npgo="${esc(name)}"><span><i class="np-live"></i>Live groomer map · <a href="${NP_PAGES[name]}" target="_blank" rel="noopener">Nordic Pulse</a></span><em>Explore ›</em></button>`;
}
let npIO = null;
let npPre = false;
function wireNP(root){
  if(!npPre && root.querySelector(".npl")){ npPre = true; const l = document.createElement("link"); l.rel = "preconnect"; l.href = "https://nordic-pulse.com"; document.head.appendChild(l); }
  root.querySelectorAll(".np-tile").forEach(b => { b.onclick = () => npOpen(b.dataset.np); });
  root.querySelectorAll("[data-npgo]").forEach(b => b.onclick = e => { if(e.target.closest("a")) return; npOpen(b.dataset.npgo); });
  root.querySelectorAll(".npl").forEach(el => {
    // one tap wakes the map right here (pinch to zoom, drag to pan); "Done" or scrolling it away puts it back to sleep so the
    // page scrolls normally. "Explore ›" below still opens it full screen.
    const wake = () => { if(el.classList.contains("live") || !el.classList.contains("ok")) return; el.classList.add("live");
      if(!el.querySelector(".npl-done")){ const d = document.createElement("button"); d.type = "button"; d.className = "npl-done"; d.textContent = "Done";
        d.onclick = e => { e.stopPropagation(); el.classList.remove("live"); }; el.appendChild(d); }
      const io = new IntersectionObserver(es => { if(!es[0].isIntersecting){ el.classList.remove("live"); io.disconnect(); } }, {threshold: 0.2}); io.observe(el); };
    const go = () => el.classList.contains("ok")? wake() : npOpen(el.dataset.npn); el.onclick = go; el.onkeydown = e => { if(e.key==="Enter"||e.key===" "){ e.preventDefault(); go(); } };
    const fr = el.querySelector("iframe"), load = () => { if(fr.src) return; fr.src = fr.dataset.src;
      const t = setTimeout(() => { if(!el.classList.contains("ok")) el.classList.add("slow"); }, 15000);
      fr.onload = () => { clearTimeout(t); el.classList.remove("slow"); el.classList.add("ok"); }; };
    if(!("IntersectionObserver" in window)) return load();
    npIO = npIO || new IntersectionObserver(es => es.forEach(x => { if(x.isIntersecting){ npIO.unobserve(x.target); x.target._npl?.(); } }), {rootMargin:"400px 0px"});
    el._npl = load; npIO.observe(el);
  });
}

/* ---------- Live at Meissner: the club's own station, ODOT's Wanoga Butte station, the parking-lot cam ---------- */
function mxGroomLine(){ const m = new Date().getMonth(); return (m===11 || m<=2)? "7 days a week through March" : "Daily Dec–Mar, snow permitting"; }
function renderMeissner(){
  const el = $("#mxCard"); if(!el || !S.loc) return; const M = extrasFor(S.loc).mx; if(!M) return;
  if(!(M.stations||[]).some(x => !x.error) && !M.cam){ el.remove(); return; }   // nothing reporting: no empty card
  const ago2 = s => { const m = String(s).match(/(\d+)\/(\d+)\/(\d{4})\s+(\d+):(\d+)\s*([ap])m/i); let ms = m? new Date(+m[3], m[1]-1, +m[2], (+m[4]%12)+(m[6].toLowerCase()==="p"?12:0), +m[5]).getTime() : Date.parse(s); return isFinite(ms)? ago(ms) : s; };
  const tF = v => v==null? "—" : imp()? `${Math.round(v)}°` : `${Math.round((v-32)*5/9)}°`, wnd = v => v==null? "—" : imp()? `${Math.round(v)}` : `${Math.round(v*1.609)}`;
  const spark = sr => { if(!sr || sr.length < 4) return ""; const v = sr.map(r=>r[1]), lo = Math.min(...v), hi = Math.max(...v), W = 110, H = 28;
    const pts = v.map((x,i)=>`${(i/(v.length-1)*W).toFixed(1)},${(H - (hi===lo? H/2 : (x-lo)/(hi-lo)*H)).toFixed(1)}`).join(" ");
    return `<svg viewBox="0 -2 ${W} ${H+4}" width="${W}" height="${H+4}" class="mx-sp"><polyline points="${pts}" fill="none" stroke="${tk("precip-snow")}" stroke-width="1.6"/></svg><small class="muted">24 h: ${tF(lo)} to ${tF(hi)}</small>`; };
  const st = (M.stations||[]).map(s => s.error? `<div class="mx-st"><div class="mx-h"><b>${esc(s.name)}</b><a href="${s.link}" target="_blank" rel="noopener">Open ↗</a></div><div class="muted">Not reporting right now.</div></div>`
    : `<div class="mx-st"><div class="mx-h"><b>${esc(s.name.replace("Meissner ",""))}</b><span class="muted">${s.elevFt? fmtEl(s.elevFt/FT) : ""}</span></div>
      <div class="mx-big num">${tF(s.tempF)}</div>
      <div class="mx-kv"><span>Wind ${s.windDir||""} ${wnd(s.windMph)}${s.gustMph!=null? `–${wnd(s.gustMph)}` : ""} ${windU()}</span><span>Humidity ${s.rh!=null? s.rh+"%" : "—"}</span></div>
      ${spark(s.series)}
      <div class="muted mx-u">${s.time? "Updated "+ago2(s.time) : s.updated? "Updated "+esc(ago2(s.updated)) : ""}</div></div>`).join("");
  const cam = M.cam? `<a class="mx-cam" href="${M.cam.page}" target="_blank" rel="noopener"><img loading="lazy" src="${M.cam.img}?t=${Math.floor(Date.now()/36e5)}" alt="Meissner Sno-Park webcam" onerror="this.closest('a').remove()"><span>Parking lot cam · every 2 hours</span></a>` : "";
  el.innerHTML = `<div class="card-h"><h2>Live at Meissner</h2><a class="muted" href="https://meissnernordic.org/weather/" target="_blank" rel="noopener">Meissner Nordic ↗</a></div>
    <div class="mx-grid">${st}</div>${cam}
    <div class="mx-links">${(M.links||[]).filter(([l])=>!/grooming map/i.test(l)).map(([l,u])=>`<a class="btn" href="${u}" target="_blank" rel="noopener">${l} ↗</a>`).join("")}</div>`;
  wireNP(el);
}
/* ---------- Small ⓘ explainers: one shared sheet, nothing extra on the cards ---------- */
const tipI = k => `<button class="tipb" data-tip="${k}" aria-label="What this means">ⓘ</button>`;
const TIPS = {
  aspect: () => ["When each side softens", `<p>On a clear day after a hard overnight freeze, the snow softens side by side as the sun comes around: east-facing slopes first, then south, then west. North-facing slopes in winter often never get enough sun.</p><p>Snowline works this out from the sun's actual angle on a 30° slope facing each way, hour by hour for this spot and date, the forecast sunshine and clouds, and the air temperature. It's an <b>estimate</b> to plan around: wind, shade from trees and the exact slope all change it.</p>`],
  conf: () => ["Forecast confidence", `<p>Snowline runs several separate weather models and many variations of each. This is how closely they agree on this week's snow.</p><p><b>High:</b> they're telling a similar story, so the numbers are worth planning around.<br><b>Mixed:</b> they agree snow is coming but differ on how much. Plan on the middle of the range.<br><b>Low:</b> they disagree a lot. Expect the forecast to change, and check back.</p><p>Each day's line shows its own range. To see every model side by side, open <b>Forecasters &amp; accuracy</b> further down the page.</p>`],
  best: () => ["Likely best window this week", `<p>The stretch of hours this week when the snow surface should be at its nicest for ${S.mode==="skate"? "skating" : S.mode==="classic"? "classic skiing" : S.mode==="bc"? "touring" : "skiing"}, and what it should feel like then (firm, packed, fresh, slush and so on).</p><p>It comes from the forecast temperatures, sun, wind and new snow, so it's an <b>estimate</b>, not a promise. Conditions are predictions, and plenty of other days can ski great too.</p>`],
  elevchart: () => ["Snow by height", `<p>How much snow falls at each height on the mountain over the days you pick. Up the side is elevation, across is snow.</p><p>The <b>line</b> is Snowline's forecast. The <b>shaded band</b> is the range between the lowest and highest weather model. <b>Base</b>, <b>Summit</b> and <b>You</b> (the elevation you picked) are marked.</p>`],
  hourly: () => ["Hourly forecast", `<p>Each column is one hour at the elevation shown. Top to bottom: <b>chance of rain or snow</b>, <b>temperature</b>, <b>new snow</b> that hour (blank means none), and <b>wind</b> (direction it's coming from, then speed).</p><p>Swipe sideways for later hours. Tap "Detailed hourly forecast" for gusts, snow level and more.</p>`],
  daily: () => ["Daily forecast", `<p>One row per day: the <b>high and low</b>, the <b>weather</b>, and the <b>snow range</b>, from a quiet case to a big one.</p><p>Tap a day to open its hour-by-hour details.</p>`],
  forecaster: () => ["Snowline Forecaster", `<p>A written summary of what's coming, put together automatically from the weather models. Think of it as the short version a forecaster would tell you: when the next storm arrives, how much, and which days the forecast favors.</p><p>The <b>Meteorologists' discussion</b> further down is the National Weather Service's own write-up.</p>`],
  storm: () => ["Storm timeline", `<p><b>When</b> the next storm starts and ends, and the <b>total</b> it should bring at this elevation.</p><p><b>Peak rate</b> is the heaviest hour of snowfall. <b>Quality</b> says how light the snow is, and <b>Wind</b> shows the strongest gusts during the storm (strong wind packs snow and can close lifts).</p>`],
  ratio: () => ["Snow quality", `<p>How much snow you get from the same amount of water. <b>15:1 or more</b> is light, fluffy powder. Around <b>10–12:1</b> is average. <b>Under 10:1</b> is heavy, wet snow that's great for the base but harder to ski.</p>`],
  byelev: () => ["Top, middle & base", `<p>The same forecast at three heights on the mountain, side by side for each day: how much <b>snow</b> falls at each height and the <b>high/low</b> there. Up high usually gets more snow and is colder; if the base shows little snow while the top shows a lot, the base is likely getting rain.</p><p><b>Summit ${ico(ICONS.cloud,14)}</b> means the top is likely inside the clouds around midday (flat light); ${ico(ICONS.sun,14)} means clear or above the clouds.</p>`],
  models: () => ["The weather models", `<p>Snowline blends about a dozen of the world's weather models (American, European, Canadian, German, Japanese and more), giving more weight to the ones that have been most accurate here.</p><p>This table shows what each one says on its own. When they agree, confidence is high. When one is far off from the rest, Snowline leans on the others.</p>`],
  accum: () => ["Running total", `<p>Snow adding up over the next days. The line is Snowline's forecast and the shading is the realistic low-to-high range. Read across to any day to see the total by then.</p>`],
  glide: () => ["Glide", `<p>How fast your skis should run each hour, from temperature, humidity, sun and new snow. <b>Blue</b> is fast. <b>Yellow</b> is medium. <b>Red</b> is slow or sticky (very cold snow, fresh cold snow, or wet snow near freezing).</p><p>The wax suggestion matches the fastest part of the day.</p>`],
  mtnest: () => ["How these are estimated", `<p><b>Wind holds</b> come from the forecast wind near each lift's top. Every 30 minutes all season, Snowline saves Bachelor's lift status next to the wind, so each lift's tipping point is learned from what really happened${S.liftwx?.days? ` (${S.liftwx.days} days so far)` : ""}.</p>`],
  flakes: () => ["Snowflake forecast", `<p>A snowflake's shape is set by the <b>temperature of the cloud it grows in</b>. Snowline checks the temperature and moisture at four heights above the mountain (about 5,000 to 18,000 ft) for each hour of the storm.</p>
    <p><b>Stellar dendrites</b> grow around 0 to −6°F (−12 to −18°C) and make the lightest, fluffiest powder. <b>Needles and columns</b> grow around 14 to 25°F (−4 to −10°C) and pack down denser. <b>Rimed flakes and graupel</b> collect frozen droplets in milder, wetter storms. <b>Strong wind</b> breaks crystals into fragments that pack firm.</p>
    <p class="muted">An estimate from forecast temperatures aloft. Real storms usually bring a mix; this is the most common type.</p>`],
  quality: () => ["Ski quality", qualityExplainHTML()],
  conf: () => ["Confidence", `<p><b>How sure Snowline is</b> about the snow total for the next 5 days at this elevation, based on how much the weather models agree.</p>
    <p>The <b>white mark</b> is Snowline's forecast. The <b>blue band</b> is the likely range: where most of the models land.</p>
    <p><b>High:</b> the models are within about a third of each other. <b>Medium:</b> they differ by up to about two-thirds. <b>Low:</b> some models show a lot more or less than others, so the total could change a lot. <b>Dry:</b> less than half an inch expected.</p>
    <p class="muted">Low confidence is common 5+ days out and with storms that could track north or south of you. Check back as it gets closer.</p>`],
  best: () => ["Forecast-favored day", `<p>The day in the next 7 with the <b>highest ski quality score</b> for ${MODE_NAME[S.mode].toLowerCase()} skiing, and its best 3-hour window between 8am and 5pm.</p><p class="muted">The number is that window's 0–10 score. It's about the snow surface and weather only. Tap any score for how it works.</p>`],
  lifts: () => ["Lift wind", `<p>An estimate from the forecast wind at ridgetop and the gusts. It isn't the resort's lift status: check <a href="https://www.mtbachelor.com/the-mountain/lift-trail-report/" target="_blank" rel="noopener">Mt. Bachelor's lift report</a> for what's running.</p>
    <p><b>Wind below hold levels:</b> under about 30 mph. <b>Wind holds possible:</b> about 30–45 mph, when upper lifts often slow down or pause. <b>Wind holds likely:</b> over about 45 mph.</p>
    <p class="muted">An estimate from the weather, not the resort's lift status. Each resort decides lift by lift.</p>`],
  snowlevel: () => ["Snow level", `<p><b>The elevation where falling precipitation turns from rain to snow.</b> Above it you get snow; below it, rain or a mix.</p>
    <p>On the chart, <b>each thin line is one weather model</b> and the thick line is Snowline's blend. Where the thin lines fan out, the models disagree, so rain versus snow is still uncertain. Blue shading is snow and green is rain. The bars along the bottom show when it's precipitating, colored snow, mix or rain at your elevation.</p>
    <p>Snowline takes the freezing level from the models and sets the snow level about 1,000 ft below it, since snowflakes take a while to melt on the way down.</p>
    <p class="muted">If the snow level is close to your elevation, small changes decide rain or snow, so expect wetter, heavier snow and less certain totals.</p>`],
  season: () => ["Season so far", `<p><b>Snowpack % of normal</b> compares the water stored in the snow at the nearest SNOTEL gauge with the median for the same date over 1991–2020. 100% is a typical year; it's the number water managers and forecasters use.</p>
    <p><b>On the ground</b> is today's snow depth at the gauge. <b>Measured since Oct 1</b> adds up each day's rise in depth. Snow settles between storms, so the real snowfall is a bit higher.</p>`],
  accuracy: () => ["How accuracy is measured", `<p><b>The gauge:</b> the nearest SNOTEL station, an automated government snow gauge in the mountains, measures new snow depth and the water in it every day.</p>
    <p><b>Snowline's record:</b> each morning Snowline saves its own forecast for that gauge's elevation. After a storm it's compared with what fell. "Within 2″" counts a storm as close when the miss is 2″ or less, or 25% on big storms.</p>
    <p><b>Model by model:</b> every model's forecasts made 1, 3 and 5 days ahead are compared with the gauge over the last 90 days (last winter when it's been dry). The models that have been closest get more weight in Snowline's blend for that lead time, and models that run wet or dry are corrected, within limits.</p>
    <p class="muted">Measured depth runs a little low because new snow settles, so the water amount counts most when picking the closest model.</p>`],
  chance: () => ["Chance of snow", `<p>Each weather center runs its model many times with slightly different starting conditions (the "ensemble"). <b>The chance is the share of those runs</b> that give at least that much snow over the window you picked.</p>
    <p class="muted">70% for 6″ means 7 out of 10 runs show 6″ or more. It's a better guide to the odds than any single forecast number.</p>`],
};
document.addEventListener("click", e => { const b = e.target.closest("[data-tip]"); if(!b) return; e.preventDefault(); e.stopPropagation();
  const f = TIPS[b.dataset.tip]; if(!f) return; const [h, body] = f(); $("#tipTitle").textContent = h; $("#tipBox").innerHTML = body; openSheet("tipSheet"); }, true);
/* ================= Grooming, avalanche observations, snow stake time-lapse ================= */
const GROOM_SPOTS = ["Mt. Bachelor, OR", "Mt. Bachelor Nordic Center, OR", "Meissner Nordic (Bend), OR", "Elk Lake Resort (Nordic), OR", "Methow Valley Trails, WA", "Birkie Trail (Cable, WI)", "Mt. Spokane, WA"];
// Nordic: grooming one tap from the top. Bachelor's own trail count when it's posted; Nordic Pulse's live map always.
function renderGrLine(){ const el = $("#grLine"); if(!el || !S.loc) return;
  if(isAlp()){ el.innerHTML = S.mode==="alpine"? liftLineHTML(extrasFor(S.loc).groom?.lifts) : ""; const b = el.querySelector("button"); if(b) b.onclick = () => revealCard("groomCard", "details.nb"); return; }
  if(groomTop()){ el.innerHTML = ""; return; }   // the Grooming card sits right below the Today card: no second line saying the same
  if(false){ const D = extrasFor(S.loc).groom?.nordic, bach = S.loc.name.startsWith("Mt. Bachelor");
    const fresh = D?.latest && new Date(D.latest).toDateString() === new Date().toDateString();
    // Bachelor Nordic posts grooming on Nordic Pulse; its own trail feed often isn't updated, so an empty feed means
    // "not posted there", never "not groomed".
    const txt = bach && D?.groomed? `<b>Groomed ${D.latest? grWhen(D.latest) : ""}</b> · ${D.groomed}/${D.total}` : "";   // the groomer map sits right below
    if(!txt){ el.innerHTML = ""; return; }
    el.innerHTML = `<button class="v-sub gr-l" type="button"><span class="ico">${ico(ICONS.ski,16)}</span><span class="vs-t">${txt}</span><span class="gr-np">Map ›</span></button>`;
    el.querySelector("button").onclick = () => { const u = NP_PAGES[S.loc.name]; if(!(bach && D?.groomed) && u) npOpen(u); else revealCard("groomCard"); }; return; }
  const np = NP_PAGES[S.loc.name], D = extrasFor(S.loc).groom?.nordic;
  const txt = D?.groomed? `<b>${D.groomed} of ${D.total} groomed</b>${D.latest? ` · ${ago(D.latest)}` : ""}` : np? `<b>Live grooming map</b>` : "";
  if(!txt){ el.innerHTML = ""; return; }
  el.innerHTML = `<button class="v-sub gr-l" type="button"><span class="ico">${ico(ICONS.ski,16)}</span><span class="vs-t">${txt}</span><span class="gr-np">${np? "Nordic Pulse ›" : "›"}</span></button>`;
  el.querySelector("button").onclick = () => np? npOpen(np) : revealCard("groomCard"); }
/* Grooming first, for the two home Nordic areas: what's groomed (Mt. Bachelor's own trail report) and where the groomers
   went (Nordic Pulse's live map, embedded as they publish it; Snowline never copies Nordic Pulse data). */
const GROOM_TOP = ["Mt. Bachelor Nordic Center, OR", "Meissner Nordic (Bend), OR"];
function groomTop(){ return !!S.loc && GROOM_TOP.includes(S.loc.name) && S.mode !== "bc" && !isAlp(); }
function grWhen(ms){ const d = new Date(ms), t = d.toLocaleTimeString([], {hour:"numeric", minute:"2-digit"}).replace(":00","").replace(" ","").toLowerCase();
  const today = new Date().toDateString(), yd = new Date(Date.now()-864e5).toDateString();
  return d.toDateString() === today? t : d.toDateString() === yd? `yesterday ${t}` : `${d.toLocaleDateString([], {weekday:"short"})} ${t}`; }
function renderGroomTop(card, G){
  const name = S.loc.name, bach = name.startsWith("Mt. Bachelor"), D = bach? G?.nordic : null; card.hidden = false;
  let head = "", list = "";
  if(bach && D && D.groomed){
    const age = D.latest? Date.now() - D.latest : null, fresh = age != null && age < 14*3600e3, old = age != null && age > 36*3600e3;
    const kinds = Object.entries(D.kinds||{}).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`${n} ${esc(k.replace(/ And /g," & ").toLowerCase())}`).join(" · ");
    // classic skiers look for set tracks: from the same report, the trails groomed for classic
    const clN = Object.entries(D.kinds||{}).filter(([k]) => /classic/i.test(k)).reduce((a, [, n]) => a + n, 0), cl = S.mode === "classic" && clN > 0;
    head = `<div class="gt-h"><div class="gt-n"><b class="num">${cl? clN : D.groomed}</b><span>of ${D.total} trails ${cl? "set for classic" : "groomed"}</span></div>
      ${D.latest? `<span class="gt-pill ${fresh? "ok" : old? "old" : ""}"><i></i>${old? "Not updated since " : "Reported "}${grWhen(D.latest)}</span>` : ""}</div>
      ${kinds? `<div class="gt-k">${kinds}</div>` : ""}`;
    const T = (D.trails||[]), top = T.slice(0, 5);
    // groomed since your last visit: a dot (the previous visit is read once per session, so re-renders keep the dots)
    const gk = "grSeen:" + S.loc.name; S.grPrev ||= {}; if(!(S.loc.name in S.grPrev)){ S.grPrev[S.loc.name] = store.get(gk, 0); store.set(gk, Date.now()); }
    const prevV = S.grPrev[S.loc.name], isNew = x => prevV && x.updated && +new Date(x.updated) > prevV && Date.now() - new Date(x.updated) < 36*3600e3;
    const row = x => `<div class="gt-r${isNew(x)? " gt-new" : ""}"><span class="gt-t"><b>${isNew(x)? `<i class="gt-dot" aria-label="New since your last visit"></i>` : ""}${esc(x.name)}</b><small>${esc((x.groom||"").replace(/ And /g," & "))}</small></span><span class="gt-w">${x.updated && grWhen(x.updated) !== grWhen(D.latest)? grWhen(x.updated) : ""}</span></div>`;
    list = `<div class="gt-l">${top.map(row).join("")}</div>${T.length > 5? `<details class="gt-more"><summary>All ${T.length} groomed trails</summary><div class="gt-l">${T.slice(5).map(row).join("")}</div></details>` : ""}`;
  } else if(bach && D && !D.groomed){
    // Not "not groomed": Bachelor Nordic reports grooming through Nordic Pulse, and its website trail feed is often left blank.
    head = "";
  } else if(bach && G?.error){
    head = `<p class="muted" style="margin:0">Couldn't reach Mt. Bachelor's trail report. <a href="${G.link}" target="_blank" rel="noopener">Open it ↗</a></p>`;
  } else if(!bach){
    head = "";
  }
  card.innerHTML = `<div class="card-h"><h2>Grooming</h2>${bach && G?.link? `<a class="muted" href="${G.link}" target="_blank" rel="noopener">Mt. Bachelor ↗</a>` : `<a class="muted" href="https://meissnernordic.org/" target="_blank" rel="noopener">Meissner ↗</a>`}</div>
    ${head}${list}
    ${bach && D?.groomed && D?.all?.length? `<div class="grp gt-map">Groomed trails</div><div class="gm-w"><div class="gm" id="grMap"><div class="np-ph"><div class="spin"></div><span>Drawing the trails…</span></div></div></div>
      <div class="gm-leg"><span><i class="gm-k now"></i>Today</span><span><i class="gm-k old"></i>Earlier</span><span><i class="gm-k off"></i>Not marked groomed</span></div><div class="gm-last" id="grLast"></div>` : ""}
    ${navigator.onLine === false? `<p class="muted gr-off">No signal: Nordic Pulse's live map needs a connection.${bach && D?.groomed? ` The map above is Mt. Bachelor's trail report as of ${D.latest? grWhen(D.latest) : "your last connection"}, saved on this phone.` : ""}</p>` : npEmbed(name)}
    `;
  wireNP(card); if(bach && D?.groomed && D?.all?.length) renderGroomMap(D);
}
/* Snowline's own groomed-trails map for Mt. Bachelor Nordic: each trail line from OpenStreetMap, lit by Mt. Bachelor's
   trail report (groomed today / earlier / not marked). Names are matched loosely ("Woody's Way" = "Woody's Way Loop");
   a trail the report doesn't name stays grey, never guessed. */
const gmNorm = s => String(s||"").toLowerCase().replace(/\b(loop|trail)\b/g,"").replace(/[^a-z]/g,"");
let grMapObj = null;
// Keep the satellite tiles under the trails on the phone (zoom 13–16, about 100 small images, once a week), so the
// groomed-trails map still draws with no signal out on the trails. The service worker keeps them.
function saveTilesFor(pts){
  try{ if(!navigator.onLine || navigator.connection?.saveData || Date.now() - (store.get("tilesAt", 0)) < 7*864e5 || !pts.length) return; store.set("tilesAt", Date.now());
    const la = pts.map(p => p[0]), lo = pts.map(p => p[1]), n = Math.max(...la), s = Math.min(...la), e = Math.max(...lo), w = Math.min(...lo);
    const tx = (lo, z) => Math.floor((lo + 180)/360*2**z), ty = (la, z) => { const r = la*Math.PI/180; return Math.floor((1 - Math.log(Math.tan(r) + 1/Math.cos(r))/Math.PI)/2*2**z); };
    const urls = []; for(let z = 13; z <= 16; z++) for(let x = tx(w, z); x <= tx(e, z); x++) for(let y = ty(n, z); y <= ty(s, z); y++) urls.push(SAT_TILES.replace("{z}", z).replace("{x}", x).replace("{y}", y));
    if(urls.length > 260) return;
    let i = 0; const next = () => { if(i >= urls.length) return; fetch(urls[i++], {mode: "no-cors"}).catch(() => {}).finally(() => setTimeout(next, 60)); }; setTimeout(next, 3000);
  }catch(e){}
}
async function renderGroomMap(D){
  const el = $("#grMap"); if(!el) return; const L0 = S.loc;
  const rep = new Map((D.all||[]).map(t => [gmNorm(t.name), t]));
  // Trail lines ship with the app (from OpenStreetMap), so the map never waits on a busy Overpass server;
  // the live area lookup is the fallback.
  let P = null; try{ await needMap(); P = await fetch("/data/mtb-nordic.json").then(r => r.ok? r.json() : null).catch(() => null);
    if(P?.enc){ const [la, lo, k] = P.enc; P = {runs: P.runs.map(r => ({name: r.n, type: "nordic", groom: "classic;skating", pts: r.p.map(([a, b]) => [la + a/k, lo - b/k])}))}; }
    if(!P?.runs?.length) P = await loadPistes({lat:43.979, lon:-121.688}); }catch(e){ P = null; }
  if(S.loc !== L0 || !el.isConnected) return;
  const lines = (P?.runs||[]).filter(r => r.type === "nordic" && /classic|skat/.test(r.groom||"") && r.pts?.length > 1 && km(r.pts[0][0], r.pts[0][1], 44.006, -121.675) < 7);
  if(!lines.length){ el.closest(".gm-w").nextElementSibling?.remove(); el.closest(".gm-w").previousElementSibling?.remove(); el.closest(".gm-w").remove(); $("#grLast")?.remove(); return; }
  const today = new Date().toDateString(), state = t => !t?.groom? "off" : t.updated && new Date(t.updated).toDateString() === today? "now" : "old";
  const col = {now: tk("glacier"), old: tka("glacier", 0.42), off: tka("text-3", 0.55)};
  if(grMapObj){ try{ grMapObj.remove(); }catch(e){} }
  el.innerHTML = "";
  const m = grMapObj = L.map(el, {zoomControl:false, attributionControl:true, scrollWheelZoom:false, tap:true, zoomSnap:0.25});
  m.attributionControl.setPrefix(false);
  L.tileLayer(SAT_TILES, {maxZoom:17, maxNativeZoom:16, attribution:"Imagery © Esri · Trails © OpenStreetMap"}).addTo(m);
  const groups = {off:[], old:[], now:[]};
  lines.forEach(r => { const t = rep.get(gmNorm(r.name)), k = state(t); groups[k].push([r, t]); });
  const all = [];
  ["off","old","now"].forEach(k => groups[k].forEach(([r, t]) => {
    const pl = L.polyline(r.pts, {color: col[k], weight: k==="now"? 5 : k==="old"? 4 : 2.5, dashArray: k==="off"? "4 6" : null, lineCap:"round", opacity: 1}).addTo(m);
    if(k==="now") L.polyline(r.pts, {color: tk("glacier"), weight: 9, opacity: .16, interactive:false}).addTo(m);
    pl.bindPopup(`<b>${esc(r.name || "Trail")}</b><br>${t?.groom? `${esc(t.groom.replace(/ And /g," & "))}${t.updated? ` · ${grWhen(t.updated)}` : ""}` : "Not marked groomed"}`);
    all.push(...r.pts); }));
  const fit = () => { if(m !== grMapObj || !el.isConnected || !m._mapPane) return; try{ m.invalidateSize(); m.fitBounds(L.latLngBounds(all), {padding:[16,16]}); }catch(e){} };
  saveTilesFor(all);
  fit(); setTimeout(fit, 250); if("ResizeObserver" in window){ const ro = new ResizeObserver(() => { if(!el.isConnected) return ro.disconnect(); fit(); ro.disconnect(); }); ro.observe(el); }
  // the trail most recently marked groomed, unless the report updated everything at once
  const recent = (D.all||[]).filter(t => t.groom && t.updated).sort((a,b) => b.updated - a.updated), last = $("#grLast");
  if(last && recent.length){ const top = recent[0], bulk = recent.length > 2 && recent[0].updated - recent[2].updated < 120e3;
    last.innerHTML = `<span class="np-live"></span><span>${bulk? `Report updated ${grWhen(top.updated)}` : `Last marked groomed: <b>${esc(top.name)}</b> · ${grWhen(top.updated)}`}</span>`; }
}
function renderGroom(){
  renderGrLine();
  const card = $("#groomCard"); if(!card || !S.loc) return; const G = extrasFor(S.loc).groom;
  if(groomTop()){ renderGroomTop(card, G); return; }
  if(S.loc.name==="Meissner Nordic (Bend), OR"){ card.hidden = false;
    card.innerHTML = `<div class="card-h"><h2>Grooming</h2><span class="muted">${mxGroomLine()}</span></div>${npEmbed(S.loc.name)}`; wireNP(card); return; }
  if(!G || S.mode==="bc"){ card.hidden = true; return; }
  if(G.links && NP_PAGES[S.loc.name] && S.mode!=="bc"){ card.hidden = false; card.innerHTML = `<div class="card-h"><h2>Grooming</h2>${RESORT_SITE[S.loc.name]? `<a class="muted" href="${RESORT_SITE[S.loc.name]}" target="_blank" rel="noopener">Area site ↗</a>` : ""}</div>${npEmbed(S.loc.name)}`; wireNP(card); return; }
  if(G.links){ if(!G.links.length){ card.hidden = true; return; }
    card.hidden = false; card.innerHTML = `<div class="card-h"><h2>Grooming</h2></div><div class="row" style="gap:8px;flex-wrap:wrap">${G.links.map(([t,u])=>`<a class="btn" style="text-decoration:none" href="${u}" target="_blank" rel="noopener">${t} ↗</a>`).join("")}</div>
      <div class="muted" style="font-size:11px;margin-top:8px">Live grooming for this area is published on its own report; Snowline links to it rather than copying it.</div>`; return; }
  if(G.error){ card.hidden = false; card.innerHTML = `<div class="card-h"><h2>Grooming</h2></div><a href="${G.link}" target="_blank" rel="noopener">Mt. Bachelor's grooming report ↗</a>`; return; }
  const nordic = !isAlp() || S.loc.name==="Mt. Bachelor Nordic Center, OR", D = nordic ? G.nordic : G.alpine, R = G.report; card.hidden = false;
  const fresh = renderNews(R);   // today's mountain update gets its own card near the top; don't repeat its words down here
  if(!D.total && !D.groomed){ D.preseason = true; }
  const kinds = Object.entries(D.kinds||{}).map(([k,n])=>`<span class="chip-s">${esc(k.replace(/ And /g," & "))} · ${n}</span>`).join("");
  const head = D.groomed ? `<div class="gr-big"><b class="num">${D.groomed}</b><span>of ${D.total} ${nordic? "trails" : "runs"} groomed${D.latest? `<br><small>last update ${ago(D.latest)}</small>` : ""}</span></div>`
    : D.preseason ? `<p class="muted" style="margin:4px 0">Mt. Bachelor hasn't posted ${nordic? "Nordic trail" : "run"} grooming yet. It shows here once the mountain opens.</p>`
    : nordic? ""
    : `<p class="muted" style="margin:4px 0">No runs marked groomed right now${D.open? ` · ${D.open} open` : ""}.</p>`;
  const npHere = nordic && NP_PAGES[S.loc.name];
  // Before opening day: one clear line instead of "0 of 12 lifts" and a list of closed lifts.
  const pill = statusPill(extrasFor(S.loc).report), opens = pill.match(/Opening ([^<]+)/)?.[1];
  const shut = opens && !(G.lifts||[]).some(l=>l.status==="open");
  const head2 = shut? `<p class="gr-pre"><b>${ico(ICONS.calendar,14)} Opens ${esc(opens)}</b><span>${nordic? "Trail grooming shows here once the Nordic Center is running." : "Lifts and grooming show here once it's running."}</span></p>` : head;
  card.innerHTML = `<div class="card-h"><h2>${nordic? "Grooming · Nordic" : "Grooming & resort report"}</h2><a class="muted" href="${G.link}" target="_blank" rel="noopener">Mt. Bachelor ↗</a></div>
    ${npHere? npEmbed(S.loc.name) + (D.preseason && !shut? "" : `<div class="grp">From Mt. Bachelor</div>`) : ""}${npHere && D.preseason && !shut? "" : head2}${kinds? `<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px">${kinds}</div>` : ""}
    ${!nordic && !shut? liftsHTML(G.lifts) : ""}
    ${D.trails?.length? `<details class="nb" style="margin-top:8px"><summary>See groomed ${nordic? "trails" : "runs"}</summary><div class="list">${D.trails.map(x=>`<div class="li" style="min-height:38px"><span class="nm"><b>${esc(x.name)}</b><small>${esc((x.groom||"").replace(/ And /g," & "))}${x.updated? " · "+ago(x.updated) : ""}</small></span></div>`).join("")}</div></details>` : ""}
    ${R && !nordic && !/^Mt\. Bachelor/.test(S.loc?.name||"")? `<div class="grp">Resort snow report</div><div class="fr"><div><b class="num">${R.overnight ?? "—"}″</b><small>Overnight</small></div><div><b class="num">${R.h24 ?? "—"}″</b><small>24 hours</small></div><div><b class="num">${R.base ?? "—"}″</b><small>Base</small></div></div>
      ${R.text && !fresh? `<p class="muted clamp3" style="margin:8px 0 0;font-size:13px">${esc(R.text)}</p>` : ""}` : ""}
`;
  wireNP(card);
}
// Scroll to a card that may sit inside folded sections: open every fold around it first (and, optionally, a fold inside it).
function revealCard(id, inner){
  const c = $("#" + id); if(!c) return; c.hidden = false;
  for(let p = c.parentElement; p; p = p.parentElement) if(p.tagName === "DETAILS" && !p.open) p.open = true;
  if(inner){ const d = c.querySelector(inner); if(d && d.tagName === "DETAILS") d.open = true; }
  const t = (inner && c.querySelector(inner)?.closest(".lf-wrap, details")?.previousElementSibling?.previousElementSibling) || c;
  requestAnimationFrame(() => setTimeout(() => scrollTo({top: t.getBoundingClientRect().top + scrollY - 84, behavior: "smooth"}), 60));
}
/* "4 of 14 lifts spinning": one line under the answer, straight from Mt. Bachelor's lift report. Only while lifts run. */
function liftLineHTML(L){
  if(!L || !L.length) return ""; const open = L.filter(l=>l.status==="open"); if(!open.length) return "";
  const held = L.filter(l=>/hold|delay/i.test(l.status||"")), hold = held.length;
  // name the lifts on hold (that's what people open the lift report to find out); a count only when it's many
  const holdTxt = !hold? "" : hold <= 2? ` · <span class="lf-h">${held.map(l => esc(String(l.name||"").replace(/\s*(Express|Chair|Lift)$/i, ""))).join(" & ")} on hold</span>` : ` · <span class="lf-h">${hold} on hold</span>`;
  return `<button class="v-sub gr-l lf-l" type="button"><span class="lf-spin" aria-hidden="true"><i></i></span><span class="vs-t"><b>${open.length} of ${L.length} lifts spinning</b>${holdTxt}${(w => w.length? ` · ${Math.min(...w) === Math.max(...w)? Math.min(...w) : Math.min(...w) + "–" + Math.max(...w)} min waits` : "")(open.map(l => parseInt(String(l.wait||"").match(/\d+/)?.[0])).filter(n => isNum(n) && n < 120))}</span><span class="gr-np">Lifts ›</span></button>`;
}
function liftsHTML(L){
  if(!L || !L.length) return "";
  const open = L.filter(l=>l.status==="open"), dot = s => s==="open"? tk("quality-good") : /hold|delay/i.test(s)? tk("signal-warn") : tk("line-strong");
  const waits = open.filter(l=>l.wait && /\d/.test(l.wait));
  return `<div class="grp">Lifts</div>
    <div class="lf-top"><b class="num">${open.length}</b><span>of ${L.length} lifts open${waits.length? ` · longest wait ${esc(waits.map(l=>l.wait).sort((a,b)=>parseInt(b)-parseInt(a))[0])}` : ""}</span></div>
    <details class="nb" style="margin-top:8px"><summary>All lifts</summary><div class="list">${L.map(l=>`<div class="li lf"><i style="background:${dot(l.status)}"></i><span class="nm"><b>${esc(l.name)}</b><small>${esc(l.area||"")}${l.hours? " · "+esc(l.hours.replace(/:00/g,"").replace(/\s*([ap])\.m\./gi,"$1").replace(/\s*-\s*/g,"–")) : ""}</small></span><span class="lf-s">${l.status==="open"? (l.wait? esc(l.wait) : "Open") : esc(l.status.charAt(0).toUpperCase()+l.status.slice(1))}</span></div>`).join("")}</div></details>`;
}
async function loadAvyObs(loc){
  const X = extrasFor(loc); if(X.avyobs && Date.now()-X.avyobsAt < 15*60e3) return;
  try{ X.avyobs = await api(`/avyobs?lat=${loc.lat.toFixed(3)}&lon=${loc.lon.toFixed(3)}`); X.avyobsAt = Date.now(); if(S.loc===loc) renderBC(); }catch(e){}
}
function avyObsHTML(){
  const O = extrasFor(S.loc).avyobs; if(!O) return `<div class="loading"><div class="spin"></div>Loading field observations…</div>`;
  if(O.error) return `<p class="muted" style="margin:4px 0 8px">Recent observations from skiers and forecasters (cracking, collapsing, avalanches seen) are posted on the avalanche center's site.</p>
    <div class="row" style="gap:8px;flex-wrap:wrap"><a class="btn" style="text-decoration:none" href="https://coavalanche.org/pages/observations" target="_blank" rel="noopener">Read field observations ↗</a></div>`;
  const list = (O.obs||[]).slice(0, 6);
  const chip = (on, t) => on? `<span class="ob-chip">${t}</span>` : "";
  const items = list.map(o=>{ const f=o.flags||{}, txt = o.avalanches || o.instability || o.summary;
    return `<a class="ob" href="${o.link}" target="_blank" rel="noopener">${o.photo? `<img src="${o.photo}" alt="" loading="lazy">` : ""}<div>
      <div class="ob-h"><b>${esc(o.where||"Field observation")}</b><small>${new Date(o.date+"T12:00:00").toLocaleDateString([], {weekday:"short", month:"short", day:"numeric"})} · ${o.pro? "Professional" : "Public"}${o.org? " · "+esc(o.org) : ""}</small></div>
      <div class="ob-chips">${chip(f.caught, "Someone caught")}${chip(f.triggered, "Avalanche triggered")}${chip(f.avalanchesSeen, "Avalanches seen")}${chip(f.cracking, "Cracking")}${chip(f.collapsing, "Collapsing")}</div>
      ${txt? `<p class="clamp3">${esc(txt)}</p>` : ""}</div></a>`; }).join("");
  // one line on top: what observers reported this fortnight, counted from their own checkboxes (never a safety call)
  const A = O.obs||[], n = A.length, cnt = k => A.filter(o => o.flags?.[k]).length;
  const sig = [["avalanchesSeen","saw avalanches"],["triggered","triggered one"],["caught","had someone caught"],["cracking","noted cracking"],["collapsing","noted collapsing (whumpfs)"]].map(([k,t]) => [cnt(k), t]).filter(x => x[0]);
  const sum = n >= 2? `<div class="ob-sum"><b>${n} report${n>1?"s":""} in 14 days</b>${sig.length? `<span>${sig.map(([c,t]) => `${c} ${t}`).join(" · ")}</span>` : `<span>none marked avalanches, cracking or collapsing</span>`}</div>` : "";
  return sum + (items || `<p class="muted">No field observations posted near here in the last 14 days. That does not mean the snowpack is stable.</p>`)
    + `<p class="muted" style="font-size:11px;margin:8px 0 0">As reported to the avalanche center by observers${O.total>list.length? ` · <a href="https://coavalanche.org/pages/observations" target="_blank" rel="noopener">see all ${O.total}</a>` : ""}. Snowline doesn't check or rate them.</p>`;
}
// "Tuned to Bachelor": shown whenever Snowline is scaling its snow by what the West Village plot (or Bachelor's report) measured
function tuneLine(){
  if(!S.learnOn) return ""; const R = S.extras[S.loc?.name]?.verify?.resort; if(!R) return "";
  const useRep = isNum(R.fix), P = useRep? null : R.plotFix, f = useRep? R.fix : P?.fix; if(!isNum(f) || Math.abs(f - 1) < 0.05) return "";
  const pct = Math.round(Math.abs(f - 1) * 100), more = f > 1, src = P? `the last ${P.storms} storms at the West Village snow plot` : `Bachelor's own snow reports from the last ${R.record?.storms || "few"} storms`;
  return `<a class="tune" href="/accuracy.html"><span class="ico">${ico(ICONS.target,16)}</span><span><b>Tuned to Bachelor:</b> ${src} measured ${more? "more" : "less"} snow than forecast, so Snowline ${more? "raises" : "lowers"} its snow here by ${pct}%. See the record ›</span></a>`;
}
/* ---------- Overnight snow time-lapse: last night's stake pictures with the measured depth ticking up ---------- */
const hasStake = () => !!(S.loc && RESORT_CAMS[S.loc.name]?.some(c=>c.id==="mtb-14"));
async function stakeData(){ if(S.stakeJ && Date.now() - S.stakeJ.at < 10*60e3) return S.stakeJ.j; const j = await api("/stake"); S.stakeJ = {at: Date.now(), j}; return j; }
function nightFrames(j){ const F = (j?.frames || []).filter(f => f.t >= (j.night?.from || 0) - 30*60e3); return F.length >= 6? F : null; }
// measured new snow at time t since the start of the night, from the plot's hourly depths (smoothed, never negative)
function newBy(j, t){ const ts = Object.keys(j.depth || {}).map(Number).sort((a,b)=>a-b).filter(x => x >= (j.night?.from||0) - 3600e3 && x <= t + 1800e3); if(ts.length < 2) return 0;
  const v = ts.map(x => j.depth[x]), s = v.map((_, i) => { const w = v.slice(Math.max(0,i-1), i+2).sort((a,b)=>a-b); return w[Math.floor(w.length/2)]; });
  let lo = s[0], best = 0; for(const x of s){ lo = Math.min(lo, x); best = Math.max(best, x - lo); } return best; }
async function renderLapseHero(){
  let el = $("#lapseHero"); if(!el) return; if(!hasStake() || $("#stakeCard")){ el.innerHTML = ""; return; }
  const L0 = S.loc; let j; try{ j = await stakeData(); }catch(e){ return; } if(S.loc !== L0) return; el = $("#lapseHero"); if(!el) return;   // the card may have redrawn while waiting
  const F = nightFrames(j), n = j.night?.new || 0, hr = spotHour();
  if(!F || n < 2 || hr < 5 || hr > 15){ el.innerHTML = ""; return; }   // after a real snowy night, in the morning and midday
  el.innerHTML = `<button class="lapse-hero" id="lapseGo" type="button"><span class="lh-play">${ico(ICONS.play,16)}</span>
    <span><b>Replay last night at the snow stake</b><small>${F.length} pictures since ${new Date(j.night.from).toLocaleTimeString([], {hour:"numeric"})} · Mt. Bachelor's stake cam</small></span><img src="${F.at(-1).src}" alt=""></button>`;
  el.querySelector("#lapseGo").onclick = () => openLapse(j, F);
}
function openLapse(j, F){
  let sh = $("#lapseSheet");
  if(!sh){ sh = document.createElement("div"); sh.className = "sheet"; sh.id = "lapseSheet"; sh.innerHTML = `<div class="sheet-b"><div class="grab"></div><div class="sheet-h"><h2>Last night at the snow stake</h2><button class="link" data-close>Done</button></div><div id="lapseBox"></div></div>`; document.body.appendChild(sh);
    sh.addEventListener("click", e => { if(e.target === sh || e.target.closest("[data-close]")){ clearInterval(sh._t); closeSheet("lapseSheet"); } }); }
  const box = $("#lapseBox");
  box.innerHTML = `<div class="lp-stage"><img id="lpImg" alt="Snow stake"><div class="lp-ov"><b id="lpT"></b></div><div class="lp-bar"><i id="lpFill"></i></div></div>
    <div class="row" style="gap:8px;margin-top:12px;flex-wrap:nowrap"><button class="btn primary" id="lpPlay" style="flex:1">Replay</button></div>
    <p class="muted" style="font-size:11px;margin:8px 0 0"><a href="${j.page}" target="_blank" rel="noopener">Mt. Bachelor stake cam</a></p>`;
  F.forEach(f => { const im = new Image(); im.src = f.src; });
  let i = 0; const img = $("#lpImg");
  const show = k => { i = k; img.src = F[k].src; $("#lpT").textContent = new Date(F[k].t).toLocaleString([], {weekday:"short", hour:"numeric", minute:"2-digit"}); $("#lpFill").style.width = (100*(k+1)/F.length) + "%"; };
  const play = () => { clearInterval(sh._t); show(0); sh._t = setInterval(() => { if(i >= F.length-1){ clearInterval(sh._t); return; } show(i+1); }, 280); };
  $("#lpPlay").onclick = play;
  const lps = $("#lpShare"); if(lps) lps.onclick = () => shareLapse(j, F);
  openSheet("lapseSheet"); play();
}

// The season's storm log at Bachelor's snow plot: every storm, what fell, what Snowline said the day before, and the
// season's total and biggest day. Measured storms are the facts; Snowline's call sits beside each, hits and misses alike.
function renderStormLog(){
  const el = $("#logCard"); if(!el) return; const Z = S.extras[S.loc.name]?.verify?.resort?.plot?.season; if(!Z || !Z.storms?.length){ el.hidden = true; return; }
  const day = d => new Date(d + "T12:00:00Z").toLocaleDateString([], {month:"short", day:"numeric", timeZone:"UTC"}), span = x => x.start === x.end? day(x.start) : spanTxt(x.start, x.end);
  el.hidden = false;
  el.innerHTML = `<div class="card-h"><h2>Storm log</h2><span class="muted">new snow per storm · Bachelor snow plot</span></div>
    <div class="lg-top"><div><b class="num">${fmtSnow(Z.total, 0)}</b><small>since ${day(Z.since)}</small></div>${Z.biggest? `<div><b class="num">${fmtSnow(Z.biggest.v, 0)}</b><small>biggest day · ${day(Z.biggest.d)}</small></div>` : ""}<div><b class="num">${Z.storms.length}</b><small>storm${Z.storms.length > 1? "s" : ""}</small></div></div>
    <div class="lg-l">${Z.storms.map(x => `<div class="lg-r"><span>${span(x)}${x.ongoing? ` <i class="lg-on">ongoing</i>` : ""}</span><b class="num">${fmtSnow(x.measured, 0)}</b><small>${x.snowline != null? `Snowline said ${fmtSnow(x.snowline, 0)}` : "&nbsp;"}</small></div>`).join("")}</div>`;
}
async function renderStakeCard(){ return renderCamLapse({card:"stakeCard", p:"stake", q:"", title:"Snow stake · last 24 h", sub: "West Village", credit:"Mt. Bachelor's snow stake camera", alt:"Snow stake"}); }
// A 24-hour time-lapse card for a camera Snowline saves every 30 minutes (snow stake, Clearing Rock patio)
async function renderCamLapse(o){
  const card = $("#"+o.card); if(!card) return;
  if(!card.innerHTML) card.innerHTML = `<div class="card-h"><h2>${o.title}</h2><span class="muted">${o.sub}</span></div><div id="${o.p}Box"><div class="loading"><div class="spin"></div>Loading pictures…</div></div>`;
  let j; try{ j = o.q? await api("/stake" + o.q) : await stakeData(); }catch(e){ card.remove(); return; }
  if(o.p === "stake"){ let t6 = bendMs(spotDate() + " 06:00"), yest = false; if(Date.now() < t6){ t6 = bendMs(dateAdd(spotDate(), -1) + " 06:00"); yest = true; }   // 6am on the mountain
    const n = newBy({...j, night: {from: +t6 + 3600e3}}, Date.now()), sub = card.querySelector(".card-h .muted");
    if(sub && n >= 0.5) sub.innerHTML = `<b class="stk-new">+${fmtSnow(n, 0)}</b> since ${yest? "6am yesterday" : "6am"}`; }
  const F = j.frames || []; if(F.length < 3){ $("#"+o.p+"Box").innerHTML = `<p class="muted">Snowline saves this camera's picture every 30 minutes. The time-lapse fills in over the first few hours.</p>`; return; }
  let i = F.length-1, timer = null;
  const box = $("#"+o.p+"Box");
  box.innerHTML = `<div class="stake-img"><img id="${o.p}Img" src="${F[i].src}" alt="${o.alt}" loading="lazy"><span id="${o.p}T"></span></div>
    <div class="tl-row"><button id="${o.p}Play" aria-label="Play"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg></button><input type="range" id="${o.p}Sl" min="0" max="${F.length-1}" value="${i}" aria-label="Time"></div>
    <div class="muted" style="font-size:11px;margin-top:4px"><a href="${j.page}" target="_blank" rel="noopener">${o.credit}</a></div>`;
  const img = $("#"+o.p+"Img"), lab = $("#"+o.p+"T"), sl = $("#"+o.p+"Sl"), pl = $("#"+o.p+"Play");
  const show = k => { i = k; img.src = F[k].src; sl.value = k; lab.textContent = new Date(F[k].t).toLocaleString([], {weekday:"short", hour:"numeric", minute:"2-digit"}); };
  show(i);
  // the other pictures load only once someone plays or scrubs: a closed card costs one picture, not dozens
  let warm = false; const warmUp = () => { if(warm) return; warm = true; F.forEach(f=>{ const im = new Image(); im.src = f.src; }); };
  sl.oninput = () => { warmUp(); clearInterval(timer); timer=null; pl.innerHTML = PLAY_SVG; show(+sl.value); };
  pl.onclick = () => { warmUp(); if(timer){ clearInterval(timer); timer=null; pl.innerHTML = PLAY_SVG; return; } if(i >= F.length-1) show(0); pl.innerHTML = PAUSE_SVG;
    timer = setInterval(()=>{ if(i >= F.length-1){ clearInterval(timer); timer=null; pl.innerHTML = PLAY_SVG; return; } show(i+1); }, 350); };
  // the snow stake plays its last 24 hours once on its own when it comes into view (once a visit; not on Save-Data or reduced motion)
  if(o.p === "stake" && !S.stakeAuto && "IntersectionObserver" in window && !navigator.connection?.saveData && !matchMedia("(prefers-reduced-motion: reduce)").matches){
    const io = new IntersectionObserver(es => { if(es[0].isIntersecting && !S.stakeAuto && !timer && card.isConnected){ S.stakeAuto = 1; io.disconnect(); setTimeout(() => { if(!timer) pl.onclick(); }, 400); } }, {threshold: 0.6});
    io.observe(card); }
}

/* ================= Free "pro" extras: NWS meteorologists, warnings, top/mid/bottom table, cloud base ================= */
const NWS_OFFICE = { PDT:"Pendleton", PQR:"Portland", MFR:"Medford", BOI:"Boise", SEW:"Seattle", OTX:"Spokane", MSO:"Missoula", DLH:"Duluth", MPX:"Twin Cities", EKA:"Eureka", STO:"Sacramento", REV:"Reno" };
const nwsName = o => "NWS " + (NWS_OFFICE[o] || o);
function renderNwsAlerts(){
  const box = $("#nwsAlerts"); if(!box || !S.loc) return; const N = extrasFor(S.loc).nws; const A = (N?.alerts || []).slice(0, 3);
  if(!A.length){ box.innerHTML = ""; return; }
  const when = t => t? new Date(t).toLocaleString([], {weekday:"short", hour:"numeric", minute:"2-digit"}) : "";
  const sev = s => /Extreme|Severe/.test(s)? tk("signal-danger") : /Moderate/.test(s)? tk("signal-warn") : tk("quality-great");
  box.innerHTML = A.map((a,i)=>`<details class="nws-al" style="border-color:${sev(a.severity)}"><summary><b style="color:${sev(a.severity)}">${ico(ICONS.warn,14)} ${esc(a.event)}</b><span>${a.ends? "until "+when(a.ends) : a.onset? "from "+when(a.onset) : ""}</span></summary>
    <p>${esc(a.desc)}</p>${a.instr? `<p class="muted">${esc(a.instr)}</p>`:""}<p class="muted" style="font-size:11px">Issued by the National Weather Service · ${nwsName(N.office)}.</p></details>`).join("");
}
// open the "Storm & elevation" section and bring the forecasters' discussion into view
function openAFD(){ const c = $("#afdCard"); if(!c) return; const g = c.closest("details"); if(g) g.open = true; setTimeout(()=>{ c.scrollIntoView({behavior:"smooth", block:"start"}); $("#afdMore")?.click(); }, 80); }
function renderAFD(){
  const card = $("#afdCard"); if(!card || !S.loc) return; const N = extrasFor(S.loc).nws, F = N?.afd;
  if(!F || !(F.sections||[]).length){ card.hidden = true; return; }
  card.hidden = false;
  const lead = F.sections.find(s=>s.key==="KEY MESSAGES") || F.sections.find(s=>s.key==="SYNOPSIS") || F.sections[0];
  const rest = F.sections.filter(s=>s!==lead && s.key!=="UPDATE");
  const para = s => s.text.split(/\n\n/).map(p=>`<p>${esc(p)}</p>`).join("");
  card.innerHTML = `<div class="card-h"><h2>Meteorologists' discussion</h2><span class="muted">${nwsName(F.office)} · ${F.issued? new Date(F.issued).toLocaleString([], {weekday:"short", hour:"numeric", minute:"2-digit"}) : ""}</span></div>
    <div class="afd"><div class="grp" style="margin-top:4px">${esc(lead.title)}${lead.when? ` <span style="text-transform:none;letter-spacing:0">· ${esc(lead.when)}</span>`:""}</div><div class="clamp4" id="afdLead">${para(lead)}</div>
    <div id="afdRest" hidden>${rest.map(s=>`<div class="grp">${esc(s.title)}${s.when? ` <span style="text-transform:none;letter-spacing:0">· ${esc(s.when)}</span>`:""}</div>${para(s)}`).join("")}</div></div>
    <div class="row" style="justify-content:space-between;margin-top:8px"><button class="link" id="afdMore">Read the full discussion</button><a class="muted" href="${F.url}" target="_blank" rel="noopener" style="font-size:12px">Original ↗</a></div>
    <div class="muted" style="font-size:11px;margin-top:8px">Written by the National Weather Service forecasters for the whole region, not just this spot. Technical terms are theirs.</div>`;
  $("#afdMore").onclick = () => { const r=$("#afdRest"), l=$("#afdLead"); const open = r.hidden; r.hidden = !open; l.classList.toggle("clamp4", !open); $("#afdMore").textContent = open? "Show less" : "Read the full discussion"; };
}
// Dew point (Magnus) and the height where rising air reaches it (about 125 m per °C of spread).
const dewPt = (T, RH) => { if(!isNum(T) || !isNum(RH) || RH <= 0) return null; const a=17.62, b=243.12, g=Math.log(RH/100)+a*T/(b+T); return b*g/(a-g); };
function cloudBaseAt(C, i, refM){ const c = C.cons[i]; if(!c || !isNum(c.RH) || !isNum(c.CC) || c.CC < 60) return null; const td = dewPt(c.Te, c.RH); if(td==null) return null; return refM + Math.max(0, 125*(c.Te - td)); }
function elevDays(ftElev, nDays){
  const C = liveAdj(computeAt(ftElev/FT), S.loc?.name), out = [];
  for(let k=0;k<nDays;k++){ const d = C.days[k]; let wmax=0, gmax=0, chill=99, n=0, slS=0, slN=0;
    C.time.forEach((t,i)=>{ if(i < C.nowIdx && k===0) return; const [dd] = periodOf(t); if(dd!==d) return; const c=C.cons[i]; if(!c) return; n++;
      if(isNum(c.W)) wmax=Math.max(wmax,c.W); if(isNum(c.G)) gmax=Math.max(gmax,c.G); const h=+t.slice(11,13); if(h>=8 && h<=16){ const wc=windChill(c.Te, c.W); if(isNum(wc)) chill=Math.min(chill,wc); } if(isNum(c.sl)){ slS+=c.sl; slN++; } });
    const cd = C.consDays[k]; out.push({ d, n, snow: cd.n? cd.day+cd.night : null, hi: isNum(cd.tmaxD)? cd.tmaxD : cd.tmax>-99? cd.tmax : null, lo: isNum(cd.tminN)? cd.tminN : cd.tmin<99? cd.tmin : null, wmax, gmax, chill: chill<99? chill : null, sl: slN? slS/slN : null }); }
  return { C, out };
}
function renderElevTable(){
  const card = $("#elevCard"); if(!card || !S.loc || !S.data) return; const L0 = S.loc, nD = 6;
  const bands = [["Top", L0.top], ["Mid", Math.round((L0.base+L0.top)/2)], ["Bottom", L0.base]];
  const rows = bands.map(([lab, ft])=>({ lab, ft, ...elevDays(ft, nD) }));
  const days = rows[0].out.map(x=>x.d);
  // cloud base at midday, from the mid-mountain models
  const Cr = computeAt(S.data.ref), cb = days.map(d=>{ const i = Cr.time.findIndex(t=>t.startsWith(d+"T13")); return i>=0? cloudBaseAt(Cr, i, S.data.ref) : null; });
  const snowCell = v => v==null? "—" : v>=0.5? `<b style="color:${v>=6?"var(--deep)":"var(--ice)"}">${fmtSnow(v,0)}</b>` : `<b style="color:var(--mute);font-weight:500">0</b>`;
  const head = `<tr><th></th>${days.map(d=>`<th>${d===todayStr()? "Today" : dow(d)}<br><small>${md(d)}</small></th>`).join("")}</tr>`;
  // One row per height: the snow that day, with the high/low under it. Wind lives in Right now and Hourly.
  const body = rows.map(r=>`<tr><td class="et-l"><b>${r.lab}</b><br><small>${fmtEl(r.ft/FT)}</small></td>${r.out.map(x=>`<td>${snowCell(x.snow)}<br><small>${x.hi!=null? `${fmtT(x.hi)}/${x.lo!=null? fmtT(x.lo).replace("°","") : ""}` : ""}</small></td>`).join("")}</tr>`).join("");
  card.innerHTML = `<div class="card-h"><h2>Top, middle & base${tipI("byelev")}</h2><span class="muted">next ${nD} days</span></div>
    <div class="et-wrap"><table class="et">${head}${body}
      <tr><td class="et-l">Summit<br><small>~1pm</small></td>${cb.map(v=>`<td>${v!=null && v <= L0.top/FT ? `<span title="In cloud">${ico(ICONS.cloud)}</span><br><small>in cloud</small>` : `<span title="Above the clouds or clear">${ico(ICONS.sun)}</span><br><small>clear</small>`}</td>`).join("")}</tr>
    </table></div>
`;
}

/* ---------- Wax log (learns what works for you) ---------- */
const SURF_FAMILY = { powder:"new", fresh:"new", heavy:"new", damp:"new", softpack:"new", wind:"new", packed:"packed", cold:"packed", firm:"firm", ice:"firm", corn:"wet", soft:"wet", slush:"wet", rain:"wet" };
const waxLog = () => store.get("waxlog", []);
function waxSuggest(c, sim){
  if(!c || !sim) return null; const fam = SURF_FAMILY[sim.key];
  const cand = waxLog().filter(x=>x.mode===S.mode && x.rating>=4 && Math.abs(x.tempC - c.Te) <= 3.5 && SURF_FAMILY[x.surface]===fam)
    .sort((a,b)=> (b.rating - a.rating) || (Math.abs(a.tempC-c.Te) - Math.abs(b.tempC-c.Te)));
  const bad = waxLog().filter(x=>x.mode===S.mode && x.rating<=2 && Math.abs(x.tempC - c.Te) <= 3 && SURF_FAMILY[x.surface]===fam);
  if(!cand.length && !bad.length) return null;
  const t = cand[0];
  return { good: t, avoid: bad[0], text: t ? `Last time it was like this (${fmtT(t.tempC)}), ${t.wax} ran ${t.rating===5?"great":"well"}.` : null };
}
function renderWaxLog(el){
  const {C, SIM} = S.ctx, c = C.cons[C.nowIdx], sim = SIM[C.nowIdx];
  const list = waxLog().filter(x=>x.mode===S.mode).slice(-20).reverse(); const sug = waxSuggest(c, sim);
  el.innerHTML = `${sug?.text? `<div class="callout" style="margin:0 0 12px">${ico(ICONS.spark)} ${sug.text}${sug.avoid? ` Skip ${sug.avoid.wax} (it ran poorly).` : ""}</div>` : ""}
    <div class="muted" style="margin-bottom:8px">Log what you waxed and how it ran. Snowline saves today's temperature (${fmtT(c?.Te)}) with it and suggests your best wax next time it's similar.</div>
    <div class="field">${S.mode==="classic"?"Kick + glide wax":"Glide wax"}<input id="wxWax" list="waxNames" placeholder="${S.mode==="classic"?"e.g. Swix VR45 / Rode Blue":"e.g. Swix TS6, Rex Blue"}"></div>
    <datalist id="waxNames">${[...new Set(waxLog().map(x=>x.wax))].map(w=>`<option value="${w}">`).join("")}</datalist>
    <div class="field">How did it run?<div class="seg" id="wxRate">${[1,2,3,4,5].map(n=>`<button data-r="${n}">${"★".repeat(n)}</button>`).join("")}</div></div>
    <div class="field">Notes<input id="wxNote" placeholder="optional: icing, slow on climbs, perfect…"></div>
    <button class="btn primary wide" id="wxSave">Save to wax log</button>
    ${list.length? `<div class="grp">Your log</div><div class="list">${list.map(x=>`<div class="li" style="min-height:48px"><span class="nm"><b>${x.wax} <span style="color:var(--warn)">${"★".repeat(x.rating)}</span></b><small>${new Date(x.t).toLocaleDateString([], {month:"short",day:"numeric"})} · ${x.spot.replace(/,\s*[A-Z]{2}$/,"")} · ${fmtT(x.tempC)}${x.note? " · "+x.note : ""}</small></span></div>`).join("")}</div>` : ""}`;
  let rating = 0; el.querySelectorAll("#wxRate button").forEach(b=>b.onclick=()=>{ rating=+b.dataset.r; el.querySelectorAll("#wxRate button").forEach(x=>x.classList.toggle("on", +x.dataset.r===rating)); });
  $("#wxSave").onclick = () => { const w = $("#wxWax").value.trim(); if(!w || !rating){ toast("Add the wax and a rating"); return; }
    const all = waxLog(); all.push({t:Date.now(), spot:S.loc.name, mode:S.mode, wax:w, rating, note:$("#wxNote").value.trim(), tempC: +(c?.Te||0).toFixed(1), surface: sim?.key, age: sim?.age}); store.set("waxlog", all.slice(-300)); toast("Saved to wax log"); renderWaxLog(el); };
}

/* ---------- Birkie race mode ---------- */
const BIRKIE_PTS = [ {k:"Start", name:"Cable start", lat:46.207, lon:-91.290, km:0}, {k:"Midway", name:"OO trailhead (approx.)", lat:46.105, lon:-91.327, km:23}, {k:"Finish", name:"Hayward Main St", lat:46.013, lon:-91.485, km:50} ];
const parseHM = s => { const m = String(s||"").match(/^(\d{1,2}):(\d{2})$/); return m? +m[1]*60 + +m[2] : null; };
async function birkieForecast(){
  if(S.birkieFc && Date.now()-S.birkieFc.t < 3600e3) return S.birkieFc;
  const j = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${BIRKIE_PTS.map(p=>p.lat).join(",")}&longitude=${BIRKIE_PTS.map(p=>p.lon).join(",")}&hourly=temperature_2m,snowfall,precipitation,wind_speed_10m,wind_gusts_10m,cloud_cover&timezone=America%2FChicago&start_date=${BIRKIE.date}&end_date=${BIRKIE.date}`)).json();
  S.birkieFc = {t:Date.now(), pts: Array.isArray(j)? j : [j]}; return S.birkieFc;
}
function glideByTemp(T){ const sT=Math.min(T,0); return cTxt(sT<=-12? "Cold (−12°C & colder)" : sT<=-5? "Mid-cold (−12 to −5°C)" : sT<=-1? "Mid (−5 to −1°C)" : T<=2? "Warm (−1 to +2°C)" : "Wet (+2°C & up)"); }
async function renderBirkie(){
  const el = $("#birkiePanel"); if(!el) return;
  const days = Math.ceil((BIRKIE.start - Date.now())/864e5); if(days < -1){ el.remove(); return; }
  const goal = store.get("birkieGoal","3:00"), wave = store.get("birkieWave","8:30");
  el.innerHTML = `<div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div><h2>Birkie race mode</h2><div class="muted">50k skate · Cable → Hayward · Sat Feb 27, 2027</div></div><div style="text-align:right"><div class="num" style="font-size:26px;color:var(--ice)">${days}</div><div class="muted">days</div></div></div>
    <div class="form2" style="margin-top:12px"><div class="field">Goal finish (h:mm)<input id="bkGoal" value="${goal}" inputmode="numeric"></div><div class="field">Wave start<input id="bkWave" value="${wave}" inputmode="numeric"></div></div>
    <div id="bkPlan"></div>`;
  const savePlan = () => { store.set("birkieGoal",$("#bkGoal").value); store.set("birkieWave",$("#bkWave").value); drawPlan(); };
  $("#bkGoal").onchange = savePlan; $("#bkWave").onchange = savePlan;
  const drawPlan = async () => {
    const g = parseHM($("#bkGoal").value) || 180, w = parseHM($("#bkWave").value) || 510;
    const rows = BIRKIE_PTS.map(p=>{ const tmin = w + g*p.km/50; return {...p, tmin, hh: Math.floor(tmin/60), mm: Math.round(tmin%60)}; });
    const pace = (g/50); const paceTxt = imp()? `${Math.floor(pace*1.609)}:${String(Math.round((pace*1.609%1)*60)).padStart(2,"0")}/mi` : `${Math.floor(pace)}:${String(Math.round((pace%1)*60)).padStart(2,"0")}/km`;
    let fc = null; if(days <= 15){ try{ fc = await birkieForecast(); }catch(e){} }
    $("#bkPlan").innerHTML = `<div class="tablewrap"><table><tr><th class="m">Point</th><th>Time</th><th>Temp</th><th>Wind</th><th>Snow</th></tr>${rows.map((r,i)=>{ let T="—",Wd="—",Sn="—";
      if(fc){ const P=fc.pts[i]?.hourly; const hi=P? P.time.findIndex(t=>+t.slice(11,13)===r.hh) : -1; if(hi>=0){ T=fmtT(P.temperature_2m[hi]); Wd=fmtWind(P.wind_speed_10m[hi]); let s=0; for(let k=Math.max(0,hi-12);k<=hi;k++) s+=(P.snowfall[k]||0)/2.54; Sn=fmtSnow(s,1); r.T=P.temperature_2m[hi]; } }
      return `<tr><td class="m"><b>${r.k}</b><div class="muted" style="font-size:11px">km ${r.km}</div></td><td>${hl(r.hh).replace(/([ap])$/,"")}:${String(r.mm).padStart(2,"0")}${r.hh<12?"a":"p"}</td><td>${T}</td><td>${Wd}</td><td>${Sn}</td></tr>`; }).join("")}</table></div>
      <div class="muted" style="margin-top:8px">Goal pace ${paceTxt}. ${fc? `Glide for the start: <b>${glideByTemp(rows[0].T ?? -6)}</b>${isNum(rows[2].T) && Math.abs((rows[2].T)-(rows[0].T??rows[2].T))>=3? `; it warms to ${fmtT(rows[2].T)} by the finish, so pick a wax that covers both or go one step warmer.`:"."}` : `The race-day forecast for the course appears around Feb 12. Midway point is approximate.`}</div>`;
  };
  drawPlan();
}
/* ---------- Avalanche (detail by elevation + problems) ---------- */
const AVY_LVL = {1:["Low","#50b848"],2:["Moderate","#fff200"],3:["Considerable","#f7941e"],4:["High","#ed1c24"],5:["Extreme","#231f20"]};
const DIRS = ["north","northeast","east","southeast","south","southwest","west","northwest"];
function roseSVG(locs){
  const set = new Set((locs||[]).map(s=>String(s).toLowerCase())); const R=[44,30,16], bands=["lower","middle","upper"];
  let g=""; DIRS.forEach((d,i)=>{ const a0=(i*45-22.5-90)*Math.PI/180, a1=(i*45+22.5-90)*Math.PI/180;
    bands.forEach((b,j)=>{ const r0 = j===2? 0 : R[j+1], r1 = R[j]; const on = set.has(`${d} ${b}`);
      const p = (r,a)=>`${50+r*Math.cos(a)},${50+r*Math.sin(a)}`;
      g += `<path d="M${p(r0,a0)} L${p(r1,a0)} A${r1} ${r1} 0 0 1 ${p(r1,a1)} L${p(r0,a1)} ${r0? `A${r0} ${r0} 0 0 0 ${p(r0,a0)}`:""} Z" fill="${on?"#f7941e":tk("line")}" stroke="${tk("line")}" stroke-width="1"/>`; }); });
  return `<svg width="84" height="84" viewBox="0 0 100 100">${g}<text x="50" y="7" fill="${tk("text-2")}" font-size="8" text-anchor="middle">N</text></svg>`;
}
async function renderAvy(){
  if(!S.loc) return; const L0 = S.loc; const X = extrasFor(L0); const A = X.avy;
  let mini="—", sv="", body;
  if(A && A.zone){
    const z=A.zone, d=A.detail, end = Date.parse(z.end_date || d?.expires || ""), expired = isFinite(end) && end < Date.now();
    const lvl = expired? 0 : z.danger, [nm,col] = expired? ["Expired",tk("line-strong")] : AVY_LVL[lvl] || ["No rating",tk("line-strong")];
    mini = `<span class="pill"><i class="sw" style="background:${col}"></i>${lvl>0?lvl:"–"}</span>`;
    const md2 = t => { const x = Date.parse(t || ""); return isFinite(x)? new Date(x).toLocaleDateString([], {month:"short", day:"numeric"}) : null; }, iss = md2(d?.published || z.start_date), exp = md2(d?.expires || z.end_date);
    sv = `<span class="pill"><i class="sw" style="background:${col}"></i>${lvl>0? lvl+" · ":""}${expired? `Expired${exp? " "+exp : ""}` : z.off_season? "Off season" : nm}</span>`;
    S.avyDates = iss || exp ? `${iss? "Issued "+iss : ""}${iss && exp? " · " : ""}${exp? (expired? "expired " : "expires ")+exp : ""}` : "";
    const band = (lab, v) => { const [n,c]=AVY_LVL[v]||["—",tk("line")]; return `<div class="avb"><span>${lab}</span><i style="background:${c}"></i><b>${v>0? v+" · "+n : "—"}</b></div>`; };
    body = `${S.avyDates? `<div class="muted" style="margin:0 0 8px;font-size:13px">${esc(z.center || "Avalanche center")} forecast · ${S.avyDates}${expired? ". A new one comes out when the season's forecasts resume or the next is issued." : ""}</div>` : ""}<p class="bc-alert" style="margin:0 0 12px"><b>${ico(ICONS.warn)} Avalanches are deadly.</b> This is the avalanche center's forecast, shown as published. Snowline adds no rating or recommendation of its own; read the full forecast and make your own decisions.</p><div class="muted" style="margin-bottom:8px">${z.center||""} · ${z.name||""}${d?.published? " · issued "+new Date(d.published).toLocaleString([], {weekday:"short",hour:"numeric",minute:"2-digit"}):""}</div>
      ${d?.danger? `<div class="avbands">${band("Above treeline",d.danger.upper)}${band("Near treeline",d.danger.middle)}${band("Below treeline",d.danger.lower)}</div>` : `<div class="now"><span style="width:44px;height:44px;border-radius:10px;background:${col};display:grid;place-items:center;color:${tk("ink-000")};font-weight:600;font-size:20px">${lvl>0?lvl:"–"}</span><div class="lab">${nm}</div></div>`}
      ${d?.tomorrow? `<div class="muted" style="margin-top:8px">Tomorrow: ${["upper","middle","lower"].map(k=>(AVY_LVL[d.tomorrow[k]]||["—"])[0]).join(" / ")}</div>`:""}
      ${d?.bottomLine? `<p class="desc">${d.bottomLine}</p>` : z.travel_advice? `<p class="desc">${z.travel_advice}</p>` : ""}
      ${(d?.problems||[]).length? `<div class="grp">Avalanche problems</div>${d.problems.map(p=>`<div class="avp">${roseSVG(p.location)}<div><b>${p.name}</b><div class="muted">Likelihood: ${p.likelihood||"—"} · Size: ${(p.size||[]).join("–")||"—"}</div>${p.note? `<div class="clamp3" style="font-size:13px;margin-top:4px;color:${tk("text-2")}">${p.note}</div>`:""}</div></div>`).join("")}`:""}
      ${z.link? `<a href="${z.link}" target="_blank" rel="noopener">Read the full forecast →</a>`:""}`;
  } else if(A && A.zone===null){ body = `<div class="muted">No avalanche center covers this spot. See <a href="https://avalanche.org" target="_blank" rel="noopener">avalanche.org</a>.</div>`; mini="n/a"; }
  else if(X.avyFailed || A?.error){ body = `<div class="muted">Couldn't load the avalanche forecast. See <a href="https://avalanche.org" target="_blank" rel="noopener">avalanche.org</a>.</div>`; }
  else body = `<div class="loading"><div class="spin"></div>Loading avalanche forecast…</div>`;
  if(S.loc !== L0) return;
  S.avyMini = mini; S.avyLabel = sv;
  try{ renderBC(); }catch(e){}
  const m=$("#mAvy .v"); if(m) m.innerHTML=mini; const s2=$("#sv-avy"); if(s2) s2.innerHTML=sv; const b=$("#sb-avy"); if(b) b.innerHTML=body;
}


/* ---------- Forecast explorer: every model / ensemble member, Snowline's blend, drag to read any hour ---------- */
const FX_TABS = [["tot","Total snow"],["trend","Trend"],["m","Models"],["s3","Snow (3 hr)"],["slr","Snow ratio"],["sl","Snow level"],["t","Temperature"],["w","Wind"]];
const fxIn = v => imp()? v : v*2.54, fxSnowFmt = v => !isNum(v)? "—" : (v < 1 && v > 0? Math.round(v*10)/10 : Math.round(v)) + (imp()? '"' : " cm");
// runs from 1–3 days ago, for the same hours (Open-Meteo's previous-runs archive; one request, only when the Trend tab opens)
const TREND_M = ["ecmwf_ifs025","gfs_seamless","gem_seamless","icon_seamless"];
async function loadTrend(loc){
  const X = extrasFor(loc); if(X.trend && Date.now() - X.trendAt < 3*3600e3) return X.trend;
  const v = ["precipitation","temperature_2m","freezing_level_height"], hv = v.flatMap(x => [x, ...[1,2,3,4,5,6,7].map(n => `${x}_previous_day${n}`)]).join(",");
  const j = await getJSONnet(`https://previous-runs-api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&elevation=${S.data.ref.toFixed(0)}&hourly=${hv}&models=${TREND_M.join(",")}&timezone=auto&past_days=1&forecast_days=7`);
  X.trend = j; X.trendAt = Date.now(); return j;
}
function trendLines(C, J, start, end){
  const H = J.hourly, ix = new Map(H.time.map((t,i)=>[t,i])), ref = S.data.ref, e = S.ctx.e, fix = S.extras[S.loc?.name]?.verify?.resort?.fix || 1;
  const col = (v, n, m) => H[`${v}${n? `_previous_day${n}` : ""}_${m}`] || (TREND_M.length===1? H[`${v}${n? `_previous_day${n}` : ""}`] : null);
  return [0,1,2,3].map(k => { let acc = 0, dead = false;
    const data = C.time.slice(start, end).map((t, j) => { if(dead) return null; const i = ix.get(t); if(i==null){ dead = true; return null; }
      const N = k? Math.floor(j/24) + k : 0; if(N > 7){ dead = true; return null; }
      let s = 0, w = 0; for(const m of TREND_M){ const P = col("precipitation", N, m)?.[i], T = col("temperature_2m", N, m)?.[i], FL = col("freezing_level_height", N, m)?.[i];
        if(!isNum(P) || !isNum(T)) continue; const x = snowAt(P, T, FL, ref, e); if(x){ s += x.snow*fix; w++; } }
      if(!w){ dead = true; return null; } acc += s/w; return fxIn(acc); });
    return {k, data}; }); }
function fxData(C, tab, start, end){
  const D = S.data, e = S.ctx.e, ref = D.ref, times = C.time.slice(start, end), n = times.length, now = C.nowIdx - start;
  const tU = c => imp()? c*9/5+32 : c, hU = m => imp()? m*FT : m;
  const bl = C.cons.slice(start, end), LB = S.liveT?.[S.loc?.name]?.bias;
  // members: the ensemble runs when there are enough of them, otherwise the individual weather models
  let mem = [];
  if(["tot","s3","t"].includes(tab)) for(const E0 of D.ens || []){ const ix = new Map(E0.time.map((t,i)=>[t,i]));
    for(const m of E0.members){ mem.push(times.map(t => { const i = ix.get(t); if(i==null) return null; const v = snowAt(m.P[i], m.T[i], null, ref, e); return v? {snow: v.snow, Te: v.Te} : null; })); } }
  if(mem.filter(r => r.filter(Boolean).length > (n-Math.max(0,now))*0.6).length < 6) mem = C.ids.map(id => times.map((t,k) => C.per[id]?.[start+k] || null));
  if(tab === "sl") mem = Object.keys(D.models).filter(id=>S.enabled[id]).map(id => { const m = D.models[id], ix = new Map(m.time.map((t,i)=>[t,i])); return times.map(t => { const i = ix.get(t), fl = i==null? null : m.FL?.[i]; return isNum(fl) && fl > 0? {sl: fl - 300} : null; }); });
  if(tab === "w") mem = C.ids.map(id => times.map(t => { const r = rawAt(id, t); return r && isNum(r.W)? {W: r.W} : null; }));
  if(tab === "t" && LB) mem = mem.map(r => r.map((v,k) => v && isNum(v.Te) && LB[times[k]]? {...v, Te: v.Te + LB[times[k]]} : v));
  const wet = c => c && c.P >= 0.1 && (c.frac ?? 1) >= 0.3 && c.snow > 0.01;
  let blend, members, fmt = fxSnowFmt, extra = [], marks = [], zero = false;
  if(tab === "tot"){ zero = true;
    let a = 0; blend = bl.map(c => { if(c && isNum(c.snow)) a += c.snow; return fxIn(a); });
    const base = blend[Math.max(0, now)] || 0;     // runs start from Snowline's total at "now"; before that is what already fell
    members = mem.map(r => { let x = 0; return r.map((v,k) => { if(k < now) return null; if(v && isNum(v.snow) && k > now) x += v.snow; return base + fxIn(x); }); });
    // measured new snow at Bachelor's snow plot, as a running total from the start of the chart
    const PD = extrasFor(S.loc).verify?.resort?.plot?.daily;
    if(PD && /^Mt\. Bachelor/.test(S.loc?.name||"")){ let m = 0, any = false; const pts = times.map(t => { const d = t.slice(0,10); if(t.slice(11,13)==="23" && isNum(PD[d]) && t < C.time[C.nowIdx]){ m += fxIn(PD[d]); any = true; return m; } return null; });
      if(any) extra.push({type:"line", data:pts, borderWidth:0, pointRadius:4, pointBackgroundColor:tk("signal-warn"), showLine:false, label:"measured"}); } }
  else if(tab === "s3"){ zero = true; const s3 = arr => arr.map((v,k) => { if(k % 3) return null; let a = 0, m = 0; for(let j=k; j<k+3 && j<n; j++) if(arr[j] && isNum(arr[j].snow)){ a += arr[j].snow; m++; } return m? fxIn(a) : null; });
    blend = s3(bl); members = mem.map(s3); }
  else if(tab === "slr"){ const r = c => wet(c) && isNum(c.slr)? Math.round(c.slr) : null;
    blend = bl.map(r); members = mem.map(row => row.map((v,k) => wet(bl[k]) && v && isNum(v.slr)? v.slr : null)); fmt = v => isNum(v)? Math.round(v)+":1" : "—"; }
  else if(tab === "sl"){ blend = bl.map(c => c && isNum(c.sl)? hU(c.sl) : null); members = mem.map(r => r.map(v => v && isNum(v.sl)? hU(v.sl) : null));
    fmt = v => isNum(v)? (Math.round(v/(imp()?100:50))*(imp()?100:50)).toLocaleString() + (imp()? " ft" : " m") : "—";
    marks = [["Summit", imp()? S.loc.top : S.loc.top/FT], ["Base", imp()? S.loc.base : S.loc.base/FT]]; }
  else if(tab === "t"){ blend = bl.map(c => c && isNum(c.Te)? tU(c.Te) : null); members = mem.map(r => r.map(v => v && isNum(v.Te)? tU(v.Te) : null));
    fmt = v => isNum(v)? Math.round(v)+"°" : "—"; marks = [["Freezing", imp()? 32 : 0]]; }
  else if(tab === "w"){ const wu = v => isNum(v)? +fmtWind(v) : null; zero = true;
    blend = bl.map(c => c? wu(c.W) : null); members = mem.map(r => r.map(v => v? wu(v.W) : null));
    extra.push({type:"line", data:bl.map(c => c? wu(c.G) : null), borderColor:tk("precip-snow"), borderDash:[4,3], borderWidth:1.6, pointRadius:0, tension:.3, label:"gusts"});
    if(isAlp()) extra.push({type:"line", data:bl.map(c => c? wu(c.RW) : null), borderColor:tk("signal-warn"), borderWidth:2, pointRadius:0, tension:.3, label:"ridge"});
    fmt = v => isNum(v)? Math.round(v)+" "+windU() : "—"; }
  else if(tab === "q"){   // ski quality by hour (daylight only: that's when anyone skis)
    const SIM = S.ctx.SIM; blend = times.map((t,k) => { const h = +t.slice(11,13); return h >= 8 && h <= 16? scoreOf(SIM[start+k]) : null; });
    fmt = v => isNum(v)? v.toFixed(1) : "—"; zero = true; members = [];
    const cols = k => { const sim = SIM[start+k], c = bl[k]; return isNum(blend[k])? [["Temp", c? fmtT(c.Te) : "—", ""]] : [["Ski quality", "Night", ""], ["", "", ""], ["", "", ""]]; };
    return {times, blend, members, extra, fmt, cols, marks, zero, bl, now, memAt: () => [], colors: blend.map(scoreColor), qMax: 10}; }
  else if(tab === "m"){   // each named weather model, its own color
    const ms = MODELS.filter(m => C.per[m.id] && S.enabled[m.id]);
    const run = id => { let a = 0, ok = false; return times.map((t,k) => { const v = C.per[id][start+k]; if(v && isNum(v.snow)){ a += v.snow; ok = true; } return ok? fxIn(a) : null; }); };
    const R = ms.map(m => ({m, data: run(m.id)})).filter(r => r.data.filter(isNum).length > 6);
    let a = 0; blend = bl.map(c => { if(c && isNum(c.snow)) a += c.snow; return fxIn(a); }); zero = true;
    const sn = n => n.replace(/ \(.*\)/,"").replace("ECMWF IFS","ECMWF").replace("ECMWF AIFS","AIFS");
    const at = k => R.map(r => [sn(r.m.name), r.data[k]]).filter(x => isNum(x[1])).sort((x,y) => y[1]-x[1]);
    const cols = k => { const v = at(k); return v.length? [[`Wettest · ${v[0][0]}`, fmt(v[0][1]), ""], ["Snowline", fmt(blend[k]), "fx-bl"], [`Driest · ${v.at(-1)[0]}`, fmt(v.at(-1)[1]), ""]] : [["Snowline", fmt(blend[k]), "fx-bl"], ["", "", ""], ["", "", ""]]; };
    // a model that stops early (HRRR is 2 days) isn't compared at the end
    const fin = R.filter(r => isNum(r.data[n-1])).map(r => [r.m.name.replace(/ \(.*\)/,""), r.data[n-1]]).sort((x,y) => y[1]-x[1]);
    return {times, blend, members: [], extra: R.map(r => ({type:"line", data:r.data, borderColor:r.m.c, borderWidth:1.6, pointRadius:0, tension:.3, label:r.m.name})), fmt, cols, marks, zero, bl, now, memAt: () => [], models: R, fin}; }
  members = (members||[]).filter(r => r.some(isNum));
  const memAt = k => members.map(r => r[k]).filter(isNum).sort((a,b)=>a-b);
  const cols = k => tab==="w"? [["Wind", fmt(blend[k]), "fx-bl"], ["Gusts", fmt(extra[0]?.data[k]), ""], ...(isAlp()? [["Ridge", fmt(extra[1]?.data[k]), "fx-or"]] : [["Spread", (m => m.length? `${fmt(m[0])}–${fmt(m.at(-1))}` : "—")(memAt(k)), ""]])]
    : k < now && tab==="tot"? [["Fallen so far", fmt(blend[k]), "fx-bl"], ["", "", ""], ["", "", ""]]
    : (m => m.length >= 2? [["Max", fmt(m.at(-1)), ""], ["Snowline", fmt(blend[k]), "fx-bl"], ["Min", fmt(m[0]), ""]] : [["Snowline", fmt(blend[k]), "fx-bl"], ["", "", ""], ["", "", ""]])(memAt(k));
  return {times, blend, members, extra, fmt, cols, marks, zero, bl, now, memAt};
}
// The explorer's drawing code lives in /fx.js and loads on first use (fetched quietly when the phone is idle)
const APPV = (document.currentScript?.src.match(/[?&]v=([^&]+)/) || [])[1] || "";
let FXP = null;
function loadFX(){ return FXP ||= new Promise((ok, no) => { const s = document.createElement("script"); s.src = "/fx.js?v=" + APPV; s.onload = ok; s.onerror = () => { FXP = null; no(); }; document.head.appendChild(s); }); }

/* ---------- Loaded on first use: share pictures, the radar, the GPS trail map, the morning card, the welcome screen and
   the Nordic Pulse / Trailforks viewers live in /more.js. Each name below stands in until it arrives (fetched quietly when
   the phone is idle, so a tap rarely waits). ---------- */
let MOREP = null;
function loadMore(){ return MOREP ||= new Promise((ok, no) => { const s = document.createElement("script"); s.src = "/more.js?v=" + APPV; s.onload = ok; s.onerror = () => { MOREP = null; no(new Error("more.js didn't load")); }; document.head.appendChild(s); }); }
const viaMore = name => (...a) => loadMore().then(() => window.MORE[name](...a), e => { toast("That didn't load. Check your connection and try again."); throw e; });
var openMorning = viaMore("openMorning");
var shareMorning = viaMore("shareMorning");
var radarView = viaMore("radarView");
var openWelcome = viaMore("openWelcome");
var renderWelcome = viaMore("renderWelcome");
var finishWelcome = viaMore("finishWelcome");
var npOpen = viaMore("npOpen");
var shareLapse = viaMore("shareLapse");
var tfOpen = viaMore("tfOpen");
var embedSheet = viaMore("embedSheet");
var gpsOpen = viaMore("gpsOpen");
var drawRecapCard = viaMore("drawRecapCard");
var openRecapSheet = viaMore("openRecapSheet");
var drawSummaryCard = viaMore("drawSummaryCard");
var shareSummary = viaMore("shareSummary");
var drawPowderCard = viaMore("drawPowderCard");
var openShareSheet = viaMore("openShareSheet");
(window.requestIdleCallback || (f => setTimeout(f, 3000)))(() => setTimeout(() => loadMore().catch(() => {}), 2500));
// a tap always answers: if the chart code is still on its way (slow signal), say so instead of looking dead
async function openFX(tab){ const slow = setTimeout(()=>toast("Opening the chart…"), 300); try{ await loadFX(); clearTimeout(slow); fxOpenReal(tab); }catch(e){ clearTimeout(slow); toast("The chart didn't open. Check your connection and try again."); } }
const openSL = () => openFX("sl");
/* ================= Backcountry (Tour mode) =================
   Snowline only shows weather facts and the avalanche center's own forecast. It never rates avalanche danger,
   never calls a slope or a day safe, and never recommends where or whether to go. */
const BC_WARN = `Avalanches kill people in Central Oregon. Snowline shows weather estimates and passes the avalanche center's forecast through unchanged. It does not rate avalanche danger or say whether any slope, route or day is safe, and mountain forecasts are often wrong. Read the official avalanche forecast, carry a beacon, shovel and probe, get trained, and make your own call.`;
function bcAcknowledge(force){
  if(!force && store.get("bcAck", 0) > Date.now() - 180*864e5) return;   // asked again every 6 months
  let sh = $("#bcAck"); if(!sh){ sh = document.createElement("div"); sh.id = "bcAck"; sh.className = "sheet"; document.body.appendChild(sh); }
  sh.innerHTML = `<div class="sheet-b"><div class="grab"></div>
    <h2 style="margin:4px 0 12px">Before you use Tour mode</h2>
    <p style="line-height:1.5;margin:0 0 12px"><b>${BC_WARN}</b></p>
    <ul class="bc-list">
      <li>Read the <a href="https://www.coavalanche.org/" target="_blank" rel="noopener">Central Oregon Avalanche Center</a> forecast every day you go, and follow it.</li>
      <li>Every person carries a beacon, shovel and probe, and knows how to use them.</li>
      <li>Take an avalanche course (AIARE or similar) before going into avalanche terrain, and never travel alone.</li>
      <li>Tell someone your plan and when you'll be back. Cell service is poor or absent on most tours.</li>
    </ul>
    <p class="muted" style="margin:12px 0 12px">By continuing you accept that Snowline and its maker take no responsibility for how you use this information.</p>
    <button class="btn primary wide" id="bcAckOk">I understand</button>
    <button class="btn wide" id="bcAckNo" style="margin-top:8px">Go back to Alpine mode</button></div>`;
  sh.classList.add("on"); document.body.style.overflow = "hidden";
  const close = () => { sh.classList.remove("on"); document.body.style.overflow = ""; };
  $("#bcAckOk").onclick = () => { store.set("bcAck", Date.now()); close(); };
  $("#bcAckNo").onclick = () => { close(); S.autoBC = false; setMode("alpine"); render(); };
}
const lee = from => (from + 180) % 360;
const aspectsAround = (deg, spread) => { const out = []; for(let d=-spread; d<=spread; d+=45){ const c = compass((deg+d+360)%360); if(!out.includes(c)) out.push(c); } return out; };
function bcFacts(){
  const L0 = S.loc, ctx = S.ctx; if(!ctx || !S.data) return null;
  const Ct = ctx.Ctop || (ctx.Ctop = liveAdj(computeAt(L0.top/FT), L0.name)); const n = Ct.nowIdx, cons = Ct.cons;
  const sumSnow = (a, b) => { let s=0, k=0; for(let i=Math.max(0,a); i<Math.min(cons.length,b); i++){ if(cons[i]){ s += cons[i].snow; k++; } } return k? s : null; };
  const windOver = (a, b) => { let u=0, v=0, sp=0, mx=0, k=0; for(let i=Math.max(0,a); i<Math.min(cons.length,b); i++){ const c=cons[i]; if(!c || !isNum(c.WD)) continue; const w = Math.max(c.RW||0, c.W||0); u+=Math.sin(c.WD*Math.PI/180)*w; v+=Math.cos(c.WD*Math.PI/180)*w; sp+=w; mx=Math.max(mx, c.G||w); k++; } return k? {from:(Math.atan2(u,v)*180/Math.PI+360)%360, avg:sp/k, max:mx} : null; };
  const past72 = sumSnow(n-72, n), next24 = sumSnow(n, n+24), next48 = sumSnow(n, n+48);
  const wPast = windOver(n-72, n), wNext = windOver(n, n+24);
  // warming and rain on snow at the summit and trailhead over the next 48 hours
  const Cb = ctx.Cbase || (ctx.Cbase = liveAdj(computeAt(L0.base/FT), L0.name));
  let maxT = -99, maxTt = null, rainH = 0, rainBaseH = 0, minSL = 99999, maxSL = 0;
  for(let i=n; i<Math.min(cons.length, n+48); i++){ const c = cons[i]; if(!c) continue; if(c.Te > maxT){ maxT = c.Te; maxTt = Ct.time[i]; } if(c.P > 0.2 && c.frac < 0.5) rainH++; if(isNum(c.sl)){ minSL = Math.min(minSL, c.sl); maxSL = Math.max(maxSL, c.sl); }
    const cb = Cb.cons[i]; if(cb && cb.P > 0.2 && cb.frac < 0.5) rainBaseH++; }
  // the day you'd tour: today until 1pm, after that tomorrow
  const nowH = +String(Ct.time[n]||"").slice(11,13), day = nowH >= 13 ? dateAdd(Ct.time[n].slice(0,10), 1) : Ct.time[n].slice(0,10);
  const hrs = []; Ct.time.forEach((tm, i)=>{ if(tm.slice(0,10)===day){ const h=+tm.slice(11,13); if(h>=7 && h<=16 && cons[i]) hrs.push({h, c:cons[i]}); } });
  const chill = (T, kmh) => kmh < 5 ? T : 13.12 + 0.6215*T - 11.37*Math.pow(kmh,0.16) + 0.3965*T*Math.pow(kmh,0.16);
  const noon = hrs.find(x=>x.h===12) || hrs[Math.floor(hrs.length/2)];
  const flat = hrs.filter(x=>(x.c.CC||0) >= 90 && x.c.P > 0.1);
  const sunny = hrs.filter(x=>(x.c.CC??100) < 35);
  const st = sunTimes(day);
  return { day, past72, next24, next48, wPast, wNext, maxT, maxTt, rainH, rainBaseH, minSL, maxSL, noon, chillNoon: noon? chill(noon.c.Te, Math.max(noon.c.RW||0, noon.c.W||0)) : null, flat, sunny, st,
    gain: L0.top - L0.base };
}
function renderBC(){
  const card = $("#bcCard"); if(!card) return; const L0 = S.loc; const F = bcFacts(); if(!F){ card.innerHTML = ""; return; }
  const P = PRESETS.find(p=>p.name===L0.name), info = P?.bc;
  const A = extrasFor(L0).avy, z = A?.zone, d = A?.detail;
  const band = (lab, v) => { const [nm, col] = AVY_LVL[v] || ["Not rated", tk("line-strong")]; return `<div class="avb"><span>${lab}</span><i style="background:${col}"></i><b>${v>0? v+" · "+nm : nm}</b></div>`; };
  let avy;
  if(z && !z.off_season && d?.danger) avy = `<div class="muted" style="margin:0 0 8px">${esc(z.center||"Avalanche center")} · ${esc(z.name||"")}${d.published? " · issued "+new Date(d.published).toLocaleString([], {weekday:"short", hour:"numeric", minute:"2-digit"}) : ""}</div>
      <div class="avbands">${band("Above treeline", d.danger.upper)}${band("Near treeline", d.danger.middle)}${band("Below treeline", d.danger.lower)}</div>
      ${(d.problems||[]).length? `<div class="muted" style="margin-top:8px"><b style="color:var(--text)">Avalanche problems:</b> ${d.problems.map(p=>esc(p.name)).join(" · ")}</div>`:""}
      <div class="row" style="gap:8px;margin-top:12px;flex-wrap:wrap">${z.link? `<a class="btn primary" style="text-decoration:none" href="${z.link}" target="_blank" rel="noopener">Read the full avalanche forecast ↗</a>`:""}<button class="btn" id="bcAvyMore">Problems and bottom line</button></div>`;
  else if(z && z.off_season) avy = `<p class="bc-alert">The avalanche center is <b>not issuing forecasts right now</b>. No forecast does not mean no danger. Assess the snowpack yourself and check <a href="${z.link||"https://www.coavalanche.org/"}" target="_blank" rel="noopener">${esc(z.center||"the avalanche center")}</a> for observations.</p>`;
  else if(A && z===null) avy = `<p class="bc-alert">No avalanche center covers this spot. No forecast does not mean no danger. See <a href="https://avalanche.org" target="_blank" rel="noopener">avalanche.org</a>.</p>`;
  else if(extrasFor(L0).avyFailed) avy = `<p class="bc-alert">Couldn't load the avalanche forecast. <b>Read it before you go:</b> <a href="https://www.coavalanche.org/" target="_blank" rel="noopener">Central Oregon Avalanche Center ↗</a></p>`;
  else avy = `<div class="loading"><div class="spin"></div>Loading the avalanche forecast…</div>`;
  const facts = [];
  if(isNum(F.past72) && F.wPast){
    const windy = F.wPast.avg >= 25;   // km/h, about 15 mph and up moves snow
    facts.push(`<b>Last 3 days:</b> about ${fmtSnow(F.past72)} of new snow at the summit${windy? `, with ridgetop wind from the ${compass(F.wPast.from)} averaging ${fmtWind(F.wPast.avg)} ${windU()} (gusts near ${fmtWind(F.wPast.max)}). Wind like that moves snow onto <b>${aspectsAround(lee(F.wPast.from),45).join(", ")}</b>-facing slopes, mostly near ridgelines` : `, with lighter ridgetop wind`}.`);
  }
  if(isNum(F.next24) && F.wNext) facts.push(`<b>Next 24 hours:</b> ${F.next24>=0.5? `about ${fmtSnow(F.next24)} more snow` : "little or no new snow"}, ridgetop wind from the ${compass(F.wNext.from)} around ${fmtWind(F.wNext.avg)} ${windU()}${F.wNext.avg>=25 && F.next24>=1? ` (loading ${aspectsAround(lee(F.wNext.from),45).join(", ")}-facing slopes)` : ""}.`);
  const warm = [];
  if(F.maxT > 0.5) warm.push(`the summit goes above freezing (about ${fmtT(F.maxT)} around ${dow(F.maxTt.slice(0,10))} ${hl(+F.maxTt.slice(11,13))})`);
  if(F.rainH) warm.push(`about ${F.rainH} hours of rain at the summit`);
  else if(F.rainBaseH) warm.push(`about ${F.rainBaseH} hours of rain at the trailhead`);
  if(F.maxSL > 0) warm.push(Math.abs(F.maxSL-F.minSL) < 60 ? `snow level near ${fmtEl(F.maxSL)}` : `snow level between ${fmtEl(F.minSL)} and ${fmtEl(F.maxSL)}`);
  if(warm.length) facts.push(`<b>Next 48 hours:</b> ${warm.join("; ")}.`);
  if(F.sunny.length >= 3 && F.maxT > -3) facts.push(`<b>Sun:</b> mostly clear ${hl(F.sunny[0].h)}–${hl(F.sunny[F.sunny.length-1].h+1)} on ${dow(F.day)}; sun warms east, south and west-facing snow through the day.`);
  const tour = [];
  if(F.st?.rise && F.st?.set) tour.push(`Daylight ${clock(F.st.rise)}–${clock(F.st.set)}`);
  if(F.noon) tour.push(`summit at noon ${fmtT(F.noon.c.Te)}${isNum(F.chillNoon) && F.chillNoon < F.noon.c.Te-2? `, feels like ${fmtT(F.chillNoon)} in the wind` : ""}`);
  if(F.flat.length) tour.push(`snow and thick cloud ${hl(F.flat[0].h)}–${hl(F.flat[F.flat.length-1].h+1)} (poor visibility)`);
  if(F.gain > 300) tour.push(`${Math.round(F.gain).toLocaleString()} ft from ${info?.from ? esc(info.from) : "the base"} to the summit, often about ${Math.max(1, Math.round(F.gain/1000*2)/2)} h at a steady 1,000 ft an hour`);
  card.innerHTML = `<div class="card-h"><h2>Backcountry</h2><button class="link" id="bcWhy" style="padding:0">Read first</button></div>
    <p class="bc-alert"><b>${ico(ICONS.warn)} Avalanche danger is serious.</b> Snowline makes no recommendations and cannot tell you whether a slope is safe. Read the avalanche center's forecast and make your own decisions. You are responsible for them.</p>
    <div class="grp" style="margin-top:12px">Avalanche forecast (from the avalanche center)</div>${avy}
    <div class="grp">Recent field observations · last 14 days</div>${avyObsHTML()}
    <div class="grp">Weather that affects the snowpack</div>
    ${facts.length? `<ul class="bc-list">${facts.map(f=>`<li>${f}</li>`).join("")}</ul>` : `<p class="muted">Waiting for the forecast…</p>`}
    <p class="muted" style="font-size:12px;margin:8px 0 0">Model estimates for the summit (${fmtEl(L0.top/FT)}), not observations. Wind-loading notes describe where wind moves snow, not where avalanches will or won't happen.</p>
    <div class="grp">Your day · ${dayLabel(F.day)}</div>
    <p style="margin:4px 0 12px;line-height:1.5">${tour.join(" · ")}.</p>
    ${/^Mt\. Bachelor/.test(L0.name)? `<a class="bc-up" href="https://www.mtbachelor.com/the-mountain/resort-policies-safety/uphill-travel/" target="_blank" rel="noopener"><span><b>Skinning up Bachelor?</b><small>Free Uphill & Common Corridor Pass + armband · designated routes only</small></span><em>Routes ›</em></a>` : ""}
    <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" id="bcMap">${ico(ICONS.map)} Slope angle & wind-loading map</button></div>`;
  $("#bcWhy").onclick = () => bcAcknowledge(true);
  $("#bcMap").onclick = () => { ["lySlope","lyWind","lyAvy"].forEach(id=>document.querySelector(`#mapLayers [data-l="${id}"]`)?.classList.add("on")); mgSync("ter"); location.hash = "maps"; setTimeout(()=>{ if(bigMap){ bigMap.setView([L0.lat, L0.lon], 13); applyLayers(); } }, 400); };
  const more = $("#bcAvyMore"); if(more) more.onclick = () => { const dd = document.querySelector('details[data-sec="avy"]'); if(dd){ dd.open = true; dd.scrollIntoView({behavior:"smooth", block:"start"}); } };
}

/* ---------- Backcountry map layers (computed from open terrain tiles) ---------- */
const SLOPE_COLORS = [[27,30,[248,231,28]],[30,32,[247,165,35]],[32,35,[239,108,0]],[35,45,[229,57,53]],[45,50,[142,36,170]],[50,90,[40,40,40]]];
const SLOPE_GENTLE = [[5,15,[134,239,172]],[15,22,[74,222,128]],[22,27,[190,242,100]]];   // "All slopes": gentle terrain too
const slopeAll = () => !!store.get("slopeAll", 0), slopeBands = () => slopeAll()? [...SLOPE_GENTLE, ...SLOPE_COLORS] : SLOPE_COLORS;
const AWS_DEM = (z,x,y) => `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`;
const USGS_DEM = "https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage";
function paintDem(tile, H, z, ty, paint){
  const n = 2**z, latRad = Math.atan(Math.sinh(Math.PI*(1-2*(ty+.5)/n))), px = 40075016.686*Math.cos(latRad)/(256*n);
  const ctx = tile.getContext("2d"), out = ctx.createImageData(256,256), o = out.data;
  for(let y=0;y<256;y++) for(let x=0;x<256;x++){   // edges use one-sided differences, so tiles meet without seams
    const i=y*256+x, xm=x?i-1:i, xp=x<255?i+1:i, ym=y?i-256:i, yp=y<255?i+256:i;
    const dzdx=(H[xp]-H[xm])/((xp-xm)*px), dzdn=-(H[yp]-H[ym])/(((yp-ym)/256)*px);
    const slope = Math.atan(Math.hypot(dzdx,dzdn))*180/Math.PI, aspect = (Math.atan2(-dzdx,-dzdn)*180/Math.PI+360)%360;
    const c = paint(slope, aspect); if(c){ o[i*4]=c[0]; o[i*4+1]=c[1]; o[i*4+2]=c[2]; o[i*4+3]=c[3]; }
  }
  ctx.putImageData(out,0,0);
}
// USGS 3DEP heights for one tile (lidar, up to 1 m, where flown). Slow (~10 s) the first time, so tiles show the standard
// 10 m shading at once and sharpen when this arrives; saved on the phone afterwards. null if anything looks wrong.
async function usgsHeights(z, x, y){
  const R = 20037508.342789244, span = 2*R/2**z, x0 = -R + x*span, y1 = R - y*span;
  const url = `${USGS_DEM}?bbox=${[x0, y1-span, x0+span, y1].map(v=>v.toFixed(2)).join(",")}&bboxSR=3857&imageSR=3857&size=256,256&format=bsq&pixelType=F32&noData=-99999&interpolation=RSP_BilinearInterpolation&f=image`;
  let buf = null, cache = null;
  try{ cache = await caches.open("sl-dem"); const hit = await cache.match(url); if(hit) buf = await hit.arrayBuffer(); }catch(e){}
  if(!buf){ try{ const r = await fetch(url, {signal: AbortSignal.timeout(25000)}); if(!r.ok) return null; buf = await r.arrayBuffer(); }catch(e){ return null; } }
  if(buf.byteLength < 65536*4) return null;
  const H = new Float32Array(65536), dv = new DataView(buf); let good = 0;
  for(let i=0;i<65536;i++){ const v = dv.getFloat32(i*4, true); H[i] = v; if(i % 97 === 0 && v > -500 && v < 9000 && (v === 0 || Math.abs(v) > 1e-3)) good++; }
  if(good / Math.ceil(65536/97) < 0.95) return null;   // no lidar here / no data: keep the standard tile
  try{ cache?.put(url, new Response(buf, {headers:{"content-type":"application/octet-stream"}})); }catch(e){}
  return H;
}
function demTile(coords, paint){
  const tile = document.createElement("canvas"); tile.width = tile.height = 256;
  const img = new Image(); img.crossOrigin = "anonymous";
  const z = coords.z, d = z > 15? 2**(z-15) : 1, crop = d > 1? [(coords.x % d)*256/d, (coords.y % d)*256/d, 256/d] : null;   // the standard tiles stop at 15
  img.onload = () => { try{
      const cx = document.createElement("canvas"); cx.width=cx.height=256; const g=cx.getContext("2d"); g.imageSmoothingEnabled = true; crop? g.drawImage(img, crop[0], crop[1], crop[2], crop[2], 0, 0, 256, 256) : g.drawImage(img,0,0);
      const src = g.getImageData(0,0,256,256).data, H = new Float32Array(65536);
      for(let i=0;i<65536;i++){ H[i] = src[i*4]*256 + src[i*4+1] + src[i*4+2]/256 - 32768; }
      paintDem(tile, H, z, coords.y, paint);
    }catch(e){} tile._done(null, tile);
    if(z >= 15) usgsHeights(z, coords.x, coords.y).then(H => { if(H && tile.isConnected !== false) paintDem(tile, H, z, coords.y, paint); });   // sharpen up close
  };
  img.onerror = () => tile._done(null, tile);
  img.src = d > 1? AWS_DEM(15, Math.floor(coords.x/d), Math.floor(coords.y/d)) : AWS_DEM(z, coords.x, coords.y);
  return tile;
}
function makeDemLayer(paint){
  const Layer = L.GridLayer.extend({ createTile(coords, done){ const t = demTile(coords, paint); t._done = done; return t; } });
  return new Layer({minZoom:11, maxNativeZoom:16, maxZoom:16, opacity:.62, attribution:"Terrain: USGS 3DEP, Mapzen/AWS terrain tiles"});
}
let slopeLayer, windLayer;
function windLoadInfo(){
  const ctx = S.ctx; if(!ctx) return null; const {C} = ctx; let u=0, v=0, sp=0, n=0, snow=0;
  for(let i=Math.max(0,C.nowIdx-24); i<Math.min(C.time.length, C.nowIdx+12); i++){ const c=C.cons[i]; if(!c || !isNum(c.WD)) continue; const w = Math.max(c.RW||0, c.W||0);
    u += Math.sin(c.WD*Math.PI/180)*w; v += Math.cos(c.WD*Math.PI/180)*w; sp += w; n++; if(i<C.nowIdx+12) snow += c.snow; }
  if(!n) return null; const from = (Math.atan2(u,v)*180/Math.PI+360)%360;
  return { from, lee:(from+180)%360, speed: sp/n, snow, strength: Math.min(1, (sp/n)/55) * (snow>=2? 1 : 0.6) };
}
function applyBackcountry(){
  const on = id => !!document.querySelector(`#mapLayers [data-l="${id}"]`)?.classList.contains("on");
  if(on("lySlope")){ if(!slopeLayer){ const B = slopeBands(); slopeLayer = makeDemLayer((s)=>{ for(const [a,b,c] of B) if(s>=a && s<b) return [...c, a < 27? 140 : 190]; return null; }); } slopeLayer.addTo(bigMap); } else if(slopeLayer) slopeLayer.remove();
  if(on("lyAspect")){ if(!aspectLayer) aspectLayer = makeDemLayer(aspectPaint); aspectLayer.addTo(bigMap); } else if(aspectLayer) aspectLayer.remove();
  const wi = windLoadInfo();
  if(on("lyWind") && wi){ if(windLayer) windLayer.remove();
    windLayer = makeDemLayer((s,a)=>{ if(s<25) return null; let d=Math.abs(a-wi.lee); d=Math.min(d,360-d); if(d>60) return null; const k=(1-d/60)*wi.strength; return [180,140,255, Math.round(60+170*k)]; }).addTo(bigMap); }
  else if(windLayer){ windLayer.remove(); windLayer=null; }
  renderMapKey(); const leg = $("#bcLegend"); if(leg && false){
    leg.innerHTML = (on("lySlope")? `<span><b>Slope</b></span>${SLOPE_COLORS.map(([a,b,c])=>`<span><i class="dot" style="background:rgb(${c})"></i>${a}${b<90?"–"+b:"+"}°</span>`).join("")}` : "") +
      (on("lyWind") && wi? `<span style="flex-basis:100%"><i class="dot" style="background:${tk("quality-epic")}"></i> Wind-loaded: <b>${compass(wi.lee)}</b>-facing slopes ≥25° (wind from ${compass(wi.from)}, ~${fmtWind(wi.speed)} ${windU()}${wi.snow>=1? `, ${fmtSnow(wi.snow)} new snow`:""})</span>` : "") +
      (on("lyAspect")? `<span style="flex-basis:100%"><b>Aspect</b> (slopes ≥12°, bolder ≥30°)</span>${ASPECT_COLORS.map(([n,c])=>`<span><i class="dot" style="background:rgb(${c})"></i>${n}</span>`).join("")}` : "") +
      ((on("lySlope")||on("lyWind")||on("lyAspect")) && bigMap.getZoom()<11? `<span style="color:var(--warn)">Zoom in to see terrain layers</span>`:"");
  }
}

/* ---------- Push notifications ---------- */
const VAPID_PUBLIC = "BFz0cUE1bJC-y37oqE6QIlgGZtlqjZQcqMy2CPcpfI39ftQ5hfIZHmEZcLSh4etQv5DgWWkwnWE44IIn4Gi3-Y4";
const b64u = s => { const p='='.repeat((4-s.length%4)%4); const r=atob((s+p).replace(/-/g,'+').replace(/_/g,'/')); return Uint8Array.from([...r].map(c=>c.charCodeAt(0))); };
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent), standalone = navigator.standalone || matchMedia("(display-mode: standalone)").matches;
async function pushSub(){ if(!("serviceWorker" in navigator)) return null; const reg = await navigator.serviceWorker.ready; return reg.pushManager.getSubscription(); }
/* ================= FEATURES v5 ================= */
const NORDIC_SPOTS = { "Meissner Nordic (Bend), OR": {thr:14, label:"Meissner grooming", snopark:true}, "Elk Lake Resort (Nordic), OR": {thr:14, label:"Elk Lake grooming"}, "Mt. Bachelor Nordic Center, OR": {thr:18, label:"Bachelor Nordic trails"}, "Methow Valley Trails, WA": {thr:12, label:"Methow trail grooming"}, "Birkie Trail (Cable, WI)": {thr:8, label:"Birkie trail grooming"} };
const OREGON = n => /,\s*OR\)?$/.test(n) || /\(.*,\s*OR\)/.test(n);

/* ---------- Trail-opening predictor ---------- */
function openingOutlook(){
  if(isAlp() || !S.ctx) return null;
  const L0 = S.loc, cfg = NORDIC_SPOTS[L0.name] || (/Nordic|Trails|XC|Sno-?Park/i.test(L0.name)? {thr:12, label:"Trail grooming"} : null);
  const PO = plotObs(), ob = PO && isNum(PO.depth)? {...PO, name: "Bachelor's snow plot"} : nearObs(); if(!cfg || !ob || !isNum(ob.depth)) return null;
  const C2 = S.ctx.Cbase || (S.ctx.Cbase = liveAdj(computeAt(L0.base/FT), L0.name));
  let depth = ob.depth; const proj = [depth]; let hit = depth >= cfg.thr ? 0 : null;
  for(let k=0;k<Math.min(15,C2.days.length);k++){
    const cd = C2.consDays[k]; const fresh = cd.day+cd.night; const tmax = isNum(cd.tmaxD)? cd.tmaxD : (cd.tmax>-90? cd.tmax : 0);
    depth = Math.max(0, depth + 0.5*fresh - (tmax>0? tmax*0.35 : 0)); proj.push(depth);
    if(hit==null && depth >= cfg.thr) hit = k+1;
  }
  return { cfg, ob, now: ob.depth, proj, hit, date: hit!=null && hit>0 ? C2.days[hit-1] : null, need: Math.max(0, cfg.thr - ob.depth) };
}
function renderOpening(){
  const el = $("#openCard"); if(!el) return;
  if(openingAhead(extrasFor(S.loc).report?.resort) && S.loc.name==="Mt. Bachelor Nordic Center, OR"){ el.remove(); return; }   // the resort has posted its own date (shown with grooming); don't second-guess it
  // only before opening day: gone once the area reports open trails or lifts, or there's already enough snow to groom
  const X = extrasFor(S.loc), Gn = X.groom?.nordic, R0 = X.report?.resort;
  if((Gn?.open||0) > 0 || (Gn?.groomed||0) > 0 || R0?.status === "Open" || (X.groom?.lifts||[]).some(l => l.status === "open")){ el.remove(); return; }
  const o = openingOutlook(); if(!o || o.hit===0){ el.remove(); return; }
  const W=300,H=70, mx=Math.max(o.cfg.thr*1.3, ...o.proj); const x=i=>i*W/(o.proj.length-1), y=v=>H-6-(v/mx)*(H-12);
  const svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}"><line x1="0" x2="${W}" y1="${y(o.cfg.thr)}" y2="${y(o.cfg.thr)}" stroke="${tk("quality-good")}" stroke-dasharray="5 4"/><text x="${W-2}" y="${y(o.cfg.thr)-4}" fill="${tk("quality-good")}" font-size="10" text-anchor="end">groomable ~${fmtSnow(o.cfg.thr,0)}</text><polyline fill="none" stroke="${tk("glacier")}" stroke-width="2.5" points="${o.proj.map((v,i)=>`${x(i)},${y(v)}`).join(" ")}"/>${o.hit? `<circle cx="${x(o.hit)}" cy="${y(o.proj[o.hit])}" r="4" fill="${tk("quality-good")}"/>`:""}</svg>`;
  const headline = o.hit===0 ? `Deep enough to groom` : o.hit? `~${dow(o.date)} ${md(o.date)}` : `Not in the next 2 weeks`;
  const sub = o.hit===0 ? `${fmtSnow(o.now,0)} on the ground, above the ~${fmtSnow(o.cfg.thr,0)} groomers usually need.` : o.hit? `Projected depth reaches ~${fmtSnow(o.cfg.thr,0)}, enough for grooming, in about ${o.hit} day${o.hit>1?"s":""}.` : `Needs about ${fmtSnow(o.need,0)} more settled snow; the forecast doesn't get there yet.`;
  el.innerHTML = `<div class="card-h"><h2>Trail opening outlook</h2><span class="muted">${o.cfg.label}</span></div>
    <div class="num" style="font-size:26px;color:${o.hit===0?tk("quality-good"):o.hit?"var(--ice)":"var(--mute)"}">${headline}</div><div class="muted" style="margin:2px 0 8px">${sub}</div>${svg}
    <div class="muted" style="margin-top:8px">${(R=>openingAhead(R) && closedOn(todayStr())? `<b>Official opening: ${esc(R.opening.replace(/ 0(\d)/," $1"))}.</b> ` : "")(extrasFor(S.loc).report?.resort)}${o.ob.name}${/snow plot/.test(o.ob.name)? "" : " SNOTEL"} + forecast</div>`;
}

/* ---------- After-work planner + cold exposure ---------- */
function sunTimes(dateStr){
  const L0=S.loc, off=S.data.offset*1000, mid=Date.parse(dateStr+"T00:00:00Z")-off; let rise=null,set=null,dusk=null,prev=null;
  for(let m=240;m<=1320;m+=2){ const t=new Date(mid+m*60e3); const el=sunPos(t,L0.lat,L0.lon).elev*180/Math.PI;
    if(prev!=null){ if(prev<-0.833 && el>=-0.833) rise=t; if(prev>=-0.833 && el<-0.833) set=t; if(prev>=-6 && el<-6) dusk=t; } prev=el; }
  return {rise,set,dusk};
}
const clock = t => t? new Date(t.getTime()+S.data.offset*1000).toISOString().slice(11,16).replace(/^0/,"").replace(/^(\d+):(\d\d)$/,(m,h,mm)=>`${(+h%12)||12}:${mm}${+h<12?"a":"p"}`) : "—";
function renderAfterWork(C, SIM){
  const el = $("#workCard"); if(!el) return;
  const nk = Date.now(); let d = todayStr(); let st = sunTimes(d);
  if(st.dusk && nk > st.dusk.getTime()-30*60e3){ d = dateAdd(d,1); st = sunTimes(d); }
  if(!st.set){ el.remove(); return; }
  const light = st.rise && st.set ? (st.set-st.rise)/60e3 : null;
  const duskH = +new Date(st.dusk.getTime()+S.data.offset*1000).toISOString().slice(11,13);
  let best=null; for(let h=7; h<duskH; h++){ const x=at(C,SIM,d,h); if(!x || x.i < C.nowIdx || !x.sim) continue; const sc=scoreOf(x.sim); if(!best || sc>best.sc+0.05) best={h,sc,sim:x.sim,c:x.c}; }
  const late = at(C,SIM,d,Math.max(15,duskH-1)); const isToday = d===todayStr();
  const headlamp = new Date(st.dusk.getTime()-15*60e3);
  el.innerHTML = `<div class="card-h"><h2>${isToday? "After-work ski" : "Tomorrow's light"}</h2><span class="muted">${light? Math.floor(light/60)+"h "+Math.round(light%60)+"m daylight" : ""}</span></div>
    <div class="kv k3">
      <div><div class="l">Sunset</div><div class="v num">${clock(st.set)}</div></div>
      <div><div class="l">Last light</div><div class="v num">${clock(st.dusk)}</div></div>
      <div><div class="l">Headlamp by</div><div class="v num" style="color:var(--warn)">${clock(headlamp)}</div></div>
      ${best? `<div class="full"><div class="l">Likely best hour ${isToday? "left today" : "tomorrow"}</div><div class="v"><b>${hl(best.h)}–${hl(best.h+1)}</b> · ${fmtT(best.c.Te)}</div></div>`:""}
      ${late?.sim? `<div class="full"><div class="l">At ${hl(Math.max(15,duskH-1))}</div><div class="v">${fmtT(late.c.Te)}, feels ${fmtT(late.sim.feels)}${late.c.Te < -0.5 && (late.sim.key==="firm")? " · back below freezing":""}</div></div>`:""}
    </div>`;
}
function coldNote(c, sim){
  if(!c || !sim || !isNum(sim.feels)) return null; const fF = sim.feels*9/5+32;
  const frost = fF<=-48? "5 min" : fF<=-35? "10 min" : fF<=-18? "30 min" : null;
  const nordic = !isAlp();
  const layer = fF>=35? "Light layers." : fF>=20? (nordic? "Light base layer and a wind shirt." : "Base layer plus a shell.") : fF>=5? (nordic? "Warm base, wind-blocking top and front, hat and gloves." : "Insulated mid layer, shell, warm gloves.") : fF>=-10? (nordic? "Insulated layers, buff, lobster mitts; cover exposed skin." : "Full winter kit, face covering, mittens.") : "Full winter kit and limit exposed skin.";
  if(fF>25 && !frost) return null;
  return `${frost? `<b style="color:${tk("signal-warn")}">Frostbite in ~${frost}</b> on exposed skin. ` : ""}${layer}${nordic && fF<20? " You'll run hot skiing hard, so start a little cold." : ""}`;
}

/* ---------- Skier trail reports ---------- */
const REP_SURF = {powder:"Powder", packed:"Packed", firm:"Firm", icy:"Icy", soft:"Soft / wet", crusty:"Crusty", slush:"Slush"};
S.reports = {}; S.favView = store.get("favView","snow");
const myReports = () => store.get("myReports", {});
async function loadReports(loc, force){ const R = S.reports[loc.name]; if(R && !force && Date.now()-R.t < 120e3) return R; try{ const r = await api(`/trail-reports?spot=${encodeURIComponent(loc.name)}`); S.reports[loc.name] = {t:Date.now(), list:r.reports||[]}; }catch(e){ S.reports[loc.name] = {t:Date.now(), list:[], err:true}; } return S.reports[loc.name]; }
const ago = t => { const m=Math.round((Date.now()-t)/60e3); return m<60? `${Math.max(1,m)}m ago` : m<48*60? `${Math.round(m/60)}h ago` : `${Math.round(m/1440)}d ago`; };
async function renderReports(){
  const el = $("#repCard"); if(!el || !S.loc) return; const L0 = S.loc;
  const title = byMode("Skier reports","Trail reports");
  el.innerHTML = `<div class="card-h"><h2>${title}</h2><button class="btn primary" id="repNew" style="min-height:36px;padding:8px 16px">+ Check in</button></div><div id="repList"><div class="muted">Loading…</div></div>`;
  $("#repNew").onclick = () => openReportSheet();
  const R = await loadReports(L0); if(S.loc!==L0) return;
  const list = (R.list||[]).filter(r=>Date.now()-r.t < 72*3600e3); const mine = myReports();
  $("#repList").innerHTML = list.length? `<div class="list">${list.slice(0,8).map(r=>`<div class="rp">
      <div class="rp-h"><b>${"★".repeat(r.rating)}<span style="color:${tk("line-strong")}">${"★".repeat(5-r.rating)}</span></b><span class="muted">${r.name? r.name+" · ":""}${ago(r.t)}</span></div>
      <div class="rp-tags"><span>${REP_SURF[r.surface]||r.surface}</span><span>${r.groomed==="yes"? "Groomed" : r.groomed==="no"? "Not groomed" : "Grooming ?"}</span><span>${MODE_NAME[r.mode]}</span></div>
      ${r.note? `<div class="rp-note">${r.note.replace(/</g,"&lt;")}</div>`:""}
      ${r.photo? `<img class="rp-img" loading="lazy" src="/api/trail-reports/photo?id=${r.id}" alt="Trail photo">`:""}
      ${mine[r.id]? `<button class="link" data-del="${r.id}" style="color:${tk("signal-danger")};font-size:13px">Delete my report</button>`:""}
    </div>`).join("")}</div>` : `<div class="muted">${R.err? "Couldn't load reports right now." : "No reports in the last 3 days."}</div>`;
  $("#repList").querySelectorAll("[data-del]").forEach(b=>b.onclick=async()=>{ const id=b.dataset.del, tok=myReports()[id]; try{ await api(`/trail-reports?spot=${encodeURIComponent(L0.name)}`, {method:"DELETE", headers:{"content-type":"application/json"}, body:JSON.stringify({id, token:tok})}); const m=myReports(); delete m[id]; store.set("myReports",m); await loadReports(L0,true); renderReports(); toast("Report deleted"); }catch(e){ toast("Couldn't delete that. Try again in a moment."); } });
}
async function shrinkPhoto(file){ const img = await new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=URL.createObjectURL(file); });
  const sc = Math.min(1, 1280/Math.max(img.width,img.height)); const cv=document.createElement("canvas"); cv.width=Math.round(img.width*sc); cv.height=Math.round(img.height*sc); cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);
  let q=.72, d=cv.toDataURL("image/jpeg",q); while(d.length>780000 && q>.35){ q-=.1; d=cv.toDataURL("image/jpeg",q); } return d; }
function openReportSheet(){
  const L0=S.loc; let rating=0, surface=null, groomed="unsure", photo=null;
  $("#repBox").innerHTML = `<div class="muted" style="margin-bottom:12px">${L0.name} · ${MODE_NAME[S.mode]} · shared publicly with other Snowline skiers</div>
    <div class="field">How did it ski?<div class="seg" id="rpRate">${[1,2,3,4,5].map(n=>`<button data-r="${n}">${"★".repeat(n)}</button>`).join("")}</div></div>
    <div class="field">Surface<div class="chips" id="rpSurf">${Object.entries(REP_SURF).map(([k,v])=>`<button data-s="${k}">${v}</button>`).join("")}</div></div>
    <div class="field">Groomed?<div class="seg" id="rpGroom"><button data-g="yes">Yes</button><button data-g="no">No</button><button data-g="unsure" class="on">Not sure</button></div></div>
    <div class="field">Note (optional)<input id="rpNote" maxlength="280" placeholder="${byMode("e.g. wind buff up top, soft groomers by 1pm","e.g. fast skate lanes, classic tracks iced up")}"></div>
    <div class="field">Name (optional)<input id="rpName" maxlength="30" value="${(store.get("repName","")||"").replace(/"/g,"")}" placeholder="First name"></div>
    <label class="btn wide" style="display:block;text-align:center;margin-bottom:12px">${ico(ICONS.camera)} <span id="rpPhotoLbl">Add a photo</span><input type="file" accept="image/*" id="rpPhoto" style="display:none"></label>
    <button class="btn primary wide" id="rpSend">Post report</button>`;
  openSheet("repSheet");
  const sel=(id,attr,cb)=>$(id).querySelectorAll("button").forEach(b=>b.onclick=()=>{ $(id).querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b)); cb(b.dataset[attr]); });
  sel("#rpRate","r",v=>rating=+v); sel("#rpSurf","s",v=>surface=v); sel("#rpGroom","g",v=>groomed=v);
  $("#rpPhoto").onchange = async e => { const f=e.target.files[0]; if(!f) return; $("#rpPhotoLbl").textContent="Processing…"; try{ photo = await shrinkPhoto(f); $("#rpPhotoLbl").textContent="Photo added ✓"; }catch(err){ photo=null; $("#rpPhotoLbl").textContent="Couldn't read that photo"; } };
  $("#rpSend").onclick = async () => { if(!rating || !surface){ toast("Add a rating and the surface"); return; }
    $("#rpSend").disabled=true; $("#rpSend").textContent="Posting…"; const name=$("#rpName").value.trim(); store.set("repName", name);
    try{ const r = await api(`/trail-reports?spot=${encodeURIComponent(L0.name)}`, {method:"POST", headers:{"content-type":"application/json"}, body: JSON.stringify({rating, surface, groomed, mode:S.mode, note:$("#rpNote").value, name, photo})});
      const m=myReports(); m[r.report.id]=r.token; store.set("myReports",m); closeSheet("repSheet"); toast("Thanks! Report posted"); await loadReports(L0,true); renderReports();
    }catch(e){ $("#rpSend").disabled=false; $("#rpSend").textContent="Post report"; toast(e.body?.error || "Couldn't post right now"); } };
}

/* ---------- Road & sno-park ---------- */
/* ---------- The drive up: the road from Bend as a climbing line, with the snow or freezing level across it,
   ODOT's measured road temperatures and the road cams where they sit. Snow level is Snowline's forecast (an estimate). */
const DRIVE_SPOTS = ["Mt. Bachelor, OR", "Mt. Bachelor Nordic Center, OR", "Meissner Nordic (Bend), OR"];
function driveLevel(P, sts){
  const C = S.ctx?.C; if(!C?.cons) return null; const i = C.nowIdx, c = C.cons[i];
  const wet = C.cons.slice(i, i+6).some(x => x && x.P >= 0.2);
  // Freezing level now: from ODOT's measured road temperatures when there are any (temperature falls ~6.5 °C per km of climb),
  // otherwise from the forecast. Snow level sits ~300 m below it.
  const near = (lat, lon) => { let bd = 1e9, e = null; (P?.pts||[]).forEach(p=>{ const d = km(lat, lon, p[2], p[3]); if(d < bd){ bd = d; e = p[1]; } }); return bd <= 2.5? e : null; };
  const meas = (sts||[]).filter(x=>isNum(x.tempC) && isNum(x.lat)).map(x=>{ const e = near(x.lat, x.lon); return e==null? null : e + x.tempC/LAPSE; }).filter(isNum);
  const fl = meas.length? meas.reduce((a,b)=>a+b,0)/meas.length : c && isNum(c.sl)? c.sl + 300 : null; if(fl==null) return null;
  return wet? {m: fl - 300, kind: "snow", src: meas.length? "road" : "fc"} : {m: fl, kind: "frz", src: meas.length? "road" : "fc"};
}
function roadProfileHTML(P, sts, rc){
  const W = 340, H = 150, T = 22, B = 22, pts = P.pts, n = pts.length, D = pts[n-1][0];
  const mi = imp(), dist = k => mi? k*0.621371 : k, du = mi? "mi" : "km";
  const els = pts.map(p=>p[1]), lo0 = Math.min(...els), hi0 = Math.max(...els), padE = (hi0-lo0)*.12 || 50, lo = lo0 - padE, hi = hi0 + padE;
  const X = k => k/D*W, Y = m => T + (1 - (m-lo)/(hi-lo))*(H-T-B);
  const road = pts.map(p=>`${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(" L");
  const lv = driveLevel(P, sts), lvY = lv? Y(lv.m) : null, inR = lv && lv.m > lo0 && lv.m < hi0;
  const near = (lat, lon, maxKm) => { let b = -1, bd = 1e9; pts.forEach((p,i)=>{ const d = km(lat, lon, p[2], p[3]); if(d < bd){ bd = d; b = i; } }); return bd <= maxKm? b : -1; };
  const stDots = (sts||[]).filter(x=>isNum(x.lat) && isNum(x.tempC)).map(x=>({x, i: near(x.lat, x.lon, 2.5)})).filter(o=>o.i>=0);
  const camPins = (rc||[]).map((c,k)=>({c, k, i: isNum(c.lat)? near(c.lat, c.lon, 0.8) : -1})).filter(o=>o.i>=0);
  const climb = fmtEl(hi0 - lo0 < 0? 0 : pts[n-1][1] - pts[0][1]);
  const lvTxt = !lv? "" : lv.kind==="snow"
    ? (inR? `Snow level ~${fmtEl(lv.m)}` : lv.m <= lo0? "Snow level below town: snow the whole way" : "Snow level above the road: rain if anything")
    : (inR? `Freezing ~${fmtEl(lv.m)}: icy above` : lv.m <= lo0? "Below freezing the whole way" : "Above freezing the whole way");
  const svg = `<svg class="dv-s" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Road elevation from ${esc(P.from)} to ${esc(P.to)}">
    <defs><linearGradient id="dvG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tk("glacier")}" stop-opacity=".28"/><stop offset="1" stop-color="${tk("glacier")}" stop-opacity="0"/></linearGradient>
      ${lv? `<clipPath id="dvC"><rect x="0" y="0" width="${W}" height="${Math.max(0, Math.min(H, lvY)).toFixed(1)}"/></clipPath>` : ""}</defs>
    <path d="M${road} L${W},${H-B+8} L0,${H-B+8}Z" fill="url(#dvG)"/>
    <path d="M${road}" fill="none" stroke="${tk("text-2")}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${lv? `<path d="M${road}" fill="none" stroke="${lv.kind==="snow"? tk("precip-snow") : tk("glacier")}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" clip-path="url(#dvC)"/>` : ""}
    ${inR? `<line x1="0" x2="${W}" y1="${lvY.toFixed(1)}" y2="${lvY.toFixed(1)}" stroke="${lv.kind==="snow"? tk("precip-snow") : tk("glacier")}" stroke-width="1" stroke-dasharray="4 4" opacity=".8"/>` : ""}
    ${stDots.map(o=>{ const p = pts[o.i], x = X(p[0]), y = Y(p[1]); return `<g><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${tk("surface-100")}" stroke="${tk("text")}" stroke-width="2"/><text x="${x.toFixed(1)}" y="${(y-9).toFixed(1)}" text-anchor="middle" class="dv-tt">${fmtT(o.x.tempC)}</text></g>`; }).join("")}
    ${camPins.map(o=>{ const p = pts[o.i], x = X(p[0]), y = Y(p[1]) + 14; return `<g class="dv-cam" data-cvi="${o.k}" role="button" aria-label="Road cam: ${esc(o.c.name)}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="${tk("surface-200")}" stroke="${tk("line-strong")}"/><path transform="translate(${(x-5).toFixed(1)},${(y-4).toFixed(1)}) scale(.42)" d="M2 6h4l2-3h8l2 3h4v14H2z M12 9a4 4 0 1 0 0 8a4 4 0 0 0 0-8" fill="none" stroke="${tk("text")}" stroke-width="2.4"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="20" fill="transparent"/></g>`; }).join("")}
    <circle cx="0" cy="${Y(pts[0][1]).toFixed(1)}" r="4" fill="${tk("text")}"/><circle cx="${W}" cy="${Y(pts[n-1][1]).toFixed(1)}" r="4" fill="${tk("text")}"/>
    <text x="2" y="${H-6}" class="dv-l">${esc(P.from)} · ${fmtEl(pts[0][1])}</text><text x="${W-2}" y="12" text-anchor="end" class="dv-l">${esc(P.to)} · ${fmtEl(pts[n-1][1])}</text>
    <line class="dv-cur" x1="0" x2="0" y1="${T-6}" y2="${H-B+8}" stroke="${tk("text")}" stroke-width="1" opacity="0"/><circle class="dv-dot" r="5" cx="0" cy="0" fill="${tk("text")}" opacity="0"/>
  </svg>`;
  const notes = (sts||[]).filter(x=>x.restriction || x.comments).slice(0,2).map(x=>`<div class="dv-c">${x.restriction? ico(ICONS.warn) : ico(ICONS.road)}<span>${x.restriction? `<b>${esc(x.restriction)}</b>${x.comments? " · " : ""}` : ""}${esc(x.comments||"")}<small>${esc(String(x.name||"").toLowerCase())}, ODOT</small></span></div>`).join("");
  return `<div class="dv" data-cvl="${encodeURIComponent(JSON.stringify(rc.map(c=>({name:c.name, img:c.img, page:c.page, src:c.src, route:c.route, mi:c.mi}))))}">
    <div class="dv-h"><b>${esc(P.from)} → ${esc(P.to)}</b><span>${Math.round(dist(D))} ${du} · climbs ${climb}</span></div>
    <div class="dv-r" aria-live="polite">${lvTxt? `<span class="dv-k ${lv.kind}"></span>${lvTxt} <small>· ${lv.src==="road"? "from road temps" : "forecast"}</small>` : "Drag along the road for any point"}</div>
    <div class="dv-w">${svg}</div>${notes}
    <div class="muted dv-f">${stDots.length? "Road temps: ODOT. " : ""}${lv? (lv.kind==="snow"? "Snow level" : "Freezing level") + " is an estimate." : ""}</div>
  </div>`;
}
function wireDrive(el, P, sts){
  const svg = el.querySelector(".dv-s"), out = el.querySelector(".dv-r"); if(!svg || !out || !P) return;
  const pts = P.pts, n = pts.length, D = pts[n-1][0], W = 340, H = 150, T = 22, B = 22;
  const els = pts.map(p=>p[1]), lo0 = Math.min(...els), hi0 = Math.max(...els), padE = (hi0-lo0)*.12 || 50, lo = lo0 - padE, hi = hi0 + padE;
  const Y = m => T + (1 - (m-lo)/(hi-lo))*(H-T-B), lv = driveLevel(P, sts), mi = imp(), def = out.innerHTML;
  const cur = svg.querySelector(".dv-cur"), dot = svg.querySelector(".dv-dot");
  const at = e => { const r = svg.getBoundingClientRect(), k = Math.max(0, Math.min(1, (e.clientX - r.left)/r.width))*D; let i = 0; while(i < n-1 && pts[i+1][0] < k) i++; return pts[i]; };
  const show = e => { const p = at(e), x = p[0]/D*W, y = Y(p[1]);
    cur.setAttribute("x1", x); cur.setAttribute("x2", x); cur.setAttribute("opacity", .35); dot.setAttribute("cx", x); dot.setAttribute("cy", y); dot.setAttribute("opacity", 1);
    const d = mi? p[0]*0.621371 : p[0], side = !lv? "" : lv.kind==="snow"? (p[1] >= lv.m? " · above the snow level" : " · below the snow level") : (p[1] >= lv.m? " · below freezing" : " · above freezing");
    out.innerHTML = `<b>${mi? "Mile" : "Km"} ${d < 10? d.toFixed(1) : Math.round(d)}</b> · ${fmtEl(p[1])}${side}${lv? ` <small>· ${lv.src==="road"? "estimate" : "forecast"}</small>` : ""}`; };
  const hide = () => { cur.setAttribute("opacity", 0); dot.setAttribute("opacity", 0); out.innerHTML = def; };
  let on = false;
  svg.addEventListener("pointerdown", e => { if(e.target.closest(".dv-cam")) return; on = true; show(e); });
  svg.addEventListener("pointermove", e => { if(on || e.pointerType === "mouse") show(e); });
  const up = () => { on = false; setTimeout(hide, 1800); }; svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", () => { on = false; hide(); }); svg.addEventListener("pointerleave", e => { if(e.pointerType==="mouse") hide(); });
  svg.style.touchAction = "pan-y";
}
async function renderRoads(){
  const el = $("#roadCard"); if(!el || !S.loc) return; const L0=S.loc;
  if(!OREGON(L0.name)){ el.remove(); return; }
  const sno = (NORDIC_SPOTS[L0.name]?.snopark) ; const m = new Date().getMonth(); const season = m>=10 || m<=3;
  const wantDrive = DRIVE_SPOTS.includes(L0.name);
  const [r, P, rc] = await Promise.all([api(`/roads?spot=${encodeURIComponent(L0.name)}&lat=${L0.lat}&lon=${L0.lon}`).catch(()=>null),
    wantDrive? api(`/drive?spot=${encodeURIComponent(L0.name)}`).catch(()=>null) : null, wantDrive? loadSpotCams(L0) : []]);
  if(S.loc!==L0) return;
  const prof = P?.pts?.length > 10? P : null;
  const cams = r?.cams||[], sts = r?.stations||[], inc = r?.incidents||[];
  const tF = c => isNum(c)? fmtT(c) : "—";
  el.innerHTML = `<div class="card-h"><h2>Getting there</h2><span class="muted">${r?.route || "ODOT TripCheck"}</span></div>
    ${prof? roadProfileHTML(prof, sts, rc) : ""}
    ${sts.length && !prof? `<div class="list">${sts.map(x=>`<div class="li" style="min-height:44px;padding:8px 0;display:block"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:8px"><b style="text-transform:capitalize">${x.name.toLowerCase()}</b><span class="muted">${x.mi} mi</span></div>
        <div class="muted" style="font-size:15px">${tF(x.tempC)} at the road${isNum(x.snowIn)? ` · ${fmtSnow(x.snowIn,0)} snow beside it` : ""}${x.rate>0? " · snowing" : ""}</div>
        ${x.restriction? `<div style="color:var(--warn);font-size:15px">${ico(ICONS.warn)} ${x.restriction}</div>`:""}${x.comments? `<div style="font-size:15px">${x.comments}</div>`:""}</div>`).join("")}</div>` : ""}
    ${inc.length? `<div class="list">${inc.map(x=>`<div class="li" style="min-height:44px;padding:8px 0;display:block"><div style="font-size:15px">${ico(ICONS.road)} ${x.headline}</div><div class="muted" style="font-size:12px">${x.where} · ${x.mi} mi</div></div>`).join("")}</div>`
      : r?.configured? `<div class="muted" style="margin:8px 0">No incidents reported nearby.</div>` : ""}
    ${cams.length? `<div class="cams" data-cvl="${encodeURIComponent(JSON.stringify(cams.map(c=>({name:c.name, img:c.img, page:c.page, mi:c.mi, src:"ODOT TripCheck"}))))}">${cams.map((c,k)=>`<figure><a href="${c.page||c.img}" target="_blank" rel="noopener" data-cvi="${k}"><img loading="lazy" src="${c.img}" alt="${c.name}" onerror="this.closest('figure').remove()"></a><figcaption>${c.name} · ${c.mi} mi</figcaption></figure>`).join("")}</div><div class="muted" style="font-size:11px">ODOT TripCheck</div>`:""}
    ${sno && season? `<div class="callout" style="margin:12px 0 0">🅿️ <b>Sno-Park permit required</b> Nov 1–Apr 30 ($4 day · $9 3-day · $25 season). <a href="${r?.links?.snopark || "https://www.oregon.gov/odot/DMV/Pages/Vehicle/sno_park_permits.aspx"}" target="_blank" rel="noopener">Buy online ↗</a></div>`:""}
    <div class="row" style="gap:8px;margin-top:12px;flex-wrap:nowrap"><a class="btn" style="flex:1;text-align:center;text-decoration:none" href="https://www.tripcheck.com/" target="_blank" rel="noopener">TripCheck map ↗</a><a class="btn" style="flex:1;text-align:center;text-decoration:none" href="https://www.tripcheck.com/Pages/Chain-Law" target="_blank" rel="noopener">Chain rules ↗</a></div>`; if(prof) wireDrive(el, prof, sts);;
}

/* ---------- Wax box ---------- */
const WAX_PRESETS = [
  {name:"Cold glide (green)", type:"glide", lo:-30, hi:-10}, {name:"Mid glide (blue)", type:"glide", lo:-12, hi:-5}, {name:"Universal glide (violet)", type:"glide", lo:-6, hi:-1}, {name:"Warm glide (red/yellow)", type:"glide", lo:-2, hi:4},
  {name:"Green kick", type:"kick", lo:-30, hi:-8}, {name:"Blue kick", type:"kick", lo:-10, hi:-2}, {name:"Violet kick", type:"kick", lo:-3, hi:0}, {name:"Red kick", type:"kick", lo:-1, hi:2},
  {name:"Blue (ice) klister", type:"klister", lo:-15, hi:-1}, {name:"Universal klister", type:"klister", lo:-3, hi:4}, {name:"Red (wet) klister", type:"klister", lo:0, hi:10},
];
const waxKit = () => store.get("waxkit", []);
function fromKit(c, sim){
  const kit = waxKit(); if(!kit.length || !c || !sim) return null; const T = c.Te, log = waxLog();
  const rank = (w) => { const mid=(w.lo+w.hi)/2, inR = T>=w.lo-1 && T<=w.hi+1; const good = log.filter(x=>x.wax===w.name && x.rating>=4).length, bad = log.filter(x=>x.wax===w.name && x.rating<=2).length; return inR ? 10 - Math.abs(T-mid)/4 + good*1.5 - bad*2 : -99; };
  const best = (type) => kit.filter(w=>w.type===type).map(w=>({w, s:rank(w)})).filter(x=>x.s>-50).sort((a,b)=>b.s-a.s)[0]?.w || null;
  const needsKlister = ["firm","ice","corn","slush","soft","rain"].includes(sim.key) || T > 1;
  return { glide: best("glide"), kick: S.mode==="classic" ? (needsKlister ? (best("klister") || best("kick")) : (best("kick") || best("klister"))) : null };
}
function renderWaxBox(el){
  const kit = waxKit(); const u = v => imp()? Math.round(v*9/5+32)+"°" : v+"°";
  el.innerHTML = `${kit.length? `<div class="list">${kit.map((w,i)=>`<div class="li" style="min-height:44px"><span class="nm"><b>${w.name}</b><small>${w.type} · ${u(w.lo)} to ${u(w.hi)}</small></span><button class="link" data-rm="${i}" style="color:${tk("signal-danger")}">Remove</button></div>`).join("")}</div>` : `<div class="muted" style="margin-bottom:8px">Add the waxes you own, and Snowline picks from your box.</div>`}
    <div class="grp">Quick add</div><div class="chips" id="wkPre">${WAX_PRESETS.filter(p=>S.mode==="classic" || p.type==="glide").filter(p=>!kit.some(k=>k.name===p.name)).map((p,i)=>`<button data-p="${WAX_PRESETS.indexOf(p)}">+ ${p.name}</button>`).join("")}</div>
    <div class="grp">Add your own</div>
    <div class="field">Name (from the label)<input id="wkName" placeholder="e.g. Swix VR40"></div>
    <div class="form2"><div class="field">Type<select id="wkType"><option value="glide">Glide</option>${S.mode==="classic"? `<option value="kick">Kick</option><option value="klister">Klister</option>`:""}</select></div><div class="field">Range (${imp()?"°F":"°C"}, from label)<div class="row" style="gap:8px;flex-wrap:nowrap"><input id="wkLo" type="number" inputmode="numeric" placeholder="from" style="min-width:0"><input id="wkHi" type="number" inputmode="numeric" placeholder="to" style="min-width:0"></div></div></div>
    <button class="btn wide" id="wkAdd">Add to wax box</button>`;
  const save = k => { store.set("waxkit", k); renderWaxBox(el); };
  el.querySelectorAll("[data-rm]").forEach(b=>b.onclick=()=>{ const k=waxKit(); k.splice(+b.dataset.rm,1); save(k); });
  el.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{ const k=waxKit(); k.push({...WAX_PRESETS[+b.dataset.p]}); save(k); toast("Added to wax box"); });
  $("#wkAdd").onclick = () => { const n=$("#wkName").value.trim(); let lo=+$("#wkLo").value, hi=+$("#wkHi").value; if(!n || $("#wkLo").value==="" || $("#wkHi").value===""){ toast("Add a name and temperature range"); return; }
    if(imp()){ lo=Math.round((lo-32)*5/9); hi=Math.round((hi-32)*5/9); } if(lo>hi) [lo,hi]=[hi,lo]; const k=waxKit(); k.push({name:n, type:$("#wkType").value, lo, hi}); save(k); toast("Added to wax box"); };
}

/* ---------- Unified alerts (one rule list → banner + lock screen) ---------- */
const ALERT_WIN = {h24:"24 hr", d3:"3 days", d5:"5 days", d10:"10 days"};
function ruleLabel(r){ const sp = r.spot==="*favs"? "Any favorite" : r.spot==="*all"? "Any spot" : r.spot.replace(/,\s*[A-Z]{2}$/,""); return r.type==="overnight" ? `${sp}: ≥ ${fmtSnow(r.inches,0)} overnight` : `${sp}: ≥ ${fmtSnow(r.inches,0)} in ${ALERT_WIN[r.win||"d3"]}`; }
// Alerts should say the same number the spot's page says. When you've opened a spot in the last 6 hours, its
// full multi-model Snowline forecast is used for the window; otherwise the quick all-spots scan fills in.
function snowlineWin(name, win){ const r = store.get("fc:" + name, null), n = {d3:3, d5:5}[win];
  if(!r || !n || Date.now() - r.t > 6*3600e3 || (r.band && r.band !== store.get("alertBand","base"))) return null; let td; try{ td = todayStr(); }catch(e){ td = new Date().toLocaleDateString("en-CA"); }
  let s = 0; for(let k = 0; k < n; k++){ const v = r.d[dateAdd(td, k)]; if(v == null) return null; s += v; } return s; }
function evalAlerts(F){
  const hits = [];
  for(const r of activeRules()){
    const pool = r.spot === "*favs" ? F.rows.filter(x=>S.favs.some(f=>f.name===x.spot.name)) : r.spot === "*all" ? F.rows : F.rows.filter(x=>x.spot.name===r.spot);
    for(const x of pool){ const v = r.type==="overnight" ? x.last24 : (snowlineWin(x.spot.name, r.win||"d3") ?? x[r.win||"d3"]); const own = r.type!=="overnight" && snowlineWin(x.spot.name, r.win||"d3") != null;
      // Say where on the mountain the number is for: the quick scan reads the summit, which is usually more than mid.
      if(isNum(v) && v >= r.inches) hits.push({r, x, v, w: (r.type==="overnight"? "the last 24 hr" : ALERT_WIN[r.win||"d3"]) + (own? "" : " up top")}); }
  }
  return hits;
}
function pushSpots(){ return pinList().slice(0,6).map(x=>({name:x.name, lat:x.lat, lon:x.lon, base:x.base, top:x.top})); }   // the Big 3, then your starred spots
function pushRules(){ const all=[...S.favs, ...PRESETS]; return activeRules().map(r=>{ const sp = (r.spot.startsWith("*")? null : all.find(x=>x.name===r.spot)); return {...r, spotObj: sp? {name:sp.name, lat:sp.lat, lon:sp.lon, base:sp.base, top:sp.top} : null}; }); }
// Share Snowline's own daily forecast for your spots with the alert server (at most every 3 hours), so alerts match the app
async function pushFc(){ try{
  if(!store.get("pushOn") || Date.now() - store.get("fcSyncAt", 0) < 3*3600e3) return; const sub = await pushSub(); if(!sub) return;
  const fc = {}; for(const sp of pushSpots()){ const f = store.get("fc:" + sp.name, null); if(f?.full?.dates && Date.now() - f.t < 6*3600e3) fc[sp.name] = {t: f.t, dates: f.full.dates, vals: f.full.vals, hr: f.full.hr || null, call: f.call || null}; }
  if(!Object.keys(fc).length) return;
  const send = () => api("/push", {method:"POST", headers:{"content-type":"application/json"}, body: JSON.stringify({action:"fc", endpoint: sub.endpoint, fc})});
  // 404: this server doesn't know the subscription (made on another deploy, or cleaned up). Subscribe again, then send.
  try{ await send(); }catch(e){ if(e.status !== 404) throw e; await pushSync(); await send(); }
  store.set("fcSyncAt", Date.now());
}catch(e){} }
setTimeout(() => { try{ if(store.get("pushOn") && !store.get("alertsQuiet1")){ store.set("alertsQuiet1", 1); pushSync(); } }catch(e){} }, 4000);
async function pushSync(){ if(!store.get("pushOn")) return; try{ const sub = await pushSub(); if(sub) await api("/push", {method:"POST", headers:{"content-type":"application/json"}, body: JSON.stringify({action:"subscribe", sub, spots: pushSpots(), rules: pushRules(), prefs:{brief: store.get("brief","off"), units: S.units, watch: store.get("watch", false), health: store.get("health", false), powder: store.get("powderOn", !bachFollow()), band: store.get("alertBand","base"), nowcast: store.get("ncOn", false), eve: store.get("eveOn", false), pmorn: store.get("powOn", true), groom: store.get("groomOn", false), lock: store.get("lockOn", true)}})}); }catch(e){} }
// Follows Mt. Bachelor or Bachelor Nordic: those people get Bachelor's own alerts (powder mornings, storm locked in) as the
// recommended pair; the forecast powder alert is the recommended one for everyone else
function bachFollow(){ return (S.favs || []).some(f => /^Mt\. Bachelor/.test(f.name)) || /^Mt\. Bachelor/.test(S.loc?.name||""); }
function renderAlerts(){
  const el = $("#view-alerts"); const spots = finderSpots(); const on = store.get("pushOn", false);
  if(!alertRules().length && !store.get("alertsSeeded")){ store.set("alerts", [{spot:"*favs", type:"overnight", inches:4, win:"d3"}, {spot:"*favs", type:"forecast", inches:8, win:"d3"}]); store.set("alertsSeeded", 1); }
  const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  const sw = (id, title, sub, onv) => `<div class="al-row"><div><b>${title}</b><div class="muted">${sub}</div></div><button class="tog ${onv?"on":""}" id="${id}" role="switch" aria-checked="${onv}" aria-label="${title}"><i></i></button></div>`;
  const briefOn = store.get("brief","off") !== "off";
  const master = isIOS && !standalone ? `<div class="al-note">To get these on your lock screen, add Snowline to your Home Screen (Share → <b>Add to Home Screen</b>), open it from there, and come back here.<br><button class="link" style="font-weight:600" onclick="openInstall()">Show me how ›</button></div>`
    : !supported ? `<div class="al-note">This browser can't show lock-screen notifications. Alerts still show at the top of the Forecast tab.</div>`
    : `<div class="al-row"><div><b>Lock-screen notifications</b><div class="muted">${on? "On · every alert is optional, switch each one below" : "Off · alerts only show inside the app"}</div></div><button class="btn ${on?"":"primary"}" id="pToggle" style="flex:0 0 auto">${on? "Turn off" : "Turn on"}</button></div>`;
  if(isIOS && !standalone && !el.__iosNudge){ el.__iosNudge = 1;   // a switch tapped in Safari can't reach the lock screen: show how, once per visit
    el.addEventListener("click", e => { if(e.target.closest(".tog") && !S.iosNudged){ S.iosNudged = 1; setTimeout(() => openInstall(), 250); } }, true); }
  el.innerHTML = `<div class="vh"><h1>Alerts</h1></div>
    <div class="card al-card">${master}
      <div class="al-grp">Recommended</div>
      ${(S.favs.length? S.favs : []).some(f => /^Mt\. Bachelor/.test(f.name)) || /^Mt\. Bachelor/.test(S.loc?.name||"")? sw("powTog", "Powder mornings", "Around 7am, when Mt. Bachelor's morning report shows a real refresh", store.get("powOn", true)) + sw("lockTog", "Storm locked in", "Once per storm, when the weather models agree on 6″ or more at Mt. Bachelor", store.get("lockOn", true)) : ""}
      ${bachFollow()? "" : sw("powderTog", "Powder alert", `${fmtSnow(4,0)}+ overnight or ${fmtSnow(8,0)}+ in the next 3 days at any favorite`, store.get("powderOn", !bachFollow()))}
      <details class="al-more"><summary><b>More alerts</b><span class="muted">optional · never more than 2 a day in all</span></summary>
      ${bachFollow()? sw("powderTog", "Powder alert", `${fmtSnow(4,0)}+ overnight or ${fmtSnow(8,0)}+ in the next 3 days at any favorite`, store.get("powderOn", !bachFollow())) : ""}
      ${sw("ncTog", "Snow starting", "A heads-up about an hour before snow starts at a favorite", store.get("ncOn", false))}
      ${sw("eveTog", "Night-before call", `Around 8pm, only when ${fmtSnow(4,0)}+ will fall by morning at a favorite: set your alarm`, store.get("eveOn", false))}
      ${sw("watchTog", "Storm watch", "A heads-up when 8″+ is coming to a favorite 2–5 days out, ready to share", store.get("watch", false))}
      ${(S.favs.length? S.favs : []).some(f => f.name === "Mt. Bachelor Nordic Center, OR") || S.loc?.name === "Mt. Bachelor Nordic Center, OR"? sw("groomTog", "Freshly groomed", "Around 7am, when Bachelor Nordic's grooming report shows a fresh groom on cold, firm snow or new snow", store.get("groomOn", false)) : ""}
      ${sw("briefTog", "Morning brief", "Around 8am: overnight snow, more today, grooming and the temperature up top", briefOn)}
      ${briefOn? `<div class="seg sm" id="briefSeg" style="margin:2px 0 8px">${[["snow","Snow days"],["daily","Every day"]].map(([k,l])=>`<button data-b="${k}" class="${store.get("brief","off")===k?"on":""}">${l}</button>`).join("")}</div><button class="link" id="amPrev" style="margin:0 0 8px;min-height:44px">Preview the morning card ›</button>` : ""}
      </details>
      <div class="al-row al-band"><div><b>Check snow at</b><div class="muted">The elevation alerts and the brief use at each favorite</div></div></div>
      <div class="seg sm" id="bandAl" style="margin:0 0 8px">${[["base","Base"],["mid","Mid"],["summit","Summit"]].map(([k,l])=>`<button data-k="${k}" class="${store.get("alertBand","base")===k?"on":""}">${l}</button>`).join("")}</div>
      ${on? `<button class="link" id="pTest" style="padding-left:0;margin-top:8px">Send a test notification</button>` : ""}
      <div id="aHits"></div></div>
    <details class="sec" id="customAl"><summary><span class="ttl">Custom alerts</span><span class="sv">${alertRules().filter(r=>r.spot!=="*favs").length || "Add your own"}</span></summary><div class="sec-b">
      <div class="list" id="aList"></div>
      <div class="grp">Add an alert</div>
      <div class="field">Spot<select id="aSpot"><option value="*favs">Any favorite</option><option value="*all">Any spot</option>${spots.map(s=>`<option>${s.name}</option>`).join("")}</select></div>
      <div class="form2"><div class="field">When<select id="aType"><option value="overnight">Overnight snow</option><option value="forecast" selected>Forecast</option></select></div><div class="field">At least (${imp()?"in":"cm"})<input id="aIn" type="number" inputmode="decimal" value="${imp()?6:15}"></div></div>
      <div class="field" id="aWinF">Within<select id="aWin">${Object.entries(ALERT_WIN).map(([k,l])=>`<option value="${k}" ${k==="d3"?"selected":""}>${l}</option>`).join("")}</select></div>
      <button class="btn primary wide" id="aAdd">Add alert</button></div></details>`;
  const list = () => { const rs = alertRules();
    $("#aList").innerHTML = rs.length? rs.map((r,i)=>`<div class="li"><span class="nm"><b>${ico(r.type==="overnight"? ICONS.moon : ICONS.snow)} ${ruleLabel(r)}</b></span><button class="link" data-del="${i}" style="color:${tk("signal-danger")}">Remove</button></div>`).join("") : `<div class="muted" style="padding:8px 0">No alerts yet.</div>`;
    $("#aList").querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{ const r=alertRules(); r.splice(+b.dataset.del,1); store.set("alerts",r); list(); checkAlerts(); pushSync(); });
    if(activeRules().length) loadFinder().then(F=>{ const h=evalAlerts(F); $("#aHits").innerHTML = `<div class="grp">Matching now</div>` + (h.length? h.slice(0,6).map(x=>`<div class="li"><span class="nm"><b>✅ ${x.x.spot.name}</b><small>${fmtSnow(x.v)} in ${x.w}</small></span></div>`).join("") : `<div class="muted" style="padding:8px 0">Nothing meets your alerts yet.</div>`); }).catch(()=>{});
    else $("#aHits").innerHTML = ""; };
  list();
  $("#aType").onchange = () => { $("#aWinF").style.display = $("#aType").value==="overnight"? "none" : ""; };
  $("#aAdd").onclick = () => { const v=+$("#aIn").value; if(!(v>0)) return; const r=alertRules(); r.push({spot:$("#aSpot").value, type:$("#aType").value, inches: imp()? v : v/2.54, win:$("#aWin").value}); store.set("alerts", r); list(); checkAlerts(); pushSync(); toast("Alert added"); };
  const post = (b) => api("/push", {method:"POST", headers:{"content-type":"application/json"}, body: JSON.stringify(b)});
  const pt = $("#pToggle"); if(pt) pt.onclick = async () => {
    if(on){ try{ const sub = await pushSub(); if(sub){ await post({action:"unsubscribe", endpoint:sub.endpoint}).catch(()=>{}); await sub.unsubscribe(); } }catch(e){} store.set("pushOn", false); toast("Lock-screen alerts off"); renderAlerts(); return; }
    try{ const perm = await Notification.requestPermission(); if(perm!=="granted"){ toast("Notifications are blocked in Settings"); return; }
      const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:b64u(VAPID_PUBLIC)});
      await post({action:"subscribe", sub, spots:pushSpots(), rules:pushRules(), prefs:{brief: store.get("brief","off"), units: S.units, watch: store.get("watch", false), health: store.get("health", false), powder: store.get("powderOn", !bachFollow()), band: store.get("alertBand","base"), nowcast: store.get("ncOn", false), eve: store.get("eveOn", false), pmorn: store.get("powOn", true), groom: store.get("groomOn", false), lock: store.get("lockOn", true)}}); store.set("pushOn", true); toast("Lock-screen alerts on"); renderAlerts(); post({action:"test", endpoint: sub.endpoint}).catch(()=>{});
    }catch(e){ toast("Couldn't turn on notifications"); } };
  document.querySelectorAll("#briefSeg button").forEach(b=>b.onclick=()=>{ store.set("brief", b.dataset.b); document.querySelectorAll("#briefSeg button").forEach(x=>x.classList.toggle("on", x===b)); pushSync(); toast(b.dataset.b==="off"? "Morning brief off" : b.dataset.b==="daily"? "Morning brief every day" : "Morning brief on snow days"); });
  const flip = (id, get, set, msg) => { const b = $("#"+id); if(b) b.onclick = () => { const v = !get(); set(v); b.classList.toggle("on", v); b.setAttribute("aria-checked", v); pushSync(); toast(msg(v)); }; };
  flip("ncTog", ()=>store.get("ncOn", false), v=>store.set("ncOn", v), v=>v? "Snow-starting alerts on" : "Snow-starting alerts off");
  flip("eveTog", ()=>store.get("eveOn", false), v=>store.set("eveOn", v), v=>v? "Night-before call on" : "Night-before call off");
  flip("powTog", ()=>store.get("powOn", true), v=>store.set("powOn", v), v=>v? "Powder mornings on" : "Powder mornings off");
  flip("groomTog", ()=>store.get("groomOn", false), v=>store.set("groomOn", v), v=>v? "Groomed alerts on" : "Groomed alerts off");
  flip("lockTog", ()=>store.get("lockOn", true), v=>store.set("lockOn", v), v=>v? "Storm locked in alerts on" : "Storm locked in alerts off");
  flip("watchTog", ()=>store.get("watch", false), v=>store.set("watch", v), v=>v? "Storm watch on" : "Storm watch off");
  flip("powderTog", ()=>store.get("powderOn", !bachFollow()), v=>{ store.set("powderOn", v); if(v && !alertRules().some(r=>r.spot==="*favs")) store.set("alerts", [...alertRules(), {spot:"*favs", type:"overnight", inches:4, win:"d3"}, {spot:"*favs", type:"forecast", inches:8, win:"d3"}]); checkAlerts(); }, v=>v? "Powder alert on" : "Powder alert off");
  document.querySelectorAll("#bandAl button").forEach(b=>b.onclick=()=>{ store.set("alertBand", b.dataset.k); document.querySelectorAll("#bandAl button").forEach(x=>x.classList.toggle("on", x===b)); pushSync(); toast(`Alerts now check snow at ${b.textContent.toLowerCase()} elevation`); });
  const ap = $("#amPrev"); if(ap) ap.onclick = () => openMorning();
  const bt = $("#briefTog"); if(bt) bt.onclick = () => { store.set("brief", store.get("brief","off")==="off"? "snow" : "off"); pushSync(); renderAlerts(); toast(store.get("brief")==="off"? "Morning brief off" : "Morning brief on snow days"); };
  const tb = $("#pTest"); if(tb) tb.onclick = async () => { try{ const sub = await pushSub(); const r = await post({action:"test", endpoint:sub?.endpoint}); toast(r.ok? "Test sent" : "Test failed"); }catch(e){ toast("Test failed"); } };
}

/* ---------- Forecast vs. actual ---------- */
function renderTrack(){
  const el = $("#trackCard"); if(!el) return; const v = S.extras[S.loc?.name]?.verify;
  if(!v || (v.status!=="ok" && !(v.storms||[]).length)){ el.innerHTML = ""; return; }
  const st = (v.storms||[]).filter(x=>!x.ongoing), R = v.record, sn = v.station.name;
  const range = (a,b) => a===b? md(a) : `${md(a)}–${md(b)}`;
  const verdict = (f,o) => { if(o < 1) return {t:"—", c:"var(--mute)"}; const d = f-o; return Math.abs(d) <= Math.max(2, 0.25*o)? {t:"Close", c:tk("quality-good")} : d>0? {t:"Too high", c:tk("signal-warn")} : {t:"Too low", c:tk("signal-warn")}; };
  // 1. Snowline's own record (against the resort's own report first, where we have it)
  const RR = v.resort, rr = RR?.record, rl = (RR?.storms||[]).find(x=>x.snowline!=null && !x.ongoing);
  const resortHero = rr? `<div class="ac-hero"><div class="ac-big num">${rr.within}<small>/${rr.storms}</small></div><div><b>storms within 2″ of ${RR.name}'s report</b><br><span class="muted">Average miss ${fmtSnow(rr.avgErr)}${rl? ` · last storm: reported ${fmtSnow(rl.reported,0)}, Snowline said ${fmtSnow(rl.snowline,0)}` : ""}</span></div></div>`
    : RR? `<div class="muted" style="margin:0 0 12px;font-size:13px">Snowline is also logging ${RR.name}'s daily snow report; grades against it start with the next storm.</div>` : "";
  const rec = R && R.storms? `<div class="ac-hero"><div class="ac-big num">${R.within}<small>/${R.storms}</small></div><div><b>storms within 2″</b> (or 25% on big ones)<br><span class="muted">Average miss ${fmtSnow(R.avgErr)}${R.bias? ` · ran ${R.bias>1.08? Math.round((R.bias-1)*100)+"% high" : R.bias<0.92? Math.round((1-R.bias)*100)+"% low" : "about even"}` : ""}</span></div></div>`
    : `<div class="ac-hero"><div class="ac-big">${ico(ICONS.target,36)}</div><div><b>Snowline keeps score here</b><br><span class="muted">Every morning it saves its forecast for ${esc(sn)}, then grades it against what the gauge measures. The first grades come after the next storm.</span></div></div>`;
  // 2. who has been right, by how far ahead
  const B = v.bestByLead || {}, SL = v.scoresByLead || {};
  const leadRow = (L, lab) => { const id = B[L]; if(!id) return ""; const s = SL[L]?.[id]; return `<div class="ac-lr"><span>${lab}</span><b>${MNAME(id)}</b><span class="muted">${s? `avg miss ${imp()? (s.mae/25.4).toFixed(2)+"″" : (s.mae/10).toFixed(1)+" cm"} water` : ""}</span></div>`; };
  const leads = v.status==="ok"? `<div class="grp">Closest models here${v.basis==="last-season"? " · last winter" : " · last 90 days"}</div>${leadRow(1,"Tomorrow")}${leadRow(3,"3 days out")}${leadRow(5,"5+ days out")}` : "";
  // 3. last storm
  let last = "";
  if(st.length){ const L0 = st[0], s1 = L0.snowline?.s, vd = verdict(isNum(s1)? s1 : L0.fcstSnow, L0.obsSnow), maxV = Math.max(L0.fcstHi, L0.obsSnow, s1||0, 1);
    const bar = (val, col, lab) => `<div class="tk-row"><span class="tk-l">${lab}</span><div class="tk-bar"><i style="width:${Math.max(3,val/maxV*100)}%;background:${col}"></i></div><b class="num">${fmtSnow(val,0)}</b></div>`;
    last = `<div class="grp">Last storm · ${range(L0.start,L0.end)}<span style="float:right;color:${vd.c};text-transform:none;letter-spacing:0">${vd.t}</span></div>
      ${isNum(s1)? bar(s1, tk("quality-great"), "Snowline") : ""}${bar(L0.fcstSnow, tk("text-3"), "Models avg")}${bar(L0.obsSnow, tk("text"), "Measured")}
      ${(L0.obsSnow >= 2 || rl) && recapShareable(recapData())? `<button class="btn wide" style="margin:8px 0 4px" onclick="openRecapSheet()">Share the storm recap</button>` : ""}
      <div class="muted" style="margin:2px 0 4px;font-size:13px">Models ranged ${fmtSnow(L0.fcstLo,0)}–${fmtSnow(L0.fcstHi,0)}${L0.closest? ` · closest: <b style="color:var(--text)">${MNAME(L0.closest.id)}</b> (${fmtSnow(L0.closest.s,0)})` : ""}</div>
      ${st.length>1? `<div class="list" style="margin-top:8px">${st.slice(1,5).map(x=>{ const f = isNum(x.snowline?.s)? x.snowline.s : x.fcstSnow, w=verdict(f,x.obsSnow); return `<div class="li" style="min-height:40px"><span class="nm">${range(x.start,x.end)}</span><span class="muted" style="white-space:nowrap">${fmtSnow(f,0)} ${isNum(x.snowline?.s)? "Snowline" : "fcst"} · ${fmtSnow(x.obsSnow,0)} fell</span><b style="color:${w.c};margin-left:12px;font-size:12px;white-space:nowrap">${w.t}</b></div>`; }).join("")}</div>` : ""}`; }
  el.dataset.sv = rr? `${rr.within} of ${rr.storms} storms within 2″` : R && R.storms? `${R.within} of ${R.storms} storms within 2″` : v.status==="ok"? "Model scorecard" : "Last storms";
  el.innerHTML = `<div class="card-h"><h2>Forecast accuracy${tipI("accuracy")}</h2></div><div class="muted" style="margin:-4px 0 12px;font-size:13px">Graded at the ${esc(sn)} snow gauge, ${fmtEl(v.station.elevFt/FT)}</div>
    ${resortHero}${rr? "" : rec}${leads}${last}
    <a class="link" href="/accuracy" style="display:inline-block;margin:12px 0 0;font-weight:600">See every Central Oregon spot ›</a>
    <div class="muted" style="margin-top:12px;font-size:12px">Snowline uses this: models that have been right here get more say, separately for tomorrow and the days after, and models that run wet or dry here are corrected${v.slrFix && v.slrFix!==1? `. Snow-to-water ratio tuned to this gauge (${v.slrFix>1? "+" : ""}${Math.round((v.slrFix-1)*100)}%)` : ""}.</div>`;
}

/* ---------- Measured snow map layer ---------- */
let snotelLayer = null, snotelFor = null;
async function showSnotel(){
  if(!bigMap) return; const c = bigMap.getCenter(); const k = `${Math.round(c.lat*2)/2},${Math.round(c.lng*2)/2}`;
  if(snotelLayer && snotelFor===k){ snotelLayer.addTo(bigMap); return; }
  let j; try{ j = await api(`/snowmap?lat=${c.lat.toFixed(2)}&lon=${c.lng.toFixed(2)}`); }catch(e){ toast("Measured-snow stations didn't load. Try again in a minute."); return; }
  if(!document.querySelector('#mapLayers [data-l="lySnotel"]')?.classList.contains("on")) return;
  if(snotelLayer) snotelLayer.remove(); snotelLayer = L.layerGroup(); snotelFor = k;
  const col = d => d>=60? tk("quality-epic") : d>=36? tk("glacier") : d>=18? tk("quality-great") : d>=6? tk("quality-good") : d>0? tk("quality-fair") : tk("text-3");
  (j.stations||[]).forEach(x=>{
    const lab = x.new24>=1? `+${fmtSnow(x.new24,0)}` : fmtSnow(x.depth,0);
    const icon = L.divIcon({className:"", html:`<div class="sn-pin" style="background:${col(x.depth)}">${lab}</div>`, iconSize:null});
    L.marker([x.lat,x.lon],{icon}).bindPopup(`<b>${x.name}</b> · ${fmtEl(x.elevFt/FT)}<br>Depth <b>${fmtSnow(x.depth,0)}</b><br>New snow: ${x.new24==null?"—":fmtSnow(x.new24,0)} (24h) · ${x.new72==null?"—":fmtSnow(x.new72,0)} (72h)<br><span style="color:${tk("text-2")}">SNOTEL · ${x.updated? String(x.updated).slice(5,16).replace("-","/") : ""}</span><br><a href="#" class="sn-go" data-lat="${x.lat}" data-lon="${x.lon}" data-n="${encodeURIComponent(x.name+" SNOTEL")}" data-e="${x.elevFt}">Forecast here →</a>`).addTo(snotelLayer);
  });
  snotelLayer.addTo(bigMap);
  $("#mapStatus").innerHTML = `Measured snow at ${j.stations?.length||0} SNOTEL stations · pins show new snow in the last 24h, or depth`;
}
document.addEventListener("click", e=>{ const a=e.target.closest?.(".sn-go"); if(!a) return; e.preventDefault(); const el=+a.dataset.e; location.hash="forecast"; load({name:decodeURIComponent(a.dataset.n), lat:+a.dataset.lat, lon:+a.dataset.lon, base:el, top:el+300}); });

/* ================= FEATURES v6 ================= */
/* ---------- Resort webcam links (link out; resorts own their images) ---------- */
const CAM_LINKS = {
  "Mt. Bachelor, OR": [["Mt. Bachelor webcams","https://www.mtbachelor.com/the-mountain/webcams/"]],
  "Mt. Bachelor Nordic Center, OR": [["Mt. Bachelor webcams (incl. Nordic Center)","https://www.mtbachelor.com/the-mountain/webcams/"]],
  "Timberline, OR": [["Timberline webcams","https://www.timberlinelodge.com/conditions"]],
  "Mt. Washington Alpine, BC": [["Mt. Washington webcams","https://www.mountwashington.ca/mtn-cams.html"]],
  "Hoodoo, OR": [["Hoodoo webcams","https://www.onthesnow.com/oregon/hoodoo-ski-area/webcams"]],
  "Willamette Pass, OR": [["Willamette Pass webcams","https://www.onthesnow.com/oregon/willamette-pass/webcams"]],
  "Mt. Hood Meadows, OR": [["All Mt. Hood Meadows cams (snow stake, Cascade, Heather, Nordic)","https://www.skihood.com/mountain-report/mountain-cams"]],
  "Birkie Trail (Cable, WI)": [["Birkie live trail cams: Birkie Trailhead, OO Trailhead, Mt. Telemark, Hayward","https://www.birkie.com/trail/webcams/"]],
  "Mt. Ashland, OR": [["Mt. Ashland webcams","https://www.onthesnow.com/oregon/mount-ashland/webcams"]],
  "Crystal Mountain, WA": [["Crystal webcams","https://www.onthesnow.com/washington/crystal-mountain-wa/webcams"]],
  "Stevens Pass, WA": [["Stevens Pass webcams","https://www.onthesnow.com/washington/stevens-pass-resort/webcams"]],
  "Mt. Baker, WA": [["Mt. Baker webcams","https://www.onthesnow.com/washington/mt-baker/webcams"]],
  "Whistler Blackcomb, BC": [["Whistler webcams","https://www.onthesnow.com/british-columbia/whistler-blackcomb/webcams"]],
};
function camLinksHTML(){ const L0=S.loc; const links = CAM_LINKS[L0?.name]||[]; const road = OREGON(L0?.name||"");
  if(!links.length && !road) return "";
  return `<div class="row" style="gap:8px;margin-top:12px;flex-wrap:wrap">${links.map(([t,u])=>`<a class="btn" style="text-decoration:none" href="${u}" target="_blank" rel="noopener">${ico(ICONS.camera)} ${t} ↗</a>`).join("")}${road? `<button class="btn" id="camMapBtn">${ico(ICONS.map)} Cameras on map</button>`:""}</div>`; }
function wireCamLinks(){ const b=$("#camMapBtn"); if(b) b.onclick=()=>{ const ch=document.querySelector('#mapLayers [data-l="lyCams"]'); if(ch && !ch.classList.contains("on")) ch.classList.add("on"); mgSync("wx"); location.hash="maps"; setTimeout(()=>{ if(bigMap){ bigMap.setView([S.loc.lat,S.loc.lon],10); applyLayers(); } },350); }; }

/* ---------- Slope aspect ---------- */
const ASPECT_COLORS = [["N",[37,99,235]],["NE",[56,189,248]],["E",[52,211,153]],["SE",[250,204,21]],["S",[249,115,22]],["SW",[239,68,68]],["W",[168,85,247]],["NW",[99,102,241]]];
let aspectLayer;
function aspectPaint(s,a){ if(s<12) return null; const k=Math.round(a/45)%8; return [...ASPECT_COLORS[k][1], s>=30? 200 : 140]; }

/* ---------- Satellite (NASA GIBS GOES-West GeoColor) ---------- */
let satLayers=[], satTimer=null;
function startSat(){
  if(satTimer || !bigMap) return;
  const base = Date.now()-35*60e3; const frames=[];
  for(let k=5;k>=0;k--){ const t=new Date(base-k*10*60e3); t.setUTCMinutes(Math.floor(t.getUTCMinutes()/10)*10,0,0); frames.push(t); }
  satLayers = frames.map(t=>L.tileLayer(`https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/GOES-West_ABI_GeoColor/default/${t.toISOString().slice(0,19)}Z/GoogleMapsCompatible_Level7/{z}/{y}/{x}.jpg`, {opacity:0, maxNativeZoom:7, maxZoom:16, attribution:"Satellite: NASA GIBS / NOAA GOES-West"}).addTo(bigMap));
  let k=0; const lab=$("#satTime");
  satTimer = setInterval(()=>{ satLayers.forEach((l,i)=>l.setOpacity(i===k? .85 : 0)); if(lab) lab.textContent = "Satellite " + frames[k].toLocaleTimeString([], {hour:"numeric", minute:"2-digit"}) + (k===frames.length-1? " (latest)" : ""); k=(k+1)%frames.length; }, 800);
}
function stopSat(){ clearInterval(satTimer); satTimer=null; satLayers.forEach(l=>l.remove()); satLayers=[]; const t=$("#satTime"); if(t) t.textContent=""; }

/* ---------- Forecast radar (model precipitation, next 24h) ---------- */
let fcrLayer=null, fcrTimer=null, fcrFor=null;
async function startFcRadar(){
  if(!bigMap) return; const c=bigMap.getCenter(); const key=`${c.lat.toFixed(1)},${c.lng.toFixed(1)}`;
  if(fcrLayer && fcrFor===key){ fcrLayer.g.addTo(bigMap); if(!fcrTimer) playFc(); return; }
  stopFcRadar(true); const lab=$("#fcrTime"); if(lab) lab.textContent="Loading forecast radar…";
  const N=14, dLat=0.13, dLon=0.18, pts=[];
  for(let a=0;a<N;a++) for(let b=0;b<N;b++) pts.push([c.lat+(a-(N-1)/2)*dLat, c.lng+(b-(N-1)/2)*dLon]);
  let j; try{ j = await getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${pts.map(p=>p[0].toFixed(3)).join(",")}&longitude=${pts.map(p=>p[1].toFixed(3)).join(",")}&hourly=precipitation,temperature_2m&forecast_hours=24&timezone=auto`); }catch(e){ if(lab) lab.textContent="Forecast radar didn't load. Pull down to try again."; return; }
  if(!document.querySelector('#mapLayers [data-l="lyFcRadar"]')?.classList.contains("on")) return;
  if(!Array.isArray(j)) j=[j];
  const g=L.layerGroup(); const rects=pts.map((p,i)=>L.rectangle([[p[0]-dLat/2,p[1]-dLon/2],[p[0]+dLat/2,p[1]+dLon/2]],{stroke:false, fillOpacity:0, interactive:false}).addTo(g));
  fcrLayer={g, rects, data:j, times:j[0].hourly.time}; fcrFor=key; g.addTo(bigMap); playFc();
}
function fcColor(p,t){ if(p<0.1) return null; const snow=t<=0.5; const lv = p<0.5?0:p<1.5?1:p<3?2:3;
  return snow? ["#bfdbfe","#60a5fa","#3b82f6","#a78bfa"][lv] : ["#bbf7d0","#4ade80","#facc15","#f97316"][lv]; }
function playFc(){
  if(!fcrLayer) return; let k=0; const T=fcrLayer.times.length; const lab=$("#fcrTime");
  const step=()=>{ fcrLayer.rects.forEach((r,i)=>{ const H=fcrLayer.data[i]?.hourly; const p=H?.precipitation?.[k]??0, t=H?.temperature_2m?.[k]??5; const col=fcColor(p,t); r.setStyle(col? {fillColor:col, fillOpacity:Math.min(.75,.35+p/6)} : {fillOpacity:0}); });
    const tt=fcrLayer.times[k]; if(lab) lab.innerHTML = `Forecast radar · <b>${dow(tt.slice(0,10))} ${hl(+tt.slice(11,13))}</b> <span style="color:#60a5fa">■</span> snow <span style="color:#4ade80">■</span> rain`;
    k=(k+1)%T; };
  step(); fcrTimer=setInterval(step, 650);
}
function stopFcRadar(keep){ clearInterval(fcrTimer); fcrTimer=null; if(fcrLayer){ fcrLayer.g.remove(); if(!keep){} } const t=$("#fcrTime"); if(t && !keep) t.textContent=""; }

/* ---------- Powder finder map ---------- */
let powderLayer=null;
async function showPowder(){
  if(!bigMap) return; let F; try{ F = await loadFinder(); }catch(e){ toast("Powder Finder didn't load. Try again in a minute."); return; }
  if(!document.querySelector('#mapLayers [data-l="lyPowder"]')?.classList.contains("on")) return;
  if(powderLayer) powderLayer.remove(); powderLayer=L.layerGroup();
  const k = "d"+S.win; const mx = Math.max(1, ...F.rows.map(r=>r[k]||0));
  F.rows.forEach(r=>{ const v=r[k]||0; const sz = 26 + 26*Math.sqrt(v/mx);
    const icon=L.divIcon({className:"", html:`<div class="pw-pin" style="width:${sz}px;height:${sz}px;background:${snowColor(v)==="transparent"? tka("text-2",0.6) : snowColor(v)}">${fmtSnow(v,0)}</div>`, iconSize:null});
    L.marker([r.spot.lat, r.spot.lon], {icon}).bindPopup(`<b>${r.spot.name}</b><br>${S.win}-day snow: <b>${fmtSnow(v)}</b> at the base<br><small>${esc(finderWhy(r, k))}</small>${r.t5 > r.b5 + 1 && S.win===5? ` (${fmtSnow(r.t5,0)} up top)` : ""}<br>${(L => `Last 24 h: ${fmtSnow(L.v||0)} <small>${L.reported? "Bachelor report" : L.meas? "measured" : "model estimate"}</small>`)(last24For(r.spot.name, r.last24))}<br><a href="#" class="pw-go" data-n="${encodeURIComponent(r.spot.name)}">Open forecast →</a>`).addTo(powderLayer); });
  powderLayer.addTo(bigMap);
  const best = [...F.rows].sort((a,b)=>(b[k]||0)-(a[k]||0))[0];
  $("#mapStatus").innerHTML = best? `Most forecast snow in ${S.win} days: <b>${best.spot.name.replace(/,\s*[A-Z]{2}$/,"")}</b> · ${fmtSnow(best[k])} · ${esc(finderWhy(best, k))}` : "";
}
document.addEventListener("click", e=>{ const a=e.target.closest?.(".pw-go"); if(!a) return; e.preventDefault(); const n=decodeURIComponent(a.dataset.n); const sp=finderSpots().find(x=>x.name===n); if(sp){ location.hash="forecast"; load(sp); } });

/* ---------- ODOT cameras on the map ---------- */
let camLayer=null, camFor=null;
async function showCams(){
  if(!bigMap) return; const b=bigMap.getBounds(); const box=[b.getWest(),b.getSouth(),b.getEast(),b.getNorth()].map(v=>v.toFixed(2));
  const key=box.map(v=>Math.round(v*4)/4).join(","); if(camLayer && camFor===key){ camLayer.addTo(bigMap); return; }
  if(b.getEast()-b.getWest() > 6){ $("#mapStatus").textContent = "Zoom in to see road cameras"; return; }
  let j; try{ j = await api(`/cams?bounds=${box.join(",")}`); }catch(e){ return; }
  if(!document.querySelector('#mapLayers [data-l="lyCams"]')?.classList.contains("on")) return;
  if(camLayer){ camLayer.remove(); camLayer._off?.(); } camFor=key;
  // resort cams; one without its own coordinates (e.g. Meissner's sno-park cam) sits at its spot's location
  const seen = new Set(), rc = Object.entries(RESORT_CAMS).flatMap(([nm, cs]) => { const P = PRESETS.find(p=>p.name===nm); return (cs||[]).filter(Boolean).map(c => isNum(c.lat)? c : P? {...c, lat:P.lat, lon:P.lon} : c); })
    .filter(c=>c && isNum(c.lat) && !seen.has(c.id) && seen.add(c.id) && b.pad(.2).contains([c.lat,c.lon]));
  const all = [...rc, ...(j.cams||[])]; camLayer = camCallouts(bigMap, all);
  $("#mapStatus").textContent = `${all.length} cameras in view · tap one to see it, or a group to zoom in`;
}

/* ---------- Share a favorites list ---------- */
const b64e = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const b64d = s => decodeURIComponent(escape(atob(s.replace(/-/g,"+").replace(/_/g,"/"))));
async function shareFavs(){
  const list = S.favs.length? S.favs : []; if(!list.length){ toast("Add some favorites first"); return; }
  const url = `${location.origin}/?list=${b64e(JSON.stringify(list.slice(0,20).map(f=>[f.name, +f.lat.toFixed(4), +f.lon.toFixed(4), Math.round(f.base), Math.round(f.top)])))}`;
  try{ if(navigator.share){ await navigator.share({title:"My Snowline spots", text:`${list.length} spots I watch on Snowline`, url}); return; } }catch(e){ if(e.name==="AbortError") return; }
  try{ await navigator.clipboard.writeText(url); toast("Link copied"); }catch(e){ prompt("Copy this link", url); }
}
function checkSharedList(){
  const q=new URLSearchParams(location.search).get("list"); if(!q) return;
  let L0; try{ L0 = JSON.parse(b64d(q)).filter(x=>Array.isArray(x) && x.length===5).map(([name,lat,lon,base,top])=>({name:String(name).slice(0,80), lat:+lat, lon:+lon, base:+base, top:+top})).filter(x=>isFinite(x.lat)&&isFinite(x.lon)); }catch(e){ return; }
  history.replaceState(null,"",location.pathname+location.hash); if(!L0.length) return;
  const fresh = L0.filter(x=>!S.favs.some(f=>f.name===x.name));
  $("#miniBox").innerHTML = `<div class="muted" style="margin-bottom:12px">Someone shared ${L0.length} spot${L0.length>1?"s":""} with you.</div><div class="list">${L0.map(x=>`<div class="li" style="min-height:40px"><span class="nm"><b>${x.name}</b></span>${S.favs.some(f=>f.name===x.name)? `<span class="muted">already saved</span>`:""}</div>`).join("")}</div>
    <button class="btn primary wide" id="slAdd" style="margin-top:12px" ${fresh.length?"":"disabled"}>${fresh.length? `Add ${fresh.length} to my Favorites` : "You already have all of these"}</button>`;
  $("#miniTitle").textContent = "Shared spots"; openSheet("miniSheet");
  $("#slAdd").onclick = () => { S.favs = [...S.favs, ...fresh]; store.set("favs", S.favs); updateTop(); pushSync(); closeSheet("miniSheet"); toast(`Added ${fresh.length} spot${fresh.length>1?"s":""}`); if((location.hash||"")==="#favs") renderFavs(true); };
}

/* ---------- Sync across devices (no accounts) ---------- */
const SYNC_KEYS = ["favs","waxkit","waxlog","alerts","units","repName","myReports","mode"];
const syncCode = () => store.get("syncCode", null);
function syncPayload(){ const d={}; SYNC_KEYS.forEach(k=>{ const v=store.get(k, undefined); if(v!==undefined) d[k]=v; }); return d; }
let syncTimer=null;
function syncSoon(){ if(!syncCode()) return; clearTimeout(syncTimer); syncTimer=setTimeout(syncPush, 1500); }
async function syncPush(){ const code=syncCode(); if(!code) return; try{ const r = await api("/sync", {method:"PUT", headers:{"content-type":"application/json"}, body:JSON.stringify({code, data:syncPayload()})}); store.set("syncT", r.t); }catch(e){ if(e.status===404){ store.set("syncCode", null); } } }
function applySync(d){ SYNC_KEYS.forEach(k=>{ if(d[k]!==undefined) localStorage.setItem("snowline_"+k, JSON.stringify(d[k])); });
  S.favs = store.get("favs", []); S.units = store.get("units", S.units); S.mode = store.get("mode", S.mode); }
async function syncPull(){ const code=syncCode(); if(!code) return false; try{ const r = await api(`/sync?code=${encodeURIComponent(code)}`); if(r.t > (store.get("syncT",0)||0)){ applySync(r.data||{}); store.set("syncT", r.t); updateTop(); if(S.data) render(); if((location.hash||"")==="#favs") renderFavs(true); return true; } }catch(e){} return false; }
// any write to a synced key schedules a push
{ const _set = store.set; store.set = function(k,v){ _set.call(store,k,v); if(SYNC_KEYS.includes(k)) syncSoon(); }; }
document.addEventListener("visibilitychange", ()=>{ if(document.visibilityState==="visible") syncPull(); });
function renderSyncBox(){
  const el=$("#syncBox"); if(!el) return; const code=syncCode();
  el.innerHTML = code? `<div class="muted">This device syncs favorites, wax box, wax log, alerts and settings with code:</div>
      <div class="num" style="font-size:26px;letter-spacing:3px;margin:8px 0;color:var(--ice)">${code}</div>
      <div class="muted" style="margin-bottom:12px">Enter it on your other phone or computer under Settings → Sync. Anyone with the code can see and change these, so keep it to yourself.</div>
      <div class="row" style="gap:8px;flex-wrap:nowrap"><button class="btn" id="syCopy" style="flex:1">Copy code</button><button class="btn" id="syNow" style="flex:1">Sync now</button></div>
      <button class="link" id="syOff" style="color:${tk("signal-danger")};margin-top:8px">Stop syncing on this device</button>`
    : `<div class="muted" style="margin-bottom:12px">Keep your favorites, wax box, wax log and alerts the same on every device. No account needed.</div>
      <button class="btn primary wide" id="syNew">Create a sync code</button>
      <div class="field" style="margin-top:12px">Already have a code?<div class="row" style="gap:8px;flex-wrap:nowrap"><input id="syIn" placeholder="ABCD-1234" autocapitalize="characters" style="min-width:0;flex:1"><button class="btn" id="syJoin">Join</button></div></div>`;
  const on=(id,f)=>{ const b=$("#"+id); if(b) b.onclick=f; };
  on("syNew", async()=>{ try{ const r = await api("/sync",{method:"POST", headers:{"content-type":"application/json"}, body:JSON.stringify({data:syncPayload()})}); store.set("syncCode", r.code); store.set("syncT", r.t); renderSyncBox(); toast("Sync code created"); }catch(e){ toast("Couldn't create a code right now"); } });
  on("syJoin", async()=>{ const c=$("#syIn").value.trim().toUpperCase().replace(/[^A-Z0-9]/g,"").replace(/^(.{4})(.{4})$/,"$1-$2"); if(!/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(c)){ toast("Codes look like ABCD-1234"); return; }
    try{ const r = await api(`/sync?code=${c}`); applySync(r.data||{}); store.set("syncCode", c); store.set("syncT", r.t); renderSyncBox(); updateTop(); if(S.data) render(); toast("Synced with your other device"); }catch(e){ toast(e.status===404? "That code wasn't found" : "Couldn't sync right now"); } });
  on("syCopy", async()=>{ try{ await navigator.clipboard.writeText(code); toast("Code copied"); }catch(e){} });
  on("syNow", async()=>{ const pulled = await syncPull(); if(!pulled) await syncPush(); toast("Synced"); });
  on("syOff", ()=>{ store.set("syncCode", null); renderSyncBox(); toast("Sync off on this device"); });
}

/* ================= FEATURES v7: OpenSnow-level layouts ================= */
function km(a1,o1,a2,o2){ const R=6371, r=Math.PI/180, dA=(a2-a1)*r, dO=(o2-o1)*r; const h=Math.sin(dA/2)**2+Math.cos(a1*r)*Math.cos(a2*r)*Math.sin(dO/2)**2; return 2*R*Math.asin(Math.sqrt(h)); }
const provChip = (kind, when) => `<span class="pv pv-${kind}">${kind==="rep"? "Reported" : kind==="meas"? "Measured" : "Estimated"}</span>${when? `<span class="pv-t">${when}</span>`:""}`;

// true when the resort hasn't opened yet for day d (no lift calls or crowd guesses for those days)
/* The resort's posted opening date, only while it really is ahead: a winter date (Oct–Feb) within ~4 months, and never once
   lifts are running or the report says Open. A spring or summer date ("May 31") is another season's, not an opening. */
function openingAhead(R, loc = S.loc){
  if(!R?.opening || R.status==="Open") return null;
  if((extrasFor(loc)?.groom?.lifts||[]).some(l=>l.status==="open")) return null;
  const now = new Date(), od = new Date(`${R.opening} ${now.getFullYear()}`); if(isNaN(od)) return null;
  if(od < new Date(now.getTime()-60*864e5)) od.setFullYear(od.getFullYear()+1);
  const m = od.getMonth(); if(m >= 2 && m <= 8) return null;
  if(od < new Date(now.toDateString()) || od - now > 130*864e5) return null;
  return od;
}
function closedOn(d){ const od = openingAhead(extrasFor(S.loc)?.report?.resort); return !!od && new Date(d+"T12:00") < new Date(od.toDateString()); }
/* ---------- status pill: Open / Opening Dec 4 / Closed ---------- */
function statusPill(rep){
  const R = rep?.resort; if(!R) return "";
  // only the news: "Opening Dec 4" before the season, and "Closed" when it's closed during a normal ski day
  // (weather, power). "Open" by day and "Closed" every evening said what everyone knows, and cost a whole row.
  if(openingAhead(R)) return `<span class="st-pill st-soon"><i></i>Opening ${R.opening.replace(/ 0(\d)/," $1")}</span>`;
  const h = spotHour(); if(R.status==="Closed" && h >= 9 && h < 15) return `<span class="st-pill st-closed"><i></i>Closed today</span>`;
  return "";
}
function renderStatus(){ const el = $("#ltStatus"); if(!el || !S.loc) return; el.innerHTML = statusPill(S.extras[S.loc.name]?.report); }

/* ---------- alert bell on each spot ---------- */
function spotRules(name){ return alertRules().filter(r=>r.spot===name); }
function updateBell(){ const b=$("#bellBtn"); if(!b || !S.loc) return; b.classList.toggle("on", spotRules(S.loc.name).length>0); }
function openBell(){
  const L0 = S.loc; if(!L0) return; const known = finderSpots().some(x=>x.name===L0.name);
  const presets = [{type:"overnight", inches:4, lab:`${imp()?'4"':'10 cm'}+ overnight`}, {type:"forecast", win:"d3", inches:6, lab:`${imp()?'6"':'15 cm'}+ in the next 3 days`}, {type:"forecast", win:"d5", inches:12, lab:`${imp()?'12"':'30 cm'}+ in the next 5 days`}];
  const draw = () => { const rs = spotRules(L0.name);
    $("#miniTitle").textContent = "Snow alerts";
    $("#miniBox").innerHTML = `<div class="muted" style="margin-bottom:12px">${L0.name} · checked every time you open Snowline${store.get("pushOn")? " and around 8am on your lock screen" : ""}.</div>
      <div class="chips">${presets.map((p,i)=>{ const on = rs.some(r=>r.type===p.type && (r.win||"d3")===(p.win||"d3") && Math.abs(r.inches-p.inches)<0.1); return `<button data-p="${i}" class="${on?"on":""}">${on?"✓ ":"+ "}${p.lab}</button>`; }).join("")}</div>
      ${rs.length? `<div class="grp">Alerts for this spot</div><div class="list">${rs.map(r=>`<div class="li"><span class="nm"><b>${ruleLabel(r).replace(/^[^:]+:\s*/,"")}</b></span><button class="link" data-rm="${encodeURIComponent(JSON.stringify(r))}" style="color:${tk("signal-danger")}">Remove</button></div>`).join("")}</div>`:""}
      ${known? "" : `<div class="muted" style="margin-top:12px">Adding an alert also saves this spot to your Favorites, so Snowline can check it.</div>`}
      <button class="btn wide" id="bellAll" style="margin-top:12px">All alerts and lock-screen settings</button>`;
    $("#miniBox").querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{ const p=presets[+b.dataset.p]; let r=alertRules(); const same = x=>x.spot===L0.name && x.type===p.type && (x.win||"d3")===(p.win||"d3") && Math.abs(x.inches-p.inches)<0.1;
      if(r.some(same)) r=r.filter(x=>!same(x)); else { r.push({spot:L0.name, type:p.type, inches:p.inches, win:p.win||"d3"}); if(!S.favs.some(f=>f.name===L0.name) && !PRESETS.some(x=>x.name===L0.name)){ S.favs.unshift({...L0}); store.set("favs",S.favs); updateTop(); } toast("Alert added"); }
      store.set("alerts", r); pushSync(); checkAlerts(); updateBell(); draw(); });
    $("#miniBox").querySelectorAll("[data-rm]").forEach(b=>b.onclick=()=>{ const t=JSON.parse(decodeURIComponent(b.dataset.rm)); store.set("alerts", alertRules().filter(x=>JSON.stringify(x)!==JSON.stringify(t))); pushSync(); checkAlerts(); updateBell(); draw(); });
    $("#bellAll").onclick=()=>{ closeSheet("miniSheet"); location.hash="alerts"; };
  };
  draw(); openSheet("miniSheet");
}

/* ---------- hourly chart with metric chips + sun & moon (day detail) ---------- */
const HC_METRICS = [["temp","Temp"],["feels","Feels like"],["snow","Snow"],["precip","Precip %"],["wind","Wind"],["cloud","Cloud %"],["rh","Humidity %"]];
function moonInfo(date){ const syn=29.530588853, ref=Date.UTC(2000,0,6,18,14)/864e5; const age=((date.getTime()/864e5-ref)%syn+syn)%syn; const ill=Math.round((1-Math.cos(2*Math.PI*age/syn))/2*100);
  const nm = age<1.85?"New moon":age<5.54?"Waxing crescent":age<9.23?"First quarter":age<12.92?"Waxing gibbous":age<16.61?"Full moon":age<20.3?"Waning gibbous":age<23.99?"Last quarter":age<27.68?"Waning crescent":"New moon"; return {nm, ill}; }
function hourlyChartHTML(C, SIM, d){
  const m = S.hcMetric || "temp"; const vals=[];
  for(let h=0;h<24;h++){ const q=at(C,SIM,d,h); if(!q?.c){ vals.push(null); continue; } const c=q.c, s=q.sim;
    const tD = x => imp()? x*9/5+32 : x; const v = m==="temp"? tD(c.Te) : m==="feels"? (s&&isNum(s.feels)? tD(s.feels) : null) : m==="snow"? snowNum(c.snow||0) : m==="precip"? (isNum(C.pop?.[q.i])? C.pop[q.i] : null) : m==="wind"? +fmtWind(c.W) : m==="cloud"? c.CC : c.RH;
    vals.push(isNum(v)? v : null); }
  const ok = vals.filter(isNum); if(!ok.length) return "";
  const W=330, H=96, bw=W/24; let lo=Math.min(...ok), hi=Math.max(...ok);
  if(["snow","precip","cloud","rh","wind"].includes(m)) lo=0; if(m==="precip"||m==="cloud"||m==="rh") hi=100; if(hi-lo<1) hi=lo+1;
  const col = m==="snow"? tk("precip-snow") : m==="precip"? tk("glacier") : m==="wind"? tk("quality-good") : m==="cloud"? tk("text-2") : m==="rh"? tk("quality-good") : tk("glacier");
  const fmtV = v => m==="snow"? (imp()? v.toFixed(1)+'"' : v.toFixed(1)) : Math.round(v);
  const bars = vals.map((v,h)=>{ if(!isNum(v)) return ""; const hh = Math.max(2,(v-lo)/(hi-lo)*(H-22)); return `<rect x="${(h*bw+1).toFixed(1)}" y="${(H-hh).toFixed(1)}" width="${(bw-2).toFixed(1)}" height="${hh.toFixed(1)}" rx="2" fill="${col}"/>${h%3===0? `<text x="${(h*bw+bw/2).toFixed(1)}" y="${(H-hh-3).toFixed(1)}" font-size="8.5" text-anchor="middle" fill="var(--mute)">${fmtV(v)}</text>`:""}`; }).join("");
  const ticks = [0,3,6,9,12,15,18,21].map(h=>`<text x="${(h*bw+bw/2).toFixed(1)}" y="${H+11}" font-size="9" text-anchor="middle" fill="var(--mute)">${hl(h)}</text>`).join("");
  const st = sunTimes(d), mo = moonInfo(new Date(d+"T12:00:00"));
  return `<div class="hc"><div class="chips hc-chips">${HC_METRICS.map(([k,l])=>`<button data-hc="${k}" class="${k===m?"on":""}">${l}${k==="temp"||k==="feels"? (imp()?" °F":" °C") : k==="wind"? " "+windU() : k==="snow"? (imp()?" in":" cm") : ""}</button>`).join("")}</div>
    <svg viewBox="0 0 ${W} ${H+14}" width="100%" class="hc-svg">${bars}${ticks}</svg>
    <div class="hc-sun"><span>${ico(ICONS.sun,14)} Sunrise <b>${clock(st.rise)}</b></span><span>Sunset <b>${clock(st.set)}</b></span><span>${ico(ICONS.moon,14)} ${mo.nm}, ${mo.ill}% lit</span></div></div>`;
}
function wireHourlyChart(C, SIM, el){ el.querySelectorAll("[data-hc]").forEach(b=>b.onclick=(e)=>{ e.stopPropagation(); S.hcMetric=b.dataset.hc; const box=el.querySelector(".hc"); if(box){ box.outerHTML = hourlyChartHTML(C,SIM,S.selDay); wireHourlyChart(C,SIM,el); } }); }

/* ---------- mini snow map with play ---------- */
let miniMap=null, miniTimer=null;
let mmObs = null;
function renderMiniMap(){
  const card=$("#miniMapCard"); if(!card || !S.loc) return;
  if(!card.innerHTML) card.innerHTML = `<div class="card-h"><h2>Snow map</h2></div><div id="miniMap"></div>`;
  if(mmObs) mmObs.disconnect();
  if(!("IntersectionObserver" in window)) return drawMiniMap();
  mmObs = new IntersectionObserver(es=>{ if(es.some(e=>e.isIntersecting)){ mmObs.disconnect(); drawMiniMap(); } }, {rootMargin:"300px"}); mmObs.observe(card);
}
async function drawMiniMap(){
  const card=$("#miniMapCard"); if(!card || !S.loc) return; const L0=S.loc;
  try{ await needMap(); }catch(e){ card.remove(); return; } if(!$("#miniMapCard") || S.loc!==L0) return;
  card.innerHTML = `<div class="card-h"><h2>Snow map</h2><button class="link" id="mmBig">Full map ↗</button></div><div id="miniMap"></div>${miniLegendHTML()}
    <div class="mm-ctl"><button class="mm-play" id="mmPlay" aria-label="Play">▶</button><input type="range" id="mmSlide" min="0" max="6" value="6" aria-label="Day"><span class="mm-lbl" id="mmLbl">Loading…</span></div>`;
  $("#mmBig").onclick = () => { location.hash="maps"; };
  if(miniMap){ try{ miniMap.remove(); }catch(e){} miniMap=null; } clearInterval(miniTimer);
  miniMap = L.map("miniMap", {zoomControl:false, attributionControl:false, dragging:!L.Browser.mobile, scrollWheelZoom:false, tap:false, zoomSnap:.25}).setView([L0.lat, L0.lon], 9.25);
  // dark terrain underneath, snow in the middle, place names on top
  L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Elevation/World_Hillshade_Dark/MapServer/tile/{z}/{y}/{x}",{maxZoom:13}).addTo(miniMap);
  L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",{maxZoom:13, opacity:.6}).addTo(miniMap);
  miniMap.createPane("labels"); miniMap.getPane("labels").style.zIndex = 450; miniMap.getPane("labels").style.pointerEvents = "none";
  L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}",{maxZoom:13, pane:"labels"}).addTo(miniMap);
  L.marker([L0.lat,L0.lon],{icon:L.divIcon({className:"mm-pin", html:"<i></i>", iconSize:[18,18]}), pane:"labels"}).addTo(miniMap);
  const N=9, step=0.075, pts=[]; for(let a=0;a<N;a++) for(let b=0;b<N;b++) pts.push([L0.lat+(a-(N-1)/2)*step, L0.lon+(b-(N-1)/2)*step*1.35]);
  let j; try{ j = await getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${pts.map(p=>p[0].toFixed(3)).join(",")}&longitude=${pts.map(p=>p[1].toFixed(3)).join(",")}&hourly=temperature_2m,precipitation,freezing_level_height&timezone=auto&forecast_days=8`); }catch(e){ $("#mmLbl").textContent="Snow map didn't load. Try again in a minute."; return; }
  if(S.loc!==L0) return; if(!Array.isArray(j)) j=[j];
  const days = [...Array(7)].map((_,k)=>dateAdd(todayStr(),k));
  const cum = j.map(r=>{ const H=r.hourly, ref=r.elevation; const nk=new Date(Date.now()+r.utc_offset_seconds*1000).toISOString().slice(0,13)+":00"; const i0=Math.max(0,H.time.findIndex(t=>t>=nk)); const per=days.map(()=>0);
    for(let k=i0;k<H.time.length;k++){ const [d]=periodOf(H.time[k]); const di=days.indexOf(d); if(di<0) continue; const v=snowAt(H.precipitation[k],H.temperature_2m[k],H.freezing_level_height?.[k],ref,ref); if(v) per[di]+=v.snow; }
    let s=0; return per.map(v=>s+=v); });
  // smooth field instead of squares: interpolate the grid onto a canvas, one image per day
  const bounds = [[pts[0][0]-step/2, pts[0][1]-step*1.35/2], [pts.at(-1)[0]+step/2, pts.at(-1)[1]+step*1.35/2]];
  const frames = days.map((_,k)=>snowFieldURL(cum.map(c=>c[k]), N));
  const overlay = L.imageOverlay(frames[6], bounds, {opacity:1, interactive:false, className:"mm-field"}).addTo(miniMap);
  const show = k => { overlay.setUrl(frames[k]);
    const here = cum[Math.floor(pts.length/2)][k]; $("#mmSlide").value=k; $("#mmLbl").innerHTML = `Snow through <b>${k===0?"tonight":dow(days[k])+" "+md(days[k])}</b> · ${fmtSnow(here,0)} here`; };
  show(6); $("#mmSlide").oninput = e => { clearInterval(miniTimer); miniTimer=null; $("#mmPlay").textContent="▶"; show(+e.target.value); };
  $("#mmPlay").onclick = () => { if(miniTimer){ clearInterval(miniTimer); miniTimer=null; $("#mmPlay").textContent="▶"; return; } let k=0; show(0); $("#mmPlay").textContent="❚❚"; miniTimer=setInterval(()=>{ k++; if(k>6){ clearInterval(miniTimer); miniTimer=null; $("#mmPlay").textContent="▶"; return; } show(k); }, 900); };
  setTimeout(()=>miniMap && miniMap.invalidateSize(), 80);
}
/* Continuous snow colors: light blue → blue → violet → magenta, fading in from clear */
const SNOW_RAMP = [[0.3,[125,211,252,0]],[1,[56,189,248,.55]],[3,[59,130,246,.7]],[6,[99,102,241,.75]],[12,[139,92,246,.8]],[24,[217,70,239,.82]],[40,[244,171,252,.85]]];
function snowRGBAc(v){ if(!(v>0.3)) return [0,0,0,0]; const R=SNOW_RAMP; if(v>=R.at(-1)[0]) return R.at(-1)[1];
  for(let i=1;i<R.length;i++) if(v<=R[i][0]){ const [a,ca]=R[i-1], [b,cb]=R[i], f=(v-a)/(b-a); return ca.map((x,j)=>x+(cb[j]-x)*f); } return R.at(-1)[1]; }
function snowFieldURL(vals, N){
  const W = 160, cv = document.createElement("canvas"); cv.width = cv.height = W; const ctx = cv.getContext("2d"), img = ctx.createImageData(W, W);
  const g = (a,b) => vals[Math.min(N-1,Math.max(0,a))*N + Math.min(N-1,Math.max(0,b))] || 0;
  for(let y=0;y<W;y++) for(let x=0;x<W;x++){
    // grid row 0 is the south edge; canvas row 0 is the north edge
    const fa = (W-1-y)/(W-1)*(N-1), fb = x/(W-1)*(N-1), a = Math.floor(fa), b = Math.floor(fb), da = fa-a, db = fb-b;
    const v = g(a,b)*(1-da)*(1-db) + g(a+1,b)*da*(1-db) + g(a,b+1)*(1-da)*db + g(a+1,b+1)*da*db;
    // feather the edges so the field fades into the map instead of ending in a hard square
    const ex = Math.min(x, W-1-x)/(W*.18), ey = Math.min(y, W-1-y)/(W*.18), edge = Math.min(1, ex) * Math.min(1, ey), fe = edge*edge*(3-2*edge);
    const c = snowRGBAc(v), o = (y*W+x)*4; img.data[o]=c[0]; img.data[o+1]=c[1]; img.data[o+2]=c[2]; img.data[o+3]=c[3]*255*fe;
  }
  ctx.putImageData(img, 0, 0); return cv.toDataURL();
}
function miniLegendHTML(){ const st = [1,3,6,12,24]; return `<div class="mm-leg"><span class="mm-bar" style="background:linear-gradient(90deg,${st.map(v=>`rgba(${snowRGBAc(v).slice(0,3).map(Math.round).join(",")},1)`).join(",")})"></span><span class="mm-ticks">${st.map(v=>`<i>${imp()? v+"″" : Math.round(v*2.54)}</i>`).join("")}</span></div>`; }

/* ---------- nearby stations (Snow Report) ---------- */
function stationChartSVG(s){
  const H = (s.hourly||[]).filter(x=>isNum(x.d)); if(H.length<6 || Math.max(...H.map(x=>x.d)) < 1) return "";   // no snow on the ground: nothing to chart
  const W=300, Ht=56; const mn=Math.min(...H.map(x=>x.d)), mx=Math.max(...H.map(x=>x.d), mn+2);
  const gains = H.map((x,i)=> i? Math.max(0, x.d-H[i-1].d) : 0); const gMax=Math.max(1,...gains);
  const bw = W/H.length;
  const bars = gains.map((g,i)=> g>0.4? `<rect x="${(i*bw+.5).toFixed(1)}" y="${(Ht-g/gMax*(Ht-14)).toFixed(1)}" width="${(bw-1).toFixed(1)}" height="${(g/gMax*(Ht-14)).toFixed(1)}" fill="${tk("precip-snow")}" rx="1.5"/>` : "").join("");
  const line = H.map((x,i)=>`${(i*bw+bw/2).toFixed(1)},${(Ht-4-(x.d-mn)/(mx-mn)*(Ht-16)).toFixed(1)}`).join(" ");
  const lab = (i)=>{ const t=H[i].t; const hh=+t.slice(6,8); return hl(hh); };
  return `<svg viewBox="0 0 ${W} ${Ht+12}" width="100%"><polyline points="${line}" fill="none" stroke="${tk("text")}" stroke-width="1.6" opacity=".8"/>${bars}
    ${[0,Math.floor(H.length/2),H.length-1].map(i=>`<text x="${(i*bw+bw/2).toFixed(1)}" y="${Ht+11}" font-size="9" text-anchor="${i===0?"start":i===H.length-1?"end":"middle"}" fill="var(--mute)">${lab(i)}</text>`).join("")}</svg>
    <div class="muted" style="font-size:11px">Line: snow depth · bars: hourly gains (new snow)</div>`;
}
function nearbyStationsHTML(st){
  if(!st || st.length<2) return "";
  return `<details class="nb"><summary>View ${st.length} nearby stations</summary><div class="list">${st.map(s=>`<div class="li" style="min-height:48px"><span class="nm"><b>${s.name}</b><small>${Math.round(s.km*0.621)} mi · ${Math.round(s.elevFt).toLocaleString()} ft${s.elevFt && S.loc? ` (${s.elevFt>=S.loc.top? "at or above summit" : Math.round((S.loc.top-s.elevFt)/100)*100+" ft below summit"})`:""}</small></span>
    <span class="nb-v"><b>${isNum(s.depth)? fmtSnow(s.depth,0):"—"}</b><small>${isNum(s.new24)? "+"+fmtSnow(s.new24,0)+" 24h" : ""}${isNum(s.new72)&&s.new72>=1? " · +"+fmtSnow(s.new72,0)+" 72h":""}</small></span></div>`).join("")}</div><div class="muted" style="font-size:11px;margin-top:8px">USDA NRCS SNOTEL · measured snow depth</div></details>`;
}

/* ---------- cams card (spot page) + favorite cams ---------- */
const favCams = () => store.get("favCams", []);
// Resort cameras: live still images published on each resort's own webcam page, credited and linked back.
// Each cam sits where it is on the mountain (placed from OpenStreetMap lift and lodge positions), so the cam map shows them in place.
const BACH = (n, name, lat, lon) => ({ id:"mtb-"+n, name, img:`https://api.mtbachelor.com/api/v1/cams/mtn/${n}`, src:"Mt. Bachelor", live:true, page:`https://www.mtbachelor.com/the-mountain/webcams/webcam-modal/#${n===14? "snow-stake" : "live-cam-"+n}`, lat, lon });
const TIMB = (f, name, lat, lon) => ({ id:"tl-"+f, name, img:`https://timberlinelodge.com/snowcameras/${f}.jpg`, src:"Timberline", page:"https://www.timberlinelodge.com/conditions", lat, lon });
const BACH_CAMS = [BACH(14,"West Village snow stake",44.0011,-121.6807), BACH(1,"Base of Pine Marten Lift",44.0021,-121.6786), BACH(12,"Tumalo Mtn & top of Pine Marten",43.9905,-121.6862), BACH(9,"Pine Marten Lodge",43.9896,-121.6846), BACH(11,"Outback lift line",43.9951,-121.6972), BACH(3,"The Cone",43.9985,-121.6738), BACH(5,"Sunrise Base",43.9924,-121.6617), BACH(13,"West Village base & parking",44.0037,-121.6792), BACH(2,"Clearing Rock patio",44.0026,-121.6801), BACH(16,"Nordic Center",44.0063,-121.6747)];
// Mt. Hood Meadows' own cameras (run by WetMet for skihood.com): still images, about every 15 minutes
const MHM = (uid, name, lat, lon) => ({ id:"mhm-"+uid.slice(0,8), name, img:`https://api.wetmet.net/widgets/image/frame.php?uid=${uid}&type=image&format=image.jpg`, src:"Mt. Hood Meadows", page:"https://www.skihood.com/mountain-report/mountain-cams", lat, lon });
const MEADOWS_CAMS = [{id:"mhm-stake", name:"Meadows snow stake", img:"https://b15.hdrelay.com/camera/63cadf1f426d0a9136dc81da/snapshot", src:"Mt. Hood Meadows", page:"https://www.skihood.com/mountain-report/mountain-cams", lat:45.3318, lon:-121.6655}, MHM("d7a6360b9dff90024f21fe07423232b5","Meadows base area",45.3311,-121.6652), MHM("9998d9abcfc6daef75e09b7a553b99a1","Meadows · bottom of Vista",45.3330,-121.6690), MHM("c5a90b27806182f3b7b31fc9a79d6e7e","Meadows · top of Vista",45.3402,-121.6786), MHM("333155ae61a4d64093374b5330e94425","Meadows · top of Blue",45.3431,-121.6702)];
const ROAD_CAM_FILTER = { "Mt. Bachelor, OR": /^Century Dr/i, "Mt. Bachelor Nordic Center, OR": /^Century Dr/i, "Meissner Nordic (Bend), OR": /^Century Dr/i };
const RESORT_CAMS = {
  "Mt. Bachelor, OR": BACH_CAMS,
  "Mt. Bachelor Nordic Center, OR": ["mtb-16","mtb-14","mtb-2","mtb-13"].map(id=>BACH_CAMS.find(c=>c.id===id)),   // the Nordic Center shares West Village: its snow stake and base cams are a short walk away
  "Mt. Hood Meadows, OR": MEADOWS_CAMS,
  "Teacup Lake Nordic (Mt. Hood), OR": MEADOWS_CAMS,   // Teacup sits just below Meadows on OR 35
  "Meissner Nordic (Bend), OR": [{id:"meissner-lot", name:"Meissner Sno-Park", img:"https://teacup-trailcams.fly.dev/meissner/photos/latest", page:"https://meissnernordic.org/webcam/", src:"Meissner Nordic · every 2 h", lat:43.9843, lon:-121.5269}],
  "Timberline, OR": [TIMB("snowstake","Snow stake",45.3318,-121.7102), TIMB("lodge","Timberline Lodge",45.3311,-121.7112), TIMB("FloodEast","Magic Mile",45.3400,-121.7101), TIMB("FloodSouth","Jeff Flood",45.3205,-121.7082), TIMB("palmerbottom","Palmer / Silcox",45.3436,-121.7091), TIMB("pucci","Pucci",45.3331,-121.7176), TIMB("brunotop","Bruno's",45.3006,-121.7468), TIMB("summit","Summit Pass",45.3020,-121.7431), TIMB("SummitBus","Summit Pass shuttle",45.3025,-121.7441), ...MEADOWS_CAMS],
};
function camKey(c){ return c.id!=null? (String(c.id).includes("-")? c.id : "odot-"+c.id) : c.img; }
async function loadSpotCams(L0){
  if(!OREGON(L0.name)) return [];
  const box=[L0.lon-0.4, L0.lat-0.3, L0.lon+0.4, L0.lat+0.3].map(v=>v.toFixed(2)).join(",");
  try{ const j = await api(`/cams?bounds=${box}`); return (j.cams||[]).map(c=>({...c, mi:Math.round(km(L0.lat,L0.lon,c.lat,c.lon)*0.621*10)/10})).sort((a,b)=>a.mi-b.mi).slice(0,8); }catch(e){ return []; }
}
function camTile(c, big, ix){ const fav = favCams().some(x=>camKey(x)===camKey(c)); const src = c.img + (c.img.includes("?")?"&":"?") + "t=" + Math.floor(Date.now()/3e5);
  return `<figure class="cam ${big?"big":""}"><a href="${c.page||c.img}" target="_blank" rel="noopener" class="cam-a"${ix!=null? ` data-cvi="${ix}"` : ""}>${c.live? `<span class="cam-live">▶ Live</span>`:""}<img loading="lazy" src="${src}" alt="${c.name}" onerror="this.closest('figure').remove()"></a>
    <figcaption><span><b>${c.name}</b><small>${c.src? c.src : `${c.route && !/^(city|county|local|other)$/i.test(c.route)? c.route+" · " : ""}${isNum(c.mi)? c.mi+" mi away" : "ODOT"}`}</small></span><button class="cam-star ${fav?"on":""}" data-cam="${encodeURIComponent(JSON.stringify({id:c.id,name:c.name,img:c.img,lat:c.lat,lon:c.lon,route:c.route,src:c.src,page:c.page,live:c.live}))}" aria-label="Favorite camera">${fav?"★":"☆"}</button></figcaption></figure>`; }
/* Full-screen cam viewer: flip through every cam in a card with arrows, swipes or the keyboard, without leaving Snowline. */
function camBust(u){ return u + (u.includes("?")?"&":"?") + "t=" + Math.floor(Date.now()/3e5); }
function camView(list, i){
  list = (list||[]).filter(c=>c && c.img); if(!list.length) return; i = Math.max(0, Math.min(list.length-1, i|0));
  const d = document.createElement("div"); d.className = "cv-sheet"; d.setAttribute("role","dialog"); d.setAttribute("aria-label","Cameras");
  d.innerHTML = `<div class="np-bar"><span class="cv-t"><b></b><small></small></span><span><a class="cv-src" target="_blank" rel="noopener"></a><button class="np-x" aria-label="Close">Done</button></span></div>
    <div class="cv-stage"><div class="spin"></div><img alt=""></div>
    <div class="cv-nav"${list.length < 2? " hidden" : ""}><button class="cv-b" data-d="-1" aria-label="Previous camera">‹</button><span class="cv-n"></span><button class="cv-b" data-d="1" aria-label="Next camera">›</button></div>`;
  const img = d.querySelector("img"), stage = d.querySelector(".cv-stage");
  const show = () => { const c = list[i]; stage.classList.remove("ok", "bad");
    d.querySelector(".cv-t b").textContent = c.name || "Camera";
    d.querySelector(".cv-t small").textContent = [c.src || (c.route && !/^(city|county|local|other)$/i.test(c.route)? c.route : (c.img.includes("tripcheck")||c.img.includes("odot")? "ODOT TripCheck" : "")), isNum(c.mi)? `${c.mi} mi away` : "", `loaded ${new Date().toLocaleTimeString([], {hour:"numeric", minute:"2-digit"})}`].filter(Boolean).join(" · ");
    const a = d.querySelector(".cv-src"); a.href = c.page || c.img; a.textContent = c.live? "Watch live ↗" : "Source ↗";
    d.querySelector(".cv-n").textContent = `${i+1} / ${list.length}`;
    img.onload = () => stage.classList.add("ok"); img.onerror = () => stage.classList.add("bad"); img.alt = c.name || "Camera"; img.src = camBust(c.img);
    [list[i+1], list[i-1]].forEach(n => { if(n){ const p = new Image(); p.src = camBust(n.img); } });   // warm the neighbors
  };
  const go = k => { if(list.length < 2) return; i = (i + k + list.length) % list.length; show(); };
  d.querySelectorAll(".cv-b").forEach(b => b.onclick = () => go(+b.dataset.d));
  let x0 = null; stage.addEventListener("touchstart", e => { x0 = e.touches.length===1? e.touches[0].clientX : null; }, {passive:true});
  stage.addEventListener("touchend", e => { if(x0==null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if(Math.abs(dx) > 50) go(dx < 0? 1 : -1); }, {passive:true});
  const key = e => { if(e.key==="ArrowRight") go(1); else if(e.key==="ArrowLeft") go(-1); else if(e.key==="Escape") d.querySelector(".np-x").click(); };
  const close = () => { d.classList.add("out"); setTimeout(() => d.remove(), 220); document.body.style.overflow = ""; removeEventListener("popstate", close); removeEventListener("keydown", key); };
  d.querySelector(".np-x").onclick = () => history.state?.cv? history.back() : close();
  history.pushState({...(history.state||{}), cv:1}, ""); addEventListener("popstate", close); addEventListener("keydown", key);
  document.body.appendChild(d); document.body.style.overflow = "hidden"; show();
}
document.addEventListener("click", e => { const a = e.target.closest?.("[data-cvi]"), host = a?.closest("[data-cvl]"); if(!host) return;
  e.preventDefault(); try{ camView(JSON.parse(decodeURIComponent(host.dataset.cvl)), +a.dataset.cvi); }catch(err){} });
function wireCamView(root, list){ root.querySelectorAll("[data-cvi]").forEach(a => a.onclick = e => { e.preventDefault(); camView(list, +a.dataset.cvi); }); }
function wireCamStars(root, again){ root.querySelectorAll("[data-cam]").forEach(b=>b.onclick=(e)=>{ e.preventDefault(); const c=JSON.parse(decodeURIComponent(b.dataset.cam)); let f=favCams(); if(f.some(x=>camKey(x)===camKey(c))) f=f.filter(x=>camKey(x)!==camKey(c)); else { f.unshift(c); toast("Camera saved to Favorites"); } store.set("favCams", f.slice(0,12)); again(); }); }
async function renderCamCard(){
  const card=$("#camCard"); if(!card || !S.loc) return; const L0=S.loc; const links = CAM_LINKS[L0.name]||[];
  const road = (await loadSpotCams(L0)).filter(c=>!ROAD_CAM_FILTER[L0.name] || ROAD_CAM_FILTER[L0.name].test(c.name)); if(S.loc!==L0) return;
  const rc = RESORT_CAMS[L0.name] || []; const cams = [...rc, ...road]; S.camN = cams.length;   // one count for the header and the button
  if(!cams.length && !links.length){ card.remove(); return; }
  const view = store.get("camView","grid");
  const resort = rc.length? "" : links.map(([t,u])=>`<a class="cam-resort" href="${u}" target="_blank" rel="noopener"><span class="cam-ic">${ico(ICONS.camera,20)}</span><span><b>${t}</b><small>${/birkie/i.test(u)? "Live video along the trail, on birkie.com" : "Snow stake, summit and lift cams on the resort's site"}</small></span><span style="color:var(--ice)">↗</span></a>`).join("");
  const draw = () => { const v = store.get("camView","grid");
    card.innerHTML = `<div class="card-h"><h2>Cams</h2>${cams.length? `<div class="seg sm" id="camSeg">${[["list","List"],["grid","Grid"]].concat(cams.some(c=>isNum(c.lat))? [["map","Map"]] : []).map(([k,l])=>`<button data-cv="${k}" class="${v===k?"on":""}">${l}</button>`).join("")}</div>`:""}</div>
      ${resort}
      ${cams.length? (v==="map"? `<div class="cmap-wrap" id="camWrap"><div id="camMini"></div><button class="cmap-fs" id="camFs" aria-label="Full screen map">⤢</button></div>` : `<div class="cams-${v}">${(S.camAll? cams : cams.slice(0,4)).map((c,k)=>camTile(c, v==="list", k)).join("")}</div>${!S.camAll && cams.length > 4? `<button class="btn cam-more" id="camMore">Show all ${cams.length} cams</button>` : ""}`) : ""}
      ${cams.length && rc.length? `<div class="muted" style="font-size:11px;margin-top:8px"><a href="${rc[0].page.split("webcam-modal")[0]}" target="_blank" rel="noopener">More cams ↗</a></div>` : ""}`;
    const more = card.querySelector("#camMore"); if(more) more.onclick = ()=>{ S.camAll = true; draw(); };
    card.querySelectorAll("[data-cv]").forEach(b=>b.onclick=()=>{ store.set("camView", b.dataset.cv); draw(); });
    wireCamStars(card, draw); wireCamView(card, cams);
    if(v==="map") needMap().then(()=>camMapInit(L0, rc, road), ()=>{});
  };
  draw();
}

/* ---------- Cam map: live pictures on a satellite map, with ski runs and lifts ---------- */
const SAT_TILES = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
const SAT_ATTR = "Imagery © Esri, Maxar, Earthstar Geographics";
const PISTE_COL = { novice:tk("quality-good"), easy:tk("quality-good"), intermediate:tk("glacier"), advanced:tk("ink-000"), expert:tk("ink-000"), freeride:tk("signal-warn"), extreme:tk("signal-danger") };
S.pistes = {};
// One lookup per spot at a time: the map can redraw while runs are loading, and every redraw shares the same request.
// The first lookup for a spot runs in the background on the server; until it's done the answer says pending,
// so ask again a few times. Only a real answer is kept for this visit, so a later map open tries again.
function loadPistes(L0){
  const k = L0.lat.toFixed(2)+","+L0.lon.toFixed(2); if(S.pistes[k]) return S.pistes[k];
  const q = `/pistes?lat=${L0.lat.toFixed(3)}&lon=${L0.lon.toFixed(3)}`;
  const p = (async () => {
    let j = await api(q).catch(()=>null);
    for(let i=0; i<4 && (!j || j.pending); i++){ await new Promise(r=>setTimeout(r, 4000)); j = await api(q).catch(()=>null); }
    if(!j || j.pending || (j.error && !(j.runs||[]).length)) delete S.pistes[k];
    return j && !j.pending ? j : {runs:[], lifts:[]};
  })();
  return S.pistes[k] = p;
}
function drawPistes(m, j){
  const g = L.layerGroup();
  (j.runs||[]).forEach(r=>{
    const pts = r.pts; if(!pts || pts.length<2) return;
    if(r.area){ L.polygon(pts,{stroke:false, fillColor:PISTE_COL[r.diff]||"#94a3b8", fillOpacity:.12, interactive:false}).addTo(g); return; }
    const nordic = r.type==="nordic", col = PISTE_COL[r.diff] || (nordic? "#a78bfa" : "#cbd5e1");
    if(col==="#0b0b0b") L.polyline(pts,{color:"#fff", weight:4.5, opacity:.75, interactive:false}).addTo(g);   // white edge so black runs show on dark imagery
    L.polyline(pts,{color:col, weight:nordic? 2.2 : 2.8, opacity:.95, dashArray: nordic? "5 5" : r.diff==="expert"? "7 4" : null})
      .bindTooltip(`${r.name||"Unnamed"}${r.diff? " · "+r.diff : ""}${nordic? " (Nordic)" : ""}`,{sticky:true}).addTo(g);
  });
  (j.lifts||[]).forEach(l=>{
    L.polyline(l.pts,{color:"#fff", weight:4, opacity:.6, interactive:false}).addTo(g);
    L.polyline(l.pts,{color:"#111827", weight:2.2}).bindTooltip(l.name||"Lift",{sticky:true}).addTo(g);
    if(l.name) L.marker(l.pts[l.pts.length-1],{interactive:false, icon:L.divIcon({className:"", html:`<div class="lift-lab">${esc(l.name)}</div>`, iconSize:null})}).addTo(g);
  });
  return g;
}
function esc(t){ return String(t).replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }

/* =====================  Snow on the mountain  ===================== */
// Forecast snow painted across the mountain over satellite imagery, with runs and lifts. ~170 forecast points, each
// at its real elevation (see /api/mtnsnow), blended smoothly so totals climb with height like they do on the hill.
const MS_STOPS = [[0,[0,0,0,0]],[0.3,[198,219,239,.0]],[1,[158,202,225,.55]],[3,[66,146,198,.7]],[6,[8,69,148,.78]],[8,[255,237,130,.8]],[10,[253,174,97,.82]],[12,[244,109,67,.85]],[18,[215,48,39,.88]],[24,[165,0,38,.9]],[30,[200,190,230,.9]],[36,[170,150,215,.92]],[48,[128,100,190,.93]],[60,[95,60,160,.94]],[72,[70,30,120,.95]]];
function msColor(v){ if(!(v > 0.3)) return [0,0,0,0]; let i = 1; while(i < MS_STOPS.length-1 && v > MS_STOPS[i][0]) i++;
  const [a, ca] = MS_STOPS[i-1], [b, cb] = MS_STOPS[i], f = clamp((v-a)/(b-a), 0, 1); return ca.map((x,k)=>x + (cb[k]-x)*f); }
function msImage(G, n){
  const W = 240, cv = document.createElement("canvas"); cv.width = cv.height = W; const g = cv.getContext("2d"), img = g.createImageData(W, W);
  const at = (r,c)=>G[Math.max(0,Math.min(n-1,r))*n + Math.max(0,Math.min(n-1,c))];
  for(let y=0; y<W; y++) for(let x=0; x<W; x++){
    const fr = y/(W-1)*(n-1), fc = x/(W-1)*(n-1), r = Math.floor(fr), c = Math.floor(fc), dr = fr-r, dc = fc-c;
    const v = at(r,c)*(1-dr)*(1-dc) + at(r,c+1)*(1-dr)*dc + at(r+1,c)*dr*(1-dc) + at(r+1,c+1)*dr*dc;
    const rd = Math.hypot(x - W/2, y - W/2)/(W/2), edge = clamp((1.02 - rd)/0.3, 0, 1);   // soft, round fade at the edges
    const [R,Gc,B,A] = msColor(v);
    const o = (y*W + x)*4; img.data[o] = R; img.data[o+1] = Gc; img.data[o+2] = B; img.data[o+3] = A*255*edge;
  }
  g.putImageData(img, 0, 0); return cv.toDataURL();
}
async function openMtnSnow(){
  const L0 = S.loc; if(!L0) return;
  const d = document.createElement("div"); d.className = "ms-sheet";
  d.innerHTML = `<div class="np-bar"><b>Snow on the mountain</b><button aria-label="Close">Done</button></div><div id="msMap"><div class="loading" style="padding-top:40%"><div class="spin"></div>Working out snow at every elevation…</div></div>
    <div class="ms-panel"><div class="ms-row"><div><b>Forecast snow</b><span class="muted" id="msWhen"></span></div><div class="seg sm" id="msWin">${[["24h","24 h"],["3d","3 days"],["5d","5 days"]].map(([k,l])=>`<button data-k="${k}" class="${(S.msWin||"3d")===k?"on":""}">${l}</button>`).join("")}</div></div>
    <div class="ms-scale">${[1,3,6,8,10,12,18,24,30,36,48].map(v=>`<span style="background:rgba(${msColor(v).slice(0,3).join(",")},1)">${imp()? v : Math.round(v*2.54)}</span>`).join("")}<em>${imp()? "in" : "cm"}</em></div>
    <div class="ms-row ms-op"><span class="muted">Opacity</span><input type="range" id="msOp" min="20" max="100" value="${S.msOp||80}"><span class="muted" id="msHi"></span></div></div>`;
  const close = ()=>{ d.remove(); document.body.style.overflow = ""; };
  d.querySelector(".np-bar button").onclick = close; document.body.appendChild(d); document.body.style.overflow = "hidden";
  try{ await needMap(); }catch(e){ d.querySelector("#msMap").innerHTML = `<div class="muted" style="padding:32px">The map didn't load. Check your connection and try again.</div>`; return; }
  let j; try{ j = await api(`/mtnsnow?lat=${L0.lat.toFixed(3)}&lon=${L0.lon.toFixed(3)}`); }catch(e){}
  const box = d.querySelector("#msMap"); if(!document.body.contains(d)) return;
  if(!j?.grids){ box.innerHTML = `<div class="muted" style="padding:32px">Couldn't get the mountain forecast right now. Try again in a minute.</div>`; return; }
  box.innerHTML = ""; const m = L.map(box, {zoomControl:false, attributionControl:true, zoomSnap:0.25}).fitBounds(j.bounds, {padding:[0,0]});
  m.setZoom(m.getZoom() + 0.25, {animate:false});
  L.tileLayer(SAT_TILES, {maxZoom:17, attribution:"Esri imagery"}).addTo(m);
  L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", {maxZoom:17, opacity:.8}).addTo(m);
  let ov = null;
  const draw = () => { const k = S.msWin || "3d", G = j.grids[k], mx = Math.max(...G);
    if(ov) m.removeLayer(ov); ov = L.imageOverlay(msImage(G, j.n), j.bounds, {opacity:(S.msOp||80)/100, interactive:false}).addTo(m);
    d.querySelector("#msWhen").textContent = `next ${k==="24h"? "24 hours" : k==="3d"? "3 days" : "5 days"}`;
    d.querySelector("#msHi").textContent = mx >= 0.5? `up to ${fmtSnow(mx,0)}` : "little or none"; };
  draw();
  L.marker([L0.lat, L0.lon], {icon:L.divIcon({className:"", html:`<div class="ms-pin">${esc(dispName(L0.name))}</div>`, iconSize:null})}).addTo(m);
  loadPistes(L0).then(pj=>{ if(pj && document.body.contains(d)) drawPistes(m, pj).addTo(m); }).catch(()=>{});
  d.querySelectorAll("#msWin button").forEach(b=>b.onclick=()=>{ S.msWin = b.dataset.k; d.querySelectorAll("#msWin button").forEach(x=>x.classList.toggle("on", x===b)); draw(); });
  d.querySelector("#msOp").oninput = e=>{ S.msOp = +e.target.value; ov?.setOpacity(S.msOp/100); };
}
function camSrc(c){ return c.img + (c.img.includes("?")?"&":"?") + "t=" + Math.floor(Date.now()/3e5); }
// Group cams that would overlap on screen into one "N cams" callout; regroup on every zoom.
function camCallouts(m, cams){
  const layer = L.layerGroup().addTo(m);
  const draw = () => {
    layer.clearLayers(); const groups = [];
    cams.forEach(c=>{ const p = m.latLngToLayerPoint([c.lat,c.lon]); const g = groups.find(g=>Math.abs(g.p.x-p.x)<92 && Math.abs(g.p.y-p.y)<70); if(g) g.c.push(c); else groups.push({p, c:[c]}); });
    groups.forEach(g=>{
      const n = g.c.length, lat = g.c.reduce((a,c)=>a+c.lat,0)/n, lon = g.c.reduce((a,c)=>a+c.lon,0)/n;
      const html = n===1
        ? `<div class="cco"><div class="cco-img">${g.c[0].live? `<span class="cco-live">Live</span>`:""}<img src="${camSrc(g.c[0])}" alt="" onerror="this.style.opacity=0"></div><span>${esc(g.c[0].name)}</span></div>`
        : `<div class="cco multi"><div class="cco-grid">${g.c.slice(0,4).map(c=>`<img src="${camSrc(c)}" alt="" onerror="this.style.opacity=0">`).join("")}</div><span>${n} cams</span></div>`;
      L.marker([lat,lon],{icon:L.divIcon({className:"cco-ic", html, iconSize:null}), zIndexOffset: n*10})
        .on("click", ()=>{ if(n===1) camLightbox(g.c[0]); else if(m.getZoom() >= m.getMaxZoom()-1) camLightbox(g.c[0], g.c); else m.fitBounds(L.latLngBounds(g.c.map(c=>[c.lat,c.lon])).pad(.6), {maxZoom: m.getZoom()+3}); })
        .addTo(layer);
    });
  };
  m.on("zoomend", draw); draw(); layer._off = () => m.off("zoomend", draw); return layer;
}
function camLightbox(c, list){
  let i = list? list.indexOf(c) : 0; const all = list || [c];
  let box = $("#camBox"); if(!box){ box = document.createElement("div"); box.id = "camBox"; document.body.appendChild(box); }
  const show = () => { const x = all[i];
    box.innerHTML = `<div class="cb-in"><div class="cb-h"><span><b>${esc(x.name)}</b><small>${esc(x.src || x.route || "ODOT TripCheck")}</small></span><button class="cb-x" aria-label="Close">✕</button></div>
      <img src="${camSrc(x)}" alt="${esc(x.name)}">
      <div class="cb-f">${all.length>1? `<button class="btn" data-d="-1">‹</button><span class="muted">${i+1} of ${all.length}</span><button class="btn" data-d="1">›</button>` : ""}<a class="btn" href="${x.page||x.img}" target="_blank" rel="noopener" style="margin-left:auto;text-decoration:none">${x.live? "▶ Live video ↗" : "Source ↗"}</a></div></div>`;
    box.querySelector(".cb-x").onclick = () => box.classList.remove("on");
    box.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{ i = (i + +b.dataset.d + all.length) % all.length; show(); });
  };
  box.onclick = e => { if(e.target===box) box.classList.remove("on"); };
  show(); box.classList.add("on");
}
async function camMapInit(L0, rc, road){
  const el = $("#camMini"); if(!el) return;
  const m = L.map(el,{zoomControl:false, attributionControl:true, maxZoom:17}); m.attributionControl.setPrefix(false);
  L.tileLayer(SAT_TILES,{maxZoom:17, maxNativeZoom:17, attribution:SAT_ATTR}).addTo(m);
  const placed = [...rc, ...road].filter(c=>isNum(c.lat) && isNum(c.lon));
  const focus = rc.filter(c=>isNum(c.lat)).length? rc.filter(c=>isNum(c.lat)) : placed;   // open on the mountain; road cams appear as you zoom out
  if(focus.length>1) m.fitBounds(L.latLngBounds(focus.map(c=>[c.lat,c.lon])).pad(.25), {maxZoom:14}); else m.setView(focus[0]? [focus[0].lat, focus[0].lon] : [L0.lat,L0.lon], 12);
  camCallouts(m, placed);
  const wrap = $("#camWrap"), fs = $("#camFs");
  if(fs) fs.onclick = () => { const on = wrap.classList.toggle("full"); fs.textContent = on? "✕" : "⤢"; document.body.style.overflow = on? "hidden" : ""; setTimeout(()=>m.invalidateSize(),60); };
  setTimeout(()=>m.invalidateSize(),60);
  const j = await loadPistes(L0); if(!document.body.contains(el)) return;
  if((j.runs||[]).length || (j.lifts||[]).length){ drawPistes(m, j).addTo(m); m.attributionControl.addAttribution("Runs & lifts © OpenStreetMap"); }
}

/* ---------- Resort site link ---------- */
const RESORT_SITE = {
  "Mt. Bachelor, OR": "https://www.mtbachelor.com/",
  "Mt. Bachelor Nordic Center, OR": "https://www.mtbachelor.com/nordic/overview/",
  "Meissner Nordic (Bend), OR": "https://meissnernordic.org/",
  "Elk Lake Resort (Nordic), OR": "https://elklakeresort.com/",
  "Methow Valley Trails, WA": "https://www.methowtrails.org/",
  "Hoodoo, OR": "https://skihoodoo.com/",
  "Willamette Pass, OR": "https://www.willamettepass.com/",
  "Mt. Hood Meadows, OR": "https://www.skihood.com/",
  "Timberline, OR": "https://www.timberlinelodge.com/",
  "Mt. Ashland, OR": "https://www.mtashland.com/",
  "Crystal Mountain, WA": "https://www.crystalmountainresort.com/",
  "Stevens Pass, WA": "https://www.stevenspass.com/",
  "Mt. Baker, WA": "https://www.mtbaker.us/",
  "Whistler Blackcomb, BC": "https://www.whistlerblackcomb.com/",
  "Birkie Trail (Cable, WI)": "https://www.birkie.com/trail/",
  "Mt. Spokane, WA": "https://www.mtspokane.com/",
  "Mission Ridge, WA": "https://www.missionridge.com/",
  "Teacup Lake Nordic (Mt. Hood), OR": "https://www.teacupnordic.org/",
  "Anthony Lakes, OR": "https://www.anthonylakes.com/",
  "Mt. Washington Alpine, BC": "https://www.mountwashington.ca/",
};
const siteHost = u => new URL(u).hostname.replace(/^www\./,"");
function resortSiteHTML(name){ const u = RESORT_SITE[name]; return u? `<a class="rs-link" href="${u}" target="_blank" rel="noopener">Resort site ↗</a>` : ""; }

/* ---------- Trail maps: official maps, full screen with pinch zoom, saved for no-signal use ---------- */
// PDFs load through Snowline's own address (see netlify.toml) so they can be drawn here and kept offline.
const TM = (name, url, by) => ({ name, url, by });
const BACH_WINTER = TM("Winter Map", "/tm/mtb/2025-11/FINAL_W2526_TrailMap_WithKey.pdf", "mtbachelor.com"),
      BACH_NORDIC = TM("Nordic Trails", "/tm/mtb/2025-12/2526_MTBNordicMap_0.pdf", "mtbachelor.com"),
      BACH_SPRING = TM("Spring Trail Map", "/tm/mtb/2025-05/Spring%20Operating%20Footprint.pdf", "mtbachelor.com");
const TRAIL_MAPS = {
  "Mt. Bachelor, OR": [BACH_WINTER, BACH_SPRING],
  "Mt. Bachelor Nordic Center, OR": [BACH_NORDIC],
  "Meissner Nordic (Bend), OR": [TM("Meissner ski & snowshoe trails", "/tm/usfs/deschutes/2021%20Meissner%20Nordic%20Map_UPDATED.pdf", "Deschutes National Forest & Meissner Nordic")],
  "Methow Valley Trails, WA": [TM("Winthrop to Brown's Farm", "/tm/methow/wintertrails_winthroptobrownsfarm_2026.pdf", "methowtrails.org"), TM("Sun Mountain", "/tm/methow/wintertrails_sunmountain_2026.pdf", "methowtrails.org"), TM("Jack's to Brown's Farm", "/tm/methow/wintertrails_jackstobrownsfarm_2026.pdf", "methowtrails.org")],
  "Birkie Trail (Cable, WI)": [TM("Birkie Trail pocket maps", "/tm/birkie/2025/10/Birkie-Pocket-Maps_Winter-2025-2026_101725.pdf", "birkie.com")],
};
const TM_CACHE = "sl-trailmaps";
const tmThumbKey = u => "tmThumb:" + u;
async function tmSaved(u){ try{ return !!(await (await caches.open(TM_CACHE)).match(u)); }catch(e){ return false; } }
let pdfjsP;
function loadPdfJs(){
  return pdfjsP ||= new Promise((res, rej)=>{ const s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
    // A worker from another site can't start directly, so load its code and start it from this page.
    s.onload = async () => { try{ const code = await fetch("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js?cors=1", {mode:"cors"}).then(r=>{ if(!r.ok) throw new Error("Map viewer didn't load"); return r.text(); });
      pdfjsLib.GlobalWorkerOptions.workerPort = new Worker(URL.createObjectURL(new Blob([code], {type:"text/javascript"}))); res(pdfjsLib); }catch(e){ pdfjsP = null; rej(e); } }; s.onerror = () => { pdfjsP = null; rej(new Error("Map viewer didn't load")); }; document.head.appendChild(s); });
}
async function tmBytes(u, onProg){
  try{ const hit = await (await caches.open(TM_CACHE)).match(u); if(hit) return await hit.arrayBuffer(); }catch(e){}
  const r = await fetch(u); if(!r.ok) throw new Error("The resort's server didn't send the map (" + r.status + ")");
  const total = +r.headers.get("content-length") || 0;
  if(!r.body || !onProg) return await r.arrayBuffer();
  const rd = r.body.getReader(), parts = []; let got = 0;
  for(;;){ const {done, value} = await rd.read(); if(done) break; parts.push(value); got += value.length; onProg(got, total); }
  const out = new Uint8Array(got); let o = 0; for(const p of parts){ out.set(p, o); o += p.length; } return out.buffer;
}
// Render one PDF page as large as the phone can safely hold (iOS caps a canvas near 16 million pixels).
async function tmDoc(buf){ const lib = await loadPdfJs(); return lib.getDocument({data: new Uint8Array(buf.slice(0))}).promise; }
async function tmRender(buf, pageNo, maxPx){ return tmRenderDoc(await tmDoc(buf), pageNo, maxPx); }
async function tmRenderDoc(doc, pageNo, maxPx){
  const page = await doc.getPage(Math.min(pageNo, doc.numPages)); const v1 = page.getViewport({scale:1});
  const scale = Math.min(maxPx / Math.max(v1.width, v1.height), Math.sqrt(15e6 / (v1.width*v1.height)));
  const vp = page.getViewport({scale}); const cv = document.createElement("canvas"); cv.width = Math.floor(vp.width); cv.height = Math.floor(vp.height);
  const g = cv.getContext("2d"); g.fillStyle = tk("text"); g.fillRect(0,0,cv.width,cv.height);
  // "print" draws in one go instead of frame by frame, so it finishes even if the app is in the background.
  await page.render({canvasContext:g, viewport:vp, intent:"print"}).promise; return {cv, pages: doc.numPages};
}
function tmThumbFrom(cv, u){ try{ const w = 520, t = document.createElement("canvas"); t.width = w; t.height = Math.round(cv.height * w / cv.width); t.getContext("2d").drawImage(cv,0,0,t.width,t.height); const d = t.toDataURL("image/jpeg",.72); localStorage.setItem(tmThumbKey(u), d); return d; }catch(e){ return null; } }
async function tmSave(tm){
  const r = await fetch(tm.url); if(!r.ok) throw new Error("Download failed (" + r.status + ")");
  const blob = await r.blob(); await (await caches.open(TM_CACHE)).put(tm.url, new Response(blob, {headers:{"Content-Type": blob.type || "application/pdf"}}));
  await loadPdfJs();   // keep the viewer itself for no-signal use too
  if(!localStorage.getItem(tmThumbKey(tm.url))){ try{ const {cv} = await tmRender(await blob.arrayBuffer(), 1, 1400); tmThumbFrom(cv, tm.url); }catch(e){} }
  return blob.size;
}
async function tmUnsave(tm){ try{ await (await caches.open(TM_CACHE)).delete(tm.url); }catch(e){} }
const fmtMB = b => (b/1048576).toFixed(b < 10485760? 1 : 0) + " MB";

/* ---------- Live trail map: Snowline's own drawing of the groomed trails (OpenStreetMap), kept on the phone so it
   opens with no signal, with your GPS position on it. No map tiles needed, so nothing has to download on the hill. */
const GPS_AREAS = {
  "Mt. Bachelor Nordic Center, OR": {key:"mtb", name:"Bachelor Nordic", home:{lat:43.9905, lon:-121.6787, name:"Nordic Lodge"}, src:"/data/mtb-nordic.json"},
  "Meissner Nordic (Bend), OR": {key:"meis", name:"Meissner", home:{lat:43.9843, lon:-121.5269, name:"Sno-Park"}, q:{lat:44.006, lon:-121.548}},
};
/* Trailforks' own embeddable widgets (the ones trail clubs put on their sites): the region trail map with difficulty and
   shelters, and the latest trail reports. Shown full screen, as published; Snowline reads nothing from them. */
const TF_REGIONS = { "Meissner Nordic (Bend), OR": {rid: 33361, name: "Meissner", page: "https://www.trailforks.com/region/virginia-meissner-snopark-33361/"},
  "Mt. Bachelor Nordic Center, OR": {rid: 33382, name: "Bachelor Nordic", page: "https://www.trailforks.com/region/mt-bachelor-nordic/"} };
function tfTileHTML(name){ const T = TF_REGIONS[name]; if(!T) return "";
  return `<div class="tm-tile"><button class="tm-open" data-tf="${esc(name)}"><span class="gp-th tf-th"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19c4-2 5-9 9-9s4 5 9 3"/><path d="M3 12c3 0 4-5 8-5"/><path d="M16 4l2 3h-4z" fill="currentColor"/></svg><small>Trail map</small></span></button>
    <div class="tm-cap"><b>Trailforks map</b><span class="gp-ok">Difficulty · shelters</span></div></div>`; }


async function gpsTrails(A, online = true){
  const k = "trl:" + A.key, saved = store.get(k, null);
  if(saved?.runs?.length && (!online || Date.now() - saved.t < 30*864e5)) return saved.runs;
  if(!online) return null;
  try{ let runs;
    if(A.src){ const P = await fetch(A.src).then(r => r.json()); const [la, lo, kk] = P.enc; runs = P.runs.map(r => ({n: r.n || "", p: r.p.map(([a, b]) => [+(la + a/kk).toFixed(5), +(lo - b/kk).toFixed(5)])})); }
    else { const P = await loadPistes(A.q); runs = (P.runs||[]).filter(r => r.type === "nordic" && r.pts?.length > 1).map(r => ({n: r.name || "", p: r.pts.map(([a, b]) => [+a.toFixed(5), +b.toFixed(5)])})); }
    runs = (runs||[]).filter(r => r.p.length > 1 && km(r.p[0][0], r.p[0][1], A.home.lat, A.home.lon) < 12);
    if(runs.length){ store.set(k, {t: Date.now(), runs}); return runs; }
  }catch(e){}
  return saved?.runs || null;
}
function gpsTileHTML(name){ const A = GPS_AREAS[name]; if(!A) return ""; const ready = !!store.get("trl:" + A.key, null)?.runs?.length;
  return `<div class="tm-tile"><button class="tm-open gp-open" data-gp="${esc(name)}"><span class="gp-th"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18c3-1 4-6 8-7s5 3 8 2"/><path d="M4 9c4 0 5-4 9-4"/><circle cx="12" cy="13" r="2.4" fill="currentColor" stroke="none"/><circle cx="12" cy="13" r="5.5" opacity=".35"/></svg><small>Where am I?</small></span></button>
    <div class="tm-cap"><b>Live map · GPS</b><span class="gp-ok ${ready? "on" : ""}">${ready? "✓ Works with no signal" : "Saving for no-signal use…"}</span></div></div>`; }

async function renderTrailMaps(){
  const card = $("#tmCard"); if(!card || !S.loc) return; const L0 = S.loc;
  const maps = TRAIL_MAPS[L0.name] || [], site = RESORT_SITE[L0.name], gpA = GPS_AREAS[L0.name], tfA = TF_REGIONS[L0.name];
  if(!maps.length && !site && !gpA && !tfA){ card.remove(); return; }
  if(gpA && !store.get("trl:" + gpA.key, null)?.runs?.length && !S.gpPre){ S.gpPre = true; gpsTrails(gpA).then(r => { S.gpPre = false; if(r && S.loc === L0) renderTrailMaps(); }); }
  const saved = await Promise.all(maps.map(t=>tmSaved(t.url))); if(S.loc!==L0) return;
  card.innerHTML = `<div class="card-h"><h2>Trail Maps</h2>${maps.length? `<span class="muted">official maps</span>` : ""}</div>
    ${maps.length || gpA || tfA? `<div class="tm-row">${gpA? gpsTileHTML(L0.name) : ""}${tfTileHTML(L0.name)}${maps.map((t,i)=>{ const th = localStorage.getItem(tmThumbKey(t.url));
      return `<div class="tm-tile"><button class="tm-open" data-i="${i}">${th? `<img src="${th}" alt="">` : `<span class="tm-ph">${ico(ICONS.map,28)}<small>Tap to open</small></span>`}</button>
        <div class="tm-cap"><b>${esc(t.name)}</b><button class="tm-dl ${saved[i]?"on":""}" data-s="${i}">${saved[i]? "✓ Saved offline" : "⤓ Download offline"}</button></div></div>`; }).join("")}</div>`
    : `<a class="cam-resort" href="${site}" target="_blank" rel="noopener"><span class="cam-ic">${ico(ICONS.map,20)}</span><span><b>Trail map on ${siteHost(site)}</b><small>The resort's current lift and trail map</small></span><span style="color:var(--ice)">↗</span></a>`}
    ${maps.length? `<div class="muted" style="font-size:11px;margin-top:8px">From ${[...new Set(maps.map(t=>t.by))].join(", ")}</div>` : ""}`;
  card.querySelectorAll(".tm-open").forEach(b=>b.onclick=()=> b.dataset.gp? gpsOpen(b.dataset.gp) : b.dataset.tf? tfOpen(b.dataset.tf) : tmViewer(maps[+b.dataset.i]));
  card.querySelectorAll(".tm-dl").forEach(b=>b.onclick=async()=>{ const t = maps[+b.dataset.s];
    if(b.classList.contains("on")){ if(confirm(`Remove the offline copy of ${t.name}?`)){ await tmUnsave(t); renderTrailMaps(); } return; }
    b.disabled = true; b.textContent = "Downloading…";
    try{ const n = await tmSave(t); toast(`${t.name} saved for offline (${fmtMB(n)})`); }catch(e){ toast(e.message || "The download didn't finish. Try again with better signal."); }
    renderTrailMaps(); });
}
async function tmViewer(tm){
  let v = $("#tmView"); if(!v){ v = document.createElement("div"); v.id = "tmView"; document.body.appendChild(v); }
  v.innerHTML = `<div class="tv-h"><span><b>${esc(tm.name)}</b><small>${esc(S.loc?.name.replace(/,\s*\w\w$/,"")||"")}</small></span><button class="cb-x" id="tvX" aria-label="Close">✕</button></div>
    <div id="tvMap"><div class="tv-msg" id="tvMsg">Loading map…</div></div>
    <div class="tv-f"><span id="tvPg"></span><button class="btn" id="tvDl"></button><a class="btn" style="text-decoration:none" href="${tm.url}" target="_blank" rel="noopener">Original ↗</a></div>`;
  v.classList.add("on"); document.body.style.overflow = "hidden";
  let m, url, page = 1, buf;
  const close = () => { v.classList.remove("on"); document.body.style.overflow = ""; if(m) m.remove(); if(url) URL.revokeObjectURL(url); v.innerHTML = ""; renderTrailMaps(); };
  $("#tvX").onclick = close;
  const setDl = async () => { const b = $("#tvDl"); if(!b) return; const on = await tmSaved(tm.url); b.textContent = on? "✓ Saved offline" : "⤓ Download offline"; b.disabled = on;
    b.onclick = async () => { b.disabled = true; b.textContent = "Saving…"; try{ const n = await tmSave(tm); toast(`Saved for offline (${fmtMB(n)})`); }catch(e){ toast(e.message||"The download didn't finish. Try again with better signal."); } setDl(); }; };
  setDl();
  const msg = t => { const el = $("#tvMsg"); if(el) el.textContent = t; };
  try{
    buf = await tmBytes(tm.url, (got, tot) => msg(tot? `Loading map… ${Math.round(got/tot*100)}%` : `Loading map… ${fmtMB(got)}`));
    msg("Drawing map…"); const doc = await tmDoc(buf); let gen = 0;
    // Draw a quick sharp-enough version first, then swap in a detailed one for zooming in.
    const toURL = async cv => URL.createObjectURL(await new Promise(r=>cv.toBlob(r, "image/jpeg", .88)));
    const draw = async () => {
      const my = ++gen; msg("Drawing map…"); await needMap();
      const {cv, pages} = await tmRenderDoc(doc, page, 1600); if(my!==gen || !$("#tvMap")) return;
      if(page===1 && !localStorage.getItem(tmThumbKey(tm.url))) tmThumbFrom(cv, tm.url);
      if(url) URL.revokeObjectURL(url); url = await toURL(cv);
      const host = $("#tvMap"); if(m){ m.remove(); m = null; } host.innerHTML = "";
      const b = [[0,0],[cv.height, cv.width]];
      m = L.map(host,{crs:L.CRS.Simple, minZoom:-6, maxZoom:3, zoomSnap:0, attributionControl:false, zoomControl:false, maxBoundsViscosity:.8});
      const ov = L.imageOverlay(url, b).addTo(m); m.fitBounds(b); m.setMinZoom(m.getZoom()-.5); m.setMaxBounds(L.latLngBounds(b).pad(.15));
      const pg = $("#tvPg"); if(pg) pg.innerHTML = pages>1? `<button class="btn" data-p="-1" ${page<=1?"disabled":""}>‹</button> Page ${page} of ${pages} <button class="btn" data-p="1" ${page>=pages?"disabled":""}>›</button>` : `<span class="muted">Pinch to zoom</span>`;
      pg?.querySelectorAll("[data-p]").forEach(x=>x.onclick=()=>{ page += +x.dataset.p; draw(); });
      const hi = await tmRenderDoc(doc, page, 3600).catch(()=>null); if(!hi || my!==gen || !m) return;
      const u2 = await toURL(hi.cv); if(my!==gen || !m){ URL.revokeObjectURL(u2); return; }
      ov.setUrl(u2); URL.revokeObjectURL(url); url = u2;
    };
    await draw();
  }catch(e){ msg((navigator.onLine? "" : "You're offline and this map isn't downloaded. ") + (e.message || "The map didn't load.")); }
}

/* ---------- Favorites view switcher ---------- */
const FAV_VIEWS = [["snow","Snow"],["forecast","Forecast"],["report","Report"],["weather","Weather"],["cams","Cams"]];
S.favRep = {};
async function favReport(sp){
  const k=sp.name, X=S.favRep[k]; if(X && Date.now()-X.at < 15*60e3) return X;
  const q=`lat=${sp.lat.toFixed(4)}&lon=${sp.lon.toFixed(4)}`;
  const [obs, rep] = await Promise.all([api(`/obs?${q}`).catch(()=>null), api(`/report?spot=${encodeURIComponent(sp.name)}`).catch(()=>null)]);
  return S.favRep[k] = {at:Date.now(), obs, rep};
}
function favBodyHTML(view, sp, r){
  if(view==="forecast"){ const dn=(r.dn||[]).slice(0,5); if(!dn.length) return "";
    return `<div class="ff">${dn.map(x=>`<div class="ff-d"><b>${x.d===todayStr()?"Today":dow(x.d)}</b>
      <div class="ff-s"><span class="${x.day>=0.5?"y":""}">${fmtSnow(x.day,0)}</span><span class="${x.night>=0.5?"y":""}">${fmtSnow(x.night,0)}</span></div>
      <small>${fmtT(x.hi)} / ${fmtT(x.lo)}</small></div>`).join("")}</div><div class="ff-k"><span>day</span><span>night</span> snow · summit</div>`; }
  if(view==="weather"){ const n=r.now; if(!n) return "";
    const c={P:n.P, frac:n.T<=0.5?1:0, CC:n.CC}; const hr=spotHour();
    return `<div class="fw"><div class="fw-now">${wxIcon(c,hr,34)}<div><b class="num">${fmtT(n.T)}</b><small>${SKY_TEXT[skyKind(c)]}</small></div><div class="fw-w"><b>${fmtWind(n.W)} ${windU()}</b><small>${compass(n.WD)} · summit</small></div></div>
      <div class="fw-days">${(r.dn||[]).slice(0,5).map(x=>`<div><b>${x.d===todayStr()?"Today":dow(x.d)}</b>${wxIcon({P:x.day+x.night>0.5?1:0, frac:x.hi<=1?1:0, CC:x.cc},13,22)}<small>${fmtT(x.hi)}<br>${fmtT(x.lo)}</small></div>`).join("")}</div></div>`; }
  if(view==="report"){ const X=S.favRep[sp.name]; if(!X) return `<div class="skel" style="height:64px"></div>`;
    const st=(X.obs?.stations||[])[0], R=X.rep?.resort; const near = st && st.km<=SNOTEL_MAX_KM;
    const nw = R && isNum(R.new24) ? [R.new24, provChip("rep", R.date)] : near && isNum(st.new24) ? [st.new24, provChip("meas", st.name)] : [r.last24, provChip("est")];
    return `<div class="fr"><div><b class="num">${fmtSnow(nw[0],0)}</b><small>New snow</small></div><div><b class="num">${R&&isNum(R.base)? fmtSnow(R.base,0) : near&&isNum(st.depth)? fmtSnow(st.depth,0) : "—"}</b><small>${R&&isNum(R.base)? "Base depth" : "Snow depth"}</small></div><div><b>${R&&R.lifts&&S.mode==="alpine"? `${R.liftsOpen}/${R.lifts}` : near&&isNum(st.new72)? fmtSnow(st.new72,0) : "—"}</b><small>${R&&R.lifts&&S.mode==="alpine"? "Lifts open" : "New 72h"}</small></div></div>
      <div class="fr-src">${nw[1]}${statusPill(X.rep)}</div>`; }
  if(view==="cams"){ const mine=favCams().filter(c=>km(sp.lat,sp.lon,c.lat,c.lon)<=12); const X=S.favRep[sp.name]; const auto=[...(RESORT_CAMS[sp.name]||[]), ...(X?.cams||[])].filter(c=>!mine.some(m=>camKey(m)===camKey(c))).slice(0, Math.max(0,2-mine.length));
    const list=[...mine, ...auto]; const links=CAM_LINKS[sp.name]||[];
    if(!list.length && !links.length) return `<div class="muted">No cameras near this spot yet.</div>`;
    const L4 = list.slice(0,4).map(c=>({...c, mi:Math.round(km(sp.lat,sp.lon,c.lat,c.lon)*0.621*10)/10}));
    return `${list.length? `<div class="cams-grid" data-cvl="${encodeURIComponent(JSON.stringify(L4.map(c=>({name:c.name, img:c.img, page:c.page, src:c.src, route:c.route, live:c.live, mi:c.mi}))))}">${L4.map((c,k)=>camTile(c, false, k)).join("")}</div>`:""}${(RESORT_CAMS[sp.name]? [] : links).map(([t,u])=>`<a class="cam-resort" href="${u}" target="_blank" rel="noopener" onclick="event.stopPropagation()"><span class="cam-ic">${ico(ICONS.camera,20)}</span><span><b>${t}</b></span><span style="color:var(--ice)">↗</span></a>`).join("")}`; }
  return null;
}
async function prepFavView(view, list){
  if(view==="report") await Promise.all(list.map(sp=>favReport(sp).catch(()=>null)));
  if(view==="cams") await Promise.all(list.filter(sp=>OREGON(sp.name)).map(async sp=>{ const X=S.favRep[sp.name] ||= {at:0}; if(!X.cams) X.cams = await loadSpotCams(sp); }));
}

/* ---------- Offline ---------- */
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("/sw.js").catch(()=>{});
function updateOnline(){ document.body.classList.toggle("offline", !navigator.onLine); const p=$("#offPill"); if(p){ p.textContent = !navigator.onLine? "Offline · showing saved forecast" : "Couldn't refresh · showing saved forecast"; p.classList.toggle("on", !navigator.onLine || !!S.refreshFailed); } }
// the pill also shows when the phone is online but the forecast couldn't be refreshed (weather service down, bad signal)
function savedPill(on){ S.refreshFailed = on; updateOnline(); }
addEventListener("online", ()=>{ updateOnline(); if(S.loc) load(S.loc); }); addEventListener("offline", updateOnline);

/* ---------- Powder card (shareable image) ---------- */

/* ---------- Storm recap card: what Snowline said vs what fell ---------- */
function recapData(){
  const v = extrasFor(S.loc).verify;
  const ps = (v?.resort?.storms||[]).some(x=>x.snowline!=null && !x.ongoing)? null : (v?.resort?.plot?.storms||[]).find(x=>x.snowline!=null && !x.ongoing);   // Bachelor's report is the number of record; the depth sensor (which reads settling snow low) only when there's no report
  if(ps){ const said = ps.snowline, got = ps.measured, miss = said - got, close = Math.abs(miss) <= Math.max(2, .25*got), nailed = Math.abs(miss) <= Math.max(1, .1*got);
    return {st:{obsSnow: got, start: ps.start, end: ps.end}, said, who:"Snowline said", fell:"Snow plot measured", verdict: nailed? "NAILED IT" : close? "CLOSE" : miss < 0? "MORE THAN FORECAST" : "LESS THAN FORECAST",
      nailed, close, range: spanTxt(ps.start, ps.end), station: null, source: "Mt. Bachelor's snow plot sensor", record: v.resort.plot.record}; }
  const rs = (v?.resort?.storms||[]).find(x=>x.snowline!=null && !x.ongoing);
  if(rs){ const said = rs.snowline, miss = said - rs.reported, close = Math.abs(miss) <= Math.max(2, .25*rs.reported), nailed = Math.abs(miss) <= Math.max(1, .1*rs.reported);
    return {st:{obsSnow: rs.reported, start: rs.start, end: rs.end}, said, who:"Snowline said", fell:`${v.resort.name} reported`, verdict: nailed? "NAILED IT" : close? "CLOSE" : miss < 0? "MORE THAN FORECAST" : "LESS THAN FORECAST",
      nailed, close, range: spanTxt(rs.start, rs.end), station: null, source: `${v.resort.name}'s own snow report`, record: v.resort.record}; }
  const st = (v?.storms||[]).filter(x=>!x.ongoing)[0]; if(!st) return null;
  const said = isNum(st.snowline?.s)? st.snowline.s : st.fcstSnow, who = isNum(st.snowline?.s)? "Snowline said" : "Forecast said";
  const miss = said - st.obsSnow, close = Math.abs(miss) <= Math.max(2, .25*st.obsSnow), nailed = Math.abs(miss) <= Math.max(1, .1*st.obsSnow);
  const verdict = nailed? "NAILED IT" : close? "CLOSE" : miss < 0? "MORE THAN FORECAST" : "LESS THAN FORECAST";
  const range = st.start===st.end? `${dow(st.start)} ${md(st.start)}` : `${dow(st.start)}–${dow(st.end)} ${md(st.start)}`;
  return {st, said, who, verdict, nailed, close, range, station: v.station.name, record: v.record};
}

// Share a storm receipt when Snowline was close, or when more fell than forecast. A storm that came in under the
// forecast stays on the record (receipt strip + accuracy page) but isn't made into a card to post.
function recapShareable(R){ return !!R && (R.close || R.st.obsSnow > R.said); }

/* ---------- Share card: made to get friends fired up ---------- */
function shareStory(){
  const {C, SIM} = S.ctx; const daily = C.consDays.map(d=>d.day+d.night).slice(0,10);
  // the biggest storm in the next 7 days (consecutive days with 1"+), else the snowiest day
  const storms = []; let cur = null;
  daily.forEach((v,k)=>{ if(v>=0.5){ if(!cur) cur={s:k,e:k,tot:0}; cur.e=k; cur.tot+=v; } else if(cur){ storms.push(cur); cur=null; } }); if(cur) storms.push(cur);   // 0.5″ shows as 1″ on the bars, same as "This week"
  const st = storms.filter(x=>x.s<7 && x.tot>=1).sort((a,b)=>b.tot-a.tot)[0] || null;
  let bk = 0; for(let k=0;k<7;k++) if(daily[k]>daily[bk]) bk=k;
  const tot = st? st.tot : daily[bk], big = st? Math.max(...daily.slice(st.s, st.e+1)) : daily[bk], bigK = st? daily.indexOf(big, st.s) : bk;
  const when = st? (st.e>st.s? `${dow(C.days[st.s])}–${dow(C.days[st.e])}` : dayLabel(C.days[st.s])) : dayLabel(C.days[bk]);
  const ten = windowTotal(daily, 10);
  // the same cautious range as "This week"; the headline goes by the LOW end, so the card never oversells
  const R = stormRange(C, st? Array.from({length: st.e - st.s + 1}, (_, k) => st.s + k) : [bk]), amtTxt = snowRangeTxt(R.v, R.lo, R.hi).replace(/^about /, ""), lo = R.lo;
  const headline = lo>=18? "IT'S GONNA DUMP" : lo>=10? "POW DAY INCOMING" : lo>=5? "SNOW ON THE WAY" : lo>=1.5? "FRESH SNOW COMING" : "SKI DAY AHEAD";
  const x = daySummary(C,SIM,C.days[bigK]);
  return {daily, st, tot, big, bigK, when, ten, headline, x, amtTxt, lo, split: R.split};
}
// Snow Summary as a picture: the same numbers as the card (last 24 h with its source, the next 1–5 and 6–10 days, ten
// daily bars), clean and readable in a group chat. Shared from the small button in the card's header.
function spotLink(L0){ const SHORT = {"Mt. Bachelor, OR":"bachelor","Mt. Bachelor Nordic Center, OR":"nordic","Meissner Nordic (Bend), OR":"meissner","Elk Lake Resort (Nordic), OR":"elk-lake"}[L0.name], preset = PRESETS.some(p=>p.name===L0.name);
  return SHORT? `${location.origin}/${SHORT}` : location.origin + location.pathname + (preset? `?s=${encodeURIComponent(L0.name)}` : `?n=${encodeURIComponent(L0.name)}&lat=${L0.lat.toFixed(4)}&lon=${L0.lon.toFixed(4)}&b=${Math.round(L0.base)}&t=${Math.round(L0.top)}`); }


document.addEventListener("click", e => { const b = e.target.closest?.("#ssShare"); if(b) shareSummary(b); });


/* ================= Sheets ================= */
var openSheet = function(id){ const sh = $("#"+id); if(!sh) return; if(!sh.classList.contains("on")) sh._ret = document.activeElement;
  sh.setAttribute("role", "dialog"); sh.setAttribute("aria-modal", "true"); const h = sh.querySelector(".sheet-h h2"); if(h){ h.id = h.id || id + "-t"; sh.setAttribute("aria-labelledby", h.id); }
  sh.classList.add("on"); document.body.style.overflow="hidden"; if(id==="setSheet") renderSyncBox();
  // focus lands in the sheet (on its title, so nothing is pressed by accident), and goes back where it was on close
  setTimeout(() => { if(!sh.classList.contains("on")) return; if(h){ h.tabIndex = -1; h.focus({preventScroll: true}); } }, 60); };
var closeSheet = function(id){ const sh = $("#"+id); if(!sh) return; const was = sh.classList.contains("on"); sh.classList.remove("on"); if(!document.querySelector(".sheet.on")) document.body.style.overflow="";
  if(was && sh._ret && document.contains(sh._ret)){ try{ sh._ret.focus({preventScroll: true}); }catch(e){} } sh._ret = null; };
// Sheets join the history, so the phone's back button / gesture closes them instead of leaving the app.
const _openSheet = openSheet, _closeSheet = closeSheet;
openSheet = function(id){ const was = document.querySelector(".sheet.on"); _openSheet(id); if(!was && history.state?.sheet !== id) history.pushState({sheet:id}, "", location.href); };
closeSheet = function(id, fromPop){ _closeSheet(id); if(!fromPop && history.state?.sheet && !document.querySelector(".sheet.on")) history.back(); };
addEventListener("popstate", ()=>{ const open = [...document.querySelectorAll(".sheet.on")]; if(open.length && !history.state?.sheet) open.forEach(s=>closeSheet(s.id, true)); });

// Esc closes whatever is on top: a full-screen viewer first (they handle their own Esc), else the top sheet, else the day peek
addEventListener("keydown", e=>{ if(e.key !== "Escape" || e.defaultPrevented) return;
  if(document.querySelector(".np-sheet,.cv-sheet")) return;                                   // these close themselves on Esc
  const gp = [...document.querySelectorAll(".gp-sheet")].at(-1); if(gp){ gp.querySelector(".np-x")?.click(); return; }   // radar, morning card, trail map
  const open = [...document.querySelectorAll(".sheet.on")]; if(open.length){ closeSheet(open.at(-1).id); return; }
  if(S.peek){ try{ closePeek(); }catch(_){} } });
// Swipe a sheet down to close it (from its top, when it's scrolled to the top). Charts and maps keep their own drags.
function sheetSwipe(sh, close){
  // The sheet only follows the finger once the drag is clearly downward. Sideways (the hourly table) and upward
  // (scrolling the sheet) are left entirely to the browser, so nothing fights the scroll.
  const b = sh.querySelector(".sheet-b"); if(!b || b._swipe) return; b._swipe = true; let y0=null, x0=0, dy=0, t0=0, drag=false;
  b.addEventListener("touchstart",e=>{ drag=false; if(b.scrollTop<=0 && e.touches.length===1 && !e.target.closest("#map,input,select,canvas,.fx-tabs,.seg")){ y0=e.touches[0].clientY; x0=e.touches[0].clientX; dy=0; t0=Date.now(); } else y0=null; },{passive:true});
  b.addEventListener("touchmove",e=>{ if(y0==null) return; const p=e.touches[0], ddx=p.clientX-x0, ddy=p.clientY-y0;
    if(!drag){ if(Math.abs(ddx) < 8 && Math.abs(ddy) < 8) return;
      if(ddy > 0 && ddy > Math.abs(ddx)*1.5 && b.scrollTop<=0){ drag=true; t0=Date.now(); b.style.transition="none"; } else { y0=null; return; } }
    dy=Math.max(0,ddy); b.style.transform=`translateY(${dy}px)`; },{passive:true});
  const end=()=>{ if(!drag){ y0=null; return; } const fast = dy > 40 && dy/(Date.now()-t0) > 0.6; b.style.transition=""; b.style.transform=""; if(dy > 90 || fast) close(); y0=null; drag=false; };
  b.addEventListener("touchend",end); b.addEventListener("touchcancel",end);
}
document.querySelectorAll(".sheet").forEach(sh=>{
  sh.addEventListener("click", e=>{ if(e.target===sh) closeSheet(sh.id); });
  sh.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>closeSheet(sh.id));
  sheetSwipe(sh, ()=>closeSheet(sh.id));
});

/* ================= Location sheet ================= */
function spotRow(sp, opts={}){
  const nordic = sp.xc || /Nordic|Trails|Lodge|XC|Birkie/i.test(sp.name);
  return `<button class="li" data-spot="${encodeURIComponent(sp.name)}">${opts.rank?`<span class="rk">${opts.rank}</span>`:""}<span class="nm"><b>${sp.name}${nordic?'<span class="tag">XC</span>':""}</b><small>${Math.round(sp.base).toLocaleString()}–${Math.round(sp.top).toLocaleString()} ft</small></span>${S.loc?.name===sp.name?'<span style="color:var(--ice)">●</span>':""}</button>`;
}
/* Central Oregon first: the spots most people here look for, plus easy search by everyday names */
const CO_RESORTS = ["Mt. Bachelor, OR", "Mt. Bachelor Nordic Center, OR", "Meissner Nordic (Bend), OR", "Elk Lake Resort (Nordic), OR", "Hoodoo, OR", "Willamette Pass, OR"];
// One-time tidy: favorites used to be added newest-first. Put the Central Oregon areas in their usual order
// (Bachelor, Bachelor Nordic, Meissner, Elk Lake…), everything else after them as before. Reorder anytime in Favorites → Edit.
if(!store.get("favOrder1") && Array.isArray(S.favs) && S.favs.length > 1){
  const rank = f => { const i = CO_RESORTS.indexOf(f.name); return i < 0? 100 : i; };
  S.favs = S.favs.map((f,i)=>[f,i]).sort((a,b)=>rank(a[0])-rank(b[0]) || a[1]-b[1]).map(x=>x[0]); store.set("favs", S.favs);
  setTimeout(()=>{ try{ syncSoon(); pushSync(); updateTop(); }catch(e){} }, 2000);   // keep synced devices and alerts in the same order
}
store.set("favOrder1", 1);
const SPOT_AKA = {
  "Mt. Bachelor, OR": "mount bachelor mt bachelor mtb bachelor butte bend ski resort sunrise west village pine marten summit",
  "Mt. Bachelor Nordic Center, OR": "mount bachelor nordic mt bachelor nordic cross country xc skate classic bachelor nordic lodge west village",
  "Meissner Nordic (Bend), OR": "virginia meissner sno park snopark nordic cross country xc skate bend swampy wanoga",
  "Elk Lake Resort (Nordic), OR": "elk lake resort nordic cross country xc skate classic loop cascade lakes bend",
  "Hoodoo, OR": "hoodoo ski area santiam pass sisters",
  "Willamette Pass, OR": "willamette pass odell lake crescent",
  "Tumalo Mountain, OR": "tumalo mtn dutchman flat sno park backcountry tour bc",
  "Ball Butte, OR": "ball butte dutchman flat backcountry tour bc",
  "Broken Top, OR": "broken top dutchman flat backcountry tour bc",
  "Tam McArthur Rim, OR": "tam mcarthur rim three creek lake sisters backcountry tour bc",
  "South Sister, OR": "south sister three sisters devils lake backcountry tour bc",
  "Paulina Peak, OR": "paulina peak newberry crater la pine backcountry tour bc",
  "Mt. Hood Meadows, OR": "mount hood meadows mt hood", "Timberline, OR": "timberline lodge mount hood mt hood",
  "Teacup Lake Nordic (Mt. Hood), OR": "teacup nordic mount hood mt hood cross country xc",
  "Mt. Ashland, OR": "mount ashland", "Mt. Baker, WA": "mount baker", "Mt. Spokane, WA": "mount spokane",
  "Birkie Trail (Cable, WI)": "american birkebeiner birkie cable hayward telemark",
  "Methow Valley Trails, WA": "methow mazama winthrop cross country xc"
};
const normQ = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\bsainte?\b/g, "st").replace(/\bmount\b/g, "mt").replace(/\bmtn\b/g, "mountain").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
function matchSpots(q){
  const words = normQ(q).split(" ").filter(Boolean); if(!words.length) return [];
  const seen = new Set(), all = [...S.favs, ...PRESETS].filter(p=> !seen.has(p.name) && seen.add(p.name));
  return all.map(p=>{ const hay = normQ(p.name + " " + (SPOT_AKA[p.name]||""));
      if(!words.every(w=> hay.split(" ").some(h=>h.startsWith(w)))) return null;
      const name = normQ(p.name); let sc = name.startsWith(words[0])? 3 : name.includes(words[0])? 2 : 1;
      if(CO_RESORTS.includes(p.name)) sc += 1; if(S.favs.some(f=>f.name===p.name)) sc += 1;
      return {p, sc}; }).filter(Boolean).sort((a,b)=>b.sc-a.sc).slice(0, 8).map(x=>x.p);
}
function bindSpotRows(root){
  root.querySelectorAll("[data-spot]").forEach(b=>b.onclick=()=>{ const n=decodeURIComponent(b.dataset.spot); const sp=[...S.favs,...PRESETS].find(x=>x.name===n); closeSheet("locSheet"); if(location.hash && location.hash!=="#forecast" && location.hash!=="#maps" && location.hash!=="#outlook") location.hash="forecast"; load(sp); });
}
function renderLocList(){
  const groups = {}; PRESETS.filter(p=>!CO_RESORTS.includes(p.name) && !p.bc).forEach(p=>{ const r = regionOf2(p.name); (groups[r] ||= []).push(p); });
  groups["Central Oregon"] = CO_RESORTS.map(n=>PRESETS.find(p=>p.name===n)).filter(Boolean);
  groups["Central Oregon backcountry"] = PRESETS.filter(p=>p.bc);
  const order = ["Central Oregon","Central Oregon backcountry","Pacific NW","Rockies","California","Midwest","Other"];
  $("#locList").innerHTML =
    (S.favs.length? `<div class="grp">★ Favorites</div><div class="list">${S.favs.map(f=>spotRow(f)).join("")}</div>`:"") +
    order.filter(r=>groups[r]).map(r=>`<div class="grp">${r}</div><div class="list">${groups[r].map(p=>spotRow(p)).join("")}</div>`).join("");
  $("#locList").querySelectorAll("[data-spot]").forEach(b=>b.onclick=()=>{ const n=decodeURIComponent(b.dataset.spot); const sp=[...S.favs,...PRESETS].find(x=>x.name===n); closeSheet("locSheet"); if(location.hash && location.hash!=="#forecast" && location.hash!=="#maps" && location.hash!=="#outlook") location.hash="forecast"; load(sp); });
}
$("#locBtn").onclick = () => { renderLocList(); $("#q").value=""; $("#res").innerHTML=""; $("#locList").hidden=false; openSheet("locSheet"); };
$("#setBtn").onclick = () => openSheet("setSheet");
$("#ltBtn").onclick = () => $("#locBtn").click();
$("#shareBtn").onclick = () => openShareSheet();
$("#bellBtn").onclick = () => openBell();
$("#favBtn").onclick = () => { if(!S.loc) return; const i = S.favs.findIndex(f=>f.name===S.loc.name); if(i>=0) S.favs.splice(i,1); else S.favs.push({...S.loc}); store.set("favs",S.favs); updateTop(); pushSync(); toast(i>=0? "Removed from Favorites" : "Saved to Favorites"); };

/* ---------- Search: Snowline spots, then every named ski area (OpenSkiMap), then towns and peaks ---------- */
const STATES = {AL:"alabama",AK:"alaska",AZ:"arizona",AR:"arkansas",CA:"california",CO:"colorado",CT:"connecticut",DE:"delaware",FL:"florida",GA:"georgia",HI:"hawaii",ID:"idaho",IL:"illinois",IN:"indiana",IA:"iowa",KS:"kansas",KY:"kentucky",LA:"louisiana",ME:"maine",MD:"maryland",MA:"massachusetts",MI:"michigan",MN:"minnesota",MS:"mississippi",MO:"missouri",MT:"montana",NE:"nebraska",NV:"nevada",NH:"new hampshire",NJ:"new jersey",NM:"new mexico",NY:"new york",NC:"north carolina",ND:"north dakota",OH:"ohio",OK:"oklahoma",OR:"oregon",PA:"pennsylvania",RI:"rhode island",SC:"south carolina",SD:"south dakota",TN:"tennessee",TX:"texas",UT:"utah",VT:"vermont",VA:"virginia",WA:"washington",WV:"west virginia",WI:"wisconsin",WY:"wyoming",
  AB:"alberta",BC:"british columbia",MB:"manitoba",NB:"new brunswick",NL:"newfoundland",NS:"nova scotia",ON:"ontario",QC:"quebec",SK:"saskatchewan",YT:"yukon",NT:"northwest territories"};
const Q_ALIAS = { slc:"salt lake city", jh:"jackson hole", lcc:"little cottonwood", bcc:"big cottonwood", pc:"park city", cda:"coeur d alene", st:"st", saint:"st", ste:"st", sainte:"st", mtn:"mountain", xcountry:"xc" };
const KIND_W = { xc:"n", nordic:"n", classic:"n", skate:"n", skating:"n", langlauf:"n", resort:"a", resorts:"a", alpine:"a", downhill:"a", lifts:"a" };
const STOP_W = new Set(["near","in","by","around","at","the","of","ski","skiing","area","areas","center","centre","trail","trails","cross","country","place","places","to"]);
const BEND = [44.058, -121.315];
const AREAS = { rows:null, p:null, src:"" };
function loadAreas(){ return AREAS.p ||= fetch("/skiareas.json").then(r=>r.ok? r.json() : {rows:[]}).then(j=>{ AREAS.src = j.source||"";
  AREAS.rows = (j.rows||[]).map(r=>{ const [name,lat,lon,kind,cc,reg,loc,lo,hi] = r;
    return {name, lat, lon, kind, cc, reg, loc, lo, hi, nt: normQ(name).split(" "), ot: normQ(`${loc} ${reg} ${STATES[reg]||""}`).split(" ").filter(Boolean)}; });
  return AREAS.rows; }).catch(()=> (AREAS.rows = [])); }
function lev(a, b){ if(Math.abs(a.length-b.length)>2) return 9; const d = Array.from({length:a.length+1}, (_,i)=>[i]); for(let j=1;j<=b.length;j++) d[0][j]=j;
  for(let i=1;i<=a.length;i++) for(let j=1;j<=b.length;j++){ d[i][j] = Math.min(d[i-1][j]+1, d[i][j-1]+1, d[i-1][j-1]+(a[i-1]===b[j-1]?0:1)); if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]) d[i][j]=Math.min(d[i][j], d[i-2][j-2]+1); }
  return d[a.length][b.length]; }
function tokScore(q, toks){ let best = 0;
  for(const h of toks){ if(!h) continue;
    if(h===q) return 4; if(h.startsWith(q)) { best = Math.max(best, 3); continue; }
    if(q.length>=4){ const tol = q.length>=7? 2 : 1; if(lev(q, h)<=tol || (h.length>q.length && lev(q, h.slice(0,q.length))<=1)) best = Math.max(best, 2); } }
  return best; }
function parseQ(q){
  let words = normQ(q).split(" ").filter(Boolean).flatMap(w=> (Q_ALIAS[w]||w).split(" "));
  if(/\bcross country\b/.test(normQ(q))) words.push("xc");
  let kind = null; words.forEach(w=>{ if(KIND_W[w]) kind = KIND_W[w]; });
  const req = words.filter(w=> !KIND_W[w] && !STOP_W.has(w));
  return { kind, req, place: req.join(" ") };
}
function matchAreas(P){
  if(!AREAS.rows || !P.req.length) return [];
  const out = [], byPlace = [], nordicMode = S.mode==="skate" || S.mode==="classic";
  for(const a of AREAS.rows){
    if(P.kind && !a.kind.includes(P.kind)) continue;
    if(/^duplicate\b/i.test(a.name)) continue;
    let sc = 0, inName = 0, fuzzy = false;
    for(const w of P.req){ const n = tokScore(w, a.nt), o = tokScore(w, a.ot); if(!n && !o){ sc = -1; break; } if(Math.max(n,o)===2) fuzzy = true; if(n>=o){ sc += n*2; inName++; } else sc += o; }
    if(sc < 0) continue;
    if(normQ(a.name).startsWith(P.req.join(" "))) sc += 3;
    if(nordicMode? a.kind.includes("n") : a.kind.includes("a")) sc += 1;
    const d = km(BEND[0], BEND[1], a.lat, a.lon); if(d < 250) sc += 2; else if(a.cc==="US"||a.cc==="CA") sc += 1;
    (inName? out : byPlace).push({a, sc, d, fuzzy});
  }
  let list = out.length? out : byPlace; if(list.some(x=>!x.fuzzy)) list = list.filter(x=>!x.fuzzy);   // spelling guesses only when nothing matches as typed
  matchAreas.byPlace = !out.length && byPlace.length > 0;
  return list.sort((x,y)=> y.sc-x.sc || x.d-y.d).slice(0, 10).map(x=>x.a);
}
const areaKind = a => a.kind==="an"? "Resort + Nordic" : a.kind==="n"? "Nordic" : "Resort";
const areaWhere = a => [a.loc && a.loc!==a.name? a.loc : "", (a.cc==="US"||a.cc==="CA")? a.reg : [a.reg, a.cc].filter(Boolean).join(", ")].filter(Boolean).join(", ");
const areaEl = a => isNum(a.lo)&&isNum(a.hi)&&a.hi-a.lo>20? ` · ${Math.round(a.lo*FT).toLocaleString()}–${Math.round(a.hi*FT).toLocaleString()} ft` : "";
function areaRow(a, i, dist){ return `<button class="li" data-area="${i}"><span class="nm"><b>${esc(a.name)}${a.kind.includes("n")? '<span class="tag">XC</span>' : ""}</b><small>${areaKind(a)} · ${esc(areaWhere(a))}${areaEl(a)}${dist!=null? ` · ${Math.round(dist*0.621)} mi` : ""}</small></span></button>`; }
async function pickArea(a){
  closeSheet("locSheet"); if(location.hash && !["#forecast","#maps","#outlook"].includes(location.hash)) location.hash = "forecast";
  let lo = a.lo, hi = a.hi;
  if(!isNum(lo)){ try{ const j = await getJSON(`https://api.open-meteo.com/v1/elevation?latitude=${a.lat}&longitude=${a.lon}`); lo = j.elevation[0]; }catch(e){ lo = 1500; } }
  if(!isNum(hi) || hi-lo < 30) hi = lo + (a.kind==="n"? 120 : 450);
  const st = (a.cc==="US"||a.cc==="CA")? a.reg : (a.reg || a.cc);
  const loc = { name: st && !a.name.endsWith(st)? `${a.name}, ${st}` : a.name, lat:a.lat, lon:a.lon, base: Math.round(lo*FT), top: Math.round(hi*FT), xc: a.kind.includes("n") || undefined };
  if(a.kind==="n" && S.mode==="alpine"){ setMode(store.get("xcMode","skate")); toast("Switched to Nordic for this trail system"); }
  load(loc);
}
let qT, qSeq = 0;
$("#q").oninput = e => { clearTimeout(qT); const q = e.target.value.trim(), seq = ++qSeq;
  if(q.length<2){ $("#res").innerHTML=""; $("#locList").hidden=false; return; }
  $("#locList").hidden = true;
  const P = parseQ(q), mine = matchSpots(P.req.join(" ") || q);
  const words = n => normQ(n).split(" ").filter(w=>w.length>=4);
  const near = (p, list) => list.some(m=>{ const d = km(m.lat, m.lon, p.lat, p.lon); return d < 3 || (p.name && d < 45 && words(p.name).some(w=>words(m.name).includes(w))); });
  let areas = [], nearby = [], places = [], nearName = "";
  const draw = () => { if(seq!==qSeq) return;
    const A = [...areas, ...nearby.map(x=>x.a)];
    let h = mine.length? `<div class="grp">Snowline spots</div><div class="list">${mine.map(p=>spotRow(p)).join("")}</div>` : "";
    if(areas.length) h += `<div class="grp">Ski areas</div><div class="list">${areas.map((a,i)=>areaRow(a,i)).join("")}</div>`;
    if(nearby.length) h += `<div class="grp">${P.kind==="n"? "Nordic areas" : P.kind==="a"? "Ski resorts" : "Ski areas"} near ${esc(nearName)}</div><div class="list">${nearby.map((x,i)=>areaRow(x.a, areas.length+i, x.d)).join("")}</div>`;
    if(places.length) h += `<div class="grp">Towns and peaks</div><div class="list">${places.map((x,i)=>`<button class="li" data-i="${i}"><span class="nm"><b>${esc(x.name)}</b><small>${[x.admin1,x.country_code].filter(Boolean).join(", ")} · ${Math.round((x.elevation||0)*FT).toLocaleString()} ft · pick a point</small></span></button>`).join("")}</div>`;
    if(!h) h = `<div class="muted" style="padding:12px 2px">${AREAS.rows? "No matches yet. Try a town name, like “Bozeman xc” or “ski near Salt Lake City”." : "Searching…"}</div>`;
    if(A.length && AREAS.src) h += `<div class="muted" style="font-size:11px;margin:12px 2px 0">Ski areas from OpenSkiMap.org · © OpenStreetMap contributors</div>`;
    $("#res").innerHTML = h; bindSpotRows($("#res"));
    $("#res").querySelectorAll("[data-area]").forEach(b=>b.onclick=()=>pickArea(A[+b.dataset.area]));
    $("#res").querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{ const x=places[+b.dataset.i]; closeSheet("locSheet"); openPicker(x.latitude, x.longitude, `${x.name}${x.admin1?", "+x.admin1:""}`, Math.round((x.elevation||0)*FT)); });
  };
  draw();
  loadAreas().then(()=>{ if(seq!==qSeq) return; areas = matchAreas(P).filter(a=>!near(a, mine)); draw(); });
  qT = setTimeout(async()=>{ try{
    if(!P.place) return;
    const j = await getJSON(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(P.place)}&count=6&language=en&format=json`); await loadAreas();
    if(seq!==qSeq) return;
    // Of the places with this name, pick the one with the most ski areas around it (Sun Valley, Idaho over Sun Valley, Nevada)
    const around = x => AREAS.rows.reduce((n,a)=> n + (Math.abs(a.lat-x.latitude)<1.2 && Math.abs(a.lon-x.longitude)<1.6 && km(x.latitude,x.longitude,a.lat,a.lon)<130 && (!P.kind || a.kind.includes(P.kind))? 1 : 0), 0);
    const g = (j.results||[]).map(x=>{ const n = around(x); return {x, n: n + (n && x.longitude < -102? 50 : 0)}; }).sort((a,b)=> b.n-a.n || (b.x.population||0)-(a.x.population||0)).map(o=>o.x);   // the mountain West wins ties
    let town = g[0];
    // "sun valley nordic", "tahoe xc": center on the ski area with that name when there is one
    if(P.kind && !areas.length){ const hit = matchAreas({kind:null, req:P.req}); if(hit[0] && !matchAreas.byPlace) town = {name: hit[0].name, admin1: STATES[hit[0].reg]? hit[0].reg : "", latitude: hit[0].lat, longitude: hit[0].lon}; }
    if(town && !(mine.length && !P.kind) && (P.kind || !areas.length || matchAreas.byPlace)){ nearName = `${town.name}${town.admin1? ", "+town.admin1 : ""}`;
      if(matchAreas.byPlace) areas = [];   // "bozeman xc": one list, nearest first
      nearby = AREAS.rows.filter(a=> (!P.kind || a.kind.includes(P.kind)) && !areas.includes(a) && !near(a, mine)).map(a=>({a, d: km(town.latitude, town.longitude, a.lat, a.lon)})).filter(x=>x.d<130).sort((x,y)=>x.d-y.d).slice(0, 8); }
    places = g.filter(x=> !mine.some(p=>near({lat:x.latitude, lon:x.longitude}, [p]))).slice(0, nearby.length? 3 : 6);
    draw();
  }catch(err){} }, 280);
};
setTimeout(()=>{ $("#locBtn").addEventListener("click", ()=>loadAreas(), {once:true}); }, 0);   // fetch the index the first time the picker opens

/* ================= Map picker ================= */
let map, pin;
async function setPin(lat, lon, name, elFt){
  $("#pLL").value = lat.toFixed(4)+","+lon.toFixed(4); if(name) $("#pName").value = name;
  if(pin) pin.setLatLng([lat,lon]); else pin = L.circleMarker([lat,lon],{radius:9,color:"#7dd3fc",fillColor:"#38bdf8",fillOpacity:.85}).addTo(map);
  let el = elFt;
  if(el==null){ try{ const j = await getJSON(`https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lon}`); el = Math.round(j.elevation[0]*FT); }catch(e){ el = 5000; } }
  $("#pBase").value = el; $("#pTop").value = el + 1500;
}
function openPicker(lat, lon, name, elFt){
  if(!(window.L && window.L.map)){ openSheet("mapModal"); needMap().then(()=>openPicker(lat, lon, name, elFt), ()=>toast("The map didn't load. Check your connection and try again.")); return; }
  openSheet("mapModal");
  setTimeout(()=>{
    if(!map){ map = L.map("map").setView([lat??44,lon??-121.5], lat? 10 : 6);
      L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",{maxZoom:15, attribution:"© OpenStreetMap, SRTM | © OpenTopoMap"}).addTo(map);
      map.on("click", e=>setPin(e.latlng.lat, e.latlng.lng, "Custom spot", null)); }
    map.invalidateSize();
    if(lat!=null){ map.setView([lat,lon], 11); setPin(lat, lon, name, elFt); }
  }, 260);
}
$("#mapBtn").onclick = () => { closeSheet("locSheet"); openPicker(S.loc?.lat, S.loc?.lon, null, null); };
$("#mapClose").onclick = () => closeSheet("mapModal");
$("#pGo").onclick = () => { const [lat,lon] = $("#pLL").value.split(",").map(Number); if(!isNum(lat)) return;
  let base=+$("#pBase").value, top=+$("#pTop").value; if(!(top>base)) top = base+500;
  closeSheet("mapModal"); load({name:$("#pName").value||"Custom spot", lat, lon, base, top}); };

/* ================= Controls ================= */
function seg(id, attr, key, cb){ const el=$(id); el.querySelectorAll("button").forEach(b=>{ b.classList.toggle("on", String(S[key])===b.dataset[attr]); b.onclick=()=>{ S[key] = key==="win"? +b.dataset[attr] : b.dataset[attr]; store.set(key,S[key]); el.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b)); cb(); }; }); }
seg("#modeSeg","m","mode",()=>{ S.autoBC = false; applyBand(); if(S.mode==="bc") bcAcknowledge(); render(); });
applyBand();
$("#ltSub").onclick = e => { const b = e.target.closest("[data-band]"); if(!b) return; const k = b.dataset.band, def = ({skate:"base", classic:"base", alpine:"base", bc:"summit"})[S.mode];
  store.set("band_"+S.mode, k===def? null : k); applyBand(); render(); }; seg("#bandSeg","b","band",render); seg("#unitSeg","u","units",()=>{ render(); if(location.hash==="#maps") renderFinder(); if(bigMap){ try{ paintField(); applyLayers(); }catch(e){} } });   // the map's legend, pins and labels follow the units too
seg("#mapWin","w","win",()=>{ render(); tlStop(); S.tl.h = Math.min(S.grid?.maxH||240, S.win*24); if(S.tl.mode!=="fc") setTlMode("fc"); else paintField(); });
document.querySelectorAll("#mapLayers button").forEach(b=>b.onclick=()=>{ b.classList.toggle("on"); applyLayers(); renderMapKey(); });
// One compact key on the map for whatever layers are on; tap to collapse it to a single chip
/* every map key row says what kind of thing it shows, so a forecast is never read as a measurement */
const mkKind = k => `<span class="mk-kind mk-${k==="Estimate"? "est" : /Forecast/.test(k)? "fc" : "obs"}">${k}</span>`;
function renderMapKey(){
  const host = $("#bigmap"); if(!host || !bigMap) return; let k = $("#mapKey");
  if(!k){ k = document.createElement("div"); k.id = "mapKey"; k.className = "mkey"; host.appendChild(k); L.DomEvent.disableClickPropagation(k); L.DomEvent.disableScrollPropagation(k);
    k.onclick = (e) => { const sa = e.target.closest?.("[data-sa]");
      if(sa){ store.set("slopeAll", +sa.dataset.sa); if(slopeLayer){ slopeLayer.remove(); slopeLayer = null; } applyBackcountry(); renderMapKey(); return; }   // steep only vs all slopes: rebuild the shading
      store.set("mapKeyMin", !store.get("mapKeyMin", false)); renderMapKey(); }; }
  const on = id => !!document.querySelector(`#mapLayers [data-l="${id}"]`)?.classList.contains("on");
  const rows = [];
  if(on("lyGrid") || on("lyPowder") || on("lySnotel")){ const u = imp()? '"' : " cm", tk = imp()? [1,6,24] : [3,15,60];
    rows.push(`<div class="mk-r">${mkKind(on("lySnotel") && !on("lyGrid") && !on("lyPowder")? "Measured" : "Forecast")}<b>${on("lySnotel") && !on("lyGrid") && !on("lyPowder")? "Measured snow" : "Snow"}</b><span class="mk-g" style="background:linear-gradient(90deg,${SNOW_STOPS.map((s,i)=>`rgb(${s[1].join(",")}) ${Math.round(i/(SNOW_STOPS.length-1)*100)}%`).join(",")})"></span><small>${tk.map(v=>v+u).join(" · ")}+</small></div>`); }
  if(on("lyRadar") || on("lyFcRadar")) rows.push(`<div class="mk-r">${mkKind(on("lyFcRadar") && !on("lyRadar")? "Forecast" : "Measured")}<b>${on("lyFcRadar") && !on("lyRadar")? "Forecast radar" : "Radar"}</b><span class="mk-g" style="background:linear-gradient(90deg,#c3ffff,#7fbfff,#3f7fff,#002fff)"></span><small>light → heavy · can understate snow</small></div>`);
  if(on("lyAvy")) rows.push(`<div class="mk-r">${mkKind("Avalanche center")}<b>Avalanche</b><span class="mk-c">${[1,2,3,4,5].map(n=>`<i style="background:${AVY[n][1]}" title="${AVY[n][0]}"></i>`).join("")}</span><small>low → extreme</small></div>`);
  if(on("lySlope")){ const B = slopeBands(); rows.push(`<div class="mk-r">${mkKind("Measured terrain")}<b>Slope</b><span class="mk-c">${B.map(([a,b,c])=>`<i style="background:rgb(${c})" title="${a}${b<90? "–"+b : "+"}°"></i>`).join("")}</span><small>${B[0][0]}° → ${B.at(-1)[0]}°+</small></div><div class="mk-seg" role="group" aria-label="Which slopes"><button type="button" data-sa="0" class="${slopeAll()? "" : "on"}">Steep (27°+)</button><button type="button" data-sa="1" class="${slopeAll()? "on" : ""}">All slopes</button></div>`); }
  if(on("lyAspect")) rows.push(`<div class="mk-r">${mkKind("Measured terrain")}<b>Aspect</b><span class="mk-c">${ASPECT_COLORS.map(([n,c])=>`<i style="background:rgb(${c})" title="${n}"></i>`).join("")}</span><small>N · NE · E · SE · S · SW · W · NW</small></div>`);
  if(on("lyWind")){ const wi = windLoadInfo(); rows.push(`<div class="mk-r">${mkKind("Estimate")}<b>Wind-loaded</b><span class="mk-c"><i style="background:#b48cff"></i></span><small>${wi? `${compass(wi.lee)}-facing slopes ≥25°` : "no strong wind"}</small></div>`); }
  if(on("lyCams")) rows.push(`<div class="mk-r">${mkKind("Live")}<b>${ico(ICONS.camera,14)} Cameras</b><small>tap a pin</small></div>`);
  if(!rows.length){ k.hidden = true; return; } k.hidden = false;
  const min = store.get("mapKeyMin", false);
  k.innerHTML = min? `<div class="mk-chip">Key ▸</div>` : rows.join("") + `<div class="mk-x">hide ▾</div>`;
  if(on("lySlope") || on("lyAspect") || on("lyWind")){ if(bigMap && bigMap.getZoom() < 11 && !min) k.insertAdjacentHTML("beforeend", `<div class="mk-w">Zoom in to see terrain</div>`); }
  if((on("lySlope") || on("lyAspect")) && !min) (k.querySelector(".mk-x") || k).insertAdjacentHTML(k.querySelector(".mk-x")? "beforebegin" : "beforeend", `<div class="mk-n">Terrain only, not an avalanche forecast. Most slides start on 30–45° slopes. Read the forecast before you go.</div>`);
}

// boot
const last = store.get("last", null);
const qp = new URLSearchParams(location.search);
const nearPreset = (la, lo) => PRESETS.filter(p=>!p.bc).map(p=>({p, d:km(la,lo,p.lat,p.lon)})).sort((a,b)=>a.d-b.d).find(x=>x.d<=4)?.p;   // a link from Route Forecast lands on the named Nordic area when it's close
const linked = qp.get("s") ? PRESETS.find(p=>p.name===qp.get("s")) : (qp.get("lat") ? (nearPreset(+qp.get("lat"), +qp.get("lon")) || {name:qp.get("n")||"Shared spot", lat:+qp.get("lat"), lon:+qp.get("lon"), base:+qp.get("b")||5000, top:+qp.get("t")||6500}) : null);
const linkMode = qp.get("m"); if(["alpine","skate","classic"].includes(linkMode)){ S.mode = linkMode; store.set("mode", linkMode); document.querySelectorAll("#modeSeg button").forEach(b=>b.classList.toggle("on", b.dataset.m===linkMode)); }
if(linked) history.replaceState(null, "", location.pathname + location.hash);
updateOnline();
const startLoc = linked || last || PRESETS[0];
S.loc = startLoc; updateTop(); showView(); load(startLoc); checkAlerts();

setTimeout(()=>{ checkSharedList(); syncPull(); }, 600);
// First run. Someone opening a friend's link lands on that forecast first (no setup in the way); after a short look
// they get a gentle "make it yours" nudge, and the next time they open Snowline the welcome runs with that spot starred.
if(!store.get("welcomed") && !linked && !last && !S.favs.length) setTimeout(()=>{ const ln = store.get("wlFrom", null); openWelcome(); if(ln){ W.picks.add(ln); W.touched = true; renderWelcome(); } }, 700);
else if(!store.get("welcomed") && linked && !S.favs.length){ const nm = new URLSearchParams(location.search).get("s"); if(nm) store.set("wlFrom", nm);
  if(store.get("wlNudged")) setTimeout(()=>{ openWelcome(); if(nm){ W.picks.add(nm); W.touched = true; renderWelcome(); } }, 1200);
  else setTimeout(()=>{ if(store.get("welcomed") || document.querySelector(".sheet.on")) return; store.set("wlNudged", 1); const b = document.createElement("div"); b.className = "wl-nudge"; b.innerHTML = `<span><b>New to Snowline?</b> Set it up for you in 10 seconds.</span><button class="btn primary sm" id="wlnGo">Set up</button><button class="wl-nx" aria-label="Not now">✕</button>`; document.body.appendChild(b);
    b.querySelector("#wlnGo").onclick = () => { b.remove(); openWelcome(); if(nm){ W.picks.add(nm); W.touched = true; renderWelcome(); } }; b.querySelector(".wl-nx").onclick = () => { b.remove(); store.set("welcomed", 1); }; }, 25000); }
else if(!store.get("welcomed")) store.set("welcomed", 1);
$("#setInstall").onclick = () => { closeSheet("setSheet"); openInstall(); };
$("#setWelcome").onclick = () => { closeSheet("setSheet"); openWelcome(); };
$("#setStatus").onclick = () => { closeSheet("setSheet"); openStatus(); };
/* Owner tools (health notices, data source status) stay hidden unless turned on on this device:
   open the app once with ?owner=1, or tap "Settings" 5 times quickly (works inside the Home Screen app too). */
{ const showOwner = () => { $("#ownerBox").hidden = !store.get("owner", false); };
  const qs = new URLSearchParams(location.search); if(qs.has("owner")){ store.set("owner", qs.get("owner")!=="0"); qs.delete("owner"); history.replaceState(null, "", location.pathname + (qs.toString()? "?"+qs : "") + location.hash); }
  showOwner(); let n = 0, t0 = 0;
  $("#setTitle").onclick = () => { const now = Date.now(); n = now - t0 < 600? n+1 : 1; t0 = now; if(n >= 5){ n = 0; store.set("owner", !store.get("owner", false)); showOwner(); toast(store.get("owner")? "Owner tools on" : "Owner tools off"); } }; }
{ const ht = $("#healthTog"); const paint = () => { const on = store.get("health", false); ht.classList.toggle("on", on); ht.setAttribute("aria-checked", on); }; paint();
  ht.onclick = () => { if(!store.get("pushOn")){ toast("Turn on lock-screen notifications in Alerts first"); return; } store.set("health", !store.get("health", false)); paint(); pushSync(); toast(store.get("health")? "Health notices on" : "Health notices off"); }; }

/* ---------- Why people use Snowline: anonymous, one tiny beacon of counts per visit ----------
   No IDs or cookies. Counts which spot/mode, which cards sat in the upper-middle of the screen for a moment,
   which explanations (ⓘ) and sheets were opened, Home Screen vs browser, new vs returning, hour and visit length.
   Owner devices and automated browsers never send. The owner reads it in Settings → "How people use Snowline". */
const US = { t0: Date.now(), first: true, spots:{}, modes:{}, cards:{}, opens:{}, tips:{}, sent:{} };
const usageOff = () => { try{ return !!store.get("owner", false) || navigator.webdriver || /bot|crawl|spider|lighthouse/i.test(navigator.userAgent) || location.hostname==="localhost" || location.hostname==="127.0.0.1"; }catch(e){ return true; } };
function usageMark(f, k){ if(k && US[f] && String(k).length <= 60) US[f][k] = 1; }
let usIO = null;
function usageObserve(){ try{ if(!("IntersectionObserver" in window)) return;
  usIO?.disconnect();
  usIO = new IntersectionObserver(es => es.forEach(en => { const el = en.target;
    if(en.isIntersecting){ clearTimeout(el._ut); el._ut = setTimeout(() => usageMark("cards", el.id), 800); } else clearTimeout(el._ut); }),
    { rootMargin: "-12% 0px -40% 0px" });
  document.querySelectorAll("#app section.card[id]").forEach(el => usIO.observe(el)); }catch(e){} }
document.addEventListener("click", ev => { const t = ev.target.closest?.("[data-tip]"); if(t) usageMark("tips", t.dataset.tip); }, true);
{ const o = openSheet; openSheet = function(id){ usageMark("opens", id); return o.apply(this, arguments); }; }
function usageSend(){ if(usageOff()) return;
  const diff = f => { const o = {}, s = US.sent[f] ||= {}; for(const k in US[f]) if(!s[k]){ o[k] = 1; s[k] = 1; } return o; };
  const sec = (Date.now() - US.t0) / 1000, dur = sec < 30? "<30s" : sec < 120? "30s-2m" : sec < 300? "2-5m" : "5m+";
  const b = { v:1, first: US.first, home: matchMedia("(display-mode: standalone)").matches || navigator.standalone === true,
    ret: !!store.get("seenBefore", false), hour: spotHour(), dur: US.first? dur : undefined,
    spots: diff("spots"), modes: diff("modes"), cards: diff("cards"), opens: diff("opens"), tips: diff("tips") };
  if(!b.first && !["spots","modes","cards","opens","tips"].some(f => Object.keys(b[f]).length)) return;
  try{ if(navigator.sendBeacon("/api/usage", new Blob([JSON.stringify(b)], { type: "text/plain" }))) US.first = false; }catch(e){}
  store.set("seenBefore", true); }
document.addEventListener("visibilitychange", () => {
  if(document.visibilityState === "hidden"){ usageSend(); US.hid = Date.now(); }
  else if(US.hid && Date.now() - US.hid > 30*60e3){ Object.assign(US, { t0: Date.now(), first: true, spots:{}, modes:{}, cards:{}, opens:{}, tips:{}, sent:{} });
    usageMark("spots", S.loc?.name); usageMark("modes", S.mode); } });

const CARD_NAMES = { snowCard:"Snow summary", nowCard:"Right now", mtnCard:"Wind holds", glideCard:"Glide & wax", hourCard:"Hourly",
  dailyCard:"Daily", camCard:"Webcams", fxCard:"Forecaster write-up", groomCard:"Grooming", reportCard:"Resort report",
  stakeCard:"Snow stake", tmCard:"Trail map", openCard:"Trails open", repCard:"Rider reports", workCard:"Plan your day", roadCard:"Roads & passes",
  birkiePanel:"Birkie", seasonCard:"Season so far", modelsCard:"Models & odds", mxCard:"Live at Meissner", bcCard:"Avalanche", elevCard:"Snow by height", accumCard:"Running total" };
const OPEN_NAMES = { dhSheet:"A day's details", tipSheet:"Explanations", setSheet:"Settings", locSheet:"Search spots", miniSheet:"Mini map", repSheet:"Send a report", welcomeSheet:"Welcome tour", installSheet:"Add to Home Screen", lrSheet:"Lifts & runs", shareSheet:"Share" };
const MODE_NAMES = { alpine:"Alpine", bc:"Backcountry", skate:"Skate", classic:"Classic" };
async function openUsage(){
  $("#tipTitle").textContent = "How people use Snowline"; $("#tipBox").innerHTML = `<div class="loading"><div class="spin"></div>Adding up visits…</div>`; openSheet("tipSheet");
  try{ const r = await api("/usage?days=14"), V = Math.max(1, r.visits), pct = n => Math.round(100 * n / V) + "%";
    const top = (o, names, n = 8) => Object.entries(o || {}).sort((a, b) => b[1] - a[1]).slice(0, n);
    const bars = (rows, names) => rows.length? `<div class="us-list">${rows.map(([k, v]) => `<div class="us-r"><span>${esc(names?.[k] || dispName?.(k) || k)}</span><i style="--w:${Math.min(100, 100 * v / V)}%"></i><b>${pct(v)}</b></div>`).join("")}</div>` : `<p class="muted">Nothing yet.</p>`;
    const mx = Math.max(1, ...r.days.map(d => d.visits));
    const H = r.hour || {}, part = (a, b) => Object.entries(H).filter(([h]) => +h >= a && +h < b).reduce((s, [, v]) => s + v, 0);
    const when = [["Before 7am", part(0, 7)], ["7–10am", part(7, 10)], ["10am–3pm", part(10, 15)], ["3–7pm", part(15, 19)], ["Evening", part(19, 24)]];
    const quick = (r.dur?.["<30s"] || 0) / V, topCard = top(r.cards, CARD_NAMES, 3).filter(([k]) => k !== "snowCard")[0], topSpot = top(r.spots, null, 1)[0];
    const say = !r.visits? "No visits counted yet. Visits from this device don't count, so check back after others have used it." :
      `${quick > .5? "Most visits are quick checks under 30 seconds, so the top of the screen is doing most of the work." : "People tend to stay and read, so the cards further down matter."}`
      + (topSpot? ` ${esc(dispName?.(topSpot[0]) || topSpot[0])} is the most-checked spot.` : "")
      + (topCard? ` After the snow summary, ${esc(CARD_NAMES[topCard[0]] || topCard[0])} gets looked at most.` : "");
    $("#tipBox").innerHTML = `<p class="us-say">${say}</p>
      <div class="us-kpi"><div><b>${r.visits}</b><span>visits · 14 days</span></div><div><b>${pct(r.returning)}</b><span>came back</span></div><div><b>${pct(r.home)}</b><span>from Home Screen</span></div></div>
      <div class="us-days">${r.days.map(d => `<i title="${d.day}: ${d.visits}" style="height:${Math.max(3, 100 * d.visits / mx)}%"></i>`).join("")}</div>
      <div class="grp">What they look at</div>${bars(top(r.cards, CARD_NAMES, 10), CARD_NAMES)}
      <div class="grp">Spots</div>${bars(top(r.spots, null, 6))}
      <div class="grp">Ski style</div>${bars(top(r.modes, MODE_NAMES, 4), MODE_NAMES)}
      <div class="grp">What they tap to understand</div>${bars(top(r.tips, null, 8), Object.fromEntries(Object.keys(r.tips||{}).map(k => { try{ return [k, TIPS[k]?.()[0] || k]; }catch(e){ return [k, k]; } })))}
      <div class="grp">What they open</div>${bars(top(r.opens, OPEN_NAMES, 6), OPEN_NAMES)}
      <div class="grp">When</div>${bars(when.filter(w => w[1]))}
      <div class="grp">How long</div>${bars(["<30s","30s-2m","2-5m","5m+"].map(k => [k, r.dur?.[k] || 0]).filter(w => w[1]), {"<30s":"Under 30 seconds","30s-2m":"30 sec – 2 min","2-5m":"2–5 min","5m+":"Over 5 min"})}
      <p class="muted" style="font-size:12px;margin-top:16px">Anonymous counts only: no names, IDs or locations. Each visit counts a card once if it was on screen for a moment. Your own devices with owner tools on aren't counted.</p>`;
  }catch(e){ $("#tipBox").innerHTML = `<p>Couldn't load usage right now.</p>`; }
}
$("#setUsage") && ($("#setUsage").onclick = () => { closeSheet("setSheet"); openUsage(); });

/* ---------- "Since you last looked": the reason to open the app again ----------
   Per spot, remember the day-by-day snow from the start of your last visit (a visit = 2+ hours since the last look).
   Next time, say plainly how the forecast moved and which day moved most. Quiet when nothing meaningful changed. */
S.chgBase = S.chgBase || {};
// Loading placeholder in the shape of what's coming: Snow Summary's bars, the call with its quality strip, then Right Now
function skelHTML(){ return `<div class="card skc"><div class="skel sk-h"></div><div class="sk-bars">${[38,62,20,80,54,30,16,44,70,26,12,34].map(h=>`<i class="skel" style="height:${h}%"></i>`).join("")}</div><div class="skel sk-l"></div></div><div class="card skc"><div class="skel sk-h" style="width:55%"></div><div class="skel sk-l" style="width:40%"></div><div class="sk-strip">${Array.from({length:27},()=>`<i class="skel"></i>`).join("")}</div></div><div class="skel" style="height:190px"></div>`; }
/* ---------- Top of the page, for stoke: quality strip, storm countdown, trend tag ---------- */
// Three days of daylight hours (8a–4p) as colored segments: the best window lights up
/* Conditions through the day: morning, midday and afternoon on the day the answer is about, from the same hour-by-hour
   surface model as the score ("Firm → Fast → Softening"). Tap for the hour-by-hour chart. */
// The day's weather in a few words, from 9am to 4pm: snow, then sky
function daySky(C, d){ let sn = 0, cc = [], firstSnow = null;
  for(let h = 9; h <= 16; h++){ const i = C.time.indexOf(`${d}T${String(h).padStart(2,"0")}:00`); const c = C.cons[i]; if(!c) continue;
    sn += c.snow || 0; if((c.snow || 0) >= 0.05 && firstSnow == null) firstSnow = h; if(isNum(c.CC)) cc.push(c.CC); }
  const tm = d !== todayStr();   // after 3pm the card is about tomorrow: the headline has to say so too
  // the window is said out loud (9a–4p, ski hours), so it can't be mistaken for the 6am–6am day in Snow Summary
  if(sn >= 0.5) return firstSnow >= 12? `Snow ${tm? "tomorrow afternoon" : "this afternoon"}` : `Snow ${tm? "tomorrow, " : ""}9a–4p`;
  if(sn >= 0.1) return "Flurries";
  const a = cc.length? cc.reduce((p,q)=>p+q,0)/cc.length : 50; return a < 25? "Sunny" : a < 65? "Partly sunny" : "Cloudy"; }
function qStripHTML(C, SIM){
  const now = C.time[C.nowIdx], d0 = +now.slice(11,13) >= 15? dateAdd(now.slice(0,10), 1) : now.slice(0,10), ix = idxOf(C);
  const parts = [["Morning", 9], ["Midday", 12], ["Afternoon", 15]].map(([k, h]) => { const i = ix.get(`${d0}T${String(h).padStart(2,"0")}:00`); const sim = i==null? null : SIM[i];
    return {k, h, i, past: i != null && i < C.nowIdx, sim, sc: sim? scoreOf(sim) : null}; });
  if(parts.filter(p => p.sim).length < 2) return "";
  const short = surfShort;
  return `<button class="qs qt" id="qStrip" type="button" aria-label="Weather through the day. Opens the hour-by-hour chart">${parts.map((p, n) => `${n? `<span class="qt-a" aria-hidden="true">→</span>` : ""}<span class="qt-p${p.past? " past" : ""}"><small>${p.k}</small><b>${(c => c? `${wxIcon(c, p.h, 16)}${fmtT(c.Te)}` : "—")(p.i != null? C.cons[p.i] : null)}</b><span class="qt-bar"></span></span>`).join("")}</button>`;
}
// When a real storm is coming: a small running-total chart with the spread, the number, and whether it's growing
// The next storm worth looking forward to: an inch or more, in the next 10 days
function nextStorm(C){ return findStorms(C).find(s => s.a - C.nowIdx <= 24*10 && fxIn(s.tot) >= (imp()? 1 : 2.5)) || null; }
function bigStorm(C){ const st = findStorms(C)[0]; return st && st.a - C.nowIdx <= 24*5 && fxIn(st.tot) >= (imp()? 6 : 15)? st : null; }
/* ---------- Mountain view: the day drawn as a picture. Sky by the hour and the clouds, snow cover above the snow level,
   falling snow or rain at the real rate, temperatures at the top and base. Drag through 48 h, or press play. ---------- */
let mvTimer = 0;
function mvBands(){
  const L = S.loc, C = S.ctx.C, name = L.name, mid = Math.round((L.base + L.top)/2/10)*10, bands = [["Top", L.top], ["Mid", mid], ["Base", L.base]];
  if(!(S.ctx.xs?.loc === name && S.ctx.xs.C === C)) S.ctx.xs = {loc: name, C, B: bands.map(([,ft]) => liveAdj(computeAt(ft/FT), name))};
  return {bands, B: S.ctx.xs.B, mid};
}
function mvSunHours(d){ try{ const st = sunTimes(d), off = S.data.offset*1000, h = t => { const x = new Date(t.getTime() + off); return x.getUTCHours() + x.getUTCMinutes()/60; };
  return st.rise && st.set? [h(st.rise), h(st.set)] : [7.5, 16.5]; }catch(e){ return [7.5, 16.5]; } }
function mvMix(a, b, f){ const p = s => [1,3,5].map(i => parseInt(s.slice(i, i+2), 16)), A = p(a), B = p(b); return "#" + A.map((v,i) => Math.round(v + (B[i]-v)*f).toString(16).padStart(2,"0")).join(""); }
function mvSky(hr, rise, set, cc, wet){
  // clear-sky colors by sun angle, then washed toward grey by cloud
  const night = ["#0b1530","#1a2850"], twi = ["#2b3d6e","#e8916b"], day = ["#3d7fd6","#a9d2f5"];
  let top, bot; const dawn = (hr - (rise - 1))/1.6, dusk = ((set + 0.8) - hr)/1.6;
  if(hr < rise - 1 || hr > set + 0.8){ [top, bot] = night; }
  else if(hr < rise + 0.6){ const f = Math.max(0, Math.min(1, dawn)); top = mvMix(night[0], twi[0], f); bot = mvMix(night[1], twi[1], f); if(hr > rise){ const g = (hr - rise)/0.6; top = mvMix(top, day[0], g); bot = mvMix(bot, day[1], g); } }
  else if(hr > set - 0.6){ const f = Math.max(0, Math.min(1, dusk)); top = mvMix(night[0], twi[0], f); bot = mvMix(night[1], twi[1], f); if(hr < set){ const g = (set - hr)/0.6; top = mvMix(top, day[0], g); bot = mvMix(bot, day[1], g); } }
  else { [top, bot] = day; }
  const grey = hr < rise - 1 || hr > set + 0.8? ["#1b2233","#2a3245"] : ["#7d8796","#b9c0ca"], g = Math.min(1, (isNum(cc)? cc/100 : 0.3)*0.85 + (wet? 0.15 : 0));
  return [mvMix(top, grey[0], g), mvMix(bot, grey[1], g)];
}
function renderMtnView(){
  const el = $("#mvCard"); clearInterval(mvTimer); mvTimer = 0; if(!el || !S.ctx?.C || !S.loc) return;
  const L = S.loc, C = S.ctx.C, n0 = C.nowIdx, H = Math.min(48, C.time.length - n0 - 1); if(H < 12){ el.innerHTML = ""; return; }
  let MB; try{ MB = mvBands(); }catch(e){ el.innerHTML = ""; return; }
  const {bands, B, mid} = MB; let k = Math.min(S.mvK ?? 0, H);
  el.innerHTML = `<div class="mv-pic"><svg id="mvSvg" viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice" role="img" aria-label="The mountain over the next two days"></svg>
      <div class="mv-fx" id="mvFx" aria-hidden="true"></div>
      <div class="mv-top"><span class="mv-when" id="mvWhen"></span><span class="mv-say" id="mvSay"></span></div>
      <div class="mv-temps" id="mvTemps"></div></div>
    <div class="mv-ctl"><button class="mv-play" id="mvPlay" type="button" aria-label="Play the next two days">${ico(ICONS.play, 18)}</button>
      <input type="range" class="mv-sl" id="mvSlide" min="0" max="${H}" value="${k}" aria-label="Hour"><button class="mv-now" id="mvNow" type="button">Now</button></div>
    <div class="mv-days" id="mvDays"></div>`;
  const svg = $("#mvSvg"), fx = $("#mvFx"), sunCache = {};
  // day ticks under the slider
  { const ticks = []; for(let j = 0; j <= H; j++){ const t = C.time[n0+j]; if(j === 0 || t.slice(11,13) === "00") ticks.push([j, j === 0? "Now" : dow(t.slice(0,10))]); }
    $("#mvDays").innerHTML = ticks.map(([j, l]) => `<span style="left:${(j/H*100).toFixed(1)}%">${l}</span>`).join(""); }
  const lo = L.base - 900, hi = L.top + 700, Y = ft => 214 - (ft - lo)/(hi - lo)*190;
  // the peak: a broad volcano with the summit a little right of center, shoulders, and a back range
  const pk = `M-10,${Y(L.base-700)} C40,${Y(L.base-350)} 90,${Y(L.base+150)} 130,${Y(mid-250)} C160,${Y(mid+250)} 190,${Y(L.top-500)} 214,${Y(L.top-60)} L224,${Y(L.top)} L234,${Y(L.top-80)} C258,${Y(L.top-550)} 290,${Y(mid+100)} 318,${Y(L.base+250)} C335,${Y(L.base)} 350,${Y(L.base-300)} 372,${Y(L.base-500)} L372,240 L-10,240 Z`;
  const back = `M-10,${Y(mid-200)} C40,${Y(mid+200)} 70,${Y(mid+350)} 100,${Y(mid)} C130,${Y(mid-300)} 150,${Y(L.base+300)} 180,${Y(L.base+500)} S300,${Y(mid+300)} 372,${Y(mid-100)} L372,240 L-10,240 Z`;
  const trees = Array.from({length: 26}, (_, i) => { const x = i*14.5 - 4 + (i%3)*3, h = 16 + (i*7)%12, y = 222 - (i%4)*2; return `M${x},${y} l${h*0.32},-${h} l${h*0.32},${h} Z`; }).join("");
  const draw = () => {
    const i = n0 + k, t = C.time[i], d = t.slice(0,10), hr = +t.slice(11,13);
    const cm = B[1].cons[i] || C.cons[i] || {}, cT = B[0].cons[i] || {}, cB = B[2].cons[i] || {};
    const [rise, set] = sunCache[d] ||= mvSunHours(d), wet = isNum(cm.P) && cm.P >= 0.1, ty = wet? ptype(cm) : "none";
    const slFt = isNum(cm.sl)? cm.sl*FT : null, ySL = slFt == null? null : Math.max(-20, Math.min(240, Y(slFt)));
    const [s0, s1] = mvSky(hr + 0.5, rise, set, cm.CC, wet), isDay = hr + 0.5 > rise && hr + 0.5 < set;
    // sun or moon riding an arc
    const f = isDay? (hr + 0.5 - rise)/(set - rise) : ((hr + 0.5 - set + 24) % 24)/(24 - (set - rise)), ax = 30 + f*300, ay = 120 - Math.sin(f*Math.PI)*92;
    const orb = isDay? `<circle cx="${ax}" cy="${ay}" r="13" fill="#fff4c9" opacity="${1 - Math.min(0.85, (cm.CC||0)/110)}"/><circle cx="${ax}" cy="${ay}" r="26" fill="#fff4c9" opacity="${0.18*(1 - Math.min(1, (cm.CC||0)/90))}"/>`
      : `<circle cx="${ax}" cy="${ay}" r="9" fill="#e8ecf7" opacity="${0.9 - Math.min(0.8, (cm.CC||0)/110)}"/><circle cx="${ax+4}" cy="${ay-3}" r="8" fill="${s0}" opacity="${0.9 - Math.min(0.8, (cm.CC||0)/110)}"/>`;
    const stars = !isDay && (cm.CC||0) < 50? Array.from({length: 18}, (_, j) => `<circle cx="${(j*53)%360}" cy="${(j*37)%110}" r="${j%3? 0.7 : 1.1}" fill="#fff" opacity="${0.5*(1 - (cm.CC||0)/50)}"/>`).join("") : "";
    // cloud deck: base near the snow level when it's wet, higher when it's dry; thickness with cover
    const cc = isNum(cm.CC)? cm.CC : 0, cBase = wet? Math.max(L.base, Math.min(L.top + 300, (slFt ?? mid) + 600)) : L.top + 900, yc = Y(cBase);
    const clouds = cc < 12? "" : Array.from({length: 7}, (_, j) => { const x = j*60 - 20 + (k*3 + j*17)%30, r = 22 + (j%3)*9; return `<ellipse cx="${x}" cy="${yc - 6 - (j%2)*10}" rx="${r*1.9}" ry="${r*0.75}"/>`; }).join("");
    const night = !isDay, snowCol = night? "#c9d3ea" : "#ffffff", rock = night? "#1f2a40" : "#5c6878", rock2 = night? "#16203a" : "#7f8a99";
    svg.innerHTML = `<defs><linearGradient id="mvS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s0}"/><stop offset="1" stop-color="${s1}"/></linearGradient>
        <clipPath id="mvC"><path d="${pk}"/></clipPath><linearGradient id="mvSn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${snowCol}"/><stop offset="1" stop-color="${night? "#9fb0d1" : "#dfe8f4"}"/></linearGradient></defs>
      <rect width="360" height="220" fill="url(#mvS)"/>${stars}${orb}
      <path d="${back}" fill="${rock2}" opacity=".55"/>
      <path d="${pk}" fill="${rock}"/>
      ${ySL != null? `<g clip-path="url(#mvC)"><rect x="-10" y="-10" width="380" height="${Math.max(0, ySL + 10)}" fill="url(#mvSn)"/><path d="M-10,${ySL} ${Array.from({length: 19}, (_, j) => `L${j*21},${ySL + ((j*7)%5) - 2}`).join(" ")} L372,${ySL} L372,${ySL+5} L-10,${ySL+5} Z" fill="${snowCol}" opacity=".55"/></g>
        <line x1="0" x2="360" y1="${ySL}" y2="${ySL}" stroke="#fff" stroke-opacity=".75" stroke-width="1" stroke-dasharray="3 4"/><text x="8" y="${Math.max(12, ySL - 5)}" class="mv-lab">Snow level ${fmtEl(slFt/FT)}</text>` : ""}
      ${clouds? `<g fill="${night? "#3a4560" : "#eef2f7"}" opacity="${Math.min(0.92, 0.25 + cc/130)}">${clouds}</g>` : ""}
      <g clip-path="url(#mvC)"><path d="M224,${Y(L.top)} C232,${Y(mid+400)} 250,${Y(L.base+600)} 262,240 L372,240 L372,${Y(L.base-500)} C340,${Y(L.base)} 300,${Y(mid)} 234,${Y(L.top-80)} Z" fill="#0a1830" opacity="${night? .28 : .16}"/><path d="M214,${Y(L.top-60)} C200,${Y(mid+300)} 180,${Y(mid-100)} 150,${Y(L.base+200)}" fill="none" stroke="#fff" stroke-opacity="${night? .08 : .35}" stroke-width="10" stroke-linecap="round"/></g>
      <path d="${trees}" fill="${night? "#0b1424" : "#1f3a2e"}" opacity=".9"/>`;
    // falling snow or rain at the forecast rate
    const rate = wet? cm.P : 0, n = Math.min(70, Math.round(rate*28)), kind = ty === "rain"? "rn" : ty === "mix"? "mx" : "sn";
    if(fx.dataset.sig !== kind + n){ fx.dataset.sig = kind + n; fx.innerHTML = Array.from({length: n}, (_, j) => `<i class="${j%2 && kind==="mx"? "rn" : kind==="mx"? "sn" : kind}" style="left:${(j*37)%100}%;animation-delay:${-((j*0.43)%3)}s;animation-duration:${kind==="rn"? 0.7 + (j%3)*0.15 : 3 + (j%4)*0.7}s"></i>`).join(""); }
    const tTop = isNum(cT.Te)? fmtT(cT.Te) : "—", tBase = isNum(cB.Te)? fmtT(cB.Te) : "—";
    $("#mvTemps").innerHTML = `<span style="top:${(Y(L.top)/220*100).toFixed(1)}%"><b>${tTop}</b> Top</span><span style="top:${(Y(L.base)/220*100 - 6).toFixed(1)}%"><b>${tBase}</b> Base</span>`;
    $("#mvWhen").textContent = k === 0? "Now" : `${d === todayStr()? "Today" : dow(d)} ${hl(hr).replace("a","am").replace("p","pm")}`;
    const perHr = B[1].cons[i]?.snow || 0;
    $("#mvSay").textContent = !wet? (cc >= 70? "Cloudy" : cc >= 25? "Partly cloudy" : isDay? "Clear" : "Clear night")
      : ty === "snow"? (slFt != null && slFt > L.base? `Snow above ${fmtEl(slFt/FT)}` : "Snowing top to bottom") + (perHr >= 0.1? ` · ${fmtSnow(perHr, 1)}/hr` : "")
      : ty === "rain"? (slFt != null && slFt < L.top? `Rain below ${fmtEl(slFt/FT)}` : "Rain") : "Rain and snow mixed";
  };
  let drawn = false, raf = 0; const drawSoon = () => { if(raf) return; raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
  if("IntersectionObserver" in window){ const io = new IntersectionObserver(es => { const v = es[0].isIntersecting; el.classList.toggle("off", !v);
      if(v && !drawn){ drawn = true; draw(); } if(!v && mvTimer) stop(); if(!el.isConnected) io.disconnect(); }, {rootMargin: "300px"}); io.observe(el); }
  else { drawn = true; draw(); }
  const PLAY = ico(ICONS.play, 18), PAUSE = ico('<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" stroke="none"/>', 18);
  const sl = $("#mvSlide"), stop = () => { clearInterval(mvTimer); mvTimer = 0; const b = $("#mvPlay"); if(b){ b.classList.remove("on"); b.innerHTML = PLAY; } };
  sl.oninput = e => { stop(); k = S.mvK = +e.target.value; drawn = true; drawSoon(); };
  $("#mvNow").onclick = () => { stop(); k = S.mvK = 0; sl.value = 0; draw(); };
  $("#mvPlay").onclick = () => { if(mvTimer){ stop(); return; } if(k >= H) k = 0; $("#mvPlay").classList.add("on"); $("#mvPlay").innerHTML = PAUSE;
    mvTimer = setInterval(() => { if(!el.isConnected){ stop(); return; } k = S.mvK = k + 1; sl.value = k; draw(); if(k >= H) stop(); }, 140); };
}

/* ---------- Season gauge: the season as a running total that only goes up, with milestones to chase.
   Never a sad number: "% of normal" appears only when the season is ahead of normal. ---------- */
const seasonMs = () => imp()? [12, 25, 50, 75, 100, 150, 200, 250, 300, 400, 500, 600, 800] : [25, 50, 100, 150, 200, 300, 400, 500, 750, 1000, 1500, 2000].map(c => c/2.54);
function seasonStats(Z){
  // storms: runs of daily depth rises, a storm counts once it adds 4"+
  let storms = 0, big = null, run = 0, runStart = null, prev = null;
  const close = d => { if(run >= 4){ storms++; if(!big || run > big.v) big = {v: run, d: runStart}; } run = 0; runStart = null; };
  for(const [d, , dp] of Z.series){ if(dp == null) continue; if(prev != null){ const r = dp - prev; if(r >= 1 && r < 40){ if(!run) runStart = d; run += r; } else if(r < 0.5) close(d); } prev = dp; }
  close(); return {storms, big};
}
function seasonGaugeHTML(Z, compact){
  const tot = Z.fallen || 0, coming = (() => { try{ const C = S.ctx.C, n0 = C.nowIdx; return C.cons.slice(n0, n0 + 120).reduce((a, c) => a + (c?.snow || 0), 0); }catch(e){ return 0; } })();
  const MS = seasonMs(), ms = MS.find(m => m > tot) || Math.ceil((tot + 1)/100)*100, prevMs = [...MS].reverse().find(m => m <= tot) || 0;
  const pct = Math.min(100, tot/ms*100), ghost = Math.min(100 - pct, coming/ms*100), P = Z.now?.med >= 2? Z.now.pct : null;
  const ahead = P != null && P >= 100, {storms, big} = seasonStats(Z);
  const bar = `<div class="sg-bar" role="img" aria-label="${fmtSnow(tot,0)} so far, next milestone ${fmtSnow(ms,0)}"><i class="sg-f" style="width:${pct.toFixed(1)}%"></i>${ghost >= 1? `<i class="sg-g" style="left:${pct.toFixed(1)}%;width:${ghost.toFixed(1)}%"></i>` : ""}<span class="sg-ms">${fmtSnow(ms,0)}</span></div>`;
  if(compact) return `<span>Season</span><b class="num">${fmtSnow(tot,0)}<small>so far</small></b>`;
  const left = ms - tot, willHit = coming >= left;
  return `<div class="sg"><div class="sg-h"><b class="sg-n num">${fmtSnow(tot,0)}</b><span><b>of snow this season</b><small>${storms? `${storms} storm${storms>1? "s" : ""}${big? ` · biggest ${fmtSnow(big.v,0)} ${new Date(big.d+"T12:00:00Z").toLocaleDateString([], {month:"short", day:"numeric", timeZone:"UTC"})}` : ""}` : "The season is just getting going"}</small></span>${ahead? `<em class="sg-up">↑ ${P}% of normal</em>` : ""}</div>
    ${bar}<div class="sg-foot">${willHit? `<b>This storm should push it past ${fmtSnow(ms,0)}</b>` : coming >= 1? `<b>+${fmtSnow(coming,0)} on the way</b> · ${fmtSnow(left,0)} to ${fmtSnow(ms,0)}` : `${fmtSnow(left,0)} to the next milestone`}${prevMs? `<span>Passed ${fmtSnow(prevMs,0)} ✓</span>` : ""}</div></div>`;
}
/* ---------- Up the mountain: elevation cross-section (Base / Mid / Top vs. the snow level), scrub through time ---------- */
function renderXsec(){
  const el = $("#xsecCard"); if(!el || !S.ctx?.C || !S.loc) return;
  const L = S.loc, C = S.ctx.C, name = L.name, n0 = C.nowIdx, H = Math.min(72, C.time.length - n0 - 1); if(H < 12){ el.innerHTML = ""; return; }
  const mid = Math.round((L.base + L.top)/2/10)*10, bands = [["Top", L.top], ["Mid", mid], ["Base", L.base]];
  const BC = S.ctx.xs?.loc === name && S.ctx.xs.C === C? S.ctx.xs.B : bands.map(([,ft]) => liveAdj(computeAt(ft/FT), name));
  S.ctx.xs = {loc: name, C, B: BC};
  // 6am–6am windows (Day 6a–6p, Night 6p–6a), same as the rest of the app
  const wins = []; for(let k = 0; k <= H; k++){ const t = C.time[n0+k], [d, part] = periodOf(t), key = d + part; if(!wins.length || wins.at(-1).key !== key) wins.push({key, d, part, a: k, b: k}); else wins.at(-1).b = k; }
  const wLab = w => { const today = periodOf(C.time[n0])[0]; const dl = w.d === today? (w.part==="day"? "Today" : "Tonight") : `${dow(w.d)}${w.part==="night"? " night" : ""}`; return dl; };
  let k = Math.min(S.xsK ?? 0, H);
  el.innerHTML = `<div class="card-h"><h2>Up the mountain</h2><span class="muted" id="xsWhen"></span></div>
    <p class="sl-say" id="xsSay"></p>
    <div class="xs-wrap"><svg id="xsSvg" viewBox="0 0 330 168" width="100%" role="img" aria-label="Snow level against base, mid and top"></svg></div>
    <div class="xs-chips" id="xsChips">${wins.slice(0,7).map((w,i)=>`<button data-i="${i}">${wLab(w)}</button>`).join("")}</div>
    <input type="range" class="xs-sl" id="xsSlide" min="0" max="${H}" value="${k}" aria-label="Hour">
    <div class="xs-tab" id="xsTab"></div>`;
  const svg = $("#xsSvg"), fmtFt = ft => fmtEl(ft/FT);
  const draw = () => {
    const i = n0 + k, c0 = C.cons[i], t = C.time[i], w = wins.find(x => k >= x.a && k <= x.b);
    const slFt = isNum(c0?.sl)? c0.sl*FT : null, lo = Math.min(L.base - 1500, slFt ?? 1e9), hi = Math.max(L.top + 600, slFt ?? 0);
    const Y = ft => 8 + (1 - (ft - lo)/(hi - lo))*150;
    // a stylized peak: base on the left, summit right of center
    const ridge = `C60,${Y(L.base-300)} 110,${Y(mid-300)} 170,${Y(mid+250)} S228,${Y(L.top)} 236,${Y(L.top)} C250,${Y(L.top-150)} 290,${Y(mid)} 330,${Y(L.base-400)}`;
    const pk = `M0,${Y(lo)} L0,${Y(L.base-700)} ${ridge} L330,${Y(lo)} Z`, sky = `M0,-2 L0,${Y(L.base-700)} ${ridge} L330,-2 Z`;
    const ySL = slFt != null? Y(slFt) : null, mix = 300;
    // colored zones across the whole picture, then the sky drawn over them in the card's color: no clipping needed
    svg.innerHTML = `<path d="${pk}" fill="${tk("surface-200")}"/>
      ${ySL != null? `<g opacity="${BC.some(B => B.cons[i]?.P >= 0.1)? 1 : 0.35}"><rect x="0" y="0" width="330" height="${Y(slFt + mix)}" fill="${tka("precip-snow",0.55)}"/><rect x="0" y="${Y(slFt + mix)}" width="330" height="${Math.max(0, Y(slFt - mix) - Y(slFt + mix))}" fill="${tka("quality-epic",0.45)}"/><rect x="0" y="${Y(slFt - mix)}" width="330" height="168" fill="${tka("quality-good",0.22)}"/></g>` : ""}
      <path d="${sky}" style="fill:var(--card,${tk("surface-100")})"/>
      ${ySL != null? `<line x1="0" x2="330" y1="${ySL}" y2="${ySL}" stroke="${tk("precip-snow")}" stroke-width="1.5" stroke-dasharray="5 4"/><text x="6" y="${ySL - 5}" class="xs-lab" fill="${tk("precip-snow")}">Snow level ${fmtFt(slFt)}</text>` : ""}
      ${bands.map(([b, ft]) => `<line x1="236" x2="330" y1="${Y(ft)}" y2="${Y(ft)}" stroke="${tka("text",0.5)}"/><text x="326" y="${Y(ft) - 4}" text-anchor="end" class="xs-lab">${b} ${fmtFt(ft)}</text>`).join("")}`;
    const wet = c => c && c.P >= 0.1;
    const rows = bands.map(([b, ft], j) => { const c = BC[j].cons[i], ty = wet(c)? ptype(c) : "none";
      const wsnow = w? BC[j].cons.slice(n0 + w.a, n0 + w.b + 1).reduce((a,x)=>a + (x?.snow||0), 0) : 0;
      const what = ty==="none"? "Dry" : ty==="snow"? (c.slr >= 15? "Light snow" : c.slr <= 9? "Heavy, wet snow" : "Snow") : ty==="mix"? "Rain/snow mix" : "Rain";
      return `<div class="xs-r"><b>${b}</b><span class="num">${c? fmtT(c.Te) : "—"}</span><span class="xs-ty xs-${ty}">${what}${ty==="snow" && isNum(c.slr)? ` <small>${Math.round(c.slr)}:1</small>` : ""}</span><span class="num">${wsnow >= 0.1? "+" + fmtSnow(wsnow, wsnow < 1? 1 : 0) : "0"}${imp()? "" : ""}</span></div>`; }).join("");
    $("#xsTab").innerHTML = `<div class="xs-r xs-h"><span></span><span>Temp</span><span>Falling</span><span>${w? wLab(w) : ""}</span></div>${rows}`;
    $("#xsWhen").textContent = `${dow(t.slice(0,10))} ${hl(+t.slice(11,13)).replace("a","am").replace("p","pm")}`;
    const anyWet = BC.some(B => wet(B.cons[i]));
    $("#xsSay").textContent = slFt == null? "" : !anyWet? `Dry right then. Snow level sits near ${fmtFt(slFt)}.`
      : slFt <= L.base? "Snow top to bottom." : slFt >= L.top? "Rain all the way up." : `Snow above ${fmtFt(slFt)}, ${slFt > mid? "rain at the base and mid-mountain" : "rain or mix at the base"}.`;
    el.querySelectorAll("#xsChips button").forEach((b, bi) => b.classList.toggle("on", wins[bi] === w));
  };
  draw();
  $("#xsSlide").oninput = e => { k = S.xsK = +e.target.value; draw(); };
  el.querySelectorAll("#xsChips button").forEach(b => b.onclick = () => { const w = wins[+b.dataset.i]; k = S.xsK = Math.min(H, w.a + Math.floor((w.b - w.a)/2)); $("#xsSlide").value = k; draw(); });
}
function renderStormMini(){ document.body.classList.remove("sm-on");
  const el = $("#stormMini"); if(!el || !S.ctx) return;
  try{
    const C = S.ctx.C, st = nextStorm(C); if(!st){ el.innerHTML = ""; return; }
    // the same storm as "Next storm" in Snow Summary, so the numbers always agree. The chart frames the storm itself:
    // six hours either side, with the days marked, however far out it is.
    const aNow = Math.max(0, st.a - C.nowIdx), start = Math.max(C.nowIdx, st.a - 6), a = Math.max(0, st.a - start), b = st.b - start, end = Math.min(C.time.length, st.b + 7), X = fxData(C, "tot", start, end), T = X.times;
    const at = (arr, k) => isNum(arr[k])? arr[k] : 0, tot = fxIn(st.tot);
    const runs = X.members.map(r => at(r, b) - at(r, a)).filter(v => v >= 0).sort((x,y)=>x-y);
    const LR = likelyRange(runs, tot) || [tot, tot], lo = LR[0], hi = LR[1], rS = ensScale(runs, tot);
    const base0 = at(X.blend, a), k90 = X.blend.findIndex((v,k) => k >= a && v - base0 >= (at(X.blend, b) - base0)*0.9), t90 = T[k90 < 0? b : k90], h90 = +t90.slice(11,13);
    const by = `${t90.slice(0,10)===todayStr()? "tonight" : dow(t90.slice(0,10))}${t90.slice(0,10)===todayStr()? "" : h90 < 6? " early morning" : h90 < 12? " morning" : h90 < 17? " afternoon" : " night"}`;
    // learned timing: if storms here keep starting N hours after the models say, say it N hours later (3+ storms, Bachelor area)
    const tm = /Bachelor|Meissner|Elk Lake/.test(S.loc?.name||"")? extrasFor(S.loc).verify?.resort?.timing : null, tOff = tm?.n >= 3 && Math.abs(tm.off) >= 1 && aNow > 3? tm.off : 0;
    const aT = Math.max(0, Math.min(T.length - 1, a + tOff));
    const startsTxt = aNow > 3? `${T[aT].slice(0,10)===todayStr()? "Today" : dow(T[aT].slice(0,10))} ${hl(+T[aT].slice(11,13))} → ` : "by ";
    // chart: the storm's own running total (zero before it starts), with the spread between runs as a band
    const sTot = k => Math.max(0, at(X.blend, k) - base0), band = T.map((_,k) => { const r = X.members.map(m => at(m, k) - at(m, a)).filter(isNum).sort((x,y)=>x-y); return k < a || r.length < 5? [sTot(k), sTot(k)] : [Math.max(0, Math.min(sTot(k), r[Math.floor(r.length*.2)]*rS)), Math.max(sTot(k), r[Math.floor(r.length*.8)]*rS)]; });
    const W = 330, H = 40, top = Math.max(tot, hi, ...band.map(x=>x[1])), Y = v => 5 + (1 - v/top)*(H-10), Xp = k => (k/(T.length-1))*W;
    const line = T.map((_,k) => `${k?"L":"M"}${Xp(k).toFixed(1)},${Y(sTot(k)).toFixed(1)}`).join("");
    const area = band.map((v,k) => `${k?"L":"M"}${Xp(k).toFixed(1)},${Y(v[1]).toFixed(1)}`).join("") + band.map((_,k) => k).reverse().map(k => `L${Xp(k).toFixed(1)},${Y(band[k][0]).toFixed(1)}`).join("") + "Z";
    // the range comes from the same daily math as This Week (the storm's days), so the two never disagree
    let lo2 = lo, hi2 = hi; try{ const CC = S.ctx?.C; if(CC?.days){ const dk = t => { const d = new Date(t.slice(0,13) + ":00:00Z"); d.setUTCHours(d.getUTCHours() - 6); return CC.days.indexOf(d.toISOString().slice(0,10)); };
      const k0 = dk(T[a]), k1 = dk(T[b]); if(k0 >= 0 && k1 >= k0){ const R = stormRange(CC, Array.from({length: k1 - k0 + 1}, (_, j) => k0 + j)); if(isNum(R.lo) && isNum(R.hi) && R.hi >= R.lo){ lo2 = R.lo; hi2 = R.hi; } } } }catch(e){}
    const f = v => fxSnowFmt(v).replace(/"$/,"″"), rng = f(lo2) !== f(hi2)? `likely ${f(lo2).replace("″","")}–${f(hi2)}` : "models agree";
    // Storm tracker: a countdown to the first flakes, and how the forecast moved since you last looked
    const arrIso = T[a], arrMs = Date.parse(arrIso + ":00Z") - S.data.offset*1000 + tOff*3600e3, key = "stTrack:" + S.loc.name, now = Date.now();
    let tr = store.get(key, []).filter(x => now - x.t < 5*86400e3 && isNum(x.v));
    if(tr.length && Math.abs(Date.parse(tr.at(-1).a + ":00Z") - Date.parse(arrIso + ":00Z")) > 36*3600e3) tr = [];   // a different storm now
    const prev = [...tr].reverse().find(x => now - x.t >= 45*60e3);
    let slNow = Infinity; for(let i = st.a; i <= st.b; i++){ const c = C.cons[i]; if(c && c.P > 0.2 && isNum(c.sl)) slNow = Math.min(slNow, c.sl); } slNow = isFinite(slNow)? Math.round(slNow) : null;
    if(!tr.length || now - tr.at(-1).t >= 45*60e3) tr.push({t: now, v: +st.tot.toFixed(2), a: arrIso, sl: slNow}); else tr[tr.length - 1] = {...tr.at(-1), v: +st.tot.toFixed(2), a: arrIso, sl: slNow};
    tr = tr.slice(-12); store.set(key, tr);
    const ago = t => { const d = new Date(t), td = new Date(); const same = d.toDateString() === td.toDateString(), y = new Date(td - 86400e3).toDateString() === d.toDateString();
      return same? d.toLocaleTimeString([], {hour:"numeric", minute:"2-digit"}).replace(" AM","am").replace(" PM","pm") : y? "yesterday" : d.toLocaleDateString([], {weekday:"short"}); };
    // How the storm grew: the last number seen each day for this storm (kept on this phone), shown once it has moved
    const dk = "stDay:" + S.loc.name; let sd = store.get(dk, null);
    if(!sd || Math.abs(Date.parse(sd.a + ":00Z") - Date.parse(arrIso + ":00Z")) > 36*3600e3) sd = {a: arrIso, d: {}};
    sd.a = arrIso; sd.d[todayStr()] = +fxIn(st.tot).toFixed(1); const dks = Object.keys(sd.d).sort().slice(-7); sd.d = Object.fromEntries(dks.map(k => [k, sd.d[k]])); store.set(dk, sd);
    let grew = "";
    if(aNow > 0 && dks.length >= 2){ const v0 = sd.d[dks[0]], v1 = sd.d[dks.at(-1)];
      if(Math.abs(v1 - v0) >= Math.max(2, v0*0.25)) grew = `<span class="sm-lk ${v1 > v0? "up" : "dn"}">${v1 > v0? "Grew" : "Shrank"} ${dks.slice(-4).map(k => `${dow(k)} ${f(sd.d[k])}`).join(" → ")}</span>`; }
    let look = "";
    if(prev){ const dd = st.tot - prev.v, big = Math.abs(dd) >= Math.max(1, prev.v*0.1);
      // why it moved, in plain words: timing and how cold (the snow level) are the two things that swing totals most
      const why = []; if(big){ const sh = (Date.parse(arrIso + ":00Z") - Date.parse((prev.a || arrIso) + ":00Z"))/36e5;
        if(Math.abs(sh) >= 2) why.push(`arrives ${Math.round(Math.abs(sh))} h ${sh < 0? "earlier" : "later"}`);
        if(isNum(prev.sl) && isNum(slNow) && Math.abs(slNow - prev.sl) >= 150) why.push(slNow < prev.sl? "colder" : "warmer");
        if(!why.length) why.push(dd > 0? "wetter models" : "drier models"); }
      look = big? `<span class="sm-lk ${dd > 0? "up" : "dn"}">${dd > 0? "↑ +" : "↓ −"}${f(Math.abs(dd))} since ${ago(prev.t)}</span><small class="sm-why">${why.join(", ")}</small>` : ""; }
    const spark = tr.length >= 3? (() => { const v = tr.map(x => x.v), mn = Math.min(...v), mx = Math.max(...v), r = mx - mn || 1, w = 64, h = 20;
      const pts = v.map((x, j) => [(j/(v.length - 1))*w, h - 3 - (x - mn)/r*(h - 6)]);
      return `<svg class="sm-sp" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-label="How the forecast changed"><polyline points="${pts.map(p => p.map(n => n.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="${pts.at(-1)[0].toFixed(1)}" cy="${pts.at(-1)[1].toFixed(1)}" r="2.4" fill="currentColor"/></svg>`; })() : "";
    const cdTxt = () => { const ms = arrMs - Date.now(); if(ms <= 15*60e3) return null; const m = Math.round(ms/60e3), d = Math.floor(m/1440), h = Math.floor((m%1440)/60), mm = m%60;
      return d? `${d}d ${h}h` : h? `${h}h ${String(mm).padStart(2,"0")}m` : `${mm}m`; };
    const cd = cdTxt();
    // what kind of storm: when it comes down hardest, how low the snow reaches, and what the snow is like
    let slMin = Infinity, slrA = 0, slrW = 0;
    for(let i = st.a; i <= st.b; i++){ const c = C.cons[i]; if(!c) continue; if(c.P > 0.2 && isNum(c.sl)) slMin = Math.min(slMin, c.sl); if(c.snow > 0.02 && isNum(c.slr)){ slrA += c.slr*c.snow; slrW += c.snow; } }
    const ratio = slrW? slrA/slrW : 10, facts = [];
    if(st.peak?.v > 0 && fxIn(st.tot) >= (imp()? 2 : 5)) facts.push(`<span>${ico(ICONS.snow || ICONS.spark, 13)}Heaviest ${tLabel(C, st.peak.i)}</span>`);
    // snow level lives in "This week" above; not repeated here
    facts.push(st.rainMm > 3? `<span class="wet">Some rain mixed in</span>` : `<span>${ratio >= 15? "Light & dry" : ratio >= 11? "Medium density" : "Dense & heavy"}</span>`);
    // the days under the chart, so "Wed night" lines up with the climb
    const ticks = T.map((t, k) => +t.slice(11,13) === 0 && k > 0 && k < T.length - 3? k : -1).filter(k => k >= 0);
    const tickSvg = ticks.map(k => `<line x1="${Xp(k).toFixed(1)}" x2="${Xp(k).toFixed(1)}" y1="0" y2="${H}" stroke="${tka("text",0.12)}" stroke-dasharray="2 3"/>`).join("");
    // day names sit under each day's own stretch (at noon, or the middle of what's shown of it)
    const days = [...new Set(T.map(t => t.slice(0,10)))].map(d => { const ks = T.map((t,k) => t.startsWith(d)? k : -1).filter(k => k >= 0); return {d, m: (ks[0] + ks.at(-1))/2, n: ks.length}; }).filter(x => x.n >= 5).reduce((K, x) => (!K.length || (x.m - K.at(-1).m)/(T.length-1) >= 0.12? [...K, x] : K), []);
    const tickTxt = days.map(x => `<span style="left:${Math.min(94, Math.max(6, x.m/(T.length-1)*100)).toFixed(1)}%">${dow(x.d)}</span>`).join("");
    // flakes drift through the card once the storm is close
    const near = aNow <= 48, nFl = near? Math.min(16, 5 + Math.round(fxIn(st.tot))) : 0;
    const flakes = nFl && !matchMedia("(prefers-reduced-motion: reduce)").matches? `<span class="sm-fl" aria-hidden="true">${Array.from({length: nFl}, (_, j) => `<i style="left:${((j*37 + 11) % 100)}%;animation-delay:-${((j*1.7) % 6).toFixed(1)}s;animation-duration:${(5 + (j % 4)*1.3).toFixed(1)}s;opacity:${(0.35 + (j % 3)*0.2).toFixed(2)};font-size:${8 + (j % 3)*3}px">❄\uFE0E</i>`).join("")}</span>` : "";
    // Storm Live (Bachelor spots, at the snow plot's height): once it's snowing, the card counts what the plot has
    // measured since the storm began, the pace with what's still forecast, and what Snowline said before it started
    const e0 = Math.round(S.ctx.e), preK = "stPre:" + S.loc.name;
    if(cd) store.set(preK, {a: arrIso, v: +st.tot.toFixed(2), e: e0, t: now});
    let liveH = "";
    const P = LIVE_C.bach?.j?.plot;
    if(!cd && /^Mt\. Bachelor/.test(S.loc.name) && P?.hrs?.length && Math.abs(S.ctx.e*FT - PLOT_FT) <= 600 && Date.now() - (P.at||0) < 3*3600e3){
      let s0 = C.nowIdx, gap = 0;
      for(let i = C.nowIdx - 1; i >= Math.max(0, C.nowIdx - 48); i--){ const c = C.cons[i]; if(c && (c.snow >= 0.05 || c.P >= 0.3)){ s0 = i; gap = 0; } else if(++gap > 6) break; }
      const sk = C.time[s0].slice(0, 13), dep = P.hrs.filter(([k]) => k >= sk).map(([, d]) => d);
      if(dep.length >= 3){
        const so = plotNew(dep), pace = so + tot, pre = store.get(preK, null);
        const preOk = pre && pre.e === e0 && Math.abs(Date.parse(pre.a + ":00Z") - Date.parse(C.time[s0] + ":00Z")) <= 8*3600e3;
        const was = preOk && Math.abs(fxIn(pre.v) - fxIn(pace)) >= (imp()? 1 : 2.5)? ` · forecast was ${f(fxIn(pre.v))}` : "";
        liveH = so < 0.5
          ? `<div class="sm-h sm-live"><b class="num">${f(tot)}</b><span>on the way<small>snow plot hasn't risen yet${was}</small></span></div>`
          : `<div class="sm-h sm-live"><b class="num">${f(so)}</b><span>snowpack up since ${tLabel(C, s0).replace(/^(\w+) /, (m, d) => C.time[s0].slice(0,10) === todayStr()? "" : d + " ")}<small>${[(rem => rem >= 0.5? `${f(rem)} more by ${(t => (t.slice(0,10) === todayStr()? "" : dow(t.slice(0,10)) + " ") + hl(+t.slice(11,13)))(T[Math.min(b, T.length - 1)])}` : "winding down")(sTot(Math.min(b, T.length - 1))), (r => r && r.new24 > so + 0.5 && !document.querySelector("[data-l24]")? `Bachelor report ${f(r.new24)}` : st.peak?.v > 0 && st.peak.i > C.nowIdx? `heaviest ${C.time[st.peak.i].slice(0,10) === todayStr()? tLabel(C, st.peak.i).replace(/^\w+ /, "") : tLabel(C, st.peak.i)}` : "")(resortObs())].filter(Boolean).join(" · ")}</small></span></div>`;
      }
    }
    // while it's snowing, Storm Live is the first thing on the page (right above Snow Summary); otherwise it sits in its usual place
    { const sc = $("#snowCard"), home = $("#stormMiniHome");
      if(liveH && sc && !$(".m-hero") && el.nextElementSibling !== sc) sc.before(el); /* with the morning read on top, Snow Summary stays first */ else if(!liveH && home && home.nextElementSibling !== el) home.after(el); }
    document.body.classList.toggle("sm-on", !!liveH);   // Storm Live already leads with the snow plot number: the big hero would say it twice
    el.innerHTML = `<button class="card sm-st${near? " near" : ""}${cd? "" : " live"}" id="smOpen" type="button" aria-label="Open the snow chart"><div class="sm-k"><span class="sm-tag">${cd? "Next storm" : liveH? "Storm live" : "Storm"}</span>${cd? `<span class="sm-cd">Arrives in <b class="num" id="smCD">${cd}</b></span>` : `<span class="sm-cd now"><i class="np-live"></i>Snowing now</span>`}<span class="sm-sh" id="smShare" role="button" tabindex="0" aria-label="Share this storm">${ico('<path d="M12 3v12M7.5 7.5L12 3l4.5 4.5M5 12v6.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V12"/>',16)}</span></div>
      ${liveH || `<div class="sm-h"><b class="num">${f(tot)}</b><span>${startsTxt}${by}<small>whole storm · ${rng}</small></span><span class="sm-tr" id="smTrend"></span></div>`}
${flakes}
      ${liveH? `<div class="sm-lr sm-lr2">${grew || look || (facts.find(f => f.includes('class="wet"'))? `<span class="sm-lk st">Some rain mixed in</span>` : "")}<span class="sm-rl" id="smRad" role="link" tabindex="0">Radar ›</span></div>`
      : `${grew || look? `<div class="sm-lr">${grew || look}</div>` : ""}
      <div class="sm-fx">${(facts.find(f => f.includes('class="wet"')) || facts[0] || "")}${aNow <= 18? `<span class="sm-rl" id="smRad" role="link" tabindex="0">Radar ›</span>` : ""}</div>`}
      <div class="sm-cw"><svg viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="none" aria-hidden="true">${tickSvg}<path d="${area}" fill="${tka("glacier",0.16)}"/><path d="${line}" fill="none" stroke="${tk("precip-snow")}" stroke-width="3" stroke-linejoin="round"/></svg><i class="sm-cur" hidden></i><span class="sm-rdo" hidden></span></div>${tickTxt? `<div class="sm-dy">${tickTxt}</div>` : ""}</button>`;
    // within a day of the first flakes (or once it's snowing) the storm is on radar: one tap to watch it come in
    // radar sits in the card's chip row, a quiet link of its own (the rest of the card opens the storm chart)
    const rb = $("#smRad"); if(rb){ const go = e => { e.stopPropagation(); e.preventDefault(); radarView(); }; rb.onclick = go; rb.onkeydown = e => { if(e.key === "Enter" || e.key === " ") go(e); }; }
    S.smScrub = {T, cum: T.map((_, k) => sTot(k)), f, live: !!liveH};
    $("#smShare")?.addEventListener("click", e => { e.stopPropagation(); e.preventDefault(); openShareSheet(); });   // the storm, as a picture for the group text
    $("#smOpen").onclick = e => { if(S.smScrubbed){ S.smScrubbed = false; e.preventDefault(); return; } S.fxDays = 5; openFX("tot"); };
    smScrubWire();
    clearInterval(window.__smT); if(cd) window.__smT = setInterval(() => { const n = $("#smCD"); if(!n){ clearInterval(window.__smT); return; } const c = cdTxt(); if(c) n.textContent = c; }, 30e3);
  }catch(e){ el.innerHTML = ""; }
}
// "↑ +5″ since yesterday": same hours, today's forecast vs. yesterday's (main models), fetched quietly once there's snow to talk about
async function renderTrendTag(){
  const L0 = S.loc, C = S.ctx?.C; if(!L0 || !C || S.mode==="bc") return;
  const start = C.nowIdx, end = Math.min(C.time.length, start + 120), tot = (C.cons.slice(start, end).reduce((a,c)=>a+(c?.snow||0),0));
  if(fxIn(tot) < (imp()? 1 : 2.5)) return;   // nothing to trend
  let J; try{ J = await loadTrend(L0); }catch(e){ return; } if(S.loc !== L0 || !S.ctx) return;
  const R = trendLines(S.ctx.C, J, start, end), pick = i => { const d = R[i].data, L = d.findLastIndex(isNum); return L > 24? [R[0].data[L], d[L]] : null; };
  const c1 = pick(1); if(!c1) return; const dd = c1[0] - c1[1], big = Math.abs(dd) >= Math.max(1, c1[1]*0.15);
  const txt = !big? "→ steady" : `${dd > 0? "↑ +" : "↓ −"}${fxSnowFmt(Math.abs(dd)).replace(/"$/,"″")}`, cls = !big? "st" : dd > 0? "up" : "dn";
  const t = $("#trendTag"); if(t && !big){ t.className = ""; t.textContent = ""; } else if(t){ t.className = "tt " + cls; t.textContent = txt; t.title = big? `${dd > 0? "More" : "Less"} snow than yesterday's forecast for the same days. Tap for the trend.` : "About the same as yesterday's forecast."; t.onclick = () => openFX("trend"); }
  const sm = $("#smTrend"); if(sm && big && !document.querySelector(".sm-lk")){ sm.className = "sm-tr " + cls; sm.textContent = dd > 0? "↑ Growing" : "↓ Shrinking"; sm.title = "Compared with yesterday's forecast for the same hours"; }
}
function renderChange(C, complete){
  const el = $("#chgStrip"); if(!S.loc) return; if(el) el.innerHTML = "";
  // The spot you're viewing always refreshes its saved forecast (chips, Favorites, alerts read it), even if a model is missing.
  if(!S.usedOld && C?.consDays){ const d7 = {}; C.days.slice(0,7).forEach((d,k)=>{ const x = C.consDays[k]; if(x?.n) d7[d] = Math.round((x.day+x.night)*10)/10; });
    const call = S.ctx?.SIM? callFor(C, S.ctx.SIM) : null; if(call) call.mode = S.mode;
    store.set("fc:" + S.loc.name, { t: Date.now(), d: d7, band: S.band, full: fcFull(C), call }); if(S.favs?.some(f => f.name === S.loc.name)) favRowRender(); }
  if(!el) return;   // the "what changed" strip itself is gone; the save above still feeds chips, Favorites and alerts
  if(S.usedOld || !complete || !C?.consDays) return;
  const key = "chg:" + S.loc.name + "|" + S.band, now = Date.now(), today = todayStr();
  const cur = {}; C.days.slice(0, 7).forEach((d, k) => { const x = C.consDays[k]; if(x?.n) cur[d] = Math.round((x.day + x.night) * 10) / 10; });
  const prev = store.get(key, null);
  if(prev && now - prev.t >= 2*3600e3 && now - prev.t < 5*864e5 && !S.chgBase[key]) S.chgBase[key] = prev;
  if(!prev || now - prev.t >= 2*3600e3) store.set(key, { t: now, d: cur });
  const base = S.chgBase[key]; if(!base) return;
  const days = Object.keys(cur).filter(d => d >= today && base.d[d] != null);
  if(days.length < 3) return;
  const diff = days.map(d => [d, cur[d] - base.d[d]]), tot = diff.reduce((s, x) => s + x[1], 0);
  const big = diff.slice().sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0];
  const was = new Date(base.t), when = (now - base.t < 20*3600e3 && spotDate(was) === spotDate()? "" : was.toLocaleDateString(undefined, { weekday: "short" }) + " ") + was.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }).replace(":00", "").replace(" ", "").toLowerCase();
  const total = days.reduce((s, d) => s + cur[d], 0), dayW = d => d === today? "today" : d === dateAdd(today, 1)? "tomorrow" : dow(d);
  let icon, msg, cls = "";
  if(Math.abs(tot) >= 2 && Math.abs(big[1]) >= 1){
    const up = tot > 0; icon = ico(up? ICONS.trend : ICONS.chart); cls = up? "ok" : "";
    msg = `<b>${up? "+" : "−"}${fmtSnow(Math.abs(tot), 0)}</b> ${up? "more" : "less"} snow since ${when.trim()}, mostly ${dayW(big[0])}`;
  } else return;
  el.innerHTML = `<div class="chg-line"><span>${icon}</span><span class="${cls? "chg-ok" : ""}">${msg}</span><button class="rc-x" aria-label="Hide">✕</button></div>`;
  el.querySelector(".rc-x").onclick = () => { delete S.chgBase[key]; el.innerHTML = ""; };
}

/* No Home Screen icon badge, ever: clear any number an earlier version put there. */
try{ navigator.clearAppBadge?.().catch(()=>{}); }catch(e){}

/* ---------- Snowline's scorecard, where people decide whether to trust it ----------
   One line in Snow Summary once there are 3+ graded storms: "Snowline: 8 of 10 storms within 2″ of Mt. Bachelor's
   report". Tap → the full accuracy card. Graded against the resort's own report first, else the nearby snow gauge. */
function trustRecord(){ const v = extrasFor(S.loc).verify; if(!v) return null;
  const rr = v.resort?.record; if(rr?.storms >= 3) return {w: rr.within, n: rr.storms, vs: `${v.resort.name}'s report`};   // the number of record
  const pr = v.resort?.plot?.record; if(pr?.storms >= 3) return {w: pr.within, n: pr.storms, vs: "Bachelor's snow plot"};
  const R = v.record; if(R?.storms >= 3) return {w: R.within, n: R.storms, vs: "the snow gauge"};
  return null; }
function renderTrust(){
  const el = $("#trustLine"); if(!el || !S.loc) return; const r = trustRecord(); if(!r){ el.innerHTML = ""; return; }
  const pct = r.w / r.n, ic = ico(pct >= .7? ICONS.target : ICONS.chart);
  const fx = extrasFor(S.loc).verify?.resort?.fix, tuned = S.learnOn && fx && Math.abs(fx-1) >= 0.03? ` · tuned ${fx>1? "+" : "−"}${Math.round(Math.abs(fx-1)*100)}% to match` : "";
  el.innerHTML = `<button class="trust trust-top" type="button">${ic} <span><b>${r.w} of ${r.n} storms</b> within 2″ of ${esc(r.vs)}${tuned}</span> <i>›</i></button>`;
  el.querySelector("button").onclick = () => { location.href = "/accuracy"; };
}

/* One gentle sideways nudge the first time someone sees a scrollable bar strip, so they learn there's more to swipe. */
function barPeek(r, key){ try{
  if(!r || store.get(key, false) || r.scrollWidth - r.clientWidth < 60 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const io = new IntersectionObserver(es=>{ if(!es[0].isIntersecting) return; io.disconnect(); store.set(key, true);
    const x0 = r.scrollLeft; setTimeout(()=>{ r.scrollTo({left: x0 + 90, behavior:"smooth"}); setTimeout(()=>r.scrollTo({left: x0, behavior:"smooth"}), 650); }, 500); }, {threshold:.8});
  io.observe(r); }catch(e){} }

/* ---------- "From Mt. Bachelor": the mountain's own update for today, right under Snow Summary (alpine only) ----------
   Only when the post is from today, so it never shows stale news. Returns true when shown. */
/* When each side of the mountain softens today, from the same snow-surface simulation the app runs for every slope
   (sun angle on a 30° slope for this spot and date, forecast sunshine, clouds and temperature). East and west are simulated
   on demand. Only shown when the morning starts firm and the sides really differ. An estimate, and labeled one. */
function aspectSoften(C){
  if(!C || !S.ctx || S.ctx.C !== C) return null;
  const d = todayStr(), nowH = +C.time[C.nowIdx]?.slice(11,13); if(nowH >= 14) return null;
  S.ctx.SIME ||= simulate(C, 90); S.ctx.SIMW ||= simulate(C, 270);
  const SIMS_ = {east: S.ctx.SIME, south: S.ctx.SIMS, west: S.ctx.SIMW, north: S.ctx.SIMN}, soft = {}; let firmAM = 0;
  for(const [nm, X] of Object.entries(SIMS_)){ if(!X) return null;
    const am = at(C, X, d, 8)?.sim; if(am && ["firm","ice"].includes(am.key)) firmAM++;
    for(let h = 8; h <= 16; h++){ const q = at(C, X, d, h)?.sim; if(q && WETK.has(q.key)){ soft[nm] = h; break; } } }
  if(firmAM < 3) return null;                                               // only matters when the day starts firm
  const got = Object.keys(soft); if(got.length < 2 || new Set(got.map(n => soft[n])).size < 2) return null;
  const hrs = [...new Set(got.map(n => soft[n]))].sort((a,b) => a - b), firm = Object.keys(SIMS_).filter(n => !(n in soft));
  const order = hrs.map(h => `${got.filter(n => soft[n] === h).join(" & ")} ~${hl(h)}`);
  return `Sun softens ${order.join(" · ")}${firm.length? ` · ${firm.join(", ")} doesn't` : ""}`; }
document.addEventListener("toggle", e => { const d = e.target; if(d.id !== "mxRep" || !d.open || d.querySelector("iframe")) return;
  d.querySelector(".mx-b").innerHTML = `<iframe src="${npUrl("Meissner Nordic (Bend), OR", "report")}" title="Meissner grooming report from Nordic Pulse" referrerpolicy="strict-origin-when-cross-origin" loading="lazy"></iframe>`; }, true);
function renderNews(R){
  if(R && isNum(+R.overnight) && R.overnight !== "" && R.overnight !== null && !(+R.h24 >= +R.overnight)) R = {...R, h24: +R.overnight};   // "8″ overnight · 0″ 24 hr" can't both be true
  const el = $("#newsCard"); if(!el) return false;
  // the feed's times are Bend clock times written as "2026-12-15 07:00:00" (Safari can't parse that), so read them by hand
  const today = new Date().toLocaleDateString("en-CA", {timeZone:"America/Los_Angeles"}), d0 = String(R?.date || "");
  if(!R?.text || d0.slice(0,10) !== today){ el.hidden = true; return false; }
  const hm = (h, m) => `${(h % 12) || 12}${m? ":" + String(m).padStart(2,"0") : ""}${h < 12? "am" : "pm"}`;
  const [H, M] = (d0.slice(11,16) || "07:00").split(":").map(Number), posted = hm(H, M);
  const up = isNum(R.updated)? new Date(R.updated).toLocaleTimeString("en-US", {timeZone:"America/Los_Angeles", hour:"numeric", minute:"2-digit", hour12:false}).split(":").map(Number) : null;
  const updated = up && (up[0]*60 + up[1]) - (H*60 + M) > 30? hm(up[0] % 24, up[1]) : null;
  const stat = (v, l) => isNum(+v) && v !== null && v !== ""? `<span><b>${+v}″</b> ${l}</span>` : "";
  const stats = [stat(R.overnight, "overnight"), stat(R.h24, "24 hr"), stat(R.base, "base")].filter(Boolean).join("");
  const paras = String(R.text).split(/\n\n+/).map(p => p.trim()).filter(Boolean);
  // starts compact (one line with Bachelor's numbers); tap to open. Stays open for the day once you open it
  const folded = store.get("nwOpen", "") !== d0;
  const heroOn = !!document.querySelector(".storm-h, [data-l24]");   // the snow headline already shows the 24-hour number
  const statTxt = [[R.overnight, "overnight"], heroOn? [null] : [R.h24, "24 hr"], [R.base, "base"]].filter(([v]) => v !== null && v !== "" && isNum(+v)).map(([v, l]) => `<b>${+v}″</b> ${l}`).join(" · ");
  el.hidden = false;
  el.classList.toggle("folded", folded);
  el.innerHTML = `<button class="nw-h" type="button" aria-expanded="${!folded}">
      ${R.authorImg? `<img class="nw-av" src="${esc(R.authorImg)}" alt="" loading="lazy" onerror="this.remove()">` : `<span class="nw-av nw-ini">${esc((R.from||"M")[0])}</span>`}
      <span class="nw-who"><b>${esc(R.from || "Mt. Bachelor")} report</b><small class="nw-by">${R.author? esc(R.author) + " · " : ""}${posted}${updated? ` · updated ${updated}` : ""}</small>${statTxt? `<small class="nw-sum">${posted} · ${statTxt}</small>` : ""}</span>
      <span class="nw-live">Today</span><i class="nw-chev" aria-hidden="true"></i></button>
    <div class="nw-b">
      ${R.head? `<div class="nw-hd">${esc(R.head)}</div>` : ""}
      ${stats? `<div class="nw-st">${stats}<small>reported</small></div>` : ""}
      <div class="nw-t">${paras.map((p, k) => `<p${k? ' class="nw-x"' : ""}>${esc(p)}</p>`).join("")}</div>
      <div class="nw-f">${paras.length > 1 || paras[0]?.length > 260? `<button class="link nw-more" type="button">Read the full report</button>` : "<span></span>"}<a class="link" href="${R.from === "Nordic Center"? "https://www.mtbachelor.com/nordic/conditions-grooming-report/" : "https://www.mtbachelor.com/the-mountain/lift-trail-report/"}" target="_blank" rel="noopener">mtbachelor.com ↗</a></div>
    </div>`;
  el.querySelector(".nw-h").onclick = () => { const f = !el.classList.contains("folded"); el.classList.toggle("folded", f); el.querySelector(".nw-h").setAttribute("aria-expanded", String(!f)); store.set("nwOpen", f? "" : d0); };
  const m = el.querySelector(".nw-more"); if(m) m.onclick = () => { const o = el.classList.toggle("nw-open"); m.textContent = o? "Show less" : "Read the full report"; };
  return true;
}

/* ---------- Rate your day: one tap that teaches Snowline what YOU call a good day ----------
   Opening a spot in the morning remembers the call; after 2pm (or the next morning) it asks once: how was it? */
/* ---------- Quick links: the official pages for the spot on screen, one tap each ----------
   One entry per spot; add a spot's links here and they appear. Every spot also gets roads (TripCheck), and Tour mode
   gets the avalanche center. */
const SPOT_LINKS = {
  "Mt. Bachelor, OR": [["Lift & trail report", "https://www.mtbachelor.com/the-mountain/lift-trail-report/"], ["Live weather", "https://www.mtbachelor.com/the-mountain/live-24-hour-weather/"], ["Bachelor cams", "https://www.mtbachelor.com/the-mountain/webcams/"]],
  "Mt. Bachelor Nordic Center, OR": [["Grooming", "https://nordic-pulse.com/ski-areas/US/OR/Mt-Bachelor-Nordic-Center"], ["Nordic Center", "https://www.mtbachelor.com/nordic/overview/"], ["Bachelor cams", "https://www.mtbachelor.com/the-mountain/webcams/"]],
  "Meissner Nordic (Bend), OR": [["Grooming", "https://nordic-pulse.com/ski-areas/US/OR/Meissner-Sno-Park"], ["Meissner weather", "https://meissnernordic.org/weather/"], ["Meissner cam", "https://meissnernordic.org/webcam/"]],
  "Elk Lake Resort (Nordic), OR": [["Grooming", "https://nordic-pulse.com/ski-areas/US/OR/Elk-Lake-Resort"]],
};
function quickLinksHTML(){
  const L = S.loc; if(!L) return "";
  const own = SPOT_LINKS[L.name] || [], oregon = /, OR$|\bOR\)?$/.test(L.name);
  const links = [...own, ...(oregon? [["Roads · TripCheck", "https://www.tripcheck.com/"]] : []), ...(S.mode === "bc" && oregon? [["Avalanche center", "https://www.coavalanche.org/"]] : [])];
  if(!links.length) return "";
  return `<nav class="ql" aria-label="Official reports">${links.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}<span aria-hidden="true">↗</span></a>`).join("")}</nav>`;
}

/* ---------- Your notes: a line about the day, kept on this phone only, per spot ----------
   "Klister, icy by 2" or "Cone was wind-scoured". Shown back to you next time you open the spot. */
function notesKey(){ return "notes:" + (S.loc?.name || ""); }
function notesHTML(){
  if(!S.loc) return ""; const all = store.get(notesKey(), []), td = todayStr(), mine = all.find(n => n.d === td);
  const past = all.filter(n => n.d !== td).slice(0, 5);
  return grp("f-notes", "Your notes", `<section class="card nt-c"><div class="nt"><label class="muted" for="noteTx" style="font-size:12px">Today at ${esc(dispName(S.loc.name))}</label>
    <textarea id="noteTx" rows="2" maxlength="280" placeholder="Wax, snow, what worked, what to skip">${mine? esc(mine.t) : ""}</textarea>
    ${past.length? `<ul class="nt-l">${past.map(n => `<li><span>${new Date(n.d + "T12:00").toLocaleDateString([], {weekday:"short", month:"short", day:"numeric"})}</span>${esc(n.t)}</li>`).join("")}</ul>` : ""}</div></section>`);
}
document.addEventListener("input", e => { if(e.target.id !== "noteTx") return; clearTimeout(S.noteT); S.noteT = setTimeout(() => {
  const t = e.target.value.trim(), td = todayStr(), all = store.get(notesKey(), []).filter(n => n.d !== td);
  if(t) all.unshift({d: td, t}); store.set(notesKey(), all.slice(0, 60)); }, 500); });
function renderRate(C, SIM){
  const el = $("#rateStrip"); if(!el || !S.loc || S.usedOld) return; el.innerHTML = "";
  const td = todayStr(), hr = spotHour(), key = d => d + "|" + S.loc.name + "|" + S.mode;
  const seen = store.get("seenDays", {}), rated = new Set(store.get("ratings", []).map(r=>r.d + "|" + r.spot + "|" + r.mode)), skip = new Set(store.get("rateSkip", []));
  if(hr >= 6 && hr < 14 && !seen[key(td)]){ const x = daySummary(C, SIM, td); if(x?.best){ seen[key(td)] = {pred: x.best.sim[MODE_KEY[S.mode]], lab: x.best.sim.label};
    const keep = Object.keys(seen).sort().slice(-30); store.set("seenDays", Object.fromEntries(keep.map(k=>[k, seen[k]]))); } }
  const ask = hr >= 14? td : hr < 11? dateAdd(td, -1) : null; if(!ask) return; const k = key(ask), s = seen[k];
  if(!s || rated.has(k) || skip.has(k)) return;
  el.innerHTML = `<div class="rate"><span class="rate-q"><b>How was ${ask===td? "today" : "yesterday"}?</b><small>${esc(dispName(S.loc.name))}</small></span>
    <div class="rate-b"><button data-r="2.5" aria-label="Bad">Bad</button><button data-r="6" aria-label="Good">Good</button><button data-r="9" aria-label="Great">Great</button><button class="link" data-r="x">Didn't go</button></div></div>`;
  el.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{
    if(b.dataset.r === "x"){ store.set("rateSkip", [...skip, k].slice(-60)); el.innerHTML = ""; return; }
    const R = store.get("ratings", []); R.push({d: ask, spot: S.loc.name, mode: S.mode, pred: s.pred, lab: s.lab, r: +b.dataset.r}); store.set("ratings", R.slice(-80));
    S.pers = null; const n = R.filter(x=>x.mode===S.mode).length, r = +b.dataset.r;
    const bucket = v => v >= 7.5? 2 : v >= 4.5? 1 : 0, called = isNum(s.pred) && bucket(s.pred) === bucket(r);
    const now = new Date(), sy = now.getMonth() >= 7? now.getFullYear() : now.getFullYear() - 1, days = new Set(R.filter(x => x.d >= `${sy}-08-01`).map(x => x.d)).size;
    el.innerHTML = `<div class="rate done">${false? "" : `<b>Thanks</b> <span>${n >= 3? "Snowline keeps learning how you ski" : `${3-n} more and Snowline learns how you ski`}</span>`}<em>Day ${days} of your season</em></div>`;
    if(called) try{ navigator.vibrate?.(12); }catch(e){}
    setTimeout(()=>{ el.innerHTML = ""; if(n >= 3) render(); }, 3200);
  });
}

["pointerdown","keydown"].forEach(t=>addEventListener(t, ()=>{ window.__touched = true; }, {once:true, passive:true}));
