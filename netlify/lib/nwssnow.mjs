// The National Weather Service's own snow forecast for Mt. Bachelor's West Village station, saved once each morning so the
// scoreboard can grade it the same way as Snowline's: the first forecast of each day, per 6am–6am day, against the snow plot.
// Source: api.weather.gov gridpoint data (snowfallAmount), public domain.
import { store } from "./shared.mjs";

const UA = { "User-Agent": "Snowline (snowline-forecast.netlify.app)", Accept: "application/geo+json" };
const PT = { lat: 43.9792, lon: -121.6886 };
const tz = "America/Los_Angeles";
const pacDay = ms => new Date(ms).toLocaleDateString("en-CA", { timeZone: tz });
const addDays = (d, n) => new Date(Date.parse(d + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const dur = s => { const m = String(s).match(/P(?:(\d+)D)?(?:T(?:(\d+)H)?)?/); return m ? (+(m[1] || 0) * 24 + +(m[2] || 0)) : 0; };

async function get(path, ms = 9000) { const r = await fetch(path.startsWith("http") ? path : "https://api.weather.gov" + path, { headers: UA, signal: AbortSignal.timeout(ms) }); if (!r.ok) throw new Error("NWS " + r.status); return r.json(); }

// snow per 6am–6am Pacific day (inches), only for days the grid covers fully
export function gridDays(values, uom) {
  const toIn = /mm/.test(uom || "mm") ? 1 / 25.4 : /cm/.test(uom) ? 1 / 2.54 : 39.37;   // mm (the norm), cm, else m
  const hours = new Map();
  for (const v of values || []) {
    const [start, d] = String(v.validTime).split("/"), h = dur(d), t0 = Date.parse(start);
    if (!isFinite(t0) || !h || v.value == null) continue;
    const per = (+v.value) * toIn / h;
    for (let i = 0; i < h; i++) hours.set(t0 + i * 3600e3, per);
  }
  const days = {};
  for (const [t, v] of hours) { const d = pacDay(t - 6 * 3600e3); (days[d] ||= { s: 0, n: 0 }); days[d].s += v; days[d].n++; }
  const out = {}; for (const [d, o] of Object.entries(days)) if (o.n >= 24) out[d] = Math.round(o.s * 10) / 10;
  return out;
}

export async function logNwsSnow() {
  const st = store("snowline-score"), key = "fc-plot:bachelor:nws", today = pacDay(Date.now());
  let all = {}; try { all = (await st.get(key, { type: "json" })) || {}; } catch (e) {}
  if (all[today]) return 0;                                             // first forecast of the day is the one we grade
  let grid = null; try { grid = await st.get("nws-grid-url", { type: "json" }); } catch (e) {}
  if (!grid || Date.now() - grid.at > 30 * 864e5) { const p = await get(`/points/${PT.lat},${PT.lon}`); grid = { at: Date.now(), url: p.properties.forecastGridData }; try { await st.setJSON("nws-grid-url", grid); } catch (e) {} }
  const g = await get(grid.url), sn = g.properties?.snowfallAmount;
  const days = gridDays(sn?.values, sn?.uom), day = {};
  for (let i = 1; i <= 3; i++) { const d = addDays(today, i); if (days[d] != null) day[d] = [days[d], null]; }
  if (!Object.keys(day).length) return 0;
  all[today] = day;
  const cutoff = addDays(today, -200); for (const k of Object.keys(all)) if (k < cutoff) delete all[k];
  await st.setJSON(key, all); return Object.keys(day).length;
}
