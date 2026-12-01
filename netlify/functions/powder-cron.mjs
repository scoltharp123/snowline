// Scheduled: ~5:30am Pacific (13:20 UTC). Reads Bachelor's snow plot once, logs it, and sends
// "N inches overnight, measured" to Bachelor followers when it's a real refresh.
import { subs, send, buildPowder, plotOvernight, modelSet, quant } from "../lib/push.mjs";
import { fetchFeed, logPlot } from "../lib/plot.mjs";
import { pillowSeries, pillowWindow } from "../lib/pillow.mjs";

export default async () => {
  let ov = null;
  try { const feed = await fetchFeed(); await logPlot(feed).catch(() => {}); ov = plotOvernight(feed); } catch (e) { console.log("powder: feed failed", e.message); return; }
  if (!ov) { console.log("powder: no fresh overnight reading"); return; }
  console.log(`powder: ${ov.inches}" overnight, last3 ${ov.last3}, depth ${ov.depth}`);
  if (ov.inches < 2) return;
  // Second sensor: the OSU snow pillow sits a few hundred yards away at nearly the same height. It sends its readings in
  // batches, so compare over the overnight hours its latest batch covers (at least 6 of them). If it disagrees, nothing goes
  // out. If its batch is too old to cover the night, the models check below still applies, and the log says so.
  try { const P = await pillowSeries(); const since = Date.now() - 13 * 3600e3, last = P?.pts?.at(-1)?.[0];
    const w = P && !P.error && last && last - since >= 6 * 3600e3 ? pillowWindow(P, since, last, 12 * 3600e3) : null;
    if (w && Number.isFinite(w.snow)) { const share = Math.min(1, (last - since) / (13 * 3600e3));
      if (w.snow < Math.max(1, ov.inches * 0.5 * share)) { console.log(`powder: plot ${ov.inches}" but pillow ${w.snow}" over the hours it covers; not sending`); return; } ov.pillow = w.snow; }
    else console.log(`powder: pillow check skipped (latest batch ${last ? new Date(last).toISOString() : "none"})`);
  } catch (e) { console.log("powder: pillow unavailable", e.message); }
  // Cross-check: the snow plot can jump on drifting wind or a wet-snow clump. Only call it new snow when the models
  // agree it actually snowed overnight at the plot's height (~6,400 ft); if they can't be reached, stay quiet.
  try {
    const ms = await modelSet({ lat: 43.9792, lon: -121.6886, top: 6400 }, 1), p = quant(ms.past12, 0.5), r = quant(ms.rain12, 0.5);
    if (p < Math.max(0.5, ov.inches * 0.3) || r > 0.15) { console.log(`powder: plot says ${ov.inches}" but models ${p.toFixed(1)}" snow / ${r.toFixed(2)}" rain; not sending`); return; }
  } catch (e) { console.log("powder: models unavailable; not sending"); return; }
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
