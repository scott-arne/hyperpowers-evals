#!/usr/bin/env bash
# test-measure-launch.sh: measure-launch.sh takes its Claude Code pin from the
# manifest's cc row. A manifest without one is refused, and so is a host
# claude whose version differs from it; a matching version passes the check
# and stops later, at the arm's root. None of these leaves a log. A stub
# claude on PATH and LOGS in a scratch directory keep anything from
# launching and the real logs/ untouched. The proxy values are dummies: the
# script only checks that they are set.
set -u
E="$(cd "$(dirname "$0")" && pwd)"
T=$(mktemp -d) || exit 2
trap 'rm -rf "$T"' EXIT
FAILURES=0
pass() { echo "  [PASS] $1"; }
fail() { echo "  [FAIL] $1"; FAILURES=$((FAILURES + 1)); }

mkdir -p "$T/bin" "$T/logs"
printf '%s\n' '#!/usr/bin/env bash' 'echo "9.9.9 (Claude Code)"' > "$T/bin/claude"
chmod +x "$T/bin/claude"

# launch <arm> <pin rows...>: writes the manifest, runs one row of <arm>,
# and sets RC.
launch() {
  local arm=$1; shift
  rm -f "$T/logs/"*
  printf '%s\n' "$@" > "$T/manifest.tsv"
  MANIFEST="$T/manifest.tsv" LOGS="$T/logs" PATH="$T/bin:$PATH" \
    HTTP_PROXY=dummy HTTPS_PROXY=dummy NO_PROXY=dummy \
    ANTHROPIC_MODEL=m GAUNTLET_AGENT_MODEL=claude-opus-5-5 \
    bash "$E/logs/measure-launch.sh" "$arm" s 1 p1 default > "$T/out" 2>&1
  RC=$?
}
H=$(printf 'harness\tabc'); S1=$(printf 'stage1\tdef'); M=$(printf 'model\tm')

launch stage1 "$H" "$S1" "$M"
if [ "$RC" -eq 1 ] && grep -q "manifest.tsv has no cc row" "$T/out" && [ -z "$(ls "$T/logs")" ]; then
  pass "a manifest without a cc row is refused"
else
  fail "no cc row (rc=$RC: $(cat "$T/out"))"
fi

launch stage1 "$H" "$S1" "$M" "$(printf 'cc\t2.1.333')"
if [ "$RC" -eq 1 ] && grep -q "claude --version is '9.9.9 (Claude Code)', the manifest pins 2.1.333" "$T/out" && [ -z "$(ls "$T/logs")" ]; then
  pass "a host claude other than the manifest's cc pin is refused"
else
  fail "cc mismatch (rc=$RC: $(cat "$T/out"))"
fi

launch stage1 "$H" "$S1" "$M" "$(printf 'cc\t9.9.9')"
if [ "$RC" -eq 1 ] && grep -q "stage1 root is not at def" "$T/out" && [ -z "$(ls "$T/logs")" ]; then
  pass "a matching cc pin passes the version check and stops at the stage1 root"
else
  fail "cc match (rc=$RC: $(cat "$T/out"))"
fi

launch stage2 "$H" "$S1" "$M" "$(printf 'cc\t9.9.9')"
if [ "$RC" -eq 2 ] && grep -q "arm must be control, treatment or stage1" "$T/out"; then
  pass "an unknown arm is refused"
else
  fail "unknown arm (rc=$RC: $(cat "$T/out"))"
fi

echo
[ "$FAILURES" -eq 0 ] && { echo "STATUS: PASSED"; exit 0; } || { echo "STATUS: FAILED ($FAILURES)"; exit 1; }
