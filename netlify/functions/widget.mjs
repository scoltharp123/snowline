// /api/widget — the tiny data feed behind the home-screen widget (Scriptable on iPhone, or anything that reads JSON).
//   POST {spot, d, v:[today, tomorrow, day3], storm, at}: the app saves the Base forecast it is showing (checked for sanity)
//   GET  ?s=<spot name>: that snapshot (same numbers as the app) plus, for Bachelor, the snow plot and OSU pillow right now
import { json, store } from "../lib/shared.mjs";
import { fetchFeed, plotHours, newSnow } from "../lib/plot.mjs";

const SPOTS = ["Mt. Bachelor, OR", "Mt. Bachelor Nordic Center, OR", "Meissner Nordic (Bend), OR", "Elk Lake Resort (Nordic), OR"];
const st = () => store("snowline-widget");
export default async (req) => {
  if (req.method === "POST") {
    let b; try { b = await req.json(); } catch (e) { return json({ error: "bad json" }, { status: 400 }); }
    const spot = String(b?.spot || ""); if (!SPOTS.includes(spot) && !/^[\w .,'()\-]{3,60}$/.test(spot)) return json({ error: "spot" }, { status: 400 });
    const v = Array.isArray(b?.v) ? b.v.slice(0, 3).map(x => Math.max(0, Math.min(80, +x || 0))) : null;
    if (!v || !/^\d{4}-\d\d-\d\d$/.test(String(b?.d))) return json({ error: "bad request" }, { status: 400 });
    const snap = { spot, d: b.d, v: v.map(x => Math.round(x * 10) / 10), storm: String(b?.storm || "").slice(0, 60), band: ["base", "mid", "summit"].includes(b?.band) ? b.band : "base", at: Date.now() };
    try { await st().setJSON("s:" + spot, snap); } catch (e) {}
    return json({ ok: true });
  }
  const spot = new URL(req.url).searchParams.get("s") || "Mt. Bachelor, OR";
  let snap = null; try { snap = await st().get("s:" + spot, { type: "json" }); } catch (e) {}
  let plot = null;
  if (/^Mt\. Bachelor/.test(spot)) { try { const H = plotHours(await fetchFeed()), ks = Object.keys(H).sort().slice(-25); if (ks.length >= 12) plot = { new24: Math.round(newSnow(ks.map(k => H[k])) * 10) / 10, depth: Math.round(H[ks.at(-1)] * 10) / 10, at: ks.at(-1) }; } catch (e) {} }   // Bachelor's snow plot, last 24 h
  return json({ spot, short: spot.replace(/, [A-Z]{2}$/, "").replace("Mt. Bachelor Nordic Center", "Bachelor Nordic"), forecast: snap && Date.now() - snap.at < 12 * 3600e3 ? snap : null, plot, url: "https://snowline-forecast.netlify.app/?s=" + encodeURIComponent(spot) }, { cache: 300 });
};
export const config = { path: "/api/widget" };
