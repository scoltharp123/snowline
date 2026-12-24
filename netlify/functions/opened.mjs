// GET /api/opened?k=<alert kind> → one tap on an alert, written down (no id, no person: just the kind and the day).
// With the send log, it shows which kinds of alerts people actually open, so the ones nobody wants can be cut or reworked.
// GET /api/opened?stats=1 → the last 7 days (the send log keeps 8): sent and opened per kind.
import { json, store } from "../lib/shared.mjs";
export default async (req) => {
  const q = new URL(req.url).searchParams;
  if (q.get("stats")) {
    const since = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10), out = {};
    for (const [name, field] of [["snowline-sendlog", "sent"], ["snowline-openlog", "opened"]]) {
      try { const { blobs } = await store(name).list(); for (const b of blobs) { if (b.key.slice(0, 10) < since) continue; const r = await store(name).get(b.key, { type: "json" }).catch(() => null);
        if (!r || (field === "sent" && r.res !== "ok")) continue; const k = r.kind || "alert"; (out[k] ||= { sent: 0, opened: 0 })[field]++; } } catch (e) {}
    }
    for (const v of Object.values(out)) v.rate = v.sent ? Math.round(100 * v.opened / v.sent) : null;
    return json({ since, kinds: out }, { cache: 600 });
  }
  const k = String(q.get("k") || "alert").replace(/-\d{4}-\d{2}-\d{2}.*$/, "").replace(/[^a-z0-9-]/gi, "").slice(0, 30) || "alert";
  try { const d = new Date().toISOString().slice(0, 10); await store("snowline-openlog").setJSON(`${d}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, { kind: k }); } catch (e) {}
  return json({ ok: true }, { cache: 0 });
};
export const config = { path: "/api/opened" };
