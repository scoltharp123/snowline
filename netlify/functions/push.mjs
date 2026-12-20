// POST /api/push   {action:"subscribe", sub, spots, prefs} | {action:"unsubscribe", endpoint} | {action:"test", endpoint}
import { json } from "../lib/shared.mjs";
import { subs, subKey, send, buildAlert, buildBrief, combine, plotOvernight } from "../lib/push.mjs";
import { fetchFeed } from "../lib/plot.mjs";

// the app's own score for a spot's day, so the morning brief can name the best bet without inventing one
const cleanCall = c => (c && /^\d{4}-\d\d-\d\d$/.test(c.d) && Number.isFinite(+c.sc)) ? { d: c.d, sc: Math.max(0, Math.min(10, +c.sc)), lab: String(c.lab || "").slice(0, 40), from: Number.isFinite(+c.from) ? +c.from : null, to: Number.isFinite(+c.to) ? +c.to : null } : null;
export default async (req, context) => {
  if (req.method === "GET") return json({ publicKey: process.env.VAPID_PUBLIC_KEY || null });
  if (req.method !== "POST") return json({ error: "POST only" }, { status: 405 });
  let b; try { b = await req.json(); } catch (e) { return json({ error: "bad json" }, { status: 400 }); }
  // the request's host settles it too: anything not served from the production site keeps its own subscriber list
  const host = new URL(req.url).host, ctx = context?.deploy?.context || (/^(staging|deploy-preview-\d+|[0-9a-f]{24})--/.test(host) ? "branch-deploy" : undefined);
  const s = subs(ctx ? { deploy: { context: ctx } } : context);
  if (b.action === "subscribe") {
    if (!b.sub?.endpoint || !Array.isArray(b.spots)) return json({ error: "sub and spots required" }, { status: 400 });
    const rec = { sub: b.sub, spots: b.spots.slice(0, 6).map(x => ({ name: String(x.name).slice(0, 80), lat: +x.lat, lon: +x.lon, base: +x.base, top: +x.top })), prefs: { overnight: +b.prefs?.overnight || 4, forecast: +b.prefs?.forecast || 8, brief: ["off","snow","daily"].includes(b.prefs?.brief) ? b.prefs.brief : "snow", units: b.prefs?.units === "met" ? "met" : "imp" },
      rules: (Array.isArray(b.rules) ? b.rules : []).slice(0, 12).map(r => ({ spot: String(r.spot).slice(0, 100), type: r.type === "overnight" ? "overnight" : "forecast", win: ["h24","d3","d5","d10"].includes(r.win) ? r.win : "d3", inches: Math.max(0.5, Math.min(60, +r.inches || 6)), spotObj: r.spotObj ? { name: String(r.spotObj.name).slice(0, 80), lat: +r.spotObj.lat, lon: +r.spotObj.lon, base: +r.spotObj.base, top: +r.spotObj.top } : null })),
      created: Date.now() };
    try { const old = await s.get(subKey(b.sub.endpoint), { type: "json" }); if (old?.watched) rec.watched = old.watched; if (old?.fc) rec.fc = old.fc; if (old?.groomSent) rec.groomSent = old.groomSent; } catch (e) {}   // don't re-announce storms already sent
    rec.prefs.watch = b.prefs?.watch !== false;
    rec.prefs.health = b.prefs?.health === true;
    rec.prefs.powder = b.prefs?.powder !== false;
    rec.prefs.nowcast = b.prefs?.nowcast !== false;
    rec.prefs.eve = b.prefs?.eve !== false;
    rec.prefs.pmorn = b.prefs?.pmorn !== false;
    rec.prefs.lock = b.prefs?.lock !== false;
    rec.prefs.groom = b.prefs?.groom === true;                                       // opt-in
    rec.prefs.band = ["base", "mid", "summit"].includes(b.prefs?.band) ? b.prefs.band : "summit";
    await s.setJSON(subKey(b.sub.endpoint), rec);
    return json({ ok: true });
  }
  // the app shares Snowline's own daily forecast for your spots, so alerts say the same numbers the app shows
  if (b.action === "fc") {
    const rec = b.endpoint && await s.get(subKey(b.endpoint), { type: "json" }); if (!rec) return json({ error: "not subscribed" }, { status: 404 });
    const clean = {}; for (const [name, f] of Object.entries(b.fc || {}).slice(0, 6)) {
      if (!Array.isArray(f?.dates) || !Array.isArray(f?.vals)) continue;
      clean[String(name).slice(0, 80)] = { t: Math.min(+f.t || 0, Date.now()), dates: f.dates.slice(0, 15).map(d => String(d).slice(0, 10)), vals: f.vals.slice(0, 15).map(v => Math.max(0, Math.min(200, +v || 0))), hr: cleanHr(f.hr), call: cleanCall(f.call) }; }
    rec.fc = { ...(rec.fc || {}), ...clean }; await s.setJSON(subKey(b.endpoint), rec); return json({ ok: true });
  }
  if (b.action === "unsubscribe") { if (b.endpoint) await s.delete(subKey(b.endpoint)); return json({ ok: true }); }
  if (b.action === "test") {
    const rec = b.endpoint && await s.get(subKey(b.endpoint), { type: "json" });
    if (!rec) return json({ error: "not subscribed" }, { status: 404 });
    let ov = null; try { ov = plotOvernight(await fetchFeed()); } catch (e) {}
    const alert = combine(await buildAlert(rec, ov).catch(() => null), await buildBrief(rec, true, ov).catch(() => null));
    const res = await send(rec.sub, alert ? { ...alert, title: "Test · " + alert.title } : { title: "Snowline alerts are on ❄️", body: `You'll hear from us around 6am when ${rec.spots.map(x => x.name.replace(/,\s*[A-Z]{2}$/, "")).slice(0, 3).join(", ")} gets snow.`, url: "/#alerts", tag: "snowline-test" });
    return json({ ok: res === "ok", result: res });
  }
  return json({ error: "unknown action" }, { status: 400 });
};
export const config = { path: "/api/push" };

// Hourly snow for the next 36 h (Snowline's blend + each model), as the app computed it; anything odd is dropped
function cleanHr(h) {
  if (!h || !/^\d{4}-\d\d-\d\dT\d\d:00$/.test(String(h.t0)) || !Array.isArray(h.v)) return null;
  const arr = a => a.slice(0, 36).map(x => Math.max(0, Math.min(10, +x || 0)));
  const m = {}; for (const [id, a] of Object.entries(h.m || {}).slice(0, 10)) if (/^[a-z0-9_]{2,30}$/.test(id) && Array.isArray(a)) m[id] = arr(a);
  return { t0: h.t0, v: arr(h.v), m };
}
