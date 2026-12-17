// /api/rival → a private head-to-head log: Shane types in another forecaster's number for tomorrow at Mt. Bachelor,
// and it is graded against the West Village snow plot exactly like Snowline's own morning forecast.
// POST { key, v, d? }  saves the other forecast for day d (default: tomorrow, Bend time) as issued today.
// GET  ?key=...        returns the record and the last entries.
// Private: every request needs RIVAL_KEY. Nothing here is shown in the app.
import { json, store } from "../lib/shared.mjs";
import { readPlot } from "../lib/plot.mjs";
import { headToHead, plotDay, within } from "./scoreboard.mjs";

const KEY = "fc-plot:bachelor:rival";
const pac = (ms = Date.now()) => new Date(ms).toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
const addDays = (d, n) => new Date(Date.parse(d + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const isDate = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
const fcFor = (log, d) => { const i = Object.keys(log || {}).filter(k => k < d && log[k]?.[d] != null).sort().pop(); return i ? log[i][d] : null; };
const okKey = k => { const want = globalThis.Netlify?.env?.get("RIVAL_KEY") || process.env.RIVAL_KEY; return !!want && k === want; };

export default async (req) => {
  const st = store("snowline-score"), url = new URL(req.url);
  if (req.method === "POST") {
    let b; try { b = await req.json(); } catch (e) { return json({ error: "bad json" }, { status: 400 }); }
    if (!okKey(String(b?.key || ""))) return json({ error: "wrong key" }, { status: 403 });
    const today = pac(), d = isDate(b?.d) ? b.d : addDays(today, 1), v = +b?.v;
    if (!(d > today) || d > addDays(today, 3) || !isFinite(v) || v < 0 || v > 80) return json({ error: "Enter tomorrow's forecast in inches (0–80)." }, { status: 400 });
    let log = {}; try { log = (await st.get(KEY, { type: "json" })) || {}; } catch (e) {}
    (log[today] ||= {})[d] = Math.round(v * 10) / 10;
    const cut = addDays(today, -200); for (const k of Object.keys(log)) if (k < cut) delete log[k];
    await st.setJSON(KEY, log);
    return json({ ok: true, issued: today, d, v: log[today][d] });
  }
  if (!okKey(url.searchParams.get("key") || "")) return json({ error: "wrong key" }, { status: 403 });
  let log = {}, fc = {}; try { log = (await st.get(KEY, { type: "json" })) || {}; } catch (e) {}
  try { fc = (await st.get("fc-plot:bachelor", { type: "json" })) || {}; } catch (e) {}
  const plot = await readPlot(), today = pac(), rows = [];
  for (let back = 1; back <= 60; back++) {
    const d = addDays(today, -back), rv = fcFor(log, d), m = plotDay(plot, d); if (rv == null || m == null) continue;
    const iss = Object.keys(fc).filter(i => i < d && fc[i]?.[d]).sort().pop(), sv = iss ? fc[iss][d][0] : null; if (sv == null) continue;
    rows.push({ d, fc: sv, nws: rv, plot: m, hit: within(sv, m), rivalHit: within(rv, m) });
  }
  const h = headToHead(rows);
  const pending = Object.entries(log).flatMap(([i, o]) => Object.entries(o).map(([d, v]) => ({ issued: i, d, v }))).filter(x => x.d >= today).sort((a, b) => a.d < b.d ? -1 : 1);
  return json({ today, record: { days: h.days, snowline: h.snowline, rival: h.nws, ties: h.ties, snowlineHits: h.snowlineHits, rivalHits: h.nwsHits, snowlineErr: h.snowlineErr, rivalErr: h.nwsErr, snowyDays: h.snowyDays, snowySnowline: h.snowySnowline, snowyRival: h.snowyNws },
    rows: rows.slice(0, 30), pending, enteredToday: !!log[today] });
};
export const config = { path: "/api/rival" };
