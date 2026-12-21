// Powder mornings. Scheduled ~7:20am Pacific (15:20 UTC), with a 7:50 run in case the report is late: once
// Mt. Bachelor posts its morning report, Bachelor followers who keep "Powder mornings" on hear Bachelor's own 24-hour
// number, when it's a real refresh (their threshold, 2–6″, default 4″). Bachelor's report is the number of record, so the
// alert, the app and the widget all say the same thing. Once a day per person, never before the report is out.
import { fix24 } from "../lib/resort.mjs";
import { subs, send } from "../lib/push.mjs";

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date());
export function buildReportPowder(rec, rep, day) {
  if (!rec || !rep || rec.prefs?.pmorn === false || rec.pmornSent === day) return null;
  const bach = (rec.spots || []).find(s => /^Mt\. Bachelor/.test(s.name)); if (!bach) return null;
  const min = Math.max(2, Math.min(rec.prefs?.overnight ?? 4, 6)); if (!(rep.h24 >= min)) return null;
  const metric = rec.prefs?.units === "metric", amt = v => metric ? Math.round(v * 2.54) + " cm" : Math.round(v) + '"';
  return { title: `❄️ ${amt(rep.h24)} in 24 hours at Mt. Bachelor`, tag: "powder-" + day, url: "/?s=" + encodeURIComponent(bach.name),
    body: `From Mt. Bachelor's ${rep.time} report${Number.isFinite(rep.base) ? ` · ${amt(rep.base)} base` : ""}.`, day };
}
export default async () => {
  const day = today(); let rep = null;
  try {
    const list = await (await fetch("https://api.mtbachelor.com/api/v1/dor/drupal/snow-reports?sort=date&direction=desc", { headers: { "User-Agent": "Snowline (snowline-forecast.netlify.app)" }, signal: AbortSignal.timeout(9000) })).json();
    const R = (Array.isArray(list) ? list : []).map(fix24).find(x => String(x.date || "").slice(0, 10) === day && String(x.location?.name || "") !== "Nordic" && Number.isFinite(+x.computed?.["24_hour"]));
    if (R) { const [h, m] = String(R.date).slice(11, 16).split(":").map(Number);
      rep = { h24: +R.computed["24_hour"], base: Number.isFinite(+R.base_depth) && R.base_depth !== "" ? +R.base_depth : null, time: `${h % 12 || 12}${m ? ":" + String(m).padStart(2, "0") : ""}${h < 12 ? "am" : "pm"}` }; }
  } catch (e) { console.log("powder mornings: feed failed", e.message); return; }
  if (!rep) { console.log("powder mornings: today's report isn't up yet"); return; }
  const s = subs(); const { blobs } = await s.list(); let sent = 0;
  for (const b of blobs) {
    const rec = await s.get(b.key, { type: "json" }); const m = buildReportPowder(rec, rep, day); if (!m || !rec?.sub) continue;
    const r = await send(rec.sub, m);
    if (r === "ok") { sent++; rec.pmornSent = day; await s.setJSON(b.key, rec); }
    else if (r === "gone") await s.delete(b.key);
  }
  console.log(`powder mornings: Bachelor ${rep.h24}" at ${rep.time}; ${sent} sent`);
};
export const config = { schedule: "20,50 15 * * *" };
