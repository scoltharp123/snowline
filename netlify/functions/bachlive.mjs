// GET /api/bachlive → Mt. Bachelor's own live lift-top weather (the same feed as its "Live 24 Hour Weather" page).
// Cached at the edge for 5 minutes so every Snowline user shares one call. ?raw=1 shows the feed's first readings.
import { json } from "../lib/shared.mjs";
import { fetchFeed, pacific, logPlot, plotHours, newSnow, readPlot, PLOT_FT } from "../lib/plot.mjs";
import { pillowNow, pillowSeries, logPillowDay, logPillowDays, compareSensors } from "../lib/pillow.mjs";

const ORDER = [["summit", "Summit"], ["northwest", "Northwest"], ["pine", "Pine Marten"], ["cloud", "Cloudchaser"], ["sunrise", "Sunrise"], ["village", "West Village"], ["snowplot", "Snow plot"]];
const num = v => { const n = typeof v === "string" ? parseFloat(v) : v; return Number.isFinite(n) ? n : null; };
const pick = (o, re, no) => { for (const [k, v] of Object.entries(o || {})) if (re.test(k) && !(no && no.test(k)) && num(v) != null) return { k, v: num(v) }; return null; };

function reading(r) {
  if (!r || typeof r !== "object") return null;
  const t = pick(r, /temp/i, /dew|chill|feel|min|max|low|high/i);
  const w = pick(r, /wind/i, /gust|max|dir|chill|deg/i);
  const g = pick(r, /gust|wind.*max|max.*wind/i, /dir/i);
  const dp = pick(r, /depth/i);
  const d = pick(r, /dir|deg/i);
  const at = pacific(Object.entries(r).find(([k, v]) => /time|date|stamp|updated/i.test(k) && v)?.[1]);
  let T = t?.v; if (T != null && !/(^|_)c$|cel/i.test(t.k)) T = (T - 32) * 5 / 9;    // app works in °C; feed is °F
  const kmh = x => x == null ? null : x * 1.609;                                      // app works in km/h; feed is mph
  const ok = x => x != null && x >= 0 ? x : null;                                     // dead sensors report negatives
  let W = ok(w?.v ?? null), G = ok(g?.v ?? null); if (!W && !G) W = G = null;             // all-zero = no wind sensor
  // a glitching anemometer can spit out impossible numbers (a 263 mph "gust" once): past what Bachelor's ridges
  // realistically see, or a gust wildly out of line with the steady wind, the reading is dropped rather than shown
  if (W != null && W > 110) W = null;
  if (G != null && (G > 140 || (W != null && G > Math.max(3 * W, W + 60)))) G = null;
  if (T != null && (T < -40 || T > 30)) T = null;                                    // °C: −40°F to 86°F
  return { tC: T ?? null, w: kmh(W), g: G && G > (W || 0) ? kmh(G) : null, dir: W ? ok(d?.v ?? null) : null, depthIn: ok(dp?.v ?? null), at };
}

export default async (req) => {
  const raw = new URL(req.url).searchParams.has("raw");
  // (the ?pillow inspection endpoint was for setup only; removed now that the pillow is verified)
  try {
    const j = await fetchFeed();
    try { await logPlot(j); } catch (e) {}                                              // keep the snow plot history going
    const h = plotHours(j), ks = Object.keys(h).sort(), last = ks.at(-1);
    const plot = last && pacific(last + ":00") && Date.now() - pacific(last + ":00") < 3 * 3600e3 ? { depthIn: h[last], at: pacific(last + ":00"), new24: newSnow(ks.map(k => h[k])), new3: newSnow(ks.slice(-4).map(k => h[k])), ft: PLOT_FT } : null;
    if (raw) return json({ keys: Object.keys(j || {}), sample: Object.fromEntries(Object.entries(j || {}).map(([k, v]) => [k, Array.isArray(v) ? v.slice(0, 2) : v])) }, { cache: 60 });
    const lifts = [], seen = new Set();
    for (const [key, v] of Object.entries(j || {})) {
      if (/^current$/i.test(key)) continue;
      const first = Array.isArray(v) ? v[0] : v, lab = String(first?.name || first?.location || first?.station || key);
      const hit = ORDER.findIndex(([re]) => new RegExp(re, "i").test(lab) || new RegExp(re, "i").test(key));
      const name = hit >= 0 ? ORDER[hit][1] : lab.replace(/[-_]/g, " ").replace(/\b\w/g, c => c.toUpperCase());
      if (seen.has(name)) continue; const x = reading(first); if (!x || x.tC == null || !x.at || Date.now() - x.at > 3 * 3600e3) continue;   // skip stale or broken stations
      // last 24 hours of temperature, keyed by Bachelor's local clock hour (the same keys Snowline's forecast uses)
      const hist = (Array.isArray(v) ? v : []).map(r => { const t = parseFloat(r?.temperature), k = String(r?.timestamp || "").slice(0, 13);
        return /^\d{4}-\d\d-\d\dT\d\d$/.test(k) && Number.isFinite(t) && t > -40 && t < 80 ? [k + ":00", Math.round((t - 32) * 50 / 9) / 10] : null; }).filter(Boolean).slice(0, 24);
      seen.add(name); lifts.push({ name, rank: hit < 0 ? 99 : hit, ...x, hist });
    }
    lifts.sort((a, b) => a.rank - b.rank);
    // the last 48 hours of plot depth (hour → inches), so the app can count snow since a storm began
    if (plot) { try { const all = { ...(await readPlot()), ...h }, cut = Object.keys(all).sort().slice(-48); plot.hrs = cut.map(k => [k, all[k]]); } catch (e) {} }
    const pillow = await pillowNow();
    if (pillow && !pillow.error) { try { pillow.cmp = compareSensors(pillow, { ...(await readPlot()), ...h }); } catch (e) {} }   // same 24 h at both sensors  try { await logPillowDay(pillow); } catch (e) {}  try { await logPillowDays(await pillowSeries()); } catch (e) {}                                                   // the OSU snow pillow, when Synoptic access is set up
    return json({ lifts, plot, pillow: pillow && !pillow.error ? pillow : null, at: Date.now(), link: "https://www.mtbachelor.com/the-mountain/live-24-hour-weather/" }, { cache: 300 });
  } catch (e) {
    return json({ lifts: [], error: String(e.message || e) }, { cache: 120 });
  }
};
export const config = { path: "/api/bachlive" };
