// GET /api/verify?lat=..&lon=.. → how well each model (and Snowline itself) has done at the nearest SNOTEL station
//
// 1. Model skill by lead time: each model's forecast made 1, 3 and 5 days ahead (Open-Meteo Previous Runs API)
//    against measured precipitation (SNOTEL PREC, or SWE gains) over the last 90 days. If that window has
//    too few wet days (early season), last winter (Dec–Feb) is used instead.
//    → weights by lead time (better models get more say) and a capped wet/dry correction per model.
// 2. Storm by storm: forecast vs. measured snow and water for the last storms, with the closest model.
// 3. Snowline's own record: the forecasts Snowline saved each morning (POST /api/score) graded against
//    what fell, plus a snow-to-water calibration once enough storms are graded.
import { json, nearestStations, awdbData, daysAgo, getJSON, store, FT } from "../lib/shared.mjs";
import { readPlot, plotDays } from "../lib/plot.mjs";
import { modelSkill } from "./scoreboard.mjs";

const MODELS = {
  ecmwf: ["ecmwf_ifs025"], aifs: ["ecmwf_aifs025_single"], gfs: ["gfs_seamless"],
  hrrr: ["ncep_hrrr_conus"], nbm: ["ncep_nbm_conus"], gem: ["gem_seamless"],
  icon: ["icon_seamless"], ukmo: ["ukmo_seamless"], jma: ["jma_seamless"],
};
const LEADS = [1, 3, 5];
const DAYS = 90;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;

async function modelDaily(st, apis, start, end) {
  const vars = [...LEADS.map(l => `precipitation_previous_day${l}`), "snowfall_previous_day1", "temperature_2m_previous_day1"].join(",");
  for (const api of apis) {
    try {
      const url = `https://previous-runs-api.open-meteo.com/v1/forecast?latitude=${st.lat}&longitude=${st.lon}&elevation=${Math.round(st.elevFt / FT)}&hourly=${vars}&models=${api}&start_date=${start}&end_date=${end}&timezone=auto`;
      const j = await getJSON(url, { timeout: 20000 });
      const h = j.hourly || {}; if (!h.time) continue;
      const out = { snow: {} }; let any = false;
      for (const l of LEADS) {
        const key = Object.keys(h).find(k => k.startsWith(`precipitation_previous_day${l}`)); if (!key) continue;
        const m = {}; h.time.forEach((t, i) => { const v = h[key][i]; if (v == null) return; any = true; const d = t.slice(0, 10); m[d] = (m[d] || 0) + v; });
        out[l] = m;
      }
      const sk = Object.keys(h).find(k => k.startsWith("snowfall_previous_day1"));
      if (sk) h.time.forEach((t, i) => { const v = h[sk][i]; if (v == null) return; const d = t.slice(0, 10); out.snow[d] = (out.snow[d] || 0) + v / 2.54; });
      // the day-before forecast's daily high and low (°C), local time
      const tk = Object.keys(h).find(k => k.startsWith("temperature_2m_previous_day1"));
      if (tk) { out.tmax = {}; out.tmin = {}; h.time.forEach((t, i) => { const v = h[tk][i]; if (v == null) return; const d = t.slice(0, 10); out.tmax[d] = Math.max(out.tmax[d] ?? -99, v); out.tmin[d] = Math.min(out.tmin[d] ?? 99, v); }); }
      if (any && out[1]) return out;
    } catch (e) {}
  }
  return null;
}

// observed daily water (mm) from PREC increments, falling back to SWE gains; daily depth gain (in)
function observed(o) {
  const daily = {}, depth = {};
  const inc = (arr) => { for (let i = 1; i < arr.length; i++) { const dv = arr[i].value - arr[i - 1].value; const d = String(arr[i].date).slice(0, 10); if (dv >= 0 && dv < 6) daily[d] = dv * 25.4; else if (dv < 0) daily[d] = 0; } };
  if ((o.PREC || []).length > 10) inc(o.PREC); else inc(o.WTEQ || []);
  const sd = o.SNWD || []; for (let i = 1; i < sd.length; i++) { const dv = sd[i].value - sd[i - 1].value; depth[String(sd[i].date).slice(0, 10)] = Math.max(0, dv); }
  return { daily, depth };
}

// per-model, per-lead skill on one window
function skill(results, daily, days) {
  const scores = {}, wLead = {}, corr = {}; const seen = new Set();
  for (const [id, f] of results) {
    if (!f) continue;
    const sig = JSON.stringify(Object.values(f[1]).slice(-10).map(v => Math.round(v * 10))); if (seen.has(sig)) continue; seen.add(sig);   // same model under two names
    for (const l of LEADS) {
      const F = f[l]; if (!F) continue;
      let n = 0, ae = 0, sf = 0, so = 0, wet = 0;
      for (const d of days) { const fo = F[d], ob = daily[d]; if (fo == null || ob == null) continue; n++;
        if (fo < 0.5 && ob < 0.5) continue; wet++; ae += Math.abs(fo - ob); sf += fo; so += ob; }
      if (n < 10) continue;
      (scores[l] ||= {})[id] = { days: n, wetDays: wet, mae: wet ? ae / wet : 0, bias: so > 2 ? sf / so : 1, fcstMm: Math.round(sf), obsMm: Math.round(so) };
      // shrunk toward 1 so a single odd storm can't swing it; capped
      if (wet >= 5) (corr[l] ||= {})[id] = r2(clamp((so + 40) / (sf + 40), 0.7, 1.4));
    }
  }
  for (const l of LEADS) {
    const S = scores[l] || {}, ids = Object.keys(S); if (ids.length < 3) continue;
    const raw = Object.fromEntries(ids.map(id => [id, 1 / Math.pow(S[id].mae + 1.5, 2)]));
    const mean = Object.values(raw).reduce((a, b) => a + b, 0) / ids.length;
    wLead[l] = Object.fromEntries(ids.map(id => [id, r2(clamp(raw[id] / mean, 0.4, 2.2))]));
  }
  const best = {}; for (const l of LEADS) { const S = scores[l] || {}; const ids = Object.keys(S); if (ids.length) best[l] = ids.reduce((a, b) => S[a].mae <= S[b].mae ? a : b); }
  return { scores, wLead, corr, best };
}

export default async (req) => {
  const u = new URL(req.url);
  const lat = +u.searchParams.get("lat"), lon = +u.searchParams.get("lon");
  if (!isFinite(lat) || !isFinite(lon)) return json({ error: "lat/lon required" }, { status: 400 });
  try {
    const [st] = await nearestStations(lat, lon, 1, 40);
    if (!st) return json({ status: "no-station" }, { cache: 86400 });
    const today = new Date().toISOString().slice(0, 10);
    const cacheKey = `verify-v13-${st.id}-${today}`;
    const s = store("snowline-cache");
    try { const c = await s.get(cacheKey, { type: "json" }); if (c) return json(c, { cache: 21600 }); } catch (e) {}

    // ---- recent window
    const start = daysAgo(DAYS + 1), end = daysAgo(1);
    const obs = await awdbData([st.id], ["PREC", "WTEQ", "SNWD"], "DAILY", daysAgo(DAYS + 2), end);
    const { daily, depth } = observed(obs[st.id] || {});
    const days = Object.keys(daily).filter(d => d >= start && d <= end).sort();
    if (days.length < 10) return json({ status: "insufficient-obs", station: st }, { cache: 21600 });
    const results = await Promise.all(Object.entries(MODELS).map(async ([id, apis]) => [id, await modelDaily(st, apis, start, end)]));
    const wetRecent = days.filter(d => (daily[d] || 0) >= 0.5).length;

    // ---- skill: recent window, or last winter when it's been dry
    let basis = "recent", K = skill(results, daily, days), wetUsed = wetRecent;
    if (wetRecent < 8) {
      const now = new Date(), y = now.getUTCMonth() >= 8 ? now.getUTCFullYear() : now.getUTCFullYear() - 1;   // season that started last fall
      const ls = `${y - 1}-12-01`, le = `${y}-02-28`;
      const lsKey = `skill-ls-v1-${st.id}-${y}`;   // last winter doesn't change: work it out once
      try { const c = await s.get(lsKey, { type: "json" }); if (c?.K) { K = c.K; basis = "last-season"; wetUsed = c.wet; } } catch (e) {}
      if (basis !== "last-season") try {
        const o2 = await awdbData([st.id], ["PREC", "WTEQ", "SNWD"], "DAILY", `${y - 1}-11-30`, le);
        const ob2 = observed(o2[st.id] || {}); const d2 = Object.keys(ob2.daily).filter(d => d >= ls && d <= le).sort();
        const wet2 = d2.filter(d => (ob2.daily[d] || 0) >= 0.5).length;
        if (wet2 >= 8) {
          const res2 = await Promise.all(Object.entries(MODELS).map(async ([id, apis]) => [id, await modelDaily(st, apis, ls, le)]));
          const K2 = skill(res2, ob2.daily, d2); if (Object.keys(K2.wLead).length) { K = K2; basis = "last-season"; wetUsed = wet2; try { await s.setJSON(lsKey, { K: K2, wet: wet2 }); } catch (e) {} }
        }
      } catch (e) {}
    }
    const status = Object.keys(K.wLead).length && wetUsed >= 4 ? "ok" : "too-dry";

    // ---- storms (recent window)
    const uniq = []; const sigs = new Set();
    for (const [id, f] of results) { if (!f || !Object.keys(f.snow).length) continue; const sig = JSON.stringify(Object.values(f[1]).slice(-10).map(v => Math.round(v * 10))); if (sigs.has(sig)) continue; sigs.add(sig); uniq.push([id, f]); }
    const wetDay = (d) => (daily[d] ?? 0) >= 2.5 || (depth[d] ?? 0) >= 1;
    const raw = []; let cur = null;
    for (const d of days) { if (wetDay(d)) { if (!cur) cur = { days: [] }; cur.days.push(d); } else if (cur) { raw.push(cur); cur = null; } }
    if (cur) { cur.ongoing = true; raw.push(cur); }

    // Snowline's own saved forecasts: fc[issued][target] = [snowIn, waterIn]
    let fc = {}; try { fc = (await store("snowline-score").get(`fc-${st.id}`, { type: "json" })) || {}; } catch (e) {}
    const minus = (d, n) => { const t = new Date(d + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() - n); return t.toISOString().slice(0, 10); };
    const snowlineFor = (sd, lead) => { let s = 0, w = 0; for (const d of sd) { const v = fc[minus(d, lead)]?.[d]; if (!v) return null; s += v[0]; w += v[1]; } return { s: r1(s), w: r2(w) }; };

    const all = raw.map(x => {
      const obsSnow = x.days.reduce((a, d) => a + (depth[d] || 0), 0), obsWater = x.days.reduce((a, d) => a + (daily[d] || 0), 0) / 25.4;
      const per = uniq.map(([id, f]) => ({ id, s: x.days.reduce((a, d) => a + (f.snow[d] || 0), 0), w: x.days.reduce((a, d) => a + (f[1][d] || 0), 0) / 25.4 })).filter(v => isFinite(v.s));
      if (per.length < 2) return null;
      const ss = per.map(v => v.s).sort((a, b) => a - b), mean = ss.reduce((a, b) => a + b, 0) / ss.length;
      return { start: x.days[0], end: x.days[x.days.length - 1], ongoing: !!x.ongoing, obsSnow: r1(obsSnow), obsWater: r2(obsWater),
        fcstSnow: r1(mean), fcstLo: r1(ss[0]), fcstHi: r1(ss[ss.length - 1]), fcstWater: r2(per.reduce((a, v) => a + v.w, 0) / per.length), models: per.length,
        // water is the fairer test; snow depth settles
        closest: per.reduce((b, v) => { const e = Math.abs(v.w - obsWater) + Math.abs(v.s - obsSnow) / 12; return !b || e < b.e ? { id: v.id, s: r1(v.s), e } : b; }, null),
        perModel: Object.fromEntries(per.map(v => [v.id, r1(v.s)])),
        snowline: snowlineFor(x.days, 1), snowline3: snowlineFor(x.days, 3) };
    }).filter(x => x && (x.obsSnow >= 2 || x.fcstSnow >= 2) && (x.obsWater >= 0.1 || x.fcstWater >= 0.1)).reverse();

    // Snowline's record and snow-to-water calibration
    const graded = all.filter(x => x.snowline && !x.ongoing);
    const within = x => Math.abs(x.snowline.s - x.obsSnow) <= Math.max(2, 0.25 * x.obsSnow);
    let record = null, slrFix = null;
    if (graded.length) {
      const err = graded.reduce((a, x) => a + Math.abs(x.snowline.s - x.obsSnow), 0) / graded.length;
      const fs = graded.reduce((a, x) => a + x.snowline.s, 0), os = graded.reduce((a, x) => a + x.obsSnow, 0);
      record = { storms: graded.length, within: graded.filter(within).length, avgErr: r1(err), bias: os > 1 ? r2(fs / os) : null };
      const ratios = graded.filter(x => x.obsWater >= 0.3 && x.snowline.w >= 0.2 && x.snowline.s > 0.5).map(x => (x.obsSnow / x.obsWater) / (x.snowline.s / x.snowline.w)).sort((a, b) => a - b);
      if (ratios.length >= 3) { const med = ratios[Math.floor(ratios.length / 2)]; slrFix = r2(clamp(1 + (med - 1) * Math.min(1, ratios.length / 6), 0.75, 1.3)); }
    }

    // Mt. Bachelor: also grade against the resort's own snow report (what skiers see)
    let resort = null;
    if (Math.hypot(lat - 43.979, (lon + 121.688) * 0.72) < 0.15) {
      try {
        const sc = store("snowline-score");
        const [log, rf] = await Promise.all([sc.get("resort-bachelor", { type: "json" }), sc.get("fc-resort:bachelor2", { type: "json" })]);
        if (log) {
          const ds = Object.keys(log).sort(), rs = []; let c = null;
          for (const d of ds) { const v = log[d].h24 ?? log[d].overnight ?? 0; if (v >= 1) { if (!c || minus(d, 1) !== c.days.at(-1)) { c && rs.push(c); c = { days: [] }; } c.days.push(d); } else if (c) { rs.push(c); c = null; } }
          if (c) { c.ongoing = minus(today, 0) === c.days.at(-1); rs.push(c); }
          // a report on day D covers snow since the morning before, so compare it with Snowline's forecast for D-1, made the day before that
          const stormsR = rs.map(x => { const rep = x.days.reduce((a, d) => a + (log[d].h24 ?? log[d].overnight ?? 0), 0); let s = 0, ok = !!rf;
              for (const d of x.days) { const v = rf?.[minus(d, 2)]?.[minus(d, 1)]; if (!v) { ok = false; break; } s += v[0]; }
              return { start: minus(x.days[0], 1), end: minus(x.days.at(-1), 1), reported: r1(rep), snowline: ok ? r1(s) : null, ongoing: !!x.ongoing }; })
            .filter(x => x.reported >= 2).reverse();
          const g = stormsR.filter(x => x.snowline != null && !x.ongoing);
          const rec = g.length ? { storms: g.length, within: g.filter(x => Math.abs(x.snowline - x.reported) <= Math.max(2, 0.25 * x.reported)).length, avgErr: r1(g.reduce((a, x) => a + Math.abs(x.snowline - x.reported), 0) / g.length) } : null;
          // Tune to what the mountain reports: after 3+ graded storms, scale Snowline's snow toward Bachelor's own totals,
          // trusting it more as storms add up (full weight at 6), never more than ±25%.
          let fix = null; const gs = g.filter(x => x.snowline > 0.5);
          if (gs.length >= 3) { const ratio = gs.reduce((a, x) => a + x.reported, 0) / gs.reduce((a, x) => a + x.snowline, 0);
            fix = r2(clamp(1 + (ratio - 1) * Math.min(1, gs.length / 6), 0.75, 1.25)); }
          // day by day for the last 10 days: Bachelor's report the next morning (covers that 6am–6am day) vs what Snowline
          // said for that day the day before. Powers "Bachelor report 9″ · Snowline said 8″" when a past day is tapped.
          const daily = {}; for (let b = 1; b <= 10; b++) { const d = minus(today, b), L = log[minus(d, -1)]; if (!L) continue;
            const rep = L.h24 ?? L.overnight; if (!Number.isFinite(+rep)) continue; const v = rf?.[minus(d, 1)]?.[d];
            daily[d] = { rep: r1(+rep), said: v ? r1(v[0]) : null }; }
          resort = { name: "Mt. Bachelor", days: ds.length, since: ds[0] || null, storms: stormsR.slice(0, 6), record: rec, fix, daily };
        }
        // Bachelor's snow plot sensor: measured hourly, settles nothing into "new snow". Day D is compared with Snowline's forecast for D made on D-1.
        const plotRaw = await readPlot(), pd = plotDays(plotRaw), pk = Object.keys(pd).sort(), pr = []; let c2 = null;
        // Settling: the plot sensor reads the rise in total snow depth, and fresh snow packs down as more lands on it, so a
        // 24 h rise reads less than what fell (what the stake and Bachelor's report count). Learn how much less, from the
        // days both exist: a report on morning D covers about 18 h of plot day D-1 and 6 h of day D. Needs 5 snowy days
        // and 8″ at the plot; eased in until 12 days; held to 0.9–1.6. Without it, plot numbers are used as they are.
        let settle = null;
        try { const lg = log || {}; let sr = 0, sp = 0, n = 0;
          for (const d of Object.keys(lg)) { const r = lg[d].h24 ?? lg[d].overnight; const a = pd[minus(d, 1)], b = pd[d];
            if (!Number.isFinite(r) || !Number.isFinite(a) || !Number.isFinite(b)) continue; const p = 0.75 * a + 0.25 * b;
            if (r < 1 && p < 1) continue; sr += r; sp += p; n++; }
          if (n >= 5 && sp >= 8) { const k = sr / sp; settle = { k: r2(clamp(1 + (k - 1) * Math.min(1, n / 12), 0.9, 1.6)), n, raw: r2(k) }; }
        } catch (e) {}
        const K = settle?.k || 1;
        // Storm timing: when the models said the snow would start (logged every 3 h by lock-cron, 6–48 h ahead) vs when
        // the snow plot actually started rising (a 0.5″ rise within 3 hours). The middle offset over 3+ storms becomes a
        // correction the app applies to "Arrives in…": storms here that keep coming 2 hours late get said 2 hours late.
        try { const preds = (await store("snowline-cache").get("start-preds", { type: "json" }).catch(() => null)) || [];
          const H = k => Date.parse(k + ":00:00Z"), K2 = ms => new Date(ms).toISOString().slice(0, 13), nowK = new Date().toLocaleString("sv-SE", { timeZone: "America/Los_Angeles" }).replace(" ", "T").slice(0, 13);
          const sm = k => { const v = [-1, 0, 1].map(d => plotRaw[K2(H(k) + d * 3600e3)]).filter(Number.isFinite).sort((a, b) => a - b); return v.length? v[Math.floor(v.length / 2)] : null; };
          const obsStart = s0 => { for (let h = -12; h <= 18; h++){ const k = K2(H(s0) + h * 3600e3), a = sm(k), b = sm(K2(H(k) + 3 * 3600e3)); if (a != null && b != null && b - a >= 0.5) return k; } return null; };
          const ev = {}; for (const p of preds) { const lead = (H(p.s) - H(p.t)) / 3600e3; if (lead < 6 || lead > 48 || H(p.s) > H(nowK) - 18 * 3600e3) continue;
            const o = obsStart(p.s); if (!o) continue; (ev[o] ||= []).push((H(o) - H(p.s)) / 3600e3); }
          const offs = Object.values(ev).map(v => v.sort((a, b) => a - b)[Math.floor(v.length / 2)]).sort((a, b) => a - b);
          if (offs.length >= 3) (resort ||= { name: "Mt. Bachelor" }).timing = { off: Math.max(-6, Math.min(6, Math.round(offs[Math.floor(offs.length / 2)]))), n: offs.length };
        } catch (e) {}
        if (settle) (resort ||= { name: "Mt. Bachelor" }).settle = settle;
        for (const d of pk) { if (pd[d] >= 1) { if (!c2 || minus(d, 1) !== c2.days.at(-1)) { c2 && pr.push(c2); c2 = { days: [] }; } c2.days.push(d); } else if (c2) { pr.push(c2); c2 = null; } }
        if (c2) { c2.ongoing = minus(today, 0) === c2.days.at(-1); pr.push(c2); }
        const stormsP = pr.map(x => { const got = x.days.reduce((a, d) => a + pd[d], 0); let s = 0, ok = !!rf;
            for (const d of x.days) { const v = rf?.[minus(d, 1)]?.[d]; if (!v) { ok = false; break; } s += v[0]; }
            return { start: x.days[0], end: x.days.at(-1), measured: r1(got), snowline: ok ? r1(s) : null, ongoing: !!x.ongoing }; })
          .filter(x => x.measured >= 2).reverse();
        const gp = stormsP.filter(x => x.snowline != null && !x.ongoing);
        // Learn from the plot itself (hourly, at the base where forecasts start): the same rule as the report fix, 3+ graded
        // storms, full weight at 6, never more than ±25%. When it exists it wins over the report fix.
        let plotFix = null; const gps = gp.filter(x => x.snowline > 0.5);
        if (gps.length >= 3) { const ratio = K * gps.reduce((a, x) => a + x.measured, 0) / gps.reduce((a, x) => a + x.snowline, 0);   // what fell, not what the depth rose
          plotFix = { fix: r2(clamp(1 + (ratio - 1) * Math.min(1, gps.length / 6), 0.75, 1.25)), storms: gps.length, ratio: r2(ratio) }; }
        if (plotFix) (resort ||= { name: "Mt. Bachelor" }).plotFix = plotFix;
        // Storm-type learning: which kinds of storms Snowline runs high or low on at the plot (warm or cold for the plot,
        // southwest or northwest flow), from the type saved with each morning's forecast. A type needs 5 graded snowy days;
        // full weight at 12, never more than ±40%. The forecasts graded here are saved before this correction, so it can't chase itself.
        try {
          const fp = (await sc.get("fc-plot:bachelor", { type: "json" })) || {}, by = {};
          for (const d of Object.keys(pd)) { const v = fp[minus(d, 1)]?.[d]; const t = v?.[3]; if (!v || !/^[wc]-(sw|nw|ot)$/.test(t || "")) continue;
            if (!(v[0] >= 1 || pd[d] >= 1)) continue; const b = (by[t] ||= { m: 0, f: 0, n: 0 }); b.m += pd[d] * K; b.f += v[0]; b.n++; }
          const fix = Object.fromEntries(Object.entries(by).filter(([, b]) => b.n >= 5 && b.f > 0.5).map(([t, b]) => [t, { f: r2(clamp(1 + (b.m / b.f - 1) * Math.min(1, b.n / 12), 0.6, 1.4)), n: b.n }]));
          if (Object.keys(fix).length) (resort ||= { name: "Mt. Bachelor" }).stormFix = fix;
          (resort ||= { name: "Mt. Bachelor" }).stormTypes = Object.fromEntries(Object.entries(by).map(([t, b]) => [t, b.n]));   // progress, for the accuracy page
        } catch (e) {}
        // Which models have been right AT the snow plot, on snow (not just water at a SNOTEL): after 10 graded mornings each,
        // the closer models get more say in tomorrow's blend. Ratio to the average miss, eased in until 20 days, held to 0.5–2x.
        try {
          const ml = await sc.get("fc-plot:bachelor:models", { type: "json" }), pac = new Date().toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
          const sk = Object.entries(modelSkill(ml || {}, plotRaw, pac, K)).filter(([, o]) => o.days >= 10 && o.snowy >= 3);
          if (sk.length >= 4) { const mean = sk.reduce((a, [, o]) => a + Math.max(0.2, o.err), 0) / sk.length;
            (resort ||= { name: "Mt. Bachelor" }).plotW = { n: Math.min(...sk.map(([, o]) => o.days)), w: Object.fromEntries(sk.map(([id, o]) => [id, r2(clamp(1 + (mean / Math.max(0.2, o.err) - 1) * Math.min(1, o.days / 20), 0.5, 2))])) }; }
        } catch (e) {}
        if (pk.length) (resort ||= { name: "Mt. Bachelor" }).plot = { days: pk.length, since: pk[0], storms: stormsP.slice(0, 6), daily: Object.fromEntries(pk.slice(-7).map(d => [d, pd[d]])),
          record: gp.length ? { storms: gp.length, within: gp.filter(x => Math.abs(x.snowline - x.measured) <= Math.max(2, 0.25 * x.measured)).length, avgErr: r1(gp.reduce((a, x) => a + Math.abs(x.snowline - x.measured), 0) / gp.length) } : null };
        // the season's storm log: every storm since Oct 1 at the plot (newest first), its biggest day, and the season's total
        if (resort?.plot) { const y = +today.slice(0, 4) - (+today.slice(5, 7) < 8 ? 1 : 0), s0 = `${y}-10-01`;
          const sd = pk.filter(d => d >= s0), big = sd.reduce((b, d) => pd[d] > (b ? pd[b] : 0) ? d : b, null);
          resort.plot.season = { since: s0, total: r1(sd.reduce((a, d) => a + pd[d], 0)), biggest: big ? { d: big, v: pd[big] } : null,
            storms: stormsP.filter(x => x.start >= s0).slice(0, 40) }; }
      } catch (e) {}
    }
    // Temperature: the models' day-before highs and lows vs the station's measured ones over the last 30 days. Shrunk toward
    // zero until there are plenty of days, capped at 4°C, so it only nudges. The app applies it near the station's height.
    let tFix = null;
    try {
      const t30 = daysAgo(31), to = await awdbData([st.id], ["TMAX", "TMIN"], "DAILY", t30, end), O = to[st.id] || {};
      const ob = k => Object.fromEntries((O[k] || []).filter(v => v.value != null && v.value > -60 && v.value < 120).map(v => [String(v.date).slice(0, 10), (v.value - 32) * 5 / 9]));
      const oHi = ob("TMAX"), oLo = ob("TMIN"), mods = results.map(([, f]) => f).filter(f => f?.tmax);
      const diff = (key, obs) => { const ds = Object.keys(obs).filter(d => d >= t30 && mods.filter(f => f[key][d] != null).length >= 3);
        if (ds.length < 10) return null; const e = ds.map(d => { const v = mods.map(f => f[key][d]).filter(x => x != null); return obs[d] - v.reduce((a, b) => a + b, 0) / v.length; });
        const mean = e.reduce((a, b) => a + b, 0) / e.length; return { fix: r1(clamp(mean * ds.length / (ds.length + 10), -4, 4)), n: ds.length }; };
      const hi = diff("tmax", oHi), lo = diff("tmin", oLo);
      if (hi || lo) tFix = { hi: hi?.fix ?? 0, lo: lo?.fix ?? 0, n: Math.min(hi?.n ?? 0, lo?.n ?? 0), elevFt: st.elevFt };
    } catch (e) {}
    const out = {
      tFix, status, basis, resort, station: { id: st.id, name: st.name, km: Math.round(st.km), elevFt: st.elevFt }, days: days.length, wetDays: wetUsed,
      scores: K.scores[1] || {}, scoresByLead: K.scores, weights: K.wLead[1] || {}, wLead: K.wLead, corr: K.corr, best: K.best[1] || null, bestByLead: K.best,
      storms: all.slice(0, 6), stormCount: all.length, record, slrFix, updated: new Date().toISOString(),
    };
    try { await s.setJSON(cacheKey, out); } catch (e) {}
    return json(out, { cache: 21600 });
  } catch (e) {
    return json({ status: "error", error: String(e.message || e) }, { cache: 600 });
  }
};
export const config = { path: "/api/verify" };
