// /nordic, /meissner, /bachelor, /elk-lake: the app, with that spot's own title and link preview.
// Text messages and social apps read the page title and og: tags without running the app, so a plain redirect
// to "/" made every shared link look the same. Here the page is the same app; only the head changes, and a
// tiny script puts the spot in the address so the app opens on it. The preview text comes from the snapshot
// the app already saves for the home-screen widget (/api/widget): no new weather calls.
// Nordic spots lead with what a skier decides on in the morning (glide wax band, best window), then snow.
// Everything here is a forecast estimate, worded like the app; no safety or avalanche statements.

const SPOTS = {
  "/bachelor": { name: "Mt. Bachelor, OR", short: "Mt. Bachelor", nordic: false },
  "/nordic":   { name: "Mt. Bachelor Nordic Center, OR", short: "Bachelor Nordic", nordic: true },
  "/meissner": { name: "Meissner Nordic (Bend), OR", short: "Meissner", nordic: true },
  "/elk-lake": { name: "Elk Lake Resort (Nordic), OR", short: "Elk Lake", nordic: true },
};
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const inch = v => `${Math.round(v)}″`;
const todayPT = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });

function describe(sp, snap) {
  if (!snap || snap.d !== todayPT() || Date.now() - (snap.at || 0) > 12 * 3600e3) return null;
  const v = Array.isArray(snap.v) ? snap.v : [0, 0, 0], tot = v.reduce((a, b) => a + (+b || 0), 0);
  const snow = tot >= 0.5 ? `${inch(tot)} next 3 days` : "dry next 3 days";
  const storm = snap.storm ? `storm ${String(snap.storm).replace(/"/g, "″")}` : "";
  const parts = sp.nordic
    ? [snap.wax ? `Glide wax: ${snap.wax}` : "", snap.win ? `likely best ${snap.win} today` : "", storm || snow]
    : [storm || snow, v[0] >= 0.5 ? `${inch(v[0])} today` : ""];
  const t = parts.filter(Boolean).join(" · "); return t[0].toUpperCase() + t.slice(1) + " · forecast estimates";
}

export default async (req, context) => {
  const url = new URL(req.url), sp = SPOTS[url.pathname.replace(/\/$/, "")];
  if (!sp) return context.next();
  const target = `/?s=${encodeURIComponent(sp.name)}`;
  let html;
  try {
    const r = await fetch(new URL("/index.html", url.origin), { headers: { "x-snowline-edge": "1" } });
    if (!r.ok) throw new Error("index " + r.status);
    html = await r.text();
  } catch (e) { return Response.redirect(new URL(target, url.origin).toString(), 302); }

  let snap = null;
  try {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 1500);
    const r = await fetch(new URL(`/api/widget?s=${encodeURIComponent(sp.name)}`, url.origin), { signal: ctl.signal });
    clearTimeout(t); if (r.ok) snap = await r.json();
  } catch (e) {}

  const title = `${sp.short} snow forecast · Snowline`;
  const desc = describe(sp, snap) || (sp.nordic
    ? `Free Nordic forecast for ${sp.short}: glide wax, likely best window, grooming and snow by the day.`
    : `Free snow forecast for ${sp.short}: snow by elevation, the resort report and the week ahead.`);
  const canon = `${url.origin}${url.pathname}`;
  const set = (h, re, val) => re.test(h) ? h.replace(re, val) : h;
  html = set(html, /<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  html = set(html, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(title)}">`);
  html = set(html, /<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(desc)}">`);
  html = set(html, /<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${esc(canon)}">`);
  html = set(html, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(desc)}">`);
  // open the app on this spot: put it in the address before the app reads it
  html = html.replace(/<head>/i, `<head><script>try{history.replaceState(null,"",${JSON.stringify(target)})}catch(e){location.replace(${JSON.stringify(target)})}</script>`);
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=0, must-revalidate", "netlify-cdn-cache-control": "public, max-age=300, stale-while-revalidate=600" } });
};
