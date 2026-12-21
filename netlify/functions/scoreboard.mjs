// GET /api/scoreboard → Snowline's daily scoreboard at Mt. Bachelor: for each finished 6am–6am day, what Snowline forecast
// the day before (at the snow plot's height, ~Base) next to what the snow plot measured, and the OSU snow pillow beside it.
// On target: within 1" (or 25% on big days). Dry days count: forecasting 0 and getting 0 is part of being right.
// vsNws: the National Weather Service's morning forecast for the same spot, graded the same way, head to head.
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
const fcFor = (log, d) => { const i = Object.keys(log || {}).filter(k => k < d && log[k]?.[d]).sort().pop(); return i ? log[i][d][0] : null; };
// Snowline vs the National Weather Service on the same days: whose morning forecast was closer to the plot.
// Within half an inch of each other is a tie. Dry days where both said 0 and it stayed dry are ties too.
export function headToHead(rows) {
  const both = rows.filter(r => r.nws != null);
  const o = { days: both.length, snowline: 0, nws: 0, ties: 0, snowlineHits: 0, nwsHits: 0, snowlineErr: null, nwsErr: null, snowyDays: 0, snowySnowline: 0, snowyNws: 0 };
  for (const r of both) {
    const a = Math.abs(r.fc - r.plot), b = Math.abs(r.nws - r.plot);
    if (Math.abs(a - b) < 0.5) o.ties++; else if (a < b) o.snowline++; else o.nws++;
    if (r.hit) o.snowlineHits++; if (within(r.nws, r.plot)) o.nwsHits++;
    if (r.plot >= 1 || r.fc >= 1 || r.nws >= 1) { o.snowyDays++; if (a + 0.5 <= b) o.snowySnowline++; else if (b + 0.5 <= a) o.snowyNws++; }
  }
  if (both.length) { o.snowlineErr = r1(both.reduce((s, r) => s + Math.abs(r.fc - r.plot), 0) / both.length); o.nwsErr = r1(both.reduce((s, r) => s + Math.abs(r.nws - r.plot), 0) / both.length); }
  return o;
}
// modelSkill: every weather model's own morning snow forecast at the plot, graded the same way. Shown only with enough days.
export function modelSkill(modelLog, plot, today, k = 1) {   // k: settling, so models are graded on what fell
  const out = {};
  for (let back = 1; back <= 30; back++) {
    const d = addDays(today, -back), m0 = plotDay(plot, d); if (m0 == null) continue; const m = m0 * k;
    const i = Object.keys(modelLog || {}).filter(k => k < d && modelLog[k]?.[d]).sort().pop(); if (!i) continue;
    for (const [id, v] of Object.entries(modelLog[i][d])) { const o = (out[id] ||= { days: 0, hits: 0, err: 0, snowy: 0 }); o.days++; o.err += Math.abs(v - m); if (within(v, m)) o.hits++; if (m >= 1 || v >= 1) o.snowy++; }
  }
  for (const o of Object.values(out)) o.err = r1(o.err / o.days);
  return out;
}
// Is "High confidence" really more reliable than "Low"? Hits per label over every graded day that carried one.
export function byConf(rows) { const o = {}; for (const r of rows) { if (!["hi", "md", "lo"].includes(r.conf)) continue; const x = (o[r.conf] ||= { days: 0, hits: 0 }); x.days++; if (r.hit) x.hits++; } return o; }
export function buildBoard(fcLog, plot, pill, today, nwsLog = {}, modelLog = {}) {
  const rows = [];
  for (let back = 1; back <= 45; back++) {
    const d = addDays(today, -back);
    const issued = Object.keys(fcLog).filter(i => i < d && fcLog[i]?.[d]).sort().pop(); if (!issued) continue;   // the latest forecast made before the day began
    const fc = fcLog[issued][d][0], m = plotDay(plot, d); if (m == null) continue;
    rows.push({ d, issued, fc, conf: fcLog[issued][d][2] ?? null, nws: fcFor(nwsLog, d), plot: m, pillow: pill[d] ?? null, hit: within(fc, m) });
  }
  const last30 = rows.filter(r => r.d >= addDays(today, -30));
  const err = last30.length ? r1(last30.reduce((a, r) => a + Math.abs(r.fc - r.plot), 0) / last30.length) : null;
  const bias = last30.length ? r1(last30.reduce((a, r) => a + (r.fc - r.plot), 0) / last30.length) : null;
  const snowy = last30.filter(r => r.plot >= 1 || r.fc >= 1);
  // Snow history: every finished day the plot covers, measured (whether or not there was a forecast to grade)
  const history = []; for (let back = 1; back <= 60; back++) { const d = addDays(today, -back), m = plotDay(plot, d); if (m != null) history.push({ d, plot: m, pillow: pill[d] ?? null }); }
  return { history, days: last30.length, hits: last30.filter(r => r.hit).length, snowyDays: snowy.length, snowyHits: snowy.filter(r => r.hit).length, avgErr: err, bias, rows: rows.slice(0, 30), vsNws: headToHead(last30), models: modelSkill(modelLog, plot, today), snowline: modelSkill(Object.fromEntries(Object.entries(fcLog).map(([i, o]) => [i, Object.fromEntries(Object.entries(o).map(([d, v]) => [d, { snowline: v[0] }]))])), plot, today).snowline || null, byConf: byConf(rows) };
}
export default async () => {
  let fc = {}, nws = {}; try { fc = (await store("snowline-score").get("fc-plot:bachelor", { type: "json" })) || {}; } catch (e) {}
  try { nws = (await store("snowline-score").get("fc-plot:bachelor:nws", { type: "json" })) || {}; } catch (e) {}
  let models = {}; try { models = (await store("snowline-score").get("fc-plot:bachelor:models", { type: "json" })) || {}; } catch (e) {}
  const [plot, pill] = await Promise.all([readPlot(), pillowDays()]);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
  return json(buildBoard(fc, plot, pill, today, nws, models), { cache: 900 });
};
export const config = { path: "/api/scoreboard" };
