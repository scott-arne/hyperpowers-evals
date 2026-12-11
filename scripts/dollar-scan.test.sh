#!/usr/bin/env bash
# Proves dollar-scan finds the three dollar shapes the 2026-11-11 and
# 2026-11-29 rewrites removed (the quorum log's $ column, a $ amount with
# cents, a numeric cost key, escaped or not), stays silent on archived git
# hook samples and on null cost keys, honours a pathspec, scans a commit range
# and its messages, and never prints a matched value.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
work="$(mktemp -d "${TMPDIR:-/tmp}/dollar-scan-test.XXXXXX")"
trap 'rm -rf "$work"' EXIT
fail() { echo "FAIL: $1"; exit 1; }
repo="$work/repo"
mkdir -p "$repo"
git -C "$repo" init -q
g() { git -C "$repo" -c user.name=t -c user.email=t@example.invalid "$@"; }
g commit -q --allow-empty -m base
scan() { # <out-file> <args>...: runs dollar-scan in the repo, prints its exit status
  local out=$1 rc=0
  shift
  (cd "$repo" && python3 -I "$here/dollar-scan" "$@") > "$out" 2>&1 || rc=$?
  echo "$rc"
}

# Case 1: an archived hook sample is full of shell parameters and is not money.
mkdir -p "$repo/evidence/c/run/workspaces/r/coding-agent-workdir/git-dir/hooks"
printf '#!/bin/sh\nexec "$1" "$@" $2 $10\n' > "$repo/evidence/c/run/workspaces/r/coding-agent-workdir/git-dir/hooks/pre-commit.sample"
printf '{"costUSD": null, "total_cost_usd":null}\n' > "$repo/evidence/c/run/null-costs.json"
g add -A
rc=$(scan "$work/o1" --staged)
cat "$work/o1"
[ "$rc" = 0 ] || fail "hook samples and null cost keys must pass (exit $rc)"
grep -qx 'hits: 0' "$work/o1" || fail "a clean scan prints hits: 0"
echo "PASS: hook samples and null cost keys pass"

# Case 2: each shape is caught, the paths are named and the values are not printed.
mkdir -p "$repo/evidence/c/logs" "$repo/evidence/c/run/workspaces/r/home/.claude/projects/p" "$repo/src"
printf '  Coding         33m 36s      7.5M $0.41\n' > "$repo/evidence/c/logs/control-a-1.log"
printf '{"economics": {"costUSD": 0.1234}}\n' > "$repo/evidence/c/run/verdict.json"
printf '{"message":"{\\"total_cost_usd\\":1.5}"}\n' > "$repo/evidence/c/run/workspaces/r/home/.claude/projects/p/s.jsonl"
printf 'const label = "Price: $9.99";\n' > "$repo/src/fixture.ts"
g add -A
rc=$(scan "$work/o2" --staged)
cat "$work/o2"
[ "$rc" = 1 ] || fail "a staged dollar figure must exit 1 (exit $rc)"
grep -qx 'hits: 5' "$work/o2" || fail "expected 5 hits: the quorum column (which is also a cents amount), two cost keys, the fixture's amount"
grep -q 'quorum-column: evidence/c/logs/control-a-1.log' "$work/o2" || fail "the quorum column's path is named"
grep -q 'cost-key: evidence/c/run/verdict.json' "$work/o2" || fail "a plain cost key's path is named"
grep -q 'cost-key: evidence/c/run/workspaces/r/home/.claude/projects/p/s.jsonl' "$work/o2" || fail "an escaped cost key's path is named"
grep -q 'dollar-amount: src/fixture.ts' "$work/o2" || fail "a cents amount outside evidence/ is named without a pathspec"
if grep -q -e '0\.41' -e '0\.1234' -e '1\.5' -e '9\.99' "$work/o2"; then fail "a matched value was printed"; fi
echo "PASS: every shape is caught by path, values unprinted"

# Case 3: a pathspec limits the staged scan, so a fixture outside evidence/ drops out.
rc=$(scan "$work/o3" --staged -- evidence)
cat "$work/o3"
[ "$rc" = 1 ] || fail "the evidence figures still fail under the pathspec (exit $rc)"
grep -qx 'hits: 4' "$work/o3" || fail "the pathspec must leave out src/fixture.ts"
if grep -q 'src/fixture.ts' "$work/o3"; then fail "src/fixture.ts is outside the pathspec"; fi
echo "PASS: the pathspec limits the staged scan"

# Case 4: range mode reads every blob the range adds, and its commit messages.
g commit -q -m 'campaign: archive runs, about $3.50 of tokens'
rc=$(scan "$work/o4" HEAD HEAD~1)
cat "$work/o4"
[ "$rc" = 1 ] || fail "range mode must fail on the committed figures (exit $rc)"
grep -qx 'hits: 6' "$work/o4" || fail "range mode counts the five blob hits and the message amount"
grep -q 'dollar-amount: (commit message)' "$work/o4" || fail "a message amount is reported as a commit message"
if grep -q '3\.50' "$work/o4"; then fail "the message value was printed"; fi
echo "PASS: range mode scans blobs and messages"

# Case 5: usage errors exit 2.
rc=$(scan "$work/o5")
[ "$rc" = 2 ] || fail "no arguments is a usage error (exit $rc)"
rc=$(scan "$work/o5" HEAD no-such-ref)
[ "$rc" = 2 ] || fail "an unresolvable ref is a usage error (exit $rc)"
echo "PASS: usage errors exit 2"
