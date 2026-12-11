// GET /api/stake → { frames:[{t, src}], depth:{t: inches}, night:{new, from} } the saved snow stake pictures from the last
// 24 hours (oldest first), with the West Village snow plot's measured depth for each hour, and how much fell overnight
// (since 6pm). The app turns that into "watch last night's snow pile up".
// GET /api/stake?cam=rock → the Clearing Rock patio camera's saved pictures from the last 24 hours (frames only)
// GET /api/stake?f=<key> → one picture
import { getStore } from "@netlify/blobs";
import { json } from "../lib/shared.mjs";
import { fetchFeed, plotHours, readPlot, pacific, newSnow } from "../lib/plot.mjs";
export default async (req) => {
  const s = getStore({ name: "snowline-stake" }), q = new URL(req.url).searchParams, f = q.get("f");
  if (f) {
    if (!/^(img|rock)-\d+$/.test(f)) return new Response("bad key", { status: 400 });
    const b = await s.getWithMetadata(f, { type: "arrayBuffer" });
    if (!b) return new Response("gone", { status: 404 });
    return new Response(b.data, { headers: { "content-type": b.metadata?.type || "image/jpeg", "cache-control": "public, max-age=86400, immutable" } });
  }
  const cut = Date.now() - 24 * 3600e3;
  if (q.get("cam") === "rock") {
    const { blobs } = await s.list({ prefix: "rock-" });
    const frames = blobs.map((b) => +b.key.slice(5)).filter((t) => t >= cut).sort((a, b) => a - b).map((t) => ({ t, src: "/api/stake?f=rock-" + t }));
    return json({ frames, source: "Mt. Bachelor Clearing Rock patio camera", page: "https://www.mtbachelor.com/the-mountain/webcams/webcam-modal/#live-cam-2" }, { cache: 300 });
  }
  const { blobs } = await s.list({ prefix: "img-" });
  const frames = blobs.map((b) => +b.key.slice(4)).filter((t) => t >= cut).sort((a, b) => a - b).map((t) => ({ t, src: "/api/stake?f=img-" + t }));
  // measured depth, hour by hour (the live feed first, the saved log if Bachelor's feed is down)
  let h = {}; try { h = plotHours(await fetchFeed()); } catch (e) {} if (Object.keys(h).length < 6) { try { h = { ...(await readPlot()), ...h }; } catch (e) {} }
  const depth = {}; for (const [k, v] of Object.entries(h)) { const t = pacific(k + ":00"); if (t && t >= cut - 3600e3) depth[t] = v; }
  // overnight: since 6pm last evening (Pacific), or the last 12 hours in the evening
  const pNow = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" })), hr = pNow.getHours();
  const from = Date.now() - ((hr >= 18 ? hr - 18 : hr + 6) * 3600e3 + pNow.getMinutes() * 60e3);
  const ts = Object.keys(depth).map(Number).sort((a, b) => a - b), run = ts.filter(t => t >= from - 3600e3).map(t => depth[t]);
  const night = { new: run.length >= 4 ? newSnow(run) : 0, from, hours: run.length };
  return json({ frames, depth, night, source: "Mt. Bachelor snow stake camera", page: "https://www.mtbachelor.com/the-mountain/webcams/webcam-modal/#snow-stake" }, { cache: 300 });
};
export const config = { path: "/api/stake" };
