// Scheduled: ~7:20am Pacific (15:20 UTC), and again at 7:50 in case the report is late. Once Mt. Bachelor posts its
// morning report, anyone who got the 5:30 snow-plot alert hears Bachelor's own number, but only when it differs
// from what the plot said by 2″ or more. Bachelor's report is the number of record; this keeps the two from disagreeing
// in silence. One follow-up per person per day, never more.
import { subs, send } from "../lib/push.mjs";

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date());
export function buildReportNote(rec, rep, day) {
  if (!rec || rec.pmornSent !== day || rec.prepSent === day || !Number.isFinite(rec.pmornV) || !rep) return null;
  if (Math.abs(rep.h24 - rec.pmornV) < 2) return null;
  const bach = (rec.spots || []).find(s => /^Mt\. Bachelor/.test(s.name)); if (!bach) return null;
  const metric = rec.prefs?.units === "metric", amt = v => metric ? Math.round(v * 2.54) + " cm" : Math.round(v) + '"';
  return { title: `Mt. Bachelor reports ${amt(rep.h24)} in 24 hours`, tag: "powder-" + day, url: "/?s=" + encodeURIComponent(bach.name),
    body: `Their ${rep.time} report. The snow plot read ${amt(rec.pmornV)} at 5:30; Snowline now shows Bachelor's number.`, day };
}
export default async () => {
  const day = today(); let rep = null;
  try {
    const list = await (await fetch("https://api.mtbachelor.com/api/v1/dor/drupal/snow-reports?sort=date&direction=desc", { headers: { "User-Agent": "Snowline (snowline-forecast.netlify.app)" }, signal: AbortSignal.timeout(9000) })).json();
    const R = (Array.isArray(list) ? list : []).find(x => String(x.date || "").slice(0, 10) === day && String(x.location?.name || "") !== "Nordic" && Number.isFinite(+x.computed?.["24_hour"]));
    if (R) { const [h, m] = String(R.date).slice(11, 16).split(":").map(Number); rep = { h24: +R.computed["24_hour"], time: `${h % 12 || 12}${m ? ":" + String(m).padStart(2, "0") : ""}${h < 12 ? "am" : "pm"}` }; }
  } catch (e) { console.log("report: feed failed", e.message); return; }
  if (!rep) { console.log("report: today's report isn't up yet"); return; }
  const s = subs(); const { blobs } = await s.list(); let sent = 0;
  for (const b of blobs) {
    const rec = await s.get(b.key, { type: "json" }); const m = buildReportNote(rec, rep, day); if (!m || !rec?.sub) continue;
    const r = await send(rec.sub, m);
    if (r === "ok") { sent++; rec.prepSent = day; await s.setJSON(b.key, rec); }
    else if (r === "gone") await s.delete(b.key);
  }
  console.log(`report: Bachelor ${rep.h24}" at ${rep.time}; ${sent} follow-ups`);
};
export const config = { schedule: "20,50 15 * * *" };
