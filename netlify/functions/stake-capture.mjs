// Scheduled every 30 minutes: save Mt. Bachelor's snow stake camera and the Clearing Rock patio camera, keep the last 30 hours
// of each. The app plays them back as 24-hour time-lapses (/api/stake, /api/stake?cam=rock).
import { getStore } from "@netlify/blobs";
const CAMS = [{ prefix: "img-", url: "https://api.mtbachelor.com/api/v1/cams/mtn/14" }, { prefix: "rock-", url: "https://api.mtbachelor.com/api/v1/cams/mtn/2" }];
export default async () => {
  const s = getStore({ name: "snowline-stake" });
  for (const cam of CAMS) {
    try {
      const r = await fetch(cam.url + "?t=" + Date.now(), { headers: { "User-Agent": "Snowline (snowline-forecast.netlify.app)" }, signal: AbortSignal.timeout(20000) });
      const type = r.headers.get("content-type") || "";
      if (r.ok && type.startsWith("image/")) {
        const buf = await r.arrayBuffer();
        if (buf.byteLength > 5000) await s.set(cam.prefix + Date.now(), buf, { metadata: { type, at: Date.now() } });
      }
    } catch (e) { console.log("stake-capture", cam.prefix, e.message); }
    try { const { blobs } = await s.list({ prefix: cam.prefix }); const cut = Date.now() - 30 * 3600e3; for (const b of blobs) if (+b.key.slice(cam.prefix.length) < cut) await s.delete(b.key); } catch (e) {}
  }
};
export const config = { schedule: "*/30 * * * *" };
