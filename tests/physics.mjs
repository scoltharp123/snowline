// Run: node tests/physics.mjs. Unit checks of Snowline's snow physics on normal and extreme inputs, using the real
// functions pulled from public/app.js. Fails if any output is impossible or misleading.
import fs from "fs";
const src = fs.readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
const grab = name => { const i = src.indexOf(`function ${name}(`); if(i < 0) throw new Error("missing " + name); let d = 0, j = src.indexOf("{", i);
  for(; j < src.length; j++){ if(src[j] === "{") d++; else if(src[j] === "}" && --d === 0) break; } return src.slice(i, j + 1); };
const code = `const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), isNum=v=>typeof v==="number"&&isFinite(v); const LAPSE=0.0065;
${grab("slr")}\n${grab("snowFrac")}\n${grab("snowAt")}\nreturn {slr, snowFrac, snowAt};`;
const { slr, snowAt } = new Function(code)();
const fails = []; const ok = (cond, msg) => { if(!cond) fails.push(msg); };
// snow-to-liquid ratio stays within physical bounds at any temperature
for(let t = -45; t <= 15; t += 0.5){ const r = slr(t); ok(r >= 4 && r <= 22, `slr(${t})=${r} out of 4–22`); }
// heavy snow: 25 mm water at -8 °C is real snow, between 10 and 25 inches
{ const v = snowAt(25, -8, 1200, 1900, 1920); ok(v.snow > 10 && v.snow < 25, `heavy snow ${v.snow}`); ok(v.frac === 1, "heavy snow should be all snow"); }
// rain at Base, snow at Top in the same hour
{ const b = snowAt(5, 4.5, 2600, 1900, 1920), t = snowAt(5, 4.5, 2600, 1900, 2760); ok(b.frac < 0.05, `base should be rain, frac ${b.frac}`); ok(t.frac > 0.8, `top should be snow, frac ${t.frac}`); }
// extreme cold, missing freezing level: snow level never below zero
{ const v = snowAt(2, -35, null, 1900, 1920); ok(v.sl >= 0, `snow level ${v.sl}`); ok(v.snow >= 0, "negative snow"); }
{ const v = snowAt(2, -25, 0, 1900, 1920); ok(v.sl >= 0, `snow level with FL 0: ${v.sl}`); }
// bad inputs
ok(snowAt(-1, -5, 2000, 1900, 1920).snow >= 0, "negative precipitation gives negative snow");
ok(snowAt(NaN, -5, 2000, 1900, 1920) === null, "NaN precipitation should give no answer");
ok(snowAt(5, NaN, 2000, 1900, 1920) === null, "NaN temperature should give no answer");
ok(snowAt(0, -5, 2000, 1900, 1920).snow === 0, "dry hour should give zero snow");
// warm layer aloft: surface below freezing, freezing level far above → flagged, not called snow
{ const v = snowAt(4, -1, 2600, 1900, 1920); ok(v.frz === true, "freezing rain possibility not flagged"); ok(v.frac < 0.5, "should not be called snow"); }
// ordinary snow is never flagged as freezing rain
ok(snowAt(4, -6, 1200, 1900, 1920).frz === false, "plain snow flagged as freezing rain");
ok(snowAt(4, 4, 2600, 1900, 1920).frz === false, "plain rain flagged as freezing rain");
// a rapidly rising freezing level only ever lowers the snow share
{ let last = 1; for(let fl = 1000; fl <= 3500; fl += 250){ const v = snowAt(5, -3, fl, 1900, 1920); ok(v.frac <= last + 1e-9, `snow share rose as freezing level rose (${fl})`); last = v.frac; } }
// the server copy used to grade every model at the snow plot must match the app's physics exactly
{ const lib = await import("../netlify/lib/modelsnow.mjs");
  for(const [P, T, FL, ref, e] of [[2,-6,1500,1900,1920],[5,1,2400,1900,2760],[10,-20,null,1900,1920],[3,0.5,2100,1920,1920],[-1,-3,1800,1900,1900]]){
    const a = snowAt(P, T, FL, ref, e), b = lib.snowAt(P, T, FL, ref, e); ok(Math.abs(a.snow - b.snow) < 1e-9 && a.sl === b.sl && a.slr === b.slr, `server physics differs for ${[P,T,FL,ref,e]}`); } }
if(fails.length){ console.log(fails.join("\n")); console.log("FAIL " + fails.length); process.exit(1); }
console.log("PASS");
