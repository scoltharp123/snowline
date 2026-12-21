// Scheduled: every morning ~8:05am Pacific (16:05 UTC), after Mt. Bachelor's report: powder alerts and the morning brief
import { fix24 } from "../lib/resort.mjs";
import { subs, send, buildAlert, buildBrief, buildWatch, combine, plotOvernight } from "../lib/push.mjs";
import { fetchFeed } from "../lib/plot.mjs";
import { logAlerts } from "../lib/alertlog.mjs";

export default async () => {
  let ov = null; try { ov = plotOvernight(await fetchFeed()); } catch (e) {}   // Bachelor's measured overnight, read once
  // Mt. Bachelor's own report, once posted today, is the number of record for Bachelor's overnight snow
  try { const day = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date());
    const list = await (await fetch("https://api.mtbachelor.com/api/v1/dor/drupal/snow-reports?sort=date&direction=desc", { headers: { "User-Agent": "Snowline (snowline-forecast.netlify.app)" }, signal: AbortSignal.timeout(9000) })).json();
    const R = (Array.isArray(list) ? list : []).map(fix24).find(x => String(x.date || "").slice(0, 10) === day && String(x.location?.name || "") !== "Nordic" && Number.isFinite(+x.computed?.["24_hour"]));
    if (R) ov = { ...(ov || {}), inches: +R.computed["24_hour"], station: "Mt. Bachelor's report", day, reported: true };
  } catch (e) {}
  const s = subs(); const { blobs } = await s.list();
  let sent = 0, gone = 0;
  for (const b of blobs) {
    const rec = await s.get(b.key, { type: "json" }); if (!rec) continue;
    // storm watch goes out on its own (once per storm), so it stands out from the daily brief
    const w = await buildWatch(rec).catch(() => null);
    if (w) { const r = await send(rec.sub, { ...w, log: undefined }); if (r === "ok") { sent++; await logAlerts("watch", w.log); rec.watched = [...(rec.watched || []), ...w.keys].slice(-40); await s.setJSON(b.key, rec); } else if (r === "gone") { await s.delete(b.key); gone++; continue; } }
    const alert = combine(await buildAlert(rec, ov).catch(() => null), await buildBrief(rec, false, ov).catch(() => null)); if (!alert) continue;
    const r = await send(rec.sub, { ...alert, log: undefined });
    if (r === "ok") { sent++; await logAlerts("forecast", alert.log); } else if (r === "gone") { await s.delete(b.key); gone++; }
  }
  console.log(`push-cron: ${blobs.length} subs, ${sent} sent, ${gone} removed`);
};
export const config = { schedule: "5 16 * * *" };
