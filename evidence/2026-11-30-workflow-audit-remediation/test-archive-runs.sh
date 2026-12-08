#!/usr/bin/env bash
# test-archive-runs.sh: archive-runs.sh accepts each null-Gauntlet run shape
# tally.py names (stopped, pre-check, exception) and rejects each without a
# file its shape requires. Runs against a fake results tree through the
# script's EVALS_DIR and LOGS overrides, with strip-runs stubbed out. It also
# takes Plan C's control-p6 and control-p7 arms and the pilot procs pc<n> and
# pt<n>, and refuses any other arm or proc before archiving anything.
set -u
E="$(cd "$(dirname "$0")" && pwd)"
T=$(mktemp -d) || exit 2
trap 'rm -rf "$T"' EXIT
FAILURES=0
pass() { echo "  [PASS] $1"; }
fail() { echo "  [FAIL] $1"; FAILURES=$((FAILURES + 1)); }

mkdir -p "$T/ev/scripts"
printf '%s\n' '#!/usr/bin/env bash' 'exit 0' > "$T/ev/scripts/strip-runs"
chmod +x "$T/ev/scripts/strip-runs"

# run_case <name> <verdict json> <setup command> [arm] [proc]: builds one run
# named <name> with that verdict, runs <setup command> in its record
# directory, archives it (one manifest row of <arm>, proc <proc>, default p1)
# into a fresh task directory, and sets RC.
run_case() {
  local id=$1 verdict=$2 setup=$3 arm=${4:-control} proc=${5:-p1}
  rm -rf "$T/ev/results" "$T/logs" "$T/task"
  mkdir -p "$T/ev/results/$id" "$T/ev/results/workspaces/$id" "$T/logs"
  printf '%s\n' "$verdict" > "$T/ev/results/$id/verdict.json"
  ( cd "$T/ev/results/$id" && eval "$setup" )
  printf 'run-id: %s\n' "$id" > "$T/logs/$arm-s-$proc.log"
  printf '%s\ts\t1\t%s\tdefault\n' "$arm" "$proc" > "$T/manifest.tsv"
  EVALS_DIR="$T/ev" LOGS="$T/logs" bash "$E/archive-runs.sh" "$arm" "$T/task" "$T/manifest.tsv" > "$T/out" 2>&1
  RC=$?
}
transcript() { mkdir -p "../workspaces/$1/home/.claude/projects/p" && printf '{}\n' > "../workspaces/$1/home/.claude/projects/p/s.jsonl"; }

STOPPED='{"gauntlet": null, "checks": [], "error": {"stage": "stopped", "message": "run interrupted by SIGINT"}}'
PRE_FAIL='{"gauntlet": null, "checks": [{"check": "file-exists", "args": ["x"], "negated": false, "passed": false, "detail": null, "phase": "pre"}], "error": null}'
PRE_CRASH='{"gauntlet": null, "checks": [], "error": {"stage": "checks", "message": "pre-checks crashed (exit 2)"}}'
EXC='{"gauntlet": null, "checks": [], "error": {"stage": "unknown", "message": "boom"}}'

run_case stopped-bare "$STOPPED" ':'
[ "$RC" -eq 0 ] && pass "a stopped run with only its verdict is accepted" || fail "stopped, verdict only (rc=$RC: $(cat "$T/out"))"
run_case stopped-full "$STOPPED" ': > phase.json; transcript stopped-full'
[ "$RC" -eq 0 ] && pass "a stopped run with a phase and a transcript is accepted" || fail "stopped, full (rc=$RC: $(cat "$T/out"))"

run_case pre-fail "$PRE_FAIL" ': > phase.json; : > provenance.json'
[ "$RC" -eq 0 ] && pass "a run that failed a pre-check is accepted" || fail "pre-check failed (rc=$RC: $(cat "$T/out"))"
run_case pre-crash "$PRE_CRASH" ': > phase.json; : > provenance.json'
[ "$RC" -eq 0 ] && pass "a run whose pre-checks crashed is accepted" || fail "pre-check crash (rc=$RC: $(cat "$T/out"))"
run_case pre-noprov "$PRE_FAIL" ': > phase.json'
[ "$RC" -eq 1 ] && pass "a pre-check run without provenance.json is rejected" || fail "pre-check without provenance (rc=$RC)"
run_case pre-transcript "$PRE_FAIL" ': > phase.json; : > provenance.json; transcript pre-transcript'
[ "$RC" -eq 1 ] && pass "a pre-check run with a transcript is rejected" || fail "pre-check with transcript (rc=$RC)"
run_case pre-gauntlet "$PRE_FAIL" ': > phase.json; : > provenance.json; mkdir gauntlet-agent'
[ "$RC" -eq 1 ] && pass "a pre-check run with a gauntlet-agent directory is rejected" || fail "pre-check with gauntlet-agent (rc=$RC)"

run_case exc-bare "$EXC" ':'
[ "$RC" -eq 0 ] && pass "an exception run with only its verdict is accepted" || fail "exception, verdict only (rc=$RC: $(cat "$T/out"))"
run_case exc-git "$EXC" 'mkdir -p x/.git'
[ "$RC" -eq 1 ] && pass "an exception run with a .git entry left is rejected" || fail "exception with .git (rc=$RC)"

# Each shape without what it requires. verdict.json is the one file all
# three need; the script refuses a run without it before archiving anything.
run_case stopped-noverdict "$STOPPED" 'rm verdict.json'
[ "$RC" -eq 1 ] && pass "a stopped run without verdict.json is rejected" || fail "stopped without verdict (rc=$RC)"
run_case exc-noverdict "$EXC" 'rm verdict.json'
[ "$RC" -eq 1 ] && pass "an exception run without verdict.json is rejected" || fail "exception without verdict (rc=$RC)"
run_case pre-noverdict "$PRE_FAIL" ': > phase.json; : > provenance.json; rm verdict.json'
[ "$RC" -eq 1 ] && pass "a pre-check run without verdict.json is rejected" || fail "pre-check without verdict (rc=$RC)"
run_case pre-nophase "$PRE_FAIL" ': > provenance.json'
[ "$RC" -eq 1 ] && pass "a pre-check run without phase.json is rejected" || fail "pre-check without phase (rc=$RC)"
run_case stopped-git "$STOPPED" 'mkdir -p x/.git'
[ "$RC" -eq 1 ] && pass "a stopped run with a .git entry left is rejected" || fail "stopped with .git (rc=$RC)"
run_case pre-git "$PRE_FAIL" ': > phase.json; : > provenance.json; mkdir -p x/.git'
[ "$RC" -eq 1 ] && pass "a pre-check run with a .git entry left is rejected" || fail "pre-check with .git (rc=$RC)"

run_case stage1-exc "$EXC" ':' stage1
[ "$RC" -eq 0 ] && [ -d "$T/task/stage1/stage1-exc" ] && pass "a stage1 run is archived under stage1/" || fail "stage1 arm (rc=$RC: $(cat "$T/out"))"

for a in control-p6 control-p7; do
  run_case "$a-exc" "$EXC" ':' "$a"
  [ "$RC" -eq 0 ] && [ -d "$T/task/$a/$a-exc" ] && pass "a $a run is archived under $a/" || fail "$a arm (rc=$RC: $(cat "$T/out"))"
done
run_case p8-exc "$EXC" ':' control-p8
if [ "$RC" -eq 2 ] && grep -q "arm must be control, treatment, stage1, control-p6 or control-p7" "$T/out" && [ ! -e "$T/task" ]; then
  pass "the control-p8 arm is refused"
else
  fail "control-p8 arm (rc=$RC: $(cat "$T/out"))"
fi

# A pilot manifest's rows take pc<n> and pt<n>; any other proc is refused
# before anything is archived.
run_case pilot-pc "$EXC" ':' control pc1
[ "$RC" -eq 0 ] && [ -d "$T/task/control/pilot-pc" ] && pass "a pc1 row is archived" || fail "proc pc1 (rc=$RC: $(cat "$T/out"))"
run_case pilot-pt "$EXC" ':' treatment pt12
[ "$RC" -eq 0 ] && [ -d "$T/task/treatment/pilot-pt" ] && pass "a pt12 row is archived" || fail "proc pt12 (rc=$RC: $(cat "$T/out"))"
run_case pilot-px "$EXC" ':' control px1
if [ "$RC" -eq 2 ] && grep -q "malformed proc id 'px1'" "$T/out" && grep -q "proc must be p<n>, r<n>, pc<n> or pt<n>" "$T/out" && [ ! -e "$T/task" ]; then
  pass "proc px1 is refused and nothing is archived"
else
  fail "proc px1 (rc=$RC: $(cat "$T/out"))"
fi

# The campaign copies a real Codex login into each session home, so no
# archived copy may carry it.
run_case codex-auth "$EXC" 'mkdir -p ../workspaces/codex-auth/home/.codex && printf "{}\n" > ../workspaces/codex-auth/home/.codex/auth.json'
if [ "$RC" -eq 0 ] && [ -d "$T/task/control/codex-auth" ] && [ -z "$(find "$T/task" -name auth.json)" ]; then
  pass "an archived run carries no auth.json"
else
  fail "auth.json left in the archive (rc=$RC: $(cat "$T/out"); found: $(find "$T/task" -name auth.json))"
fi

# A session can leave a repository anywhere in its workspace: a Claude Code
# worktree (a .git gitfile) and a nested clone (a .git directory).
run_case nested-git "$EXC" 'mkdir -p ../workspaces/nested-git/coding-agent-workdir/.claude/worktrees/x ../workspaces/nested-git/coding-agent-workdir/sub/.git && printf "gitdir: /elsewhere\n" > ../workspaces/nested-git/coding-agent-workdir/.claude/worktrees/x/.git && printf "w\n" > ../workspaces/nested-git/coding-agent-workdir/.claude/worktrees/x/f.txt'
wd="$T/task/control/workspaces/nested-git/coding-agent-workdir"
if [ "$RC" -eq 0 ] && [ -f "$wd/.claude/worktrees/x/git-dir" ] && [ -d "$wd/sub/git-dir" ] && [ -f "$wd/.claude/worktrees/x/f.txt" ] && [ -z "$(find "$T/task" -name .git)" ]; then
  pass "every nested .git is renamed to git-dir and the worktree's files are kept"
else
  fail "nested .git (rc=$RC: $(cat "$T/out"))"
fi

# A workspace can already hold a git-dir (file, directory or symlink): the
# rename must neither overwrite it nor follow it out of the archive, so the
# .git lands at git-dir.1.
mkdir -p "$T/outside"; printf 'keep\n' > "$T/outside/marker"
for kind in file dir link; do
  case "$kind" in
    file) mk='printf "mine\n" > git-dir' ;;
    dir) mk='mkdir git-dir && printf "mine\n" > git-dir/f' ;;
    link) mk="ln -s '$T/outside' git-dir" ;;
  esac
  run_case "collide-$kind" "$EXC" "mkdir -p ../workspaces/collide-$kind/coding-agent-workdir && cd ../workspaces/collide-$kind/coding-agent-workdir && printf 'gitdir: /x\n' > .git && $mk"
  wd="$T/task/control/workspaces/collide-$kind/coding-agent-workdir"
  if [ "$RC" -eq 0 ] && [ -f "$wd/git-dir.1" ] && [ -z "$(find "$T/task" -name .git)" ] && [ "$(ls "$T/outside")" = marker ] && [ "$(cat "$T/outside/marker")" = keep ]; then
    pass "a $kind git-dir is kept and .git lands at git-dir.1 (outside target untouched)"
  else
    fail "$kind git-dir collision (rc=$RC: $(cat "$T/out"); outside: $(ls "$T/outside"))"
  fi
done
[ -L "$wd/git-dir" ] || fail "the symlink git-dir was replaced"

# All of git-dir and git-dir.1 to .9 taken: the archive fails, naming the path.
run_case collide-full "$EXC" 'mkdir -p ../workspaces/collide-full/w && cd ../workspaces/collide-full/w && printf "g\n" > .git && : > git-dir && for i in 1 2 3 4 5 6 7 8 9; do : > git-dir.$i; done'
if [ "$RC" -ne 0 ] && grep -q 'git-dir' "$T/out" && [ ! -e "$T/task/control/collide-full" ]; then
  pass "no free git-dir name fails the archive and promotes nothing"
else
  fail "full collision (rc=$RC: $(cat "$T/out"))"
fi

# A failing check leaves no promoted archive, so a rerun does not skip it.
run_case check-first "$EXC" 'mkdir -p x/.git'
if [ "$RC" -eq 1 ] && [ ! -e "$T/task/control/check-first" ]; then
  pass "a run that fails its check is not promoted"
else
  fail "failed check was promoted (rc=$RC)"
fi

# errexit is off inside archive() (it runs on the left of ||), so every step
# needs its own failure return: an unreadable workspace file makes cp fail,
# and the incomplete copy must not be promoted.
run_case copy-fails "$EXC" 'mkdir -p ../workspaces/copy-fails/w && printf "x\n" > ../workspaces/copy-fails/w/f && chmod 000 ../workspaces/copy-fails/w/f'
if [ "$RC" -ne 0 ] && [ ! -e "$T/task/control/copy-fails" ] && [ ! -e "$T/task/control/workspaces/copy-fails" ]; then
  pass "a failed copy step promotes nothing and fails the script"
else
  fail "failed copy was promoted or ignored (rc=$RC: $(cat "$T/out"))"
fi

# errexit is off inside clean() too (archive() calls it left of ||), so an
# undeletable credential must still fail the run. A read-only home makes
# `rm -rf home/.codex` fail; the copy keeps that mode (cp -p).
run_case codex-stuck "$EXC" 'mkdir -p ../workspaces/codex-stuck/home/.codex && printf "{}\n" > ../workspaces/codex-stuck/home/.codex/auth.json && chmod 555 ../workspaces/codex-stuck/home'
chmod -R u+w "$T" 2>/dev/null
if [ "$RC" -ne 0 ] && grep -q 'clean' "$T/out" && [ ! -e "$T/task/control/codex-stuck" ] && [ ! -e "$T/task/control/workspaces/codex-stuck" ]; then
  pass "an undeletable Codex login fails the run and promotes nothing"
else
  fail "undeletable login was promoted or ignored (rc=$RC: $(cat "$T/out"))"
fi

# check() is a second line of defence: a .codex directory or an auth.json
# anywhere in the workspace (clean() only knows home/.codex) is refused
# before promotion.
run_case codex-nested "$EXC" 'mkdir -p ../workspaces/codex-nested/w/.codex && printf "{}\n" > ../workspaces/codex-nested/w/.codex/x && mkdir -p ../workspaces/codex-nested/v && printf "{}\n" > ../workspaces/codex-nested/v/auth.json'
if [ "$RC" -ne 0 ] && [ ! -e "$T/task/control/codex-nested" ] && [ ! -e "$T/task/control/workspaces/codex-nested" ]; then
  pass "a .codex directory or auth.json left in the workspace is refused"
else
  fail "left credential was promoted (rc=$RC: $(cat "$T/out"))"
fi

# The runner leaves a Codex quarantine in the record directory when its
# cleanup fails or .codex reappeared meanwhile; the record copy is refused,
# not cleaned, and the source run keeps its files.
run_case codex-quarantine "$EXC" 'mkdir -p .codex-quarantine-1-2-abc && printf "{}\n" > .codex-quarantine-1-2-abc/auth.json'
if [ "$RC" -ne 0 ] && grep -q 'quarantine' "$T/out" && [ ! -e "$T/task/control/codex-quarantine" ] && [ -f "$T/ev/results/codex-quarantine/.codex-quarantine-1-2-abc/auth.json" ]; then
  pass "a Codex quarantine holding auth.json in the record is refused"
else
  fail "record quarantine was promoted (rc=$RC: $(cat "$T/out"))"
fi
run_case codex-rec-config "$EXC" 'mkdir -p x/.codex && printf "model = \"m\"\n" > x/.codex/config.toml'
if [ "$RC" -ne 0 ] && [ ! -e "$T/task/control/codex-rec-config" ]; then
  pass "a config.toml under a .codex directory in the record is refused"
else
  fail "record .codex/config.toml was promoted (rc=$RC: $(cat "$T/out"))"
fi

# A token pasted into a transcript is not a file clean() can remove, so
# check() refuses an archive whose record or workspace holds Codex token text.
run_case token-ws "$EXC" 'mkdir -p ../workspaces/token-ws/home/.claude/projects && printf "{\"refresh_token\": \"x\"}\n" > ../workspaces/token-ws/home/.claude/projects/x.jsonl'
if [ "$RC" -ne 0 ] && grep -q 'x.jsonl' "$T/out" && [ ! -e "$T/task/control/token-ws" ] && [ ! -e "$T/task/control/workspaces/token-ws" ]; then
  pass "a workspace transcript holding a refresh_token is refused and nothing is promoted"
else
  fail "token in workspace transcript was promoted (rc=$RC: $(cat "$T/out"))"
fi
run_case token-rec "$EXC" 'printf "{\"id_token\": \"x\"}\n" > note.txt'
if [ "$RC" -ne 0 ] && grep -q 'note.txt' "$T/out" && [ ! -e "$T/task/control/token-rec" ]; then
  pass "a record file holding an id_token is refused"
else
  fail "token in record was promoted (rc=$RC: $(cat "$T/out"))"
fi
run_case token-none "$EXC" 'mkdir -p ../workspaces/token-none/home/.claude/projects && printf "{}\n" > ../workspaces/token-none/home/.claude/projects/x.jsonl'
[ "$RC" -eq 0 ] && [ -d "$T/task/control/token-none" ] && pass "a run without token text still archives" || fail "clean run refused (rc=$RC: $(cat "$T/out"))"

# A promoted workspace without its record is a failed earlier promotion:
# mv would move the new copy inside the old directory, so the archive refuses.
run_case half-promoted "$EXC" ':'
rm -rf "${T:?}/task/control/half-promoted"
mkdir -p "$T/task/control/workspaces/half-promoted"
EVALS_DIR="$T/ev" LOGS="$T/logs" bash "$E/archive-runs.sh" control "$T/task" "$T/manifest.tsv" > "$T/out" 2>&1
RC=$?
if [ "$RC" -ne 0 ] && grep -q 'workspaces/half-promoted' "$T/out" && grep -q 'control/half-promoted' "$T/out" && [ ! -e "$T/task/control/workspaces/half-promoted/half-promoted" ] && [ ! -e "$T/task/control/half-promoted" ]; then
  pass "a promoted workspace without its record is refused, naming both paths"
else
  fail "half-promoted archive (rc=$RC: $(cat "$T/out"))"
fi

run_case unknown '{"gauntlet": "x"}' ':'
[ "$RC" -eq 1 ] && pass "a verdict of no known shape is still rejected" || fail "unknown shape (rc=$RC)"

echo
[ "$FAILURES" -eq 0 ] && { echo "STATUS: PASSED"; exit 0; } || { echo "STATUS: FAILED ($FAILURES)"; exit 1; }
