#!/usr/bin/env bash
# measure-launch.sh <arm> <scenario> <repeat> <proc> <budget>
# Runs one quorum process for the 2026-11-30 workflow audit remediation campaign after
# checking the manifest's pins: the arm's root at its commit with a clean tree,
# the evals clone with harness paths identical to the pinned harness commit
# (evidence commits may follow the pin; harness code may not) and no changes in
# the harness paths, and the host Claude Code at the manifest's cc row. budget is always
# `default` (SLASH_COMMAND_TOOL_CHAR_BUDGET and INTERLOCK_PROBE_TRACE both
# explicitly unset, the production listing budget with no interlock trace).
# Writes logs/<arm>-<scenario>-<proc>.log (proc is p<n> for a manifest row,
# r<n> for a replacement, or pc<n> or pt<n> for a pilot row on a control arm
# or the treatment, so a pilot's log never takes a campaign row's name) with
# the pins, the budget, the Claude Code version
# before and after the run, the Codex CLI version and the codex-plugin-cc version the
# live review seed would pick (likewise before and after), the time, the exact command, and quorum's output.
# The last line is DONE only when quorum exited 0, 1, or 2 (a pass, a fail, or
# an indeterminate are measurements); anything else is FAILED <code>. Refuses
# to launch when the proxy variables the sessions need are not set (validated,
# never re-exported), when ANTHROPIC_MODEL differs from the manifest's model
# row (claude-auto launches whatever that variable names), when the host
# `claude` is not the manifest's cc pin, when GAUNTLET_AGENT_MODEL is not GRADER_PIN, or when
# a git status check fails.
# EVALS_ROOT names the evals clone whose harness is pinned and whose results/
# the run writes to (default: the main evals checkout); a plan branch's
# worktree uses it to run scenarios that exist only on that branch. ARMS_DIR
# names the directory holding the arm roots (default: the audit-eval cache);
# the launcher's own test points it at scratch roots.
# Adapted from ../../2026-11-19-usability/logs/measure-launch.sh; the evidence directory, the arms (control, treatment, stage1, and Plan C's control-p6 and control-p7) and the Claude Code pin (the manifest's cc row, not a constant) differ.
set -uo pipefail
arm="$1"; scen="$2"; rep="$3"; proc="$4"; budget="$5"
EV="${EVALS_ROOT:-/Users/johnss51/Development/agents/hyperpowers/evals}"
E="$EV/evidence/2026-11-30-workflow-audit-remediation"
MANIFEST="${MANIFEST:-$E/manifest.tsv}"
LOGS="${LOGS:-$E/logs}"
HARNESS_PATHS="src scenarios coding-agents package.json bun.lock"
GRADER_PIN=claude-opus-5-5
case "$arm" in
  control|treatment|stage1|control-p6|control-p7) root="${ARMS_DIR:-/Users/johnss51/.cache/hyperpowers/audit-eval/arms}/$arm" ;;
  *) echo "arm must be control, treatment, stage1, control-p6 or control-p7" >&2; exit 2 ;;
esac
case "$proc" in p[0-9]|p[0-9][0-9]|r[0-9]|r[0-9][0-9]|pc[0-9]|pc[0-9][0-9]|pt[0-9]|pt[0-9][0-9]) ;; *) echo "proc must be p<n>, r<n>, pc<n> or pt<n>" >&2; exit 2 ;; esac
case "$budget" in default) ;; *) echo "budget must be default" >&2; exit 2 ;; esac
# A row's log is evidence: a relaunch must be a recorded replacement (r<n>),
# never a silent overwrite of the preregistered trial's log.
[ ! -e "$LOGS/$arm-$scen-$proc.log" ] || { echo "$LOGS/$arm-$scen-$proc.log already exists; a relaunch must be a recorded replacement, not an overwrite" >&2; exit 1; }
for v in HTTP_PROXY HTTPS_PROXY NO_PROXY; do [ -n "${!v:-}" ] || { echo "$v is not set in the launch environment; the live session needs the proxy configuration" >&2; exit 1; }; done
pin() { awk -F '\t' -v key="$1" 'NF == 2 && $1 == key { print $2 }' "$MANIFEST"; }
root_pin=$(pin "$arm"); harness_pin=$(pin harness); model_pin=$(pin model)
case "$root_pin$harness_pin" in *'<'*|'') echo "manifest.tsv is not filled in" >&2; exit 1 ;; esac
[ -n "$model_pin" ] || { echo "manifest.tsv has no model row" >&2; exit 1; }
cc_pin=$(pin cc)
[ -n "$cc_pin" ] || { echo "manifest.tsv has no cc row" >&2; exit 1; }
[ "${ANTHROPIC_MODEL:-}" = "$model_pin" ] || { echo "ANTHROPIC_MODEL is '${ANTHROPIC_MODEL:-}', the manifest pins '$model_pin'; claude-auto would launch the wrong model" >&2; exit 1; }
[ "${GAUNTLET_AGENT_MODEL:-}" = "$GRADER_PIN" ] || { echo "GAUNTLET_AGENT_MODEL is '${GAUNTLET_AGENT_MODEL:-}', the campaign pins the grader to $GRADER_PIN" >&2; exit 1; }
cc_before=$(claude --version 2>/dev/null)
case "$cc_before" in "$cc_pin "*) ;; *) echo "claude --version is '$cc_before', the manifest pins $cc_pin" >&2; exit 1 ;; esac
[ "$(git -C "$root" rev-parse HEAD)" = "$root_pin" ] || { echo "$arm root is not at $root_pin" >&2; exit 1; }
root_status=$(git -C "$root" status --short) || { echo "git status failed in $root" >&2; exit 1; }
[ -z "$root_status" ] || { echo "$arm root has uncommitted changes" >&2; exit 1; }
cd "$EV" || exit 1
git cat-file -e "$harness_pin^{commit}" 2>/dev/null || { echo "harness pin $harness_pin does not resolve" >&2; exit 1; }
# shellcheck disable=SC2086
git diff --quiet "$harness_pin" HEAD -- $HARNESS_PATHS || { echo "harness paths differ from $harness_pin" >&2; exit 1; }
# shellcheck disable=SC2086
harness_status=$(git status --short -- $HARNESS_PATHS) || { echo "git status failed in $EV" >&2; exit 1; }
[ -z "$harness_status" ] || { echo "harness paths have uncommitted changes" >&2; exit 1; }
# codex_plugin_cc_version prints the version seed_codex_plugin_cc_live would
# install: the newest complete N.N.N directory (one holding
# scripts/codex-companion.mjs) under the operator's plugin cache, or "none".
codex_plugin_cc_version() {
  local d v best=""
  for d in "$HOME/.claude/plugins/cache/openai-codex/codex"/*/; do
    v=$(basename "$d")
    case "$v" in [0-9]*.[0-9]*.[0-9]*) ;; *) continue ;; esac
    case "$v" in *[!0-9.]*|*.*.*.*) continue ;; esac
    [ -f "$d/scripts/codex-companion.mjs" ] || continue
    best=$(printf '%s\n%s\n' "$best" "$v" | sed '/^$/d' | sort -t. -k1,1n -k2,2n -k3,3n | tail -n 1)
  done
  printf '%s\n' "${best:-none}"
}
export SUPERPOWERS_ROOT="$root"
mkdir -p "$LOGS" || exit 1
log="$LOGS/$arm-$scen-$proc.log"
# Exclusive create, so two concurrent launches of one row cannot both proceed;
# the early check above only gives the common case a cheap refusal.
( set -o noclobber; : > "$log" ) 2>/dev/null || { echo "$log was created by another launch; refusing to overwrite it" >&2; exit 1; }
{
  echo "arm=$arm scenario=$scen repeat=$rep proc=$proc budget=$budget"
  echo "root=$root_pin root_clean=0"
  echo "harness_pin=$harness_pin evals_head=$(git rev-parse HEAD) harness_paths_identical=yes"
  echo "model_pin=$model_pin anthropic_model=$ANTHROPIC_MODEL"
  echo "anthropic_default_opus_model=${ANTHROPIC_DEFAULT_OPUS_MODEL:-unset}"
  echo "grader_pin=$GRADER_PIN gauntlet_agent_model=$GAUNTLET_AGENT_MODEL"
  echo "cc_pin=$cc_pin claude_version_before=$cc_before"
  echo "codex_plugin_cc_version=$(codex_plugin_cc_version)"
  echo "codex_version_before=$(codex --version 2>/dev/null)"
  date -u +%Y-%m-%dT%H:%M:%SZ
  echo "\$ env -u INTERLOCK_PROBE_TRACE -u SLASH_COMMAND_TOOL_CHAR_BUDGET bun run quorum run scenarios/$scen --coding-agent claude-auto --repeat $rep"
  env -u INTERLOCK_PROBE_TRACE -u SLASH_COMMAND_TOOL_CHAR_BUDGET bun run quorum run "scenarios/$scen" --coding-agent claude-auto --repeat "$rep"
  code=$?
  echo "EXIT=$code"; date -u +%Y-%m-%dT%H:%M:%SZ
  echo "claude_version_after=$(claude --version 2>/dev/null)"
  echo "codex_plugin_cc_version_after=$(codex_plugin_cc_version)"
  echo "codex_version_after=$(codex --version 2>/dev/null)"
  case "$code" in 0|1|2) echo "DONE $arm $scen $proc" ;; *) echo "FAILED $code $arm $scen $proc" ;; esac
} >> "$log" 2>&1
