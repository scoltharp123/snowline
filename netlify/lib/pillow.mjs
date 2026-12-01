// OSU snow pillow (Synoptic station OSUSP), 6,375 ft by the Mt. Bachelor Nordic Center: snow depth + the water in it,
// every 10 minutes. Free one-station access from Synoptic (token in the SYNOPTIC_TOKEN env var; the account allows one
// request at a time, so every reading is cached for 10 minutes and shared by all Snowline users and alerts).
import { store } from "./shared.mjs";
import { newSnow } from "./plot.mjs";

export const PILLOW_FT = 6375;
const URL0 = "https://api.synopticdata.com/v2/stations/timeseries";
const num = v => (v == null || v === "" || !isFinite(+v)) ? null : +v;
const setOf = (o, re) => Object.entries(o || {}).find(([k, v]) => re.test(k) && Array.isArray(v))?.[1] || null;

// SYNOPTIC_TOKEN may hold the account's API key (starts with "K") rather than a token: swap it for a token once and keep it
async function token(st) {
  const v = (process.env.SYNOPTIC_TOKEN || "").trim(); if (!v) return null;
  if (!/^K/.test(v) || v.length < 36) return v;
  try { const c = await st?.get("token", { type: "json" }); if (c?.token && c.key === v.slice(-6)) return c.token; } catch (e) {}
  const r = await fetch(`https://api.synopticdata.com/v2/auth?apikey=${encodeURIComponent(v)}`, { signal: AbortSignal.timeout(9000) });
  const j = await r.json().catch(() => ({})); const t = j?.TOKEN || j?.token; if (!t) throw new Error("Synoptic auth: " + (j?.message || j?.SUMMARY?.RESPONSE_MESSAGE || `HTTP ${r.status}`));
  try { await st?.setJSON("token", { token: t, key: v.slice(-6), at: Date.now() }); } catch (e) {}
  return t;
}
export async function pillowSeries(force) {
  if (!process.env.SYNOPTIC_TOKEN) return null;
  let st = null; try { st = store("snowline-pillow"); } catch (e) {}
  let cached = null; if (st) { try { cached = await st.get("series", { type: "json" }); } catch (e) {} }
  if (!force && cached && !cached.error && Date.now() - cached.at < 10 * 60e3) return cached;
  // one Synoptic request at a time for the whole app: if another fetch started in the last 20 s, use what we have
  try { const lk = await st?.get("lock", { type: "json" }); if (lk && Date.now() - lk.at < 20e3) return cached; await st?.setJSON("lock", { at: Date.now() }); } catch (e) {}
  let tok; try { tok = await token(st); } catch (e) { return cached || { at: Date.now(), error: String(e.message || e) }; }   // sign-in trouble: keep the last good reading
  const u = `${URL0}?stid=OSUSP&recent=2880&vars=snow_depth,snow_water_equiv,air_temp&units=english&obtimezone=utc&token=${encodeURIComponent(tok)}`;
  const r = await fetch(u, { headers: { "User-Agent": "Snowline (snowline-forecast.netlify.app)" }, signal: AbortSignal.timeout(9000) });
  const j = await r.json(); const S = j?.STATION?.[0], O = S?.OBSERVATIONS;
  if (!O?.date_time?.length) return cached || { at: Date.now(), error: j?.SUMMARY?.RESPONSE_MESSAGE || `HTTP ${r.status}` };
  const t = O.date_time.map(x => Date.parse(x)), dep = setOf(O, /^snow_depth_set/), swe = setOf(O, /^snow_water_equiv_set/), tf = setOf(O, /^air_temp_set/);
  const out = { at: Date.now(), name: S.NAME, elevFt: num(S.ELEVATION) || PILLOW_FT, vars: Object.keys(O).filter(k => k !== "date_time"),
    pts: t.map((ms, i) => [ms, num(dep?.[i]), num(swe?.[i]), num(tf?.[i])]).filter(p => Number.isFinite(p[0])) };
  try { await st?.setJSON("series", out); } catch (e) {}
  return out;
}
// New snow and new water in a time window, from hourly medians (sensors jitter; a 3-hour median filter removes spikes)
// The pillow sends its 10-minute readings in batches every few hours, so a reading can be hours old; maxAge decides
// how old is still useful (the app says "as of"; alerts want something recent)
export function pillowWindow(P, fromMs, toMs = Date.now(), maxAge = 8 * 3600e3) {
  if (!P?.pts?.length) return null;
  const last = P.pts.at(-1)[0]; if (Date.now() - last > maxAge) return null;            // too old: say nothing
  const hrs = new Map(); for (const [ms, d, w, f] of P.pts) { if (ms < fromMs || ms > toMs) continue; const h = Math.floor(ms / 36e5); const a = hrs.get(h) || []; a.push([d, w, f]); hrs.set(h, a); }
  if (hrs.size < Math.min(4, Math.floor((toMs - fromMs) / 36e5))) return null;
  const med = (a, k) => { const v = a.map(x => x[k]).filter(Number.isFinite).sort((x, y) => x - y); return v.length ? v[Math.floor(v.length / 2)] : null; };
  const H = [...hrs.keys()].sort((a, b) => a - b).map(h => hrs.get(h)), depth = H.map(a => med(a, 0)), water = H.map(a => med(a, 1));
  const snow = depth.some(Number.isFinite) ? newSnow(depth) : null, wat = water.some(Number.isFinite) ? newSnow(water) : null;
  const tF = med(H.at(-1), 2);
  return { snow, water: wat, slr: snow >= 1 && wat >= 0.08 ? Math.round(snow / wat) : null, depthIn: depth.filter(Number.isFinite).at(-1) ?? null, tC: tF == null ? null : (tF - 32) * 5 / 9, lastAt: last, ft: P.elevFt };
}
export async function pillowNow() {
  try { const P = await pillowSeries(); if (!P || P.error) return P?.error ? { error: P.error } : null;
    // Never hide the sensor: whatever its age, report its last reading with the time it was taken (the app labels it)
    const W = 7 * 864e5, end = P.pts?.at(-1)?.[0] || Date.now(), w24 = pillowWindow(P, end - 24 * 3600e3, end, W), w3 = pillowWindow(P, end - 3 * 3600e3, end, W);
    if (w24) return { new24: w24.snow, water24: w24.water, slr: w24.slr, new3: w3?.snow ?? null, depthIn: w24.depthIn, tC: w24.tC, at: w24.lastAt, ft: w24.ft };
    const last = [...(P.pts || [])].reverse().find(p => Number.isFinite(p[1]));
    return last ? { new24: null, water24: null, slr: null, new3: null, depthIn: last[1], tC: Number.isFinite(last[3]) ? (last[3] - 32) * 5 / 9 : null, at: last[0], ft: P.elevFt } : null;
  } catch (e) { return { error: String(e.message || e) }; }
}
// One line per snowy day: what the pillow measured (new snow, water, snow-to-liquid ratio). Builds Bachelor's own
// season record of how dense its storms really are, for tuning Snowline's ratio over time.
export async function logPillowDay(now) {
  if (!now || !(now.new24 >= 2) || !(now.water24 >= 0.15) || !Number.isFinite(now.slr)) return;
  try { const st = store("snowline-pillow"), d = new Date(now.at).toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
    const L = (await st.get("slrlog", { type: "json" })) || {}; const prev = L[d];
    if (!prev || now.new24 > prev.snow) { L[d] = { snow: now.new24, water: now.water24, slr: now.slr }; const keys = Object.keys(L).sort().slice(-200); await st.setJSON("slrlog", Object.fromEntries(keys.map(k => [k, L[k]]))); }
  } catch (e) {}
}
// Compare the two sensors fairly: new snow at the plot over exactly the pillow's 24-hour window (ending at the pillow's
// last batch, however old). plotH: Pacific hour key -> plot depth (history + the live feed). Returns null without enough
// plot hours in that window. Disagree = both can't be right: more than 2" and more than half apart.
export function compareSensors(pillow, plotH) {
  if (!pillow || !Number.isFinite(pillow.new24) || !plotH) return null;
  const key = ms => new Date(ms).toLocaleString("sv-SE", { timeZone: "America/Los_Angeles" }).slice(0, 13).replace(" ", "T");
  const a = key(pillow.at - 24 * 3600e3), b = key(pillow.at), ks = Object.keys(plotH).filter(k => k >= a && k <= b).sort();
  if (ks.length < 16) return null;
  const plot = newSnow(ks.map(k => plotH[k])), big = Math.max(plot, pillow.new24);
  const disagree = big >= 2 && Math.abs(plot - pillow.new24) > Math.max(2, 0.5 * big);
  return { plot: Math.round(plot * 10) / 10, pillow: pillow.new24, disagree, agree: !disagree && big >= 1, hours: ks.length };
}
// The pillow's new snow for each finished 6am–6am day, kept so the daily scoreboard can show it next to the plot
// (Synoptic only gives us the last 48 hours, so each day is written down while it's still in reach).
export async function logPillowDays(P) {
  if (!P?.pts?.length) return;
  try {
    const st = store("snowline-pillow"), L = (await st.get("days", { type: "json" })) || {};
    const last = P.pts.at(-1)[0], pt = ms => new Date(ms).toLocaleString("sv-SE", { timeZone: "America/Los_Angeles" });
    let changed = false;
    for (let back = 1; back <= 2; back++) {
      const d = new Date(Date.now() - back * 864e5).toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
      if (L[d] != null) continue;
      const pts = P.pts.filter(p => { const k = pt(p[0]); return k >= `${d} 06` && k < `${nextDay(d)} 06`; });
      if (pts.length < 100 || last < Date.parse(nextDay(d) + "T14:00:00Z")) continue;        // most of the day's 10-minute readings, and the day is over
      const w = pillowWindow(P, pts[0][0], pts.at(-1)[0], 7 * 864e5); if (w && Number.isFinite(w.snow)) { L[d] = w.snow; changed = true; }
    }
    if (changed) { const ks = Object.keys(L).sort().slice(-120); await st.setJSON("days", Object.fromEntries(ks.map(k => [k, L[k]]))); }
  } catch (e) {}
}
const nextDay = d => new Date(Date.parse(d + "T12:00:00Z") + 864e5).toISOString().slice(0, 10);
export async function pillowDays() { try { return (await store("snowline-pillow").get("days", { type: "json" })) || {}; } catch (e) { return {}; } }
