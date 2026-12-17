#!/bin/bash
# Snowline end-to-end checks: mocked weather data, phone-size Chromium, every mode and tab.
# Usage: tests/e2e/run.sh   (set PW=/path/to/playwright/index.mjs if playwright isn't installed here)
set -u
cd "$(dirname "$0")"
[ -d node_modules/leaflet ] || npm i --prefix "$PWD" --no-save --no-package-lock --silent leaflet@1.9.4 chart.js@4.4.1 >/dev/null
ROOT="$(cd ../.. && pwd)/public"
curl -s -o /dev/null localhost:8822/ || (setsid nohup python3 -m http.server 8822 --directory "$ROOT" >/dev/null 2>&1 & sleep 1)
fail=0
for t in modes nav4 ux top big3 more; do r=$(timeout 240 node $t.mjs 2>&1 | grep -E '^errs' | tail -1); echo "$t: $r"; [ "$r" = "errs []" ] || fail=1; done
r=$(timeout 400 node sweep.mjs 2>&1 | grep -E 'NO ERRORS|ERR' | head -3); echo "sweep: $r"; [ "$r" = "NO ERRORS" ] || fail=1
r=$(cd ../.. && timeout 300 node tests/consistency.mjs 2>&1 | tail -1); echo "consistency: $r"; [ "$r" = "PASS" ] || fail=1
r=$(cd ../.. && node tests/physics.mjs 2>&1 | tail -1); echo "physics: $r"; [ "$r" = "PASS" ] || fail=1
r=$(cd ../.. && node tests/brief.mjs 2>&1 | tail -1); echo "brief: $r"; [ "$r" = "PASS" ] || fail=1
exit $fail
