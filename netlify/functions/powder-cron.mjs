// Scheduled: ~5:30am Pacific (13:20 UTC). Reads Bachelor's snow plot once, logs it, and sends
// "N inches overnight, measured" to Bachelor followers when it's a real refresh.
import { subs, send, buildPowder, plotOvernight } from "../lib/push.mjs";
import { fetchFeed, logPlot } from "../lib/plot.mjs";

export default async () => {
  let ov = null;
  try { const feed = await fetchFeed(); await logPlot(feed).catch(() => {}); ov = plotOvernight(feed); } catch (e) { console.log("powder: feed failed", e.message); return; }
  if (!ov) { console.log("powder: no fresh overnight reading"); return; }
  console.log(`powder: ${ov.inches}" overnight, last3 ${ov.last3}, depth ${ov.depth}`);
  if (ov.inches < 2) return;
  const s = subs(); const { blobs } = await s.list(); let sent = 0, gone = 0;
  for (const b of blobs) {
    const rec = await s.get(b.key, { type: "json" }); if (!rec?.sub) continue;
    const m = buildPowder(rec, ov); if (!m) continue;
    const r = await send(rec.sub, m);
    if (r === "ok") { sent++; rec.pmornSent = m.day; await s.setJSON(b.key, rec); }
    else if (r === "gone") { await s.delete(b.key); gone++; }
  }
  console.log(`powder: ${blobs.length} subs, ${sent} sent, ${gone} removed`);
};
export const config = { schedule: "20 13 * * *" };
