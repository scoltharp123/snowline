// Shrinks app.js and fx.js at deploy time. Top-level names are never renamed in a plain script, so fx.js and the
// page's inline handlers still find app.js functions by name; only local names shrink. The repo keeps the readable source; only the deployed copy is
// minified. If esbuild is missing or anything fails, the readable file ships unchanged.
import { readFileSync, writeFileSync } from "node:fs";
let esbuild; try { esbuild = await import("esbuild"); } catch (e) { console.log("minify: esbuild not installed, skipping"); process.exit(0); }
for (const f of ["public/app.js", "public/fx.js", "public/more.js"]) {
  try {
    const src = readFileSync(f, "utf8");
    const out = await esbuild.transform(src, { loader: "js", minifyWhitespace: true, minifySyntax: true, minifyIdentifiers: true, legalComments: "none", target: "es2022" });
    new Function(out.code);                                   // parses, or we keep the original
    writeFileSync(f, out.code);
    console.log(`minify: ${f} ${Math.round(src.length / 1024)} KB → ${Math.round(out.code.length / 1024)} KB`);
  } catch (e) { console.log(`minify: ${f} left as is (${e.message.split("\n")[0]})`); }
}
