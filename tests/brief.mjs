// Run: node tests/brief.mjs. Checks the morning brief's Nordic cues and best bet on made-up hours, including the cases that
// must stay quiet.
import { nordicCue, bestBet } from "../netlify/lib/push.mjs";
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
const temp = c => `${Math.round(c * 9 / 5 + 32)}°`, today = "2026-12-12", yday = "2026-12-11";
const hours = (fn) => { const hr = []; for (const d of [yday, today]) for (let h = 0; h < 24; h++) { const v = fn(d, h); hr.push({ t: `${d}T${String(h).padStart(2, "0")}:00`, c: v.c, r: v.r || 0 }); } return { today, hr }; };
// thaw yesterday afternoon, hard freeze overnight, stays cold: worth a nudge (weather only, no surface words)
{ const q = nordicCue(hours((d, h) => ({ c: d === yday ? (h >= 11 && h <= 16 ? 3 : -2) : (h <= 9 ? -6 : -1) })), temp); ok(q && /refroze after/.test(q.text) && !/firm|fast|soft/.test(q.text) && q.matters, "refreeze after thaw: " + JSON.stringify(q)); }
// warm night: mentioned but not a nudge by itself
{ const q = nordicCue(hours(() => ({ c: 2 })), temp); ok(q && /no refreeze/.test(q.text) && !q.matters, "no refreeze: " + JSON.stringify(q)); }
// rain at the trailhead from 1pm: worth a nudge
{ const q = nordicCue(hours((d, h) => ({ c: 1, r: d === today && h >= 13 ? 1.2 : 0 })), temp); ok(q && /rain at the trailhead from 1pm/.test(q.text) && q.matters, "rain: " + JSON.stringify(q)); }
// cold and dry, no thaw yesterday: nothing worth saying
{ const q = nordicCue(hours(() => ({ c: -8 })), temp); ok(q === null, "cold steady day should say nothing: " + JSON.stringify(q)); }
// too little data: nothing
ok(nordicCue({ today, hr: [] }, temp) === null, "empty hours");
// best bet: needs two scored spots for today and a clear gap
const now = Date.now(), fc = (sc, d = today) => ({ t: now, call: { d, sc, lab: "Fast", from: 9, to: 12 } });
ok(bestBet({ fc: { A: fc(8.4), B: fc(6.0) } }, today)?.name === "A", "best bet picks the clear winner");
ok(bestBet({ fc: { A: fc(7.0), B: fc(6.8) } }, today) === null, "a near tie names nobody");
ok(bestBet({ fc: { A: fc(8.4) } }, today) === null, "one spot is not a comparison");
ok(bestBet({ fc: { A: fc(8.4, yday), B: fc(5) } }, today) === null, "yesterday's score is never used for today");
if (fails.length) { console.log(fails.join("\n")); console.log("FAIL " + fails.length); process.exit(1); }
console.log("PASS");
