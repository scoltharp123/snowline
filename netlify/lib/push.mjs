import webpush from "web-push";
import { plotHours, newSnow, pacific } from "./plot.mjs";
import { addDays } from "./alertlog.mjs";
import { store, getJSON, nearestStations, awdbData, daysAgo, ymd, km } from "./shared.mjs";

export function vapid() {
  const pub = process.env.VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) throw new Error("VAPID keys not configured");
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:alerts@snowline-forecast.netlify.app", pub, priv);
  return webpush;
}
export const subKey = (endpoint) => "sub-" + Buffer.from(endpoint).toString("base64url").slice(-80);
// Netlify Blob stores are shared by every deploy of the site. Subscriptions made on staging or a deploy preview go to their
// own list, so production's scheduled alerts only ever read production's subscribers (and staging can't change them).
// The deploy context comes from the function's own invocation (CONTEXT is a build-time variable and isn't set at runtime).
// Scheduled jobs only run on production, so they always read production's list.
export function deployContext(ctx) { return ctx?.deploy?.context || globalThis.Netlify?.context?.deploy?.context || "production"; }
export const subs = (ctx) => { const c = deployContext(ctx); return store(c === "production" ? "snowline-push" : "snowline-push-" + String(c).replace(/[^a-z-]/g, "")); };

// Every send is written down (one tiny blob each, so parallel sends never overwrite each other); the morning health
// check reads the last day of them and flags it when alerts are failing to go out.
async function logSend(res, payload) {
  try { const d = new Date().toISOString().slice(0, 10), kind = String(payload?.tag || "alert").replace(/-\d{4}-\d{2}-\d{2}.*$/, "").slice(0, 30);
    await store("snowline-sendlog").setJSON(`${d}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, { res: String(res).slice(0, 60), kind }); } catch (e) {}
  return res;
}
// Never more than 2 alerts a day per phone (Bend's calendar day), whatever mix of alerts someone has on.
// Test pushes and the owner's health notices don't count. The first two of the day win (powder mornings come first at ~7am).
const DAILY_CAP = 2;
export async function send(sub, payload) {
  const wp = vapid(), exempt = /^snowline-(test|health)/.test(String(payload?.tag || ""));
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date()), ck = `${day}/${subKey(sub?.endpoint || "")}`, cap = store("snowline-sendcap");
  let n = 0; if (!exempt) { try { n = +((await cap.get(ck, { type: "json" }))?.n || 0); } catch (e) {} if (n >= DAILY_CAP) return logSend("capped", payload); }
  try {
    await wp.sendNotification(sub, JSON.stringify(payload), { TTL: 6 * 3600, urgency: "normal" });
    if (!exempt) try { await cap.setJSON(ck, { n: n + 1 }); } catch (e) {}
    return logSend("ok", payload);
  } catch (e) {
    return logSend(e.statusCode === 404 || e.statusCode === 410 ? "gone" : "error:" + (e.statusCode || e.message), payload);
  }
}

// Alerts check snow at the elevation the person picked (base / mid / summit; base by default).
export function bandSpot(sp, prefs) {
  const b = +sp.base || +sp.top || 5000, t = +sp.top || b, k = prefs?.band || "base";
  return { ...sp, top: k === "base" ? b : k === "mid" ? Math.round((b + t) / 2) : t };
}
// ---- Where every alert number comes from ----
// Forecast: Snowline's own blend the app shared (what people see in the app) when it's fresh; otherwise the four
// global models Snowline blends (ECMWF, GFS, GEM, ICON) at the person's alert elevation, using the middle of them.
// Either way the models' spread gives a range, and an alert only goes out when most models back the number.
// Days are Snowline's 6am-to-6am windows, so "today" means the same thing as in the app.
const FC_MODELS = ["ecmwf_ifs025", "gfs_seamless", "gem_seamless", "icon_seamless"];
const pdate = (t) => new Date(Date.parse(t + ":00Z") - 6 * 36e5).toISOString().slice(0, 10);   // 6am–6am period of a local hour
const nowKeyPT = () => new Date(Date.now()).toLocaleString("sv-SE", { timeZone: "America/Los_Angeles" }).slice(0, 13).replace(" ", "T") + ":00";
export const quant = (arr, p) => { const m = arr.filter(Number.isFinite).sort((a, b) => a - b); if (!m.length) return null; const k = p * (m.length - 1), i = Math.floor(k); return m[i] + ((m[i + 1] ?? m[i]) - m[i]) * (k - i); };
export async function modelSet(spot, days = 10) {
  const elev = Math.round((spot.top || spot.base || 5000) / 3.28084);
  const j = await getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${spot.lat}&longitude=${spot.lon}&elevation=${elev}` +
    `&hourly=snowfall,rain,temperature_2m&models=${FC_MODELS.join(",")}&past_days=1&forecast_days=${days + 1}&timezone=America%2FLos_Angeles`);
  const h = j.hourly, nk = nowKeyPT(), i0 = Math.max(0, h.time.findIndex(t => t >= nk)), today = pdate(nk);
  const per = FC_MODELS.map(id => {
    const sn = h[`snowfall_${id}`], rn = h[`rain_${id}`]; if (!sn || sn.slice(i0, i0 + 48).filter(x => x != null).length < 40) return null;
    const byDay = {}; let past12 = 0, rain12 = 0;
    for (let i = Math.max(0, i0 - 12); i < i0; i++) { past12 += (sn[i] || 0) / 2.54; rain12 += (rn?.[i] || 0) / 25.4; }
    for (let i = i0; i < h.time.length; i++) { const d = pdate(h.time[i]); if (d < today) continue; byDay[d] = (byDay[d] || 0) + (sn[i] || 0) / 2.54; }
    return { id, past12, rain12, byDay };
  }).filter(Boolean);
  if (per.length < 3) throw new Error("too few models");
  const dates = [...new Set(per.flatMap(m => Object.keys(m.byDay)))].sort().slice(0, days);
  const t9i = h.time.indexOf(h.time[i0].slice(0, 10) + "T09:00");
  const temps = FC_MODELS.map(id => h[`temperature_2m_${id}`]?.[t9i]).filter(Number.isFinite);
  const cold = (() => { const v = []; for (let i = i0; i < Math.min(i0 + 18, h.time.length); i++) { const t = quant(FC_MODELS.map(id => h[`temperature_2m_${id}`]?.[i]), 0.5); if (t != null) v.push(t); } return v.length >= 6 && v.reduce((a, b) => a + b, 0) / v.length <= -2; })();
  // hour by hour around now (last night through this afternoon): the models' middle temperature and rain, for Nordic cues
  const hr = []; for (let i = Math.max(0, i0 - 30); i < Math.min(h.time.length, i0 + 14); i++) hr.push({ t: h.time[i], c: quant(FC_MODELS.map(id => h[`temperature_2m_${id}`]?.[i]), 0.5), r: quant(FC_MODELS.map(id => h[`rain_${id}`]?.[i]), 0.5) });
  return { hr, dates, per, today, cold, t9: t9i >= i0 && temps.length ? quant(temps, 0.5) : null,
    past12: per.map(m => m.past12), rain12: per.map(m => m.rain12) };
}
// Snow over the next n windows, or on one day: Snowline's number + the models' middle range around it
export function fcSnow(sub, sp, ms, n, day) {
  const sumM = m => day ? (m.byDay[day] || 0) : ms.dates.slice(0, n).reduce((a, d) => a + (m.byDay[d] || 0), 0);
  const mv = ms.per.map(sumM), med = quant(mv, 0.5);
  const f = sub.fc?.[sp.name], fresh = f && Date.now() - f.t < 18 * 3600e3;
  let own = null; if (fresh) { const pick = day ? [day] : ms.dates.slice(0, n); const vals = pick.map(d => { const k = f.dates.indexOf(d); return k < 0 ? null : f.vals[k]; }); if (vals.every(v => v != null)) own = vals.reduce((a, b) => a + b, 0); }
  const v = own ?? med;
  return { v, lo: Math.min(v, quant(mv, 0.25)), hi: Math.max(v, quant(mv, 0.75)), agree: mv.filter(x => x >= v * 0.6).length / mv.length, own: own != null };
}
// How to say an amount: one number when the models agree closely, else the range
export function snowAmt(x, metric) {
  const n = v => metric ? Math.round(v * 2.54) : Math.round(v), u = metric ? " cm" : "″", lo = n(x.lo), hi = n(x.hi);
  return hi - lo >= (metric ? 3 : Math.max(2, Math.round(x.v * 0.25))) ? `${lo}–${hi}${u}` : `${n(x.v)}${u}`;
}
// Measured new snow at the nearest SNOTEL depth sensor (within 25 km), last 12 h, spikes filtered.
// Only counts when the reading is current and the models agree it snowed (sensors also jump on wind, settling and ice).
export async function measuredOvernight(spot, ms) {
  try {
    const [st] = await nearestStations(spot.lat, spot.lon, 1, 25);
    if (!st) return null;
    const h = (await awdbData([st.id], ["SNWD"], "HOURLY", daysAgo(2), ymd(Date.now() + 864e5)))[st.id]?.SNWD || [];
    if (h.length < 8) return null;
    const lastT = Date.parse(String(h.at(-1).date).replace(" ", "T") + ":00-08:00"); if (!(Date.now() - lastT < 4 * 3600e3)) return null;
    const inches = newSnow(h.slice(-12).map(v => v.value));
    if (ms && inches >= 1 && quant(ms.past12, 0.5) < Math.max(0.5, inches * 0.3)) return null;   // sensor says snow, models say none: don't trust it
    return { inches, station: st.name };
  } catch (e) {
    return null;
  }
}

const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WIN = {
  h24: ["next1", "next 24 hours"],
  d3: ["next3", "next 3 days"],
  d5: ["next5", "next 5 days"],
  d10: ["next10", "next 10 days"],
};

const NICK = { "Mt. Bachelor Nordic Center": "Bachelor Nordic", "Meissner Nordic": "Meissner", "Elk Lake Resort": "Elk Lake" };
function shortName(name = "") {
  const n = name.replace(/,\s*[A-Z]{2}$/, "").replace(/\s*\(.*\)$/, "");
  return NICK[n] || n;
}

// Snow that actually fell overnight: Bachelor's own snow plot for Bachelor spots, else the nearest SNOTEL sensor.
// Never a model's guess: with no trustworthy measurement, there's no "overnight" number at all.
const isBach = (sp) => /^Mt\. Bachelor/.test(sp.name);
async function fellOvernight(sp, ms, ov) {
  if (isBach(sp)) return ov ? { inches: ov.inches, station: ov.station || "Bachelor's snow plot", plot: true } : null;
  return measuredOvernight(sp, ms);
}
export async function buildAlert(sub, ov) {
  if (sub.prefs?.powder === false && !(Array.isArray(sub.rules) && sub.rules.length)) return null;

  const rules = Array.isArray(sub.rules) && sub.rules.length
    ? sub.rules
    : [
        { spot: "*favs", type: "overnight", inches: sub.prefs?.overnight ?? 4 },
        { spot: "*favs", type: "forecast", win: "d3", inches: sub.prefs?.forecast ?? 8 },
      ];
  const metric = sub.prefs?.units === "metric", today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
  const cache = new Map();
  const hits = [];
  const getM = async (sp) => {
    if (!cache.has(sp.name)) cache.set(sp.name, (async () => { const ms = await modelSet(bandSpot(sp, sub.prefs)).catch(() => null); return [ms, ms ? await fellOvernight(sp, ms, ov) : null]; })());
    return cache.get(sp.name);
  };
  const N = { h24: 1, d3: 3, d5: 5, d10: 10 };

  for (const rule of rules.slice(0, 12)) {
    const spots = rule.spot === "*favs" || rule.spot === "*all" ? sub.spots || [] : rule.spotObj ? [rule.spotObj] : [];
    for (const sp of spots.slice(0, 6)) {
      const [ms, meas] = await getM(sp);
      if (!ms) continue;
      const short = shortName(sp.name);
      if (rule.type === "overnight") {
        if (!meas || meas.inches < rule.inches) continue;
        if (meas.plot && sub.pmornSent === today) continue;            // the powder-morning alert already said it
        if (quant(ms.rain12, 0.5) > 0.15) continue;                     // a rain-crusted "refresh" isn't one
        hits.push({ kind: "night", v: meas.inches, rank: meas.inches, name: short, full: sp.name, powder: ms.cold && meas.inches >= 3, where: meas.station });
      } else {
        const [, lab] = WIN[rule.win] || WIN.d3, x = fcSnow(sub, sp, ms, N[rule.win] || 3);
        if (x.v < rule.inches || x.lo < rule.inches * 0.7 || x.agree < 0.75) continue;   // most models must back it
        const pk = ms.dates.slice(0, N[rule.win] || 3).map(d => [d, fcSnow(sub, sp, ms, 0, d).v]).sort((a, b) => b[1] - a[1])[0];
        const dd = ms.dates.slice(0, N[rule.win] || 3);
        hits.push({ kind: "fc", v: x.v, x, rank: x.v * 0.6, name: short, full: sp.name, powder: ms.cold && x.v >= 4, lab, win: [`${dd[0]}T06`, `${addDays(dd.at(-1), 1)}T06`],
          peak: pk && pk[1] >= x.v * 0.5 ? DOW[new Date(pk[0] + "T12:00:00Z").getUTCDay()] : null });
      }
    }
  }

  if (!hits.length) return null;
  const best = new Map(); for (const h of hits) if (!best.has(h.name) || h.rank > best.get(h.name).rank) best.set(h.name, h);
  const list = [...best.values()].sort((a, b) => (b.powder === a.powder ? b.rank - a.rank : b.powder ? 1 : -1));
  const top = list[0], amt = h => h.kind === "night" ? snowAmt({ v: h.v, lo: h.v, hi: h.v }, metric) : snowAmt(h.x, metric);
  const title = top.kind === "night"
    ? `❄️ ${amt(top)} overnight at ${top.name}${top.powder ? ", and it stayed cold" : ""}`
    : `🌨 ${amt(top)} coming to ${top.name}${top.powder ? ", with cold temps" : ""}`;
  const first = top.kind === "night" ? `Measured at ${top.where}.`
    : `${top.lab[0].toUpperCase() + top.lab.slice(1)}${top.peak ? `, mostly ${({Sun:"Sunday",Mon:"Monday",Tue:"Tuesday",Wed:"Wednesday",Thu:"Thursday",Fri:"Friday",Sat:"Saturday"})[top.peak]}` : ""}.`;
  const also = list.slice(1, 4).map(h => `${h.name} ${amt(h)}${h.kind === "night" ? " overnight" : ""}`);
  return { title, body: first + (also.length ? ` Also: ${also.join(", ")}.` : ""), url: "/?s=" + encodeURIComponent(top.full), tag: "snowline-daily",
    log: list.slice(0, 4).filter(h => h.kind === "fc").map(h => ({ spot: h.full, from: h.win[0], to: h.win[1], lo: h.x.lo, hi: h.x.hi, v: h.x.v, band: sub.prefs?.band || "base" })) };
}

// ---- Morning brief ----
const NORDIC = n => /Nordic|Meissner|Elk Lake/i.test(n);
// Nordic readiness from the hourly middle of the models at this height: did it refreeze, when does it soften, does rain reach
// the trailhead today. Weather only; the snow surface itself is never measured, so these read as cues, not facts.
export function nordicCue(ms, temp) {
  const hr = ms?.hr || []; if (hr.length < 20) return null;
  const today = ms.today, yday = new Date(Date.parse(today + "T12:00:00Z") - 864e5).toISOString().slice(0, 10);
  const H = x => +x.t.slice(11, 13), D = x => x.t.slice(0, 10), ok = x => Number.isFinite(x.c);
  const night = hr.filter(x => ok(x) && ((D(x) === yday && H(x) >= 18) || (D(x) === today && H(x) <= 7)));
  const yHi = Math.max(-99, ...hr.filter(x => ok(x) && D(x) === yday && H(x) >= 10 && H(x) <= 17).map(x => x.c));
  const day = hr.filter(x => ok(x) && D(x) === today && H(x) >= 7 && H(x) <= 16);
  if (night.length < 6 || day.length < 6) return null;
  const lo = Math.min(...night.map(x => x.c)), thaw = day.find(x => x.c > 0.5), rain = day.find(x => (x.r || 0) >= 0.5);
  const ap = x => { const h = H(x); return `${h % 12 || 12}${h < 12 ? "am" : "pm"}`; };
  const parts = []; let matters = false;
  if (rain) { parts.push(`rain at the trailhead from ${ap(rain)}`); matters = true; }
  else if (lo <= -1 && yHi >= 1) { parts.push(`refroze after yesterday's thaw (low ${temp(lo)})`); matters = true; }
  else if (lo > 0.5) parts.push(`no refreeze overnight (low ${temp(lo)})`);
  if (!rain && thaw) parts.push(`softens ~${ap(thaw)}`);
  return parts.length ? { text: parts.join(", "), matters } : null;
}
// Best bet across your spots, from the score the app itself worked out for today (sent with its forecast). Never invented here.
export function bestBet(sub, today) {
  const S = Object.entries(sub.fc || {}).map(([name, f]) => ({ name, c: f.call })).filter(x => x.c && x.c.d === today && Number.isFinite(x.c.sc) && Date.now() - (sub.fc[x.name].t || 0) < 20 * 3600e3).sort((a, b) => b.c.sc - a.c.sc);
  if (S.length < 2 || S[0].c.sc - S[1].c.sc < 0.5) return null;
  return S[0];
}
const BACH = ["Mt. Bachelor, OR", "Mt. Bachelor Nordic Center, OR"];
// The road up, from ODOT's road-weather stations (TripCheck): only what ODOT itself reports, read once per run.
let rwP = null, rwT = 0;
function roadReports() {
  const key = process.env.TRIPCHECK_KEY; if (!key) return Promise.resolve([]);
  if (Date.now() - rwT > 10 * 60e3) { rwP = null; rwT = Date.now(); }   // a warm function instance can live for hours
  return rwP ||= fetch("https://api.odot.state.or.us/tripcheck/RW/Reports", { headers: { "Ocp-Apim-Subscription-Key": key, "Cache-Control": "no-cache" }, signal: AbortSignal.timeout(9000) })
    .then(r => r.ok ? r.json() : {}).then(j => j["road-weather-reports"] || []).catch(() => []);
}
export async function roadNote(sp) {
  if (!Number.isFinite(sp?.lat) || !/, OR$/.test(sp.name || "")) return null;
  const now = Date.now(), list = (await roadReports()).map(r => {
    const s0 = r.location?.["start-location"] || {}, d = km(sp.lat, sp.lon, s0["start-lat"], s0["start-long"]);
    const t = r["commercial-vehicle-restriction"]?.["restriction-type"];
    return { d, restr: t && !/^no restriction$/i.test(t) ? t : null, exp: Date.parse(r["expiry-time"]) };
  }).filter(x => Number.isFinite(x.d) && x.d <= 30 && !(x.exp < now) && x.restr).sort((a, b) => a.d - b.d);
  if (!list.length) return null;
  const t = list[0].restr; return { text: "road: " + t.toLowerCase(), matters: /required/i.test(t) };
}

async function bachelorGroom(nordic) {
  try {
    const r = await fetch("https://api.mtbachelor.com/api/v1/dor/drupal/trails", {
      headers: { "User-Agent": "Snowline (snowline-forecast.netlify.app)" },
      signal: AbortSignal.timeout(8000),
    });
    const list = (await r.json()).filter(
      t => t.season === "winter" && t.type === (nordic ? "cross_country_trail" : "alpine_trail")
    );
    const g = list.filter(t => t.groom_status && t.groom_status !== "not_groomed");
    const latest = g.reduce((m, t) => Math.max(m, (t.updated || 0) * 1000), 0);
    return {
      total: list.length,
      groomed: g.length,
      fresh: latest && Date.now() - latest < 14 * 3600e3,
    };
  } catch (e) {
    return null;
  }
}

/**
 * Morning brief — more decision-oriented and cleaner.
 * Prioritizes spots with real snow or fresh grooming.
 */
export async function buildBrief(sub, force, ov) {
  const mode = sub.prefs?.brief || "snow";
  if (mode === "off" && !force) return null;
  const met = sub.prefs?.units === "metric" || sub.prefs?.units === "met";
  const snow = (inch) => met ? `${Math.round(inch * 2.54)} cm` : `${inch < 1 ? inch.toFixed(1) : Math.round(inch)}″`;
  const temp = (c) => c == null ? null : met ? `${Math.round(c)}°C` : `${Math.round((c * 9) / 5 + 32)}°`;
  const where = { base: "at the base", mid: "mid-mountain", summit: "up top" }[sub.prefs?.band || "base"];
  const lines = [];
  let matters = false;

  for (const sp of (sub.spots || []).slice(0, 4)) {
    const ms = await modelSet(bandSpot(sp, sub.prefs), 3).catch(() => null); if (!ms) continue;
    const meas = await fellOvernight(sp, ms, ov);
    const short = shortName(sp.name), parts = [];
    // Overnight: measured only, and named, so nobody reads a guess as fact
    if (meas && meas.inches >= 1) { parts.push(`${snow(meas.inches)} overnight (measured)`); matters = true; }
    // More today: only when most models agree it's real
    const td = fcSnow(sub, sp, ms, 1), n3 = fcSnow(sub, sp, ms, 3);
    if (td.v >= 1 && td.lo >= 0.5) { parts.push(`${snowAmt(td, met)} more today`); if (td.lo >= 2) matters = true; }
    else if (n3.v >= 2 && n3.lo >= 1) parts.push(`${snowAmt(n3, met)} in 3 days`);
    if (BACH.includes(sp.name)) {
      const g = await bachelorGroom(/Nordic/.test(sp.name));
      if (g && g.groomed && g.fresh) { parts.push(`${g.groomed} of ${g.total} ${/Nordic/.test(sp.name) ? "trails" : "runs"} groomed`); matters = true; }
    }
    if (NORDIC(sp.name)) { const q = nordicCue(ms, temp); if (q) { parts.push(q.text); if (q.matters) matters = true; } }
    if (ms.t9 != null) parts.push(`${temp(ms.t9)} at 9am ${where}`);
    const rn = await roadNote(sp).catch(() => null); if (rn) { parts.push(rn.text); if (rn.matters) matters = true; }
    if (ms.cold && ((meas?.inches || 0) >= 2 || td.lo >= 2)) parts.push("cold & soft");
    if (parts.length) lines.push(`${short}: ${parts.join(", ")}`);
  }

  // No "best bet" or scores: the brief says what's happening at each spot and leaves the choice to you.
  if (!lines.length || (mode === "snow" && !matters && !force)) return null;
  // tapping it opens the morning card for your first spot: grooming, road, temperature, wax
  const first = (sub.spots || [])[0]?.name;
  return { title: "☀️ Snowline morning brief", body: lines.join("\n"), url: first ? "/?s=" + encodeURIComponent(first) + "&am=1" : "/#favs", tag: "snowline-daily" };
}

/**
 * Storm watch — clearer messaging, still once-per-storm.
 */
export async function buildWatch(sub) {
  if (sub.prefs?.watch === false) return null;
  const min = sub.prefs?.watchIn ?? 8, metric = sub.prefs?.units === "metric";
  const seen = new Set(sub.watched || []);
  const out = [];

  for (const sp of (sub.spots || []).slice(0, 6)) {
    const ms = await modelSet(bandSpot(sp, sub.prefs), 7).catch(() => null); if (!ms) continue;
    const day = ms.dates.map(d => ({ d, x: fcSnow(sub, sp, ms, 0, d) }));
    // storms = consecutive days with ≥1" (Snowline's number)
    const storms = []; let cur = null;
    day.forEach(({ x }, k) => { if (x.v >= 1) { if (!cur) cur = { s: k, e: k }; cur.e = k; } else if (cur) { storms.push(cur); cur = null; } });
    if (cur) storms.push(cur);
    const sum = (st) => { const ds = ms.dates.slice(st.s, st.e + 1), mv = ms.per.map(m => ds.reduce((a, d) => a + (m.byDay[d] || 0), 0)), v = day.slice(st.s, st.e + 1).reduce((a, y) => a + y.x.v, 0);
      return { v, lo: Math.min(v, quant(mv, 0.25)), hi: Math.max(v, quant(mv, 0.75)), agree: mv.filter(x => x >= v * 0.6).length / mv.length }; };
    const st = storms.filter(x => x.s >= 2 && x.s <= 5).map(x => ({ ...x, ...sum(x) }))
      .filter(x => x.v >= min && x.lo >= min * 0.7 && x.agree >= 0.75)       // most models must see the same storm
      .sort((a, b) => b.v - a.v)[0];
    if (!st) continue;
    const key = `${sp.name}|${ms.dates[st.s]}`;
    if (seen.has(key)) continue;
    const short = shortName(sp.name), dow = d => DOW[new Date(d + "T12:00:00Z").getUTCDay()];
    const when = st.e > st.s ? `${dow(ms.dates[st.s])}–${dow(ms.dates[st.e])}` : dow(ms.dates[st.s]);
    const amt = snowAmt(st, metric);
    out.push({ key, v: st.v, spot: sp.name, log: { spot: sp.name, from: `${ms.dates[st.s]}T06`, to: `${addDays(ms.dates[st.e], 1)}T06`, lo: st.lo, hi: st.hi, v: st.v, band: sub.prefs?.band || "base" },
      title: `🚨 Storm watch: ${amt} for ${short} ${when}`,
      line: `${short}: ${amt} ${when}, still a few days out, so it can shift. Tap to open the forecast.` });
  }

  if (!out.length) return null;
  out.sort((a, b) => b.v - a.v);
  return { title: out[0].title, body: out.slice(0, 2).map(x => x.line).join("\n"), url: `/?s=${encodeURIComponent(out[0].spot)}#share`, tag: "snowline-watch", keys: out.map(x => x.key), log: out.slice(0, 2).map(x => x.log) };
}

export function combine(alert, brief) {
  if (alert && brief) return { ...alert, body: alert.body + "\n" + brief.body };
  return alert || brief || null;
}

// ---- Night-before call: around 8pm, only when a favorite gets 4"+ by 9am tomorrow (first chair).
// The number comes from Snowline's own hourly forecast the app shared (what people see in the app), with the
// models' spread as a range, so it never promises more than the forecast does. Without a fresh app forecast it
// falls back to the drier of two global models. One message an evening at most; quiet every other night.
const EVE_END = 9;   // "by morning" means through 9am
function ownNight(sub, sp, now = Date.now()) {
  const f = sub.fc?.[sp.name], h = f?.hr; if (!h || now - f.t > 12 * 3600e3) return null;
  const nk = new Date(now).toLocaleString("sv-SE", { timeZone: "America/Los_Angeles" }).slice(0, 13).replace(" ", "T") + ":00";
  const tom = new Date(now + 864e5).toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" }), end = `${tom}T${String(EVE_END).padStart(2, "0")}:00`;
  const at = k => { const d = (Date.parse(k + "Z") - Date.parse(h.t0 + "Z")) / 36e5; return Math.round(d); };
  const a = Math.max(0, at(nk)), b = at(end); if (b > h.v.length || b - a < 6) return null;   // need tonight fully covered
  const sum = arr => arr.slice(a, b).reduce((s, x) => s + x, 0);
  let last = -1; for (let i = a; i < Math.min(h.v.length, b + 4); i++) if (h.v[i] >= 0.1) last = i;
  const t0h = +h.t0.slice(11, 13), stops = last >= 0 ? (t0h + last + 1) % 24 : null;
  const ms = Object.values(h.m || {}).map(sum).sort((x, y) => x - y);
  return { snow: sum(h.v), models: ms, stops, after: last >= b };
}
async function rawNight(sp, prefs) {
  const s = bandSpot(sp, prefs), elev = Math.round((s.top || s.base || 5000) / 3.28084);
  const j = await getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${sp.lat}&longitude=${sp.lon}&elevation=${elev}&hourly=snowfall,rain,temperature_2m&models=${FC_MODELS.join(",")}&forecast_days=2&timezone=America%2FLos_Angeles`);
  const h = j.hourly, nk = nowKeyPT(), tom = new Date(Date.now() + 864e5).toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
  const i0 = Math.max(0, h.time.findIndex(t => t >= nk)), iN = h.time.indexOf(`${tom}T${String(EVE_END).padStart(2, "0")}:00`); if (iN < 0) return null;
  const ids = FC_MODELS.filter(id => h[`snowfall_${id}`]); if (ids.length < 3) return null;
  const tot = id => { let s = 0, r = 0; for (let i = i0; i < iN; i++) { s += (h[`snowfall_${id}`][i] || 0) / 2.54; r += (h[`rain_${id}`]?.[i] || 0) / 25.4; } return { s, r }; };
  const all = ids.map(tot), models = all.map(x => x.s);
  const med = i => quant(ids.map(id => h[`snowfall_${id}`][i]), 0.5) || 0;
  let last = -1; for (let i = i0; i < Math.min(iN + 4, h.time.length); i++) if (med(i) >= 0.25) last = i;
  return { snow: quant(models, 0.5), rain: quant(all.map(x => x.r), 0.5), models, after: last >= iN, stops: last >= 0 ? (+h.time[last].slice(11, 13) + 1) % 24 : null,
    t: quant(ids.map(id => h[`temperature_2m_${id}`]?.[h.time.indexOf(`${tom}T09:00`)]), 0.5) };
}
export async function buildEve(sub) {
  if (sub.prefs?.eve === false || !(sub.spots || []).length) return null;
  const dayKey = new Date().toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
  if (sub.eveSent === dayKey) return null;
  const min = sub.prefs?.overnight ?? 4, metric = sub.prefs?.units === "metric";
  const hits = [];
  for (const sp of sub.spots.slice(0, 6)) {
    try {
      const x = ownNight(sub, sp) || await rawNight(sp, sub.prefs); if (!x) continue;
      if (x.rain > 0.15) continue;                     // a rain-soaked refresh isn't the call
      // Range = the middle of the models (25th–75th percentile), always containing Snowline's own number
      const q = p => { const m = x.models; if (m.length < 2) return x.snow; const k = p * (m.length - 1), i = Math.floor(k); return m[i] + ((m[i + 1] ?? m[i]) - m[i]) * (k - i); };
      const lo = Math.min(x.snow, q(0.25)), hi = Math.max(x.snow, q(0.75));
      const agree = x.models.length ? x.models.filter(m => m >= x.snow * 0.6).length / x.models.length : 0;
      if (x.snow < min || lo < min * 0.7 || agree < 0.75) continue;   // only when the forecast itself, and most models, back it
      hits.push({ name: shortName(sp.name), full: sp.name, snow: x.snow, lo, hi, stops: x.stops, after: x.after, t: x.t });
    } catch (e) {}
  }
  if (!hits.length) return null;
  hits.sort((a, b) => b.snow - a.snow);
  const n = v => metric ? Math.round(v * 2.54) : Math.round(v), u = metric ? " cm" : '"';
  const amt = x => snowAmt({ v: x.snow, lo: x.lo, hi: x.hi }, metric);
  const hr = x => x === 0 ? "midnight" : x < 12 ? x + "a" : x === 12 ? "noon" : (x - 12) + "p";
  const line = x => `${x.name}: ${amt(x)} by ${EVE_END}a${x.after ? ", still snowing then" : x.stops != null && x.stops >= 3 && x.stops <= EVE_END ? `, tapering around ${hr(x.stops)}` : ""}`;
  const top = hits[0], cold = top.t != null && top.t <= -4, solid = top.lo >= min;
  return { title: `❄️ Snow by morning at ${top.name}`,
    body: [line(top), ...hits.slice(1, 2).map(line)].join("\n") + (cold ? "\nCold, so likely light snow." : "") + (solid ? "" : "\nThe models differ; check the morning numbers."),
    tag: "eve-" + dayKey, url: "/?s=" + encodeURIComponent(top.full), dayKey,
    log: hits.slice(0, 2).map(h => ({ spot: h.full, from: nowKeyPT().slice(0, 13), to: `${new Date(Date.now() + 864e5).toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" })}T${String(EVE_END).padStart(2, "0")}`, lo: h.lo, hi: h.hi, v: h.snow, band: sub.prefs?.band || "base" })) };
}

// Bachelor's snow plot overnight (5pm → now): the fallback for the 8am alerts when Mt. Bachelor's report isn't up.
// One reading of the sensor serves every subscriber; only people following a Bachelor spot get it.
export function plotOvernight(feed, now = Date.now()) {
  const h = plotHours(feed), ks = Object.keys(h).sort(); if (ks.length < 6) return null;
  const last = ks.at(-1), lastT = pacific(last + ":00"); if (!lastT || now - lastT > 3 * 3600e3) return null;   // stale sensor: say nothing
  const day = new Date(now).toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
  const y = new Date(now - 864e5).toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
  const night = ks.filter(k => k >= `${y}T17` && k <= `${day}T07`); if (night.length < 6) return null;
  return { inches: newSnow(night.map(k => h[k])), last3: newSnow(ks.slice(-4).map(k => h[k])), depth: h[last], day };
}
export function buildPowder(sub, ov) {
  if (!ov || sub.prefs?.pmorn === false || sub.pmornSent === ov.day) return null;
  const bach = (sub.spots || []).find(s => /^Mt\. Bachelor/.test(s.name)); if (!bach) return null;
  const min = Math.max(2, Math.min(sub.prefs?.overnight ?? 4, 6)), metric = sub.prefs?.units === "metric";
  if (ov.inches < min) return null;
  const amt = v => metric ? Math.round(v * 2.54) + " cm" : Math.round(v) + '"';
  return { title: `❄️ ${amt(ov.inches)} overnight at Bachelor`, tag: "powder-" + ov.day, url: "/?s=" + encodeURIComponent(bach.name),
    body: `Measured at the snow plot by West Village${ov.pillow != null ? `, confirmed by the snow pillow by the Nordic Center` : ""}${ov.last3 >= 0.5 ? ". Still snowing." : "."} ${amt(ov.depth)} on the ground.`, day: ov.day };
}
