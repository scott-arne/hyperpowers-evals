#!/usr/bin/env bash
# archive-runs.sh <arm> <task-dir> <manifest>...
# Copies every run the arm's rows in the given manifests name (each row's
# logs/<arm>-<scenario>-<proc>.log and its `run-id:` line) from results/
# into <task-dir>/<arm>/<run-id>/, with its
# workspace in <task-dir>/<arm>/workspaces/<run-id>/, and applies the
# evidence hygiene to the copies: strip-runs on the copy, the fixture's .git
# and every nested .git (a session's worktree, an SDD state checkout) renamed to git-dir, and the host
# state strip-runs leaves behind removed (the rest of home/.claude/plugins,
# home/.codex, Chrome profiles, the node compile cache, the npm cache, node and
# Python caches). home/.cache/hyperpowers stays whole: it holds the SDD ledger
# and gate rounds, which are this campaign's evidence. results/ stays as quorum
# wrote it (copy, never move). A run already archived is skipped; a named run
# without a verdict stops the script. Each copy is built under
# <run-id>.partial and renamed once complete. A setup void may have no
# workspace; its record is archived alone. Then every named run is checked
# against the outcome shapes in ../README.md ("Before committing a run", step
# 4): no .git entry left, then by the shape verdict.json states: a completed
# run (non-null gauntlet.run_id) has exactly one result.json and a transcript,
# a transport void (null run_id) has a run.jsonl, no result.json and a
# transcript, a setup void (null gauntlet) has phase.json and provenance.json,
# no gauntlet-agent directory and no transcript; a pre-check run (null gauntlet,
# a failed pre-phase check or error.stage checks) has the same as a setup void;
# a stopped run (error.stage stopped) and a runner exception (any other
# error.stage) need only their verdict.json.
# Adapted from ../2026-11-19-usability/archive-runs.sh; the stage1 arm is added,
# then Plan C's control-p6 and control-p7 arms and the proc check (p<n>, r<n>,
# and pc<n> or pt<n> for a pilot row).
set -euo pipefail
arm="$1"; task_dir="$2"
case "$arm" in control|treatment|stage1|control-p6|control-p7) ;; *) echo "arm must be control, treatment, stage1, control-p6 or control-p7" >&2; exit 2 ;; esac
E="$(cd "$(dirname "$0")" && pwd)"
EV="${EVALS_DIR:-$(cd "$E/../.." && pwd)}"
logs="${LOGS:-$E/logs}"
out="$task_dir/$arm"
shift 2
[ "$#" -gt 0 ] || { echo "usage: archive-runs.sh <arm> <task-dir> <manifest>..." >&2; exit 2; }
# A proc names the row's log, so one outside the launchers' forms is refused
# before anything is touched.
for proc in $(awk -F '\t' -v arm="$arm" 'NF == 5 && $1 == arm { print $4 }' "$@"); do
  case "$proc" in p[0-9]|p[0-9][0-9]|r[0-9]|r[0-9][0-9]|pc[0-9]|pc[0-9][0-9]|pt[0-9]|pt[0-9][0-9]) ;; *) echo "malformed proc id '$proc' in a row of arm $arm; proc must be p<n>, r<n>, pc<n> or pt<n>" >&2; exit 2 ;; esac
done
# Every stage writes to the one logs/ directory, so the arm's logs are the
# ones this stage's manifests name (the stage manifest, its extension and its
# replacement waves), never a glob over logs/: that would archive the earlier
# stages' runs again.
names=$(awk -F '\t' -v arm="$arm" 'NF == 5 && $1 == arm { print arm "-" $2 "-" $4 ".log" }' "$@" | sort -u)
[ -n "$names" ] || { echo "no $arm rows in $*" >&2; exit 1; }
# Every id becomes a path component under results/ and the task directory,
# where this script copies, removes and renames, so each must be one token
# that cannot name a parent or another directory. All are checked, per log so
# the message names the one at fault, before anything is touched.
ids=""
for name in $names; do
  [ -f "$logs/$name" ] || { echo "no log $logs/$name for a manifest row; nothing was archived" >&2; exit 1; }
  while IFS= read -r id; do
    case "$id" in ''|.|..|*[!A-Za-z0-9._-]*) echo "unsafe run id '$id' in $logs/$name; nothing was archived" >&2; exit 1 ;; esac
    ids="$ids $id"
  done < <(sed -n 's/^run-id: \([^ ]*\)$/\1/p' "$logs/$name")
done
[ -n "${ids// /}" ] || { echo "no run-id lines in the logs $* names" >&2; exit 1; }

# clean <dir>: removes the host state. It runs on the left of ||, where bash
# ignores errexit, so every command returns its own failure: the Codex login
# in home/.codex must never survive a failed delete unnoticed.
clean() {
  local d=$1
  rm -rf "$d/home/.claude/plugins" "$d/home/.codex" "$d/home/.tmp/node-compile-cache" "$d/home/.npm/_cacache" \
    || { echo "clean: removing host state under $d failed" >&2; return 1; }
  if [ -d "$d/home/.tmp" ]; then
    find "$d/home/.tmp" -maxdepth 1 -name 'cdp-*' -exec rm -rf {} + \
      || { echo "clean: removing Chrome profiles under $d failed" >&2; return 1; }
  fi
  find "$d" -type d \( -name node_modules -o -name .ruff_cache -o -name .mypy_cache -o -name __pycache__ \) -prune -exec rm -rf {} + \
    || { echo "clean: removing caches under $d failed" >&2; return 1; }
}

# nested_git <workspace>: renames every .git under the workspace copy to
# git-dir beside it. A session may leave a repository anywhere (the fixture,
# the SDD state checkouts, a Claude Code worktree's gitfile, a nested clone),
# so no depth or location is assumed; -prune keeps find out of the renamed
# directory's contents. The workspace is agent-authored, so git-dir may
# already exist as a file, a directory or a symlink: mv would overwrite the
# first and move through the others, so only a name that neither exists nor is
# a link (-e follows links, -L catches a dangling one) is used, trying
# git-dir.1 to git-dir.9 after git-dir. With none free the archive fails.
nested_git() {
  local g dest i
  while IFS= read -r g; do
    [ -n "$g" ] || continue
    dest=""
    for i in "" .1 .2 .3 .4 .5 .6 .7 .8 .9; do
      if [ ! -e "$(dirname "$g")/git-dir$i" ] && [ ! -L "$(dirname "$g")/git-dir$i" ]; then
        dest="$(dirname "$g")/git-dir$i"; break
      fi
    done
    [ -n "$dest" ] || { echo "no free git-dir name beside $g; nothing promoted for this run" >&2; return 1; }
    # -n never overwrites or enters a destination that appeared after the
    # test above; a .git still present means the move did not happen.
    mv -n "$g" "$dest" || return 1
    [ ! -e "$g" ] && [ ! -L "$g" ] || { echo "could not rename $g to $dest" >&2; return 1; }
  done < <(find "$1" -name .git -prune)
}

archive() {
  local id=$1
  local src="$EV/results/$id" wsrc="$EV/results/workspaces/$id"
  local dst="$out/$id" wdst="$out/workspaces/$id"
  if [ -e "$dst" ]; then echo "skip $arm $id (archived)"; return; fi
  [ -f "$src/verdict.json" ] || { echo "no verdict: $src" >&2; exit 1; }
  # A promoted workspace with no record is a failed earlier promotion; mv
  # would move the new copy inside the old directory.
  if [ -e "$wdst" ] || [ -L "$wdst" ]; then
    echo "archive-runs: $wdst exists but $dst does not (a failed earlier promotion); remove it and rerun" >&2
    return 1
  fi
  # archive() runs on the left of ||, where bash ignores errexit, so each
  # step returns its own failure: an incomplete copy must never be promoted.
  local why='archive-runs: %s failed for %s\n'
  mkdir -p "$out/workspaces" || { printf "$why" mkdir "$id" >&2; return 1; }
  rm -rf "$dst.partial" "$wdst.partial" || { printf "$why" "clearing the old partial" "$id" >&2; return 1; }
  cp -Rp "$src" "$dst.partial" || { printf "$why" "the record copy" "$id" >&2; return 1; }
  if [ -d "$wsrc" ]; then cp -Rp "$wsrc" "$wdst.partial" || { printf "$why" "the workspace copy" "$id" >&2; return 1; }; fi
  touch -t 200001010000 "$dst.partial" "$dst.partial/verdict.json" || { printf "$why" touch "$id" >&2; return 1; }
  "$EV/scripts/strip-runs" --results-root "$out" --run "$id.partial" --min-age-minutes 0 || { printf "$why" strip-runs "$id" >&2; return 1; }
  clean "$dst.partial" || { printf "$why" clean "$id" >&2; return 1; }
  if [ -d "$wdst.partial" ]; then
    for left in .claude/.claude-env .claude/sessions; do
      [ ! -e "$wdst.partial/home/$left" ] || { echo "strip-runs left $wdst.partial/home/$left" >&2; exit 1; }
    done
    nested_git "$wdst.partial" || return 1
    clean "$wdst.partial" || { printf "$why" clean "$id" >&2; return 1; }
  fi
  # Checked before promotion: a promoted archive is skipped on a rerun, so a
  # failed one must stay a .partial that the rerun rebuilds.
  check "$id" "$dst.partial" "$wdst.partial" || return 1
  if [ -d "$wdst.partial" ]; then mv "$wdst.partial" "$wdst" || { printf "$why" "promoting the workspace" "$id" >&2; return 1; }; fi
  mv "$dst.partial" "$dst" || { printf "$why" "promoting the record" "$id" >&2; return 1; }
  echo "archived $arm $id"
}

# count <find arguments>: how many paths find prints, 0 when a start path is
# absent. The `|| true` keeps a missing directory (a setup void has no
# workspace) from failing the pipeline under pipefail.
count() { { find "$@" 2>/dev/null || true; } | wc -l | tr -d ' '; }

# shape <verdict.json>: prints setup, stopped, pre-check, exception, transport or completed by the verdict fields ../README.md step 4 names, and fails for anything else.
shape() {
  node -e '
    let v; try { v = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")); } catch { process.exit(1); }
    const g = v && v.gauntlet;
    const stage = v && v.error && typeof v.error.stage === "string" ? v.error.stage : null;
    const failedPre = v && v.error === null && Array.isArray(v.checks)
      && v.checks.some((c) => c && c.phase === "pre" && c.passed === false);
    if (g === null && stage === "setup") console.log("setup");
    else if (g === null && stage === "stopped") console.log("stopped");
    else if (g === null && (stage === "checks" || failedPre)) console.log("pre-check");
    else if (g === null && stage !== null) console.log("exception");
    else if (g && typeof g === "object" && g.run_id === null && "status" in g) console.log("transport");
    else if (g && typeof g === "object" && typeof g.run_id === "string" && g.run_id) console.log("completed");
    else process.exit(1);
  ' "$1"
}

# check <id> <record dir> <workspace dir>
check() {
  local id=$1 rec=$2 ws=$3 n t kind tok
  n=$(count "$rec" "$ws" -name .git)
  [ "$n" = 0 ] || { echo "check $id: $n .git entries left" >&2; return 1; }
  # The campaign copies a real Codex login into each session home; clean()
  # removes home/.codex, and this refuses an archive that still carries one.
  # A token pasted into a transcript or a note is no file clean() can remove,
  # so both copies are searched for the Codex token fields as text.
  tok=$(grep -rIlE '"refresh_token"|"id_token"|"access_token"' "$rec" "$ws" 2>/dev/null | head -n 1 || true)
  [ -z "$tok" ] || { echo "check $id: Codex token text in $tok" >&2; return 1; }
  n=$(count "$ws" \( -name .codex -o -name auth.json \))
  [ "$n" = 0 ] || { echo "check $id: $n .codex or auth.json entries left in the workspace" >&2; return 1; }
  # The runner leaves a .codex-quarantine-* in the record directory when its
  # Codex cleanup fails or .codex reappeared meanwhile. clean() only knows the
  # workspace, so the record copy is refused rather than cleaned here.
  n=$(count "$rec" \( -name '.codex-quarantine-*' -o \( \( -name auth.json -o -name config.toml \) \( -path '*/.codex/*' -o -path '*/.codex-quarantine-*/*' \) \) \))
  [ "$n" = 0 ] || { echo "check $id: $n Codex quarantine, auth.json or config.toml entries left in the record" >&2; return 1; }
  kind=$(shape "$rec/verdict.json") || { echo "check $id: verdict.json is unparseable or of no known run shape" >&2; return 1; }
  t=$(count "$ws/home/.claude/projects" -name '*.jsonl' -type f)
  case "$kind" in
    setup)
      { [ -f "$rec/phase.json" ] && [ -f "$rec/provenance.json" ] && [ ! -e "$rec/gauntlet-agent" ] && [ "$t" = 0 ]; } || { echo "check $id: a setup void needs phase.json and provenance.json, no gauntlet-agent directory and no transcript" >&2; return 1; } ;;
    pre-check)
      { [ -f "$rec/phase.json" ] && [ -f "$rec/provenance.json" ] && [ ! -e "$rec/gauntlet-agent" ] && [ "$t" = 0 ]; } || { echo "check $id: a pre-check run needs phase.json and provenance.json, no gauntlet-agent directory and no transcript" >&2; return 1; } ;;
    stopped | exception)
      # The SIGINT handler can write a stopped verdict before the first
      # phase, and the first writePhase() runs inside the call whose catch
      # writes an exception verdict, so neither is sure to have more than
      # its verdict; a transcript or Gauntlet files are kept when present.
      ;;
    transport)
      [ "$(count "$rec/gauntlet-agent" -name run.jsonl -type f)" -ge 1 ] || { echo "check $id: a transport void without its run.jsonl" >&2; return 1; }
      [ "$(count "$rec/gauntlet-agent" -name result.json -type f)" = 0 ] || { echo "check $id: a transport void has a result.json" >&2; return 1; }
      [ "$t" -ge 1 ] || { echo "check $id: no transcript" >&2; return 1; } ;;
    completed)
      n=$(count "$rec/gauntlet-agent/results" -name result.json -type f)
      [ "$n" = 1 ] || { echo "check $id: $n Gauntlet result.json files, a completed run needs exactly one" >&2; return 1; }
      [ "$t" -ge 1 ] || { echo "check $id: no transcript" >&2; return 1; } ;;
  esac
}

bad=0
for id in $ids; do archive "$id" || bad=1; done
# Re-check what is on disk (an archive skipped as already promoted included);
# a run that failed above has no promoted directory.
for id in $ids; do
  [ -d "$out/$id" ] && { check "$id" "$out/$id" "$out/workspaces/$id" || bad=1; }
done
exit "$bad"
