// "Storm locked in": once per storm, when the weather models stop arguing about a real storm at Mt. Bachelor.
// Every 3 hours, the models' own snow at the snow plot (West Village, 6,300 ft; same physics as the app) is added up for
// the next storm in the coming 5 days. It's "locked in" when at least 5 models have it, the middle model says 6″ or more,
// and the middle half of the models sit within about a third of each other. Bachelor followers who keep the alert on hear
// it once per storm, never before 7am or after 9pm in Bend.
import { subs, send } from "../lib/push.mjs";
import { store } from "../lib/shared.mjs";
import { PLOT_MODELS, modelDays } from "../lib/modelsnow.mjs";

const tz = "America/Los_Angeles";
const pacDay = ms => new Date(ms).toLocaleDateString("en-CA", { timeZone: tz });
const addDays = (d, n) => new Date(Date.parse(d + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const dow = d => new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
const q = (a, p) => { const x = [...a].sort((m, n) => m - n), i = (x.length - 1) * p, lo = Math.floor(i); return x[lo] + (x[Math.ceil(i)] - x[lo]) * (i - lo); };

// the next storm: a run of days where the middle model has an inch or more, starting within 5 days
export function lockedStorm(perModel, today) {
  const ids = Object.keys(perModel); if (ids.length < 5) return null;
  const days = Array.from({ length: 6 }, (_, k) => addDays(today, k)), med = d => q(ids.map(id => perModel[id][d] ?? 0), 0.5);
  let a = days.findIndex(d => med(d) >= 1); if (a < 0) return null;
  let b = a; while (b + 1 < days.length && med(days[b + 1]) >= 1) b++;
  const run = days.slice(a, b + 1), tots = ids.map(id => run.reduce((s, d) => s + (perModel[id][d] ?? 0), 0));
  const m = q(tots, 0.5), lo = q(tots, 0.25), hi = q(tots, 0.75);
  const locked = m >= 6 && lo >= m * 0.67 && hi <= m * 1.35;
  return { start: run[0], end: run.at(-1), med: m, lo, hi, n: ids.length, locked };
}

export default async () => {
  const hr = +new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", hourCycle: "h23" }).format(new Date());
  if (hr < 7 || hr >= 21) return;                                      // nobody needs this at night
  const today = pacDay(Date.now());
  const u = `https://api.open-meteo.com/v1/forecast?latitude=43.9792&longitude=-121.6886&elevation=1920&hourly=precipitation,temperature_2m,freezing_level_height&models=${Object.values(PLOT_MODELS).join(",")}&timezone=${encodeURIComponent(tz)}&forecast_days=7`;
  let H; try { const r = await fetch(u, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error("Open-Meteo " + r.status); H = (await r.json()).hourly || {}; }
  catch (e) { console.log("storm lock: forecast failed", e.message); return; }
  const per = {};
  for (const [id, m] of Object.entries(PLOT_MODELS)) { const P = H[`precipitation_${m}`], T = H[`temperature_2m_${m}`]; if (!P || !T || P.every(v => v == null)) continue;
    per[id] = modelDays(H.time, P, T, H[`freezing_level_height_${m}`]); }
  const st = lockedStorm(per, today);
  if (!st?.locked) { console.log("storm lock: nothing locked", st ? JSON.stringify(st) : ""); return; }
  if (st.start <= today) { console.log("storm lock: storm already under way, no alert"); return; }   // locked in is news before it starts
  const meta = store("snowline-cache"); let sent0 = {}; try { sent0 = (await meta.get("lock-sent", { type: "json" })) || {}; } catch (e) {}
  // the same storm keeps its start date within a day or two as models shift; one alert covers it
  if (Object.keys(sent0).some(d => Math.abs(Date.parse(d) - Date.parse(st.start)) <= 2 * 864e5)) { console.log("storm lock: already sent for", st.start); return; }
  const span = st.start === st.end ? (st.start === today ? "today" : dow(st.start)) : `${st.start === today ? "today" : dow(st.start)}–${dow(st.end)}`;
  const s = subs(); const { blobs } = await s.list(); let n = 0;
  for (const b of blobs) {
    const rec = await s.get(b.key, { type: "json" }); if (!rec?.sub || rec.prefs?.lock === false) continue;
    const bach = (rec.spots || []).find(x => /^Mt\. Bachelor/.test(x.name)); if (!bach) continue;
    const metric = rec.prefs?.units === "metric", amt = v => metric ? Math.round(v * 2.54) : Math.round(v);
    const lo = amt(st.lo), hi = amt(st.hi), u2 = metric ? " cm" : "″";
    const r = await send(rec.sub, { title: `❄️ Storm locked in: ${lo === hi ? lo : `${lo}–${hi}`}${u2} ${span}`, body: `The weather models now agree on a real storm at Mt. Bachelor (snow plot, 6,300 ft). Tap for the forecast.`,
      tag: "lock-" + st.start, url: "/?s=" + encodeURIComponent(bach.name) });
    if (r === "ok") n++; else if (r === "gone") await s.delete(b.key);
  }
  sent0[st.start] = Date.now(); for (const d of Object.keys(sent0)) if (d < addDays(today, -14)) delete sent0[d];
  await meta.setJSON("lock-sent", sent0);
  console.log(`storm lock: ${st.start}–${st.end} ${st.lo.toFixed(1)}–${st.hi.toFixed(1)}" (median ${st.med.toFixed(1)}, ${st.n} models); ${n} sent`);
};
export const config = { schedule: "10 */3 * * *" };
