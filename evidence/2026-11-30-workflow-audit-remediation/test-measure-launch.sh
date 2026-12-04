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

# EVALS_ROOT moves the evals clone the launcher reads: with MANIFEST and LOGS
# unset, both default under it, so a row log planted there is the one the
# overwrite refusal names. Without EVALS_ROOT the clone stays the main evals
# checkout; the trace of the assignment shows it, and an unknown arm stops the
# run right after.
ER="$T/evals-root"; ED="$ER/evidence/2026-11-30-workflow-audit-remediation"
mkdir -p "$ED/logs"; : > "$ED/logs/control-s-p1.log"
env -u MANIFEST -u LOGS EVALS_ROOT="$ER" bash "$E/logs/measure-launch.sh" control s 1 p1 default > "$T/out" 2>&1
RC=$?
if [ "$RC" -eq 1 ] && grep -q "^$ED/logs/control-s-p1.log already exists" "$T/out"; then
  pass "EVALS_ROOT moves the evals clone the default manifest and logs resolve under"
else
  fail "EVALS_ROOT override (rc=$RC: $(cat "$T/out"))"
fi

env -u EVALS_ROOT bash -x "$E/logs/measure-launch.sh" stage2 s 1 p1 default > "$T/out" 2>&1
RC=$?
if [ "$RC" -eq 2 ] && grep -qx "+ EV=/Users/johnss51/Development/agents/hyperpowers/evals" "$T/out"; then
  pass "without EVALS_ROOT the evals clone is the main checkout"
else
  fail "EVALS_ROOT default (rc=$RC: $(cat "$T/out"))"
fi

echo
[ "$FAILURES" -eq 0 ] && { echo "STATUS: PASSED"; exit 0; } || { echo "STATUS: FAILED ($FAILURES)"; exit 1; }
