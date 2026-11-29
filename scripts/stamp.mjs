// Stamps index.html with a fingerprint of app.js (and sw.js with the same), so phones fetch the new code exactly
// when it changes and can keep a pre-compiled copy otherwise.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const v = createHash("sha256").update(readFileSync("public/app.js")).update(readFileSync("public/fx.js")).digest("hex").slice(0, 10);   // either file changing gives a new version
for (const f of ["public/index.html", "public/sw.js"]) writeFileSync(f, readFileSync(f, "utf8").replaceAll("__APPV__", v));
console.log("stamped app.js", v);
