// "Freshly groomed" for Bachelor Nordic: Mt. Bachelor's own grooming report (each trail's groom status and when it was set)
// plus the West Village snow plot's measured temperature and new snow. Only says what the report and the sensors show:
// how many trails were groomed this morning, how cold it is, and whether it's on new snow. Opt-in.
import { fetchFeed, newSnow, pacific } from "./plot.mjs";

const TRAILS = "https://api.mtbachelor.com/api/v1/dor/drupal/trails";
const tz = "America/Los_Angeles";
const pacDay = ms => new Date(ms).toLocaleDateString("en-CA", { timeZone: tz });

export async function nordicGroom(now = Date.now()) {
  const r = await fetch(TRAILS, { headers: { "User-Agent": "Snowline (snowline-forecast.netlify.app)", Accept: "application/json" }, signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error("trails " + r.status);
  const all = (await r.json()).filter(t => t.season === "winter" && t.include !== false && t.type === "cross_country_trail");
  const today = pacDay(now), fresh = all.filter(t => t.groom_status && t.groom_status !== "not_groomed" && t.updated && pacDay(t.updated * 1000) === today && now - t.updated * 1000 < 8 * 3600e3);
  const latest = fresh.reduce((m, t) => Math.max(m, t.updated * 1000), 0);
  return { total: all.length, fresh: fresh.length, latest: latest || null };
}

// overnight at West Village: lowest and latest temperature (°F), new snow since 6pm
export function plotNight(feed, now = Date.now()) {
  const rows = (feed?.snowplot || []).map(x => ({ t: pacific(String(x?.timestamp || "")), f: parseFloat(x?.temperature), d: parseFloat(x?.depth) })).filter(x => x.t && now - x.t < 13 * 3600e3 && x.t <= now + 600e3).sort((a, b) => a.t - b.t);
  const temps = rows.map(x => x.f).filter(v => Number.isFinite(v) && v > -40 && v < 80); if (temps.length < 6) return null;
  const last = rows.at(-1); if (now - last.t > 3 * 3600e3) return null;
  return { minF: Math.min(...temps), nowF: temps.at(-1), newIn: newSnow(rows.map(x => x.d).filter(Number.isFinite)) };
}

export function buildGroom(sub, G, N, day) {
  if (!G || !N || sub.prefs?.groom !== true || sub.groomSent === day) return null;
  const spot = (sub.spots || []).find(s => s.name === "Mt. Bachelor Nordic Center, OR"); if (!spot) return null;
  if (G.fresh < Math.max(5, Math.ceil(G.total * 0.3))) return null;                      // a real morning groom, not one trail
  const metric = sub.prefs?.units === "metric", T = f => metric ? Math.round((f - 32) * 5 / 9) + "°C" : Math.round(f) + "°F", amt = v => metric ? Math.round(v * 2.54) + " cm" : Math.round(v) + '"';
  const at = new Date(G.latest).toLocaleTimeString("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" });
  let title, body;
  if (N.newIn >= 1) { title = `🎿 Groomed on ${amt(N.newIn)} new at Bachelor Nordic`; body = `${G.fresh} of ${G.total} trails on this morning's grooming report (${at}). ${T(N.nowF)} at West Village.`; }
  else if (N.minF <= 28 && N.nowF <= 30) { title = "🎿 Freshly groomed and firm at Bachelor Nordic"; body = `${G.fresh} of ${G.total} trails on this morning's grooming report (${at}). ${T(N.nowF)} at West Village, low of ${T(N.minF)} overnight: fast early.`; }
  else return null;                                                                       // a warm, soft groom isn't worth a buzz
  return { title, body, tag: "groom-" + day, url: "/nordic", day };
}
