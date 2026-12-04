#!/usr/bin/env bash
# test-launch-all.sh: launch-all.sh accepts the stage1 arm and the cc pin row,
# and still refuses an arm or a pin row it does not know before launching
# anything. A stub launcher (LAUNCHER) writes each row's log, so no session
# starts.
set -u
E="$(cd "$(dirname "$0")" && pwd)"
T=$(mktemp -d) || exit 2
trap 'rm -rf "$T"' EXIT
FAILURES=0
pass() { echo "  [PASS] $1"; }
fail() { echo "  [FAIL] $1"; FAILURES=$((FAILURES + 1)); }

printf '%s\n' '#!/usr/bin/env bash' 'printf "DONE %s %s %s\n" "$1" "$2" "$4" > "$LOGS/$1-$2-$4.log"' > "$T/stub"
row() { local IFS=$'\t'; printf '%s' "$*"; }
PINS=("$(row harness abc)" "$(row control c0)" "$(row treatment t0)" "$(row stage1 s0)" "$(row model m)" "$(row cc 2.1.333)")

# launch <rows...>: writes the pin rows and the given rows as the manifest,
# runs launch-all.sh with one slot, and sets RC.
launch() {
  rm -rf "$T/logs"; mkdir -p "$T/logs"
  printf '%s\n' "${PINS[@]}" "$@" > "$T/manifest.tsv"
  LOGS="$T/logs" LAUNCHER="$T/stub" bash "$E/launch-all.sh" "$T/manifest.tsv" 1 > "$T/out" 2>&1
  RC=$?
}

launch "$(row stage1 b1 1 p1 default)" "$(row treatment b1 1 p1 default)"
if [ "$RC" -eq 0 ] && [ -f "$T/logs/stage1-b1-p1.log" ] && [ -f "$T/logs/treatment-b1-p1.log" ]; then
  pass "a stage1 row and a cc pin row are accepted and launched"
else
  fail "stage1 and cc (rc=$RC: $(cat "$T/out"))"
fi

launch "$(row stage2 b1 1 p1 default)"
if [ "$RC" -eq 1 ] && grep -q "malformed arm 'stage2'" "$T/out" && [ -z "$(ls "$T/logs")" ]; then
  pass "an unknown arm is refused before anything launches"
else
  fail "unknown arm (rc=$RC: $(cat "$T/out"))"
fi

launch "$(row ccc x)" "$(row treatment b1 1 p1 default)"
if [ "$RC" -eq 1 ] && grep -q "malformed row 'ccc" "$T/out" && [ -z "$(ls "$T/logs")" ]; then
  pass "an unknown pin row is refused before anything launches"
else
  fail "unknown pin row (rc=$RC: $(cat "$T/out"))"
fi

launch "$(row treatment b1 2 p1 default)"
if [ "$RC" -eq 1 ] && grep -q "repeat '2' in row treatment b1 p1" "$T/out" && [ -z "$(ls "$T/logs")" ]; then
  pass "a repeat other than 1 is refused before anything launches"
else
  fail "repeat 2 (rc=$RC: $(cat "$T/out"))"
fi

echo
[ "$FAILURES" -eq 0 ] && { echo "STATUS: PASSED"; exit 0; } || { echo "STATUS: FAILED ($FAILURES)"; exit 1; }
