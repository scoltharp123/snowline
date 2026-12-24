// Mt. Bachelor's published snow reports, saved day by day for grading (blob "snowline-score", key resort-bachelor).
import { store } from "./shared.mjs";
const KEEP_DAYS = 240;
export async function mergeBachelorLog(list) {
  if (!Array.isArray(list) || !list.length) return { added: 0 };
  const st = store("snowline-score"); let log = {}; try { log = (await st.get("resort-bachelor", { type: "json" })) || {}; } catch (e) {}
  let added = 0, changed = false;
  for (const x of list.slice(0, 60)) {
    if (String(x.location?.name || "") === "Nordic") continue;   // the resort's ("Primary") report only; the Nordic Center posts its own
    const d = String(x.date || "").slice(0, 10); if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) continue;
    fix24(x); const h24 = +(x.computed?.["24_hour"] ?? NaN), ov = +(x.overnight_amount ?? NaN), base = +(x.base_depth ?? NaN);
    if (!isFinite(h24) && !isFinite(ov)) continue;
    const v = { h24: isFinite(h24) ? h24 : null, overnight: isFinite(ov) ? ov : null, base: isFinite(base) ? base : null };
    if (!log[d]) added++;
    if (JSON.stringify(log[d]) !== JSON.stringify(v)) { log[d] = v; changed = true; }
  }
  if (!changed) return { added: 0, days: Object.keys(log).length };
  const cutoff = new Date(Date.now() - KEEP_DAYS * 864e5).toISOString().slice(0, 10);
  for (const k of Object.keys(log)) if (k < cutoff) delete log[k];
  await st.setJSON("resort-bachelor", log);
  return { added, days: Object.keys(log).length };
}

// A 24-hour total always includes the overnight one. Bachelor's feed sometimes posts the overnight amount before its
// computed 24-hour number catches up ("8″ overnight · 0″ 24 hr"): never let the smaller number stand.
export function fix24(x) {
  // physically impossible numbers (a typo or a feed glitch) are dropped rather than shown: no 24-hour total over 40″,
  // no negative snow, no base over 400″. The other sources (snow plot, pillow) carry the morning instead.
  try { const bad = v => v !== "" && v != null && (!Number.isFinite(+v) || +v < 0 || +v > 40);
    if (bad(x?.overnight_amount)) x.overnight_amount = null; if (x?.computed && bad(x.computed["24_hour"])) x.computed = { ...x.computed, "24_hour": null };
    if (x?.computed && ["48_hour", "7_day"].some(k => +x.computed[k] > 120 || +x.computed[k] < 0)) x.computed = { ...x.computed, "48_hour": null, "7_day": null };
    const bd = +(x?.base_depth ?? x?.computed?.base); if (Number.isFinite(bd) && (bd < 0 || bd > 400)) { if ("base_depth" in x) x.base_depth = null; if (x.computed) x.computed = { ...x.computed, base: null }; }
  } catch (e) {}
  try { const ov = +x?.overnight_amount, h = +x?.computed?.["24_hour"];
    if (x && x.overnight_amount !== "" && x.overnight_amount != null && Number.isFinite(ov) && (!Number.isFinite(h) || h < ov)) x.computed = { ...(x.computed || {}), "24_hour": ov };
  } catch (e) {} return x; }
