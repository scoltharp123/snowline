// Alert accuracy log: every forecast alert Snowline sends is written down once (its range, spot and time window), then
// graded against what Mt. Bachelor's snow plot measured over that window. The point is an honest hit rate, misses included.
import { store, json } from "./shared.mjs";
import { readPlot, newSnow } from "./plot.mjs";

const KEY = "alertlog";
const st = () => store("snowline-score");
const ymdPT = (ms) => new Date(ms).toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
export const addDays = (d, n) => new Date(Date.parse(d + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);

// items: [{spot, from:"YYYY-MM-DDTHH", to:"YYYY-MM-DDTHH" (local Pacific hour keys), lo, hi, v}]
// Alerts are said at the person's chosen elevation (often the summit); the snow plot measures at 6,300 ft. To grade fairly,
// each alert also records what the same four models forecast for the plot itself over the same hours, and is graded on that.
const PLOT = { lat: 43.9792, lon: -121.6886, m: 1951 }, MODELS = ["ecmwf_ifs025", "gfs_seamless", "gem_seamless", "icon_seamless"];
async function plotRange(from, to) {
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${PLOT.lat}&longitude=${PLOT.lon}&elevation=${PLOT.m}&hourly=snowfall&models=${MODELS.join(",")}&past_days=1&forecast_days=10&timezone=America%2FLos_Angeles`, { signal: AbortSignal.timeout(9000) });
    const h = (await r.json()).hourly, idx = h.time.map((t, i) => [t.slice(0, 13), i]).filter(([k]) => k > from && k <= to).map(([, i]) => i);
    const tot = MODELS.map(m => h[`snowfall_${m}`] ? idx.reduce((a, i) => a + (h[`snowfall_${m}`][i] || 0) / 2.54, 0) : null).filter(Number.isFinite).sort((a, b) => a - b);
    if (tot.length < 3) return null; const q = p => { const k = p * (tot.length - 1), i = Math.floor(k); return tot[i] + ((tot[i + 1] ?? tot[i]) - tot[i]) * (k - i); };
    return { pLo: +q(0.25).toFixed(1), pHi: +q(0.75).toFixed(1), pV: +q(0.5).toFixed(1) };
  } catch (e) { return null; }
}
export async function logAlerts(type, items) {
  if (!items?.length) return;
  try {
    const L = (await st().get(KEY, { type: "json" })) || [];
    for (const it of items) {
      const id = `${type}|${it.spot}|${it.from}`; if (L.some(x => x.id === id)) continue;   // many people get the same alert; log it once
      const pr = /^Mt\. Bachelor/.test(it.spot) ? await plotRange(it.from, it.to) : null;
      L.push({ id, type, spot: it.spot, band: it.band || "base", from: it.from, to: it.to, lo: +(+it.lo).toFixed(1), hi: +(+it.hi).toFixed(1), v: +(+it.v).toFixed(1), ...(pr || {}), sentAt: Date.now() });
    }
    await st().setJSON(KEY, L.slice(-400));
  } catch (e) {}
}
// Grade alerts whose window has passed, for spots the snow plot covers (Bachelor and the Nordic Center beside it).
// On target: the plot measured what the models forecast for the plot over the alert's hours, give or take (see below).
export function gradeList(L, plot, now = Date.now()) {
  const nowK = new Date(now).toLocaleString("sv-SE", { timeZone: "America/Los_Angeles" }).slice(0, 13).replace(" ", "T");
  let n = 0;
  for (const a of L) {
    if (a.grade || !/^Mt\. Bachelor/.test(a.spot) || a.to > nowK) continue;
    const ks = Object.keys(plot).filter(k => k >= a.from && k <= a.to).sort(), hours = Math.max(1, (Date.parse(a.to + ":00Z") - Date.parse(a.from + ":00Z")) / 36e5);
    if (ks.length < hours * 0.7) { if (now - a.sentAt > 10 * 864e5) { a.grade = "nodata"; n++; } continue; }   // sensor gaps: don't guess
    const m = newSnow(ks.map(k => plot[k])); a.measured = m;
    // Graded on the plot's own forecast range (same models, same hours, 6,300 ft), with 1" or 15% of room for sensor noise.
    // Alerts logged without that range are left ungraded rather than judged on a different elevation.
    // Base alerts are for ~6,300 ft, at the plot's own height (6,300 ft): grade exactly what the alert said
    if (a.band === "base") { const lo = a.lo - Math.max(1, 0.15 * a.lo), hi = a.hi + Math.max(1, 0.15 * a.hi); a.basis = "said";
      a.grade = m >= lo && m <= hi ? "hit" : m > hi ? "under" : "over"; n++; continue; }
    // Mid/Top alerts can't be measured at the base: grade the models' forecast for the plot over the same hours instead
    a.basis = "plot";
    if (!Number.isFinite(a.pLo)) { a.grade = "nodata"; n++; continue; }
    // The plot can only check an alert it was expected to share in: when the models put much less snow at 6,300 ft than the
    // alert promised higher up (a summit 8–12" with 0–1" at the plot), measuring the plot says nothing about the alert.
    if (!(a.pV >= 1 && a.pV >= 0.3 * a.v)) { a.grade = "elsewhere"; n++; continue; }
    const lo = a.pLo - Math.max(1, 0.15 * a.pLo), hi = a.pHi + Math.max(1, 0.15 * a.pHi);
    a.grade = m >= lo && m <= hi ? "hit" : m > hi ? "under" : "over"; n++;
  }
  return n;
}
export async function gradeAlerts(now = Date.now()) {
  let L; try { L = (await st().get(KEY, { type: "json" })) || []; } catch (e) { return 0; }
  const n = gradeList(L, await readPlot(), now);
  if (n) try { await st().setJSON(KEY, L); } catch (e) {}
  return n;
}
export async function alertRecord() {
  let L = []; try { L = (await st().get(KEY, { type: "json" })) || []; } catch (e) {}
  const g = L.filter(a => a.grade && a.grade !== "nodata" && a.grade !== "elsewhere");
  return { graded: g.length, hits: g.filter(a => a.grade === "hit").length, pending: L.filter(a => !a.grade).length,
    recent: L.slice(-20).reverse().map(({ type, spot, band, basis, from, to, lo, hi, pLo, pHi, measured, grade }) => ({ type, spot, band, basis, from, to, lo, hi, pLo, pHi, measured, grade })) };
}
