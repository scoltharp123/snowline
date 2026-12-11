// Each weather model's own snow forecast for Mt. Bachelor's snow plot (West Village, 6,300 ft), saved once each morning so
// the scoreboard can grade every model on SNOW at the plot, not only on melted precipitation at a distant SNOTEL. Graded the
// same way as Snowline's and the NWS's: the first forecast of each day, per 6am–6am Pacific day.
// Snow comes from the same physics as the app (public/app.js snowAt); tests/physics.mjs checks the two agree.
import { store } from "./shared.mjs";

const PT = { lat: 43.9792, lon: -121.6886, elev: 1920 };            // the snow plot, metres
export const PLOT_MODELS = { ecmwf: "ecmwf_ifs025", aifs: "ecmwf_aifs025_single", gfs: "gfs_seamless", hrrr: "ncep_hrrr_conus",
  nbm: "ncep_nbm_conus", gem: "gem_seamless", icon: "icon_seamless", ukmo: "ukmo_seamless", jma: "jma_seamless" };
const tz = "America/Los_Angeles", LAPSE = 0.0065;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), isNum = v => typeof v === "number" && isFinite(v);
const pacDay = ms => new Date(ms).toLocaleDateString("en-CA", { timeZone: tz });
const addDays = (d, n) => new Date(Date.parse(d + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);

// --- same physics as the app ---
export function slr(Te){ const s = Te > -2 ? 12 + 2*(-2 - Te) : 12 + (-2 - Te); return clamp(s, 4, 22); }
export function snowFrac(Te, FL, e){ const fT = clamp((3.5 - Te)/2.5, 0, 1); if(!isNum(FL)) return fT; const fL = clamp((e - (FL - 450))/300, 0, 1); return Math.min(fT, fL); }
export function snowAt(P, Tref, FLmodel, ref, e){
  if(!isNum(P) || !isNum(Tref)) return null; P = Math.max(0, P);
  const Te = Tref + LAPSE*(ref - e), FL = (isNum(FLmodel) && FLmodel > 0) ? FLmodel : ref + Tref/LAPSE, f = snowFrac(Te, FL, e), r = slr(Te);
  return { snow: (P/25.4)*r*f, Te, slr: r, frac: f, sl: Math.max(0, FL - 300) };
}

// snow per 6am–6am Pacific day for one model's hourly series (local times from Open-Meteo), only for full days
export function modelDays(time, P, T, FL) {
  const days = {};
  time.forEach((t, i) => { const v = snowAt(P[i], T[i], FL?.[i], PT.elev, PT.elev); if(!v) return;
    const h = +t.slice(11, 13), d = h >= 6 ? t.slice(0, 10) : addDays(t.slice(0, 10), -1); (days[d] ||= { s: 0, n: 0 }); days[d].s += v.snow; days[d].n++; });
  const out = {}; for (const [d, o] of Object.entries(days)) if (o.n >= 24) out[d] = Math.round(o.s * 10) / 10;
  return out;
}

export async function logModelSnow() {
  const st = store("snowline-score"), key = "fc-plot:bachelor:models", today = pacDay(Date.now());
  let all = {}; try { all = (await st.get(key, { type: "json" })) || {}; } catch (e) {}
  if (all[today]) return 0;                                             // first forecast of the day is the one we grade
  const u = `https://api.open-meteo.com/v1/forecast?latitude=${PT.lat}&longitude=${PT.lon}&elevation=${PT.elev}&hourly=precipitation,temperature_2m,freezing_level_height&models=${Object.values(PLOT_MODELS).join(",")}&timezone=${encodeURIComponent(tz)}&forecast_days=5`;
  const r = await fetch(u, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error("Open-Meteo " + r.status);
  const j = await r.json(), H = j.hourly || {}, day = {};
  for (const [id, m] of Object.entries(PLOT_MODELS)) {
    const P = H[`precipitation_${m}`], T = H[`temperature_2m_${m}`], FL = H[`freezing_level_height_${m}`];
    if (!P || !T || P.every(v => v == null)) continue;                 // model not available for this run: skipped, never filled in
    const d = modelDays(H.time, P, T, FL);
    for (let i = 1; i <= 3; i++) { const k = addDays(today, i); if (d[k] != null) (day[k] ||= {})[id] = d[k]; }
  }
  if (!Object.keys(day).length) return 0;
  all[today] = day;
  const cutoff = addDays(today, -200); for (const k of Object.keys(all)) if (k < cutoff) delete all[k];
  await st.setJSON(key, all); return Object.keys(day).length;
}
