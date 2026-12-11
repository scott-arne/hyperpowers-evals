#!/usr/bin/env bash
# Proves redact-costs nulls numeric cost keys (plain and escaped inside a
# transcript line) and drops the quorum log's $ column, leaves everything else
# byte for byte, and that the redacted tree then passes dollar-scan.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
work="$(mktemp -d "${TMPDIR:-/tmp}/redact-costs-test.XXXXXX")"
trap 'rm -rf "$work"' EXIT
fail() { echo "FAIL: $1"; exit 1; }
repo="$work/repo"
ev="$repo/evidence/c"
mkdir -p "$ev/logs" "$ev/run/workspaces/r/home/.claude/projects/p" "$ev/run/workspaces/r/coding-agent-workdir/git-dir/hooks"
printf '               duration    tokens  est cost\n  Coding         33m 36s      7.5M $0.41\n    opus                      120K $12.05\n' > "$ev/logs/control-a-1.log"
printf '{"economics": {"costUSD": 0.1234, "est_cost_usd": 2e-3, "note": "kept"}}\n' > "$ev/run/verdict.json"
printf '{"message":"{\\"total_cost_usd\\":1.5,\\"lastCost\\": -0.25}"}\n' > "$ev/run/workspaces/r/home/.claude/projects/p/s.jsonl"
printf '#!/bin/sh\nexec "$1" "$@"\n' > "$ev/run/workspaces/r/coding-agent-workdir/git-dir/hooks/pre-commit.sample"
printf '{"costUSD": null}\n' > "$ev/run/already-null.json"
cp "$ev/run/workspaces/r/coding-agent-workdir/git-dir/hooks/pre-commit.sample" "$work/sample.orig"
cp "$ev/run/already-null.json" "$work/null.orig"

python3 -I "$here/redact-costs" "$ev" > "$work/out.txt"
cat "$work/out.txt"
grep -qx 'redacted: 6 values in 3 files' "$work/out.txt" || fail "expected 6 values in 3 files"

[ "$(sed -n 2p "$ev/logs/control-a-1.log")" = '  Coding         33m 36s      7.5M' ] || fail "the quorum column is dropped, the tokens kept"
[ "$(sed -n 3p "$ev/logs/control-a-1.log")" = '    opus                      120K' ] || fail "a per-model row's column is dropped too"
[ "$(sed -n 1p "$ev/logs/control-a-1.log")" = '               duration    tokens  est cost' ] || fail "the header row is left alone"
grep -qF '{"economics": {"costUSD": null, "est_cost_usd": null, "note": "kept"}}' "$ev/run/verdict.json" || fail "plain cost keys become null, other keys stay"
grep -qF '{"message":"{\"total_cost_usd\":null,\"lastCost\": null}"}' "$ev/run/workspaces/r/home/.claude/projects/p/s.jsonl" || fail "escaped cost keys become null"
cmp -s "$work/sample.orig" "$ev/run/workspaces/r/coding-agent-workdir/git-dir/hooks/pre-commit.sample" || fail "a hook sample is left byte for byte"
cmp -s "$work/null.orig" "$ev/run/already-null.json" || fail "a null cost key is left byte for byte"
echo "PASS: cost keys are nulled and the quorum column dropped, nothing else changes"

# A second pass finds nothing, and the redacted tree passes the check.
python3 -I "$here/redact-costs" "$ev" > "$work/out2.txt"
grep -qx 'redacted: 0 values in 0 files' "$work/out2.txt" || fail "a second pass changes nothing"
git -C "$repo" init -q
git -C "$repo" add -A
rc=0
(cd "$repo" && python3 -I "$here/dollar-scan" --staged) > "$work/scan.txt" 2>&1 || rc=$?
cat "$work/scan.txt"
[ "$rc" = 0 ] || fail "the redacted tree must pass dollar-scan (exit $rc)"
echo "PASS: the redacted tree passes dollar-scan"

# A path that does not exist is a usage error, and nothing is written.
rc=0
python3 -I "$here/redact-costs" "$work/missing" > /dev/null 2>&1 || rc=$?
[ "$rc" = 2 ] || fail "a missing path exits 2 (exit $rc)"
echo "PASS: a missing path exits 2"
