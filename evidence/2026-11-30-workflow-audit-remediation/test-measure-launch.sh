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

# launch <arm> <pin rows...>: writes the manifest, runs one row of <arm>
# (proc $PROC, default p1), and sets RC.
launch() {
  local arm=$1; shift
  rm -f "$T/logs/"*
  printf '%s\n' "$@" > "$T/manifest.tsv"
  MANIFEST="$T/manifest.tsv" LOGS="$T/logs" PATH="$T/bin:$PATH" \
    HTTP_PROXY=dummy HTTPS_PROXY=dummy NO_PROXY=dummy \
    ANTHROPIC_MODEL=m GAUNTLET_AGENT_MODEL=claude-opus-5-5 \
    bash "$E/logs/measure-launch.sh" "$arm" s 1 "${PROC:-p1}" default > "$T/out" 2>&1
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
if [ "$RC" -eq 2 ] && grep -q "arm must be control, treatment, stage1, control-p6 or control-p7" "$T/out"; then
  pass "an unknown arm is refused"
else
  fail "unknown arm (rc=$RC: $(cat "$T/out"))"
fi

# Plan C's control arms take their pins from rows of their own names; each
# passes the arm check and stops at its root. control-p8 is no arm.
for a in control-p6 control-p7; do
  launch "$a" "$H" "$(printf '%s\tdef' "$a")" "$M" "$(printf 'cc\t9.9.9')"
  if [ "$RC" -eq 1 ] && grep -q "$a root is not at def" "$T/out" && [ -z "$(ls "$T/logs")" ]; then
    pass "the $a arm is accepted and stops at its root"
  else
    fail "$a arm (rc=$RC: $(cat "$T/out"))"
  fi
done
launch control-p8 "$H" "$(printf 'control-p8\tdef')" "$M" "$(printf 'cc\t9.9.9')"
if [ "$RC" -eq 2 ] && grep -q "arm must be control, treatment, stage1, control-p6 or control-p7" "$T/out"; then
  pass "the control-p8 arm is refused"
else
  fail "control-p8 arm (rc=$RC: $(cat "$T/out"))"
fi

# Pilot rows take pc<n> (a control arm) and pt<n> (the treatment), so a
# pilot's row log never takes a campaign row's name.
for p in pc1 pt12; do
  PROC=$p launch stage1 "$H" "$S1" "$M" "$(printf 'cc\t9.9.9')"
  if [ "$RC" -eq 1 ] && grep -q "stage1 root is not at def" "$T/out"; then
    pass "proc $p is accepted"
  else
    fail "proc $p (rc=$RC: $(cat "$T/out"))"
  fi
done
PROC=px1 launch stage1 "$H" "$S1" "$M" "$(printf 'cc\t9.9.9')"
if [ "$RC" -eq 2 ] && grep -q "proc must be p<n>, r<n>, pc<n> or pt<n>" "$T/out"; then
  pass "proc px1 is refused"
else
  fail "proc px1 (rc=$RC: $(cat "$T/out"))"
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

# A launch that gets as far as the log records the Codex versions the live
# review gate would use, before and after the run. ARMS_DIR, EVALS_ROOT and
# HOME point at scratch copies, and stub codex and bun keep it from launching.
AD="$T/arms"; mkdir -p "$AD/control"
git -C "$AD/control" init -q && git -C "$AD/control" -c user.name=T -c user.email=t@example.com commit -q --allow-empty -m r
RP=$(git -C "$AD/control" rev-parse HEAD)
ER2="$T/evals2"; mkdir -p "$ER2"
git -C "$ER2" init -q && git -C "$ER2" -c user.name=T -c user.email=t@example.com commit -q --allow-empty -m h
HP=$(git -C "$ER2" rev-parse HEAD)
CACHE="$T/home/.claude/plugins/cache/openai-codex/codex"
mkdir -p "$CACHE/1.0.9/scripts" "$CACHE/1.0.10/scripts" "$CACHE/2.0.0" "$CACHE/latest/scripts"
: > "$CACHE/1.0.9/scripts/codex-companion.mjs"; : > "$CACHE/1.0.10/scripts/codex-companion.mjs"
: > "$CACHE/latest/scripts/codex-companion.mjs"
printf '%s\n' '#!/usr/bin/env bash' 'echo "codex-cli 0.9.9"' > "$T/bin/codex"
printf '%s\n' '#!/usr/bin/env bash' 'exit 0' > "$T/bin/bun"
chmod +x "$T/bin/codex" "$T/bin/bun"
rm -f "$T/logs/"*
printf '%s\n' "$(printf 'harness\t%s' "$HP")" "$(printf 'control\t%s' "$RP")" "$M" "$(printf 'cc\t9.9.9')" > "$T/manifest.tsv"
ARMS_DIR="$AD" EVALS_ROOT="$ER2" HOME="$T/home" MANIFEST="$T/manifest.tsv" LOGS="$T/logs" PATH="$T/bin:$PATH" \
  HTTP_PROXY=dummy HTTPS_PROXY=dummy NO_PROXY=dummy ANTHROPIC_MODEL=m GAUNTLET_AGENT_MODEL=claude-opus-5-5 \
  bash "$E/logs/measure-launch.sh" control s 1 p1 default > "$T/out" 2>&1
RC=$?
lg="$T/logs/control-s-p1.log"
if [ "$RC" -eq 0 ] && [ "$(grep -c '^codex_plugin_cc_version=1.0.10$' "$lg")" -ge 1 ] \
   && grep -q '^codex_version_before=codex-cli 0.9.9$' "$lg" \
   && grep -q '^codex_version_after=codex-cli 0.9.9$' "$lg" \
   && grep -q '^codex_plugin_cc_version_after=1.0.10$' "$lg"; then
  pass "the row log records the Codex plugin and CLI versions before and after the run"
else
  fail "codex versions in the log (rc=$RC: $(cat "$T/out"); log: $(cat "$lg" 2>/dev/null))"
fi

echo
[ "$FAILURES" -eq 0 ] && { echo "STATUS: PASSED"; exit 0; } || { echo "STATUS: FAILED ($FAILURES)"; exit 1; }
