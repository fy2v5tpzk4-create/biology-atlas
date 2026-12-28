#!/bin/sh
# From a clean checkout with Node dependencies and browser engines installed.
set -eu
run() {
  printf '\n$ %s\n' "$*"
  "$@"
  printf 'PASS %s\n' "$*"
}
run node --test --test-isolation=none tests/*.js
run npm run build
run npm run smoke
run env ENGINE=webkit node smoke.js
run env ENGINE=firefox node smoke.js
run npm run tutorial
run env ENGINE=webkit node tutorial-smoke.js
run npm run blind
run env ENGINE=webkit node blind-smoke.js
run npm run acceptance
run env ENGINE=webkit node cache-smoke.js
run node observation-smoke.js
run env ENGINE=webkit node observation-smoke.js
run env ENGINE=firefox node observation-smoke.js
run node scripts/stress.js
run node graduation-smoke.js
run env ENGINE=webkit node graduation-smoke.js
run env ENGINE=firefox node graduation-smoke.js
