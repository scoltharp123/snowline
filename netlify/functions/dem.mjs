// GET /api/dem/{z}/{x}/{y}.png → a high-detail elevation tile for close zooms (15–16), from the USGS 3D Elevation Program
// (3DEP, public domain; 1 m lidar where it has been flown, coarser elsewhere). Encoded like the "terrarium" tiles the app
// already reads (height = R*256 + G + B/256 − 32768 m), so the slope and aspect layers just get sharper.
// Tiles never change, so the CDN keeps each one for a year: USGS is asked once per tile, ever.
// Anything wrong (USGS down, odd data) → 404, and the app falls back to the standard 10 m tiles.
import zlib from "node:zlib";

const SRV = "https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage";
const R = 20037508.342789244;
const crcT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(type, data) { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, c]); }
export function terrariumPNG(H, w, h) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; for (let x = 0; x < w; x++) { const v = H[y * w + x] + 32768, o = y * (w * 3 + 1) + 1 + x * 3;
    raw[o] = Math.floor(v / 256); raw[o + 1] = Math.floor(v) % 256; raw[o + 2] = Math.floor((v - Math.floor(v)) * 256); } }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;   // 8-bit RGB
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ih), chunk("IDAT", zlib.deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}
// raw float32 grid → heights; check it is real terrain (USGS sends no-data as huge negatives), try the other byte order if not
export function readHeights(buf, n) {
  if (buf.length < n * 4) return null;
  const ok = H => { let good = 0; for (let i = 0; i < n; i += 97) if (H[i] > -500 && H[i] < 9000 && (H[i] === 0 || Math.abs(H[i]) > 1e-3)) good++; return good / Math.ceil(n / 97) > 0.95; };
  for (const le of [true, false]) { const H = new Float32Array(n), dv = new DataView(buf.buffer, buf.byteOffset, n * 4); for (let i = 0; i < n; i++) H[i] = dv.getFloat32(i * 4, le); if (ok(H)) return H; }
  return null;
}
export default async (req) => {
  const m = new URL(req.url).pathname.match(/\/api\/dem\/(\d+)\/(\d+)\/(\d+)\.png$/);
  if (!m) return new Response("not found", { status: 404 });
  const z = +m[1], x = +m[2], y = +m[3], n = 2 ** z;
  if (z < 15 || z > 16 || x >= n || y >= n) return new Response("not found", { status: 404 });
  const span = 2 * R / n, x0 = -R + x * span, y1 = R - y * span;
  const q = new URLSearchParams({ bbox: [x0, y1 - span, x0 + span, y1].join(","), bboxSR: "3857", imageSR: "3857", size: "256,256", format: "bsq", pixelType: "F32", noData: "-99999", interpolation: "RSP_BilinearInterpolation", f: "image" });
  try {
    const r = await fetch(`${SRV}?${q}`, { headers: { "User-Agent": "Snowline (snowline-forecast.netlify.app)" }, signal: AbortSignal.timeout(9000) });
    if (!r.ok) throw new Error("USGS " + r.status);
    const H = readHeights(Buffer.from(await r.arrayBuffer()), 65536); if (!H) throw new Error("not terrain");
    return new Response(terrariumPNG(H, 256, 256), { headers: { "content-type": "image/png", "access-control-allow-origin": "*",
      "cache-control": "public, max-age=31536000, immutable", "netlify-cdn-cache-control": "public, durable, max-age=31536000, immutable" } });
  } catch (e) {
    return new Response("unavailable", { status: 404, headers: { "cache-control": "public, max-age=600", "netlify-cdn-cache-control": "public, durable, max-age=3600" } });
  }
};
export const config = { path: "/api/dem/*" };
