// Alert accuracy log: every forecast alert Snowline sends is written down once (its range, spot and time window), then
// graded against what Mt. Bachelor's snow plot measured over that window. The point is an honest hit rate, misses included.
import { store, json } from "./shared.mjs";
import { readPlot, newSnow } from "./plot.mjs";

const KEY = "alertlog";
const st = () => store("snowline-score");
const ymdPT = (ms) => new Date(ms).toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
export const addDays = (d, n) => new Date(Date.parse(d + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);

// items: [{spot, from:"YYYY-MM-DDTHH", to:"YYYY-MM-DDTHH" (local Pacific hour keys), lo, hi, v}]
export async function logAlerts(type, items) {
  if (!items?.length) return;
  try {
    const L = (await st().get(KEY, { type: "json" })) || [];
    for (const it of items) {
      const id = `${type}|${it.spot}|${it.from}`; if (L.some(x => x.id === id)) continue;   // many people get the same alert; log it once
      L.push({ id, type, spot: it.spot, from: it.from, to: it.to, lo: +(+it.lo).toFixed(1), hi: +(+it.hi).toFixed(1), v: +(+it.v).toFixed(1), sentAt: Date.now() });
    }
    await st().setJSON(KEY, L.slice(-400));
  } catch (e) {}
}
// Grade alerts whose window has passed, for spots the snow plot covers (Bachelor and the Nordic Center beside it).
// On target: the measured snow lands inside the range, give or take: from 75% of the low end (less half an inch) to
// 125% of the high end (plus half an inch). The plot sits lower (6,400 ft) than most alert elevations, and sensors jitter.
export function gradeList(L, plot, now = Date.now()) {
  const nowK = new Date(now).toLocaleString("sv-SE", { timeZone: "America/Los_Angeles" }).slice(0, 13).replace(" ", "T");
  let n = 0;
  for (const a of L) {
    if (a.grade || !/^Mt\. Bachelor/.test(a.spot) || a.to > nowK) continue;
    const ks = Object.keys(plot).filter(k => k >= a.from && k <= a.to).sort(), hours = Math.max(1, (Date.parse(a.to + ":00Z") - Date.parse(a.from + ":00Z")) / 36e5);
    if (ks.length < hours * 0.7) { if (now - a.sentAt > 10 * 864e5) { a.grade = "nodata"; n++; } continue; }   // sensor gaps: don't guess
    const m = newSnow(ks.map(k => plot[k])); a.measured = m;
    const lo = a.lo * 0.75 - 0.5, hi = a.hi * 1.25 + 0.5;   // room for the plot sitting below most alert elevations, and sensor noise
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
  const g = L.filter(a => a.grade && a.grade !== "nodata");
  return { graded: g.length, hits: g.filter(a => a.grade === "hit").length, pending: L.filter(a => !a.grade).length,
    recent: L.slice(-20).reverse().map(({ type, spot, from, to, lo, hi, measured, grade }) => ({ type, spot, from, to, lo, hi, measured, grade })) };
}
