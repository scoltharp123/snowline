// GET /api/scoreboard → Snowline's daily scoreboard at Mt. Bachelor: for each finished 6am–6am day, what Snowline forecast
// the day before (at the snow plot's height, ~Base) next to what the snow plot measured, and the OSU snow pillow beside it.
// On target: within 1" (or 25% on big days). Dry days count: forecasting 0 and getting 0 is part of being right.
import { json, store } from "../lib/shared.mjs";
import { readPlot, newSnow } from "../lib/plot.mjs";
import { pillowDays } from "../lib/pillow.mjs";

const r1 = v => Math.round(v * 10) / 10;
const addDays = (d, n) => new Date(Date.parse(d + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
export function within(fc, m) { return Math.abs(fc - m) <= Math.max(1, 0.25 * Math.max(fc, m)); }
// plot new snow for the day d (6am d → 6am d+1), from hourly depths keyed by Pacific "YYYY-MM-DDTHH"
export function plotDay(plot, d) {
  const a = `${d}T06`, b = `${addDays(d, 1)}T06`, ks = Object.keys(plot).filter(k => k >= a && k <= b).sort();
  return ks.length >= 18 ? r1(newSnow(ks.map(k => plot[k]))) : null;          // most of the day's hours, or no grade
}
export function buildBoard(fcLog, plot, pill, today) {
  const rows = [];
  for (let back = 1; back <= 45; back++) {
    const d = addDays(today, -back);
    const issued = Object.keys(fcLog).filter(i => i < d && fcLog[i]?.[d]).sort().pop(); if (!issued) continue;   // the latest forecast made before the day began
    const fc = fcLog[issued][d][0], m = plotDay(plot, d); if (m == null) continue;
    rows.push({ d, issued, fc, plot: m, pillow: pill[d] ?? null, hit: within(fc, m) });
  }
  const last30 = rows.filter(r => r.d >= addDays(today, -30));
  const err = last30.length ? r1(last30.reduce((a, r) => a + Math.abs(r.fc - r.plot), 0) / last30.length) : null;
  const bias = last30.length ? r1(last30.reduce((a, r) => a + (r.fc - r.plot), 0) / last30.length) : null;
  const snowy = last30.filter(r => r.plot >= 1 || r.fc >= 1);
  // Snow history: every finished day the plot covers, measured (whether or not there was a forecast to grade)
  const history = []; for (let back = 1; back <= 60; back++) { const d = addDays(today, -back), m = plotDay(plot, d); if (m != null) history.push({ d, plot: m, pillow: pill[d] ?? null }); }
  return { history, days: last30.length, hits: last30.filter(r => r.hit).length, snowyDays: snowy.length, snowyHits: snowy.filter(r => r.hit).length, avgErr: err, bias, rows: rows.slice(0, 30) };
}
export default async () => {
  let fc = {}; try { fc = (await store("snowline-score").get("fc-plot:bachelor", { type: "json" })) || {}; } catch (e) {}
  const [plot, pill] = await Promise.all([readPlot(), pillowDays()]);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
  return json(buildBoard(fc, plot, pill, today), { cache: 900 });
};
export const config = { path: "/api/scoreboard" };
