// POST /api/score → saves Snowline's own forecast for a SNOTEL station so it can be graded later.
// Body: { station:"815:OR:SNTL", issued:"YYYY-MM-DD", fc:[["YYYY-MM-DD", snowIn, waterIn], ...] }
// The graded "morning forecast" is the middle (median) of the first few forecasts phones send that morning, not
// whichever phone happened to be first: one phone with a half-loaded or stale forecast can't decide the day's grade.
// /api/verify reads these and compares them with what the station measured.
import { json, store } from "../lib/shared.mjs";

const KEEP_DAYS = 200;
const isDate = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);

export default async (req) => {
  if (req.method !== "POST") return json({ error: "POST only" }, { status: 405 });
  let b; try { b = await req.json(); } catch (e) { return json({ error: "bad json" }, { status: 400 }); }
  const station = String(b?.station || ""), issued = b?.issued, fc = b?.fc;
  if (!(/^\d{2,6}:[A-Z]{2}:SNTL$/.test(station) || station === "resort:bachelor2" || station === "plot:bachelor") || !isDate(issued) || !Array.isArray(fc) || !fc.length || fc.length > 7) return json({ error: "bad request" }, { status: 400 });
  // only today's forecast (allowing for time zones)
  const ms = Date.parse(issued + "T12:00:00Z"); if (!isFinite(ms) || Math.abs(Date.now() - ms) > 36 * 3600e3) return json({ error: "stale" }, { status: 400 });
  const day = {};
  for (const r of fc) {
    if (!Array.isArray(r) || !isDate(r[0]) || r[0] <= issued) continue;
    const s = +r[1], w = +r[2]; if (!isFinite(s) || !isFinite(w) || s < 0 || s > 80 || w < 0 || w > 8) continue;
    day[r[0]] = [Math.round(s * 10) / 10, Math.round(w * 100) / 100]; if (["hi", "md", "lo", "na"].includes(r[3])) day[r[0]].push(r[3]);
    // the storm's type that morning (warm or cold for the plot, southwest or northwest flow), so misses can be learned by type
    if (/^[wc]-(sw|nw|ot)$/.test(r[4] || "")) { if (day[r[0]].length < 3) day[r[0]].push("na"); day[r[0]].push(r[4]); }
  }
  if (!Object.keys(day).length) return json({ error: "nothing to save" }, { status: 400 });
  const st = store("snowline-score"), key = `fc-${station}`, skey = `subs-${station}`;
  let all = {}, subs = {}; try { all = (await st.get(key, { type: "json" })) || {}; } catch (e) {}
  try { subs = (await st.get(skey, { type: "json" })) || {}; } catch (e) {}
  const list = subs[issued] || [];
  // up to 5 forecasts, sent before noon in Bend; after that the day's forecast is settled (one late one still counts
  // when nobody opened the app that morning)
  const hrBend = +new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", hour: "numeric", hourCycle: "h23" }).format(new Date());
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date());
  const open = list.length < 5 && (list.length === 0 || issued > today || (issued === today && hrBend < 12));
  if (!open) return json({ ok: true, kept: "settled" });
  list.push(day); subs[issued] = list;
  // the median for each day, across the forecasts that include it
  const med = a => { const x = [...a].sort((p, q) => p - q), m = x.length >> 1; return x.length % 2 ? x[m] : (x[m - 1] + x[m]) / 2; };
  const out = {};
  for (const d of [...new Set(list.flatMap(x => Object.keys(x)))].sort()) {
    const rows = list.map(x => x[d]).filter(Boolean); if (!rows.length) continue;
    const r = [Math.round(med(rows.map(x => x[0])) * 10) / 10, Math.round(med(rows.map(x => x[1])) * 100) / 100];
    const mode = a => { const c = {}; a.forEach(l => c[l] = (c[l] || 0) + 1); return Object.entries(c).sort((p, q) => q[1] - p[1])[0][0]; };
    const lab = rows.map(x => x[2]).filter(Boolean); if (lab.length) r.push(mode(lab));
    const typ = rows.map(x => x[3]).filter(Boolean); if (typ.length) { if (r.length < 3) r.push("na"); r.push(mode(typ)); }
    out[d] = r;
  }
  all[issued] = out;
  const cutoff = new Date(Date.now() - KEEP_DAYS * 864e5).toISOString().slice(0, 10);
  for (const k of Object.keys(all)) if (k < cutoff) delete all[k];
  for (const k of Object.keys(subs)) if (k < new Date(Date.now() - 4 * 864e5).toISOString().slice(0, 10)) delete subs[k];   // the raw sends are only needed for a few days
  try { await st.setJSON(key, all); await st.setJSON(skey, subs); } catch (e) { return json({ error: "save failed" }, { status: 500 }); }
  return json({ ok: true, saved: Object.keys(day).length, of: list.length });
};
export const config = { path: "/api/score" };
