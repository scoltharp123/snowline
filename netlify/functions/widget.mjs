// /api/widget — the tiny data feed behind the home-screen widget (Scriptable on iPhone, or anything that reads JSON).
//   POST {spot, d, v:[today, tomorrow, day3], storm, at}: the app saves the Base forecast it is showing (checked for sanity)
//   GET  ?s=<spot name>: that snapshot (same numbers as the app) plus, for Bachelor, the snow plot and OSU pillow right now
import { fix24 } from "../lib/resort.mjs";
import { json, store, getJSON } from "../lib/shared.mjs";

// The avalanche center's danger today for the zone around a spot, from avalanche.org's public map layer (cached an hour,
// shared with /api/avy). Only the number and name the center published; no rating of our own.
const AVY_AT = { "Mt. Bachelor, OR": [43.979, -121.688], "Mt. Bachelor Nordic Center, OR": [43.988, -121.676], "Meissner Nordic (Bend), OR": [44.006, -121.548] };
const LVL = ["No rating", "Low", "Moderate", "Considerable", "High", "Extreme"];
function inRing(x, y, ring) { let inside = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside; } return inside; }
function inGeom(lon, lat, g) { const polys = g?.type === "Polygon" ? [g.coordinates] : g?.type === "MultiPolygon" ? g.coordinates : []; return polys.some(p => inRing(lon, lat, p[0])); }
async function avyFor(spot) {
  const at = AVY_AT[spot]; if (!at) return null;
  try {
    const s = store("snowline-cache"); let layer = null;
    try { const c = await s.get("avy-layer", { type: "json" }); if (c && Date.now() - c.t < 3600e3) layer = c.layer; } catch (e) {}
    if (!layer) { layer = await getJSON("https://api.avalanche.org/v2/public/products/map-layer"); try { await s.setJSON("avy-layer", { t: Date.now(), layer }); } catch (e) {} }
    const f = (layer.features || []).find(f => inGeom(at[1], at[0], f.geometry)); const p = f?.properties; if (!p || p.off_season) return null;
    const n = +p.danger_level; return { level: n > 0 ? n : 0, name: LVL[n > 0 ? n : 0], center: p.center_id || "", color: p.color || null };
  } catch (e) { return null; }
}
import { fetchFeed, plotHours, newSnow } from "../lib/plot.mjs";

const SPOTS = ["Mt. Bachelor, OR", "Mt. Bachelor Nordic Center, OR", "Meissner Nordic (Bend), OR", "Elk Lake Resort (Nordic), OR"];
const st = () => store("snowline-widget");
export default async (req) => {
  if (req.method === "POST") {
    let b; try { b = await req.json(); } catch (e) { return json({ error: "bad json" }, { status: 400 }); }
    const spot = String(b?.spot || ""); if (!SPOTS.includes(spot) && !/^[\w .,'()\-]{3,60}$/.test(spot)) return json({ error: "spot" }, { status: 400 });
    const v = Array.isArray(b?.v) ? b.v.slice(0, 3).map(x => Math.max(0, Math.min(80, +x || 0))) : null;
    if (!v || !/^\d{4}-\d\d-\d\d$/.test(String(b?.d))) return json({ error: "bad request" }, { status: 400 });
    const snap = { spot, d: b.d, v: v.map(x => Math.round(x * 10) / 10), storm: String(b?.storm || "").slice(0, 60), band: ["base", "mid", "summit"].includes(b?.band) ? b.band : "base", wax: /^[A-Za-z \-]{0,24}$/.test(String(b?.wax || "")) ? String(b.wax || "") : "", win: /^[0-9apm:–\- ]{0,16}$/i.test(String(b?.win || "")) ? String(b.win || "") : "", at: Date.now() };
    try { await st().setJSON("s:" + spot, snap); } catch (e) {}
    return json({ ok: true });
  }
  const spot = new URL(req.url).searchParams.get("s") || "Mt. Bachelor, OR";
  let snap = null; try { snap = await st().get("s:" + spot, { type: "json" }); } catch (e) {}
  let plot = null;
  if (/^Mt\. Bachelor/.test(spot)) { try { const H = plotHours(await fetchFeed()), ks = Object.keys(H).sort().slice(-25); if (ks.length >= 12) plot = { new24: Math.round(newSnow(ks.map(k => H[k])) * 10) / 10, depth: Math.round(H[ks.at(-1)] * 10) / 10, at: ks.at(-1) }; } catch (e) {} }   // Bachelor's snow plot, last 24 h
  // Mt. Bachelor's own morning report is the number of record once it's posted today (the same rule as the app)
  if (/^Mt\. Bachelor/.test(spot)) { try {
    const list = await (await fetch("https://api.mtbachelor.com/api/v1/dor/drupal/snow-reports?sort=date&direction=desc", { headers: { "User-Agent": "Snowline (snowline-forecast.netlify.app)" }, signal: AbortSignal.timeout(6000) })).json();
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date()), nord = /Nordic/.test(spot);
    const pick = (Array.isArray(list) ? list : []).map(fix24).filter(x => String(x.date || "").slice(0, 10) === today && isFinite(+x.computed?.["24_hour"]));
    const R = (nord && pick.find(x => x.location?.name === "Nordic")) || pick.find(x => x.location?.name !== "Nordic");
    if (R) plot = { new24: +R.computed["24_hour"], depth: isFinite(+R.base_depth) ? +R.base_depth : plot?.depth ?? null, at: R.date, reported: true };
  } catch (e) {} }
  const avy = await avyFor(spot);
  return json({ spot, avy, short: spot.replace(/, [A-Z]{2}$/, "").replace("Mt. Bachelor Nordic Center", "Bachelor Nordic"), forecast: snap && Date.now() - snap.at < 12 * 3600e3 ? snap : null, plot, url: "https://snowline-forecast.netlify.app/?s=" + encodeURIComponent(spot) }, { cache: 300 });
};
export const config = { path: "/api/widget" };
