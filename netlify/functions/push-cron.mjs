// Scheduled: every morning ~5:45am Pacific (13:45 UTC) send powder alerts and the morning brief
import { subs, send, buildAlert, buildBrief, buildWatch, combine, plotOvernight } from "../lib/push.mjs";
import { fetchFeed } from "../lib/plot.mjs";
import { logAlerts } from "../lib/alertlog.mjs";

export default async () => {
  let ov = null; try { ov = plotOvernight(await fetchFeed()); } catch (e) {}   // Bachelor's measured overnight, read once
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
export const config = { schedule: "45 13 * * *" };
