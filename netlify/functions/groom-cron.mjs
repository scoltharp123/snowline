// Scheduled ~6:40 and 7:40am Pacific: "Freshly groomed" alerts for Bachelor Nordic followers who turned them on.
// Sent at most once a day; the second run catches a grooming report posted late.
import { subs, send } from "../lib/push.mjs";
import { fetchFeed } from "../lib/plot.mjs";
import { nordicGroom, plotNight, buildGroom } from "../lib/groomalert.mjs";

export default async () => {
  const day = new Date().toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
  let G, N; try { [G, N] = await Promise.all([nordicGroom(), fetchFeed().then(f => plotNight(f))]); } catch (e) { console.log("groom: data failed", e.message); return; }
  console.log("groom:", JSON.stringify({ G, N }));
  if (!G?.fresh || !N) return;
  const s = subs(); const { blobs } = await s.list(); let sent = 0, gone = 0;
  for (const b of blobs) {
    const rec = await s.get(b.key, { type: "json" }); if (!rec?.sub) continue;
    const m = buildGroom(rec, G, N, day); if (!m) continue;
    const r = await send(rec.sub, m);
    if (r === "ok") { sent++; rec.groomSent = day; await s.setJSON(b.key, rec); } else if (r === "gone") { await s.delete(b.key); gone++; }
  }
  console.log(`groom: ${blobs.length} subs, ${sent} sent, ${gone} removed`);
};
export const config = { schedule: "40 14,15 * * *" };
