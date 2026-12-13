// GET /api/drive?spot=<name> → the road from Bend to the spot as an elevation profile.
// Route geometry: OSRM (OpenStreetMap roads). Elevation: Open-Meteo's elevation API (Copernicus 90 m DEM).
// Both are fetched once per spot and kept in Netlify Blobs, so after the first visit this costs nothing.
import { json, store, km } from "../lib/shared.mjs";

const FROM = { name: "Bend", lat: 44.0582, lon: -121.3153 };
const TO = {
  "Mt. Bachelor, OR": { name: "West Village", lat: 43.9895, lon: -121.677 },
  "Mt. Bachelor Nordic Center, OR": { name: "West Village", lat: 43.9895, lon: -121.677 },
  "Meissner Nordic (Bend), OR": { name: "Meissner Sno-Park", lat: 43.9843, lon: -121.5269 },
};
const V = "drive:v1:";

async function get(u) {
  const r = await fetch(u, { headers: { "User-Agent": "Snowline (snowline-forecast.netlify.app)" }, signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error(u.split("?")[0] + " " + r.status);
  return r.json();
}

export async function build(to) {
  const R = await get(`https://router.project-osrm.org/route/v1/driving/${FROM.lon},${FROM.lat};${to.lon},${to.lat}?overview=full&geometries=geojson`);
  const line = R.routes?.[0]?.geometry?.coordinates;
  if (!line || line.length < 2) throw new Error("no route");
  // cumulative distance, then ~90 evenly spaced samples
  const cum = [0];
  for (let i = 1; i < line.length; i++) cum.push(cum[i - 1] + km(line[i - 1][1], line[i - 1][0], line[i][1], line[i][0]));
  const total = cum.at(-1), N = 90, pts = [];
  for (let k = 0, j = 0; k < N; k++) {
    const d = total * k / (N - 1);
    while (j < cum.length - 2 && cum[j + 1] < d) j++;
    const f = cum[j + 1] > cum[j] ? (d - cum[j]) / (cum[j + 1] - cum[j]) : 0;
    pts.push([d, line[j][1] + (line[j + 1][1] - line[j][1]) * f, line[j][0] + (line[j + 1][0] - line[j][0]) * f]);
  }
  const E = await get(`https://api.open-meteo.com/v1/elevation?latitude=${pts.map(p => p[1].toFixed(5)).join(",")}&longitude=${pts.map(p => p[2].toFixed(5)).join(",")}`);
  const el = E.elevation;
  if (!Array.isArray(el) || el.length !== N || el.some(v => !Number.isFinite(v))) throw new Error("no elevation");
  // light 3-point median: a 90 m DEM cell next to a road cut can jump; the road itself doesn't
  const sm = el.map((v, i) => [el[i - 1] ?? v, v, el[i + 1] ?? v].sort((a, b) => a - b)[1]);
  return { from: FROM.name, to: to.name, km: Math.round(total * 10) / 10,
    pts: pts.map((p, i) => [Math.round(p[0] * 100) / 100, Math.round(sm[i]), Math.round(p[1] * 1e5) / 1e5, Math.round(p[2] * 1e5) / 1e5]) };
}

export default async (req) => {
  const spot = new URL(req.url).searchParams.get("spot") || "", to = TO[spot];
  if (!to) return json({ spot, none: true }, { cache: 86400 });
  const s = store("snowline-cache"), key = V + to.name;
  try {
    let d = await s.get(key, { type: "json" }).catch(() => null);
    if (!d) { d = await build(to); await s.setJSON(key, d).catch(() => {}); }
    return json({ spot, ...d }, { cache: 86400 });
  } catch (e) {
    return json({ spot, error: String(e.message || e) }, { cache: 600 });
  }
};
export const config = { path: "/api/drive" };
