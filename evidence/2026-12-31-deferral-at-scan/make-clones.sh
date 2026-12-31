#!/usr/bin/env bash
# make-clones.sh <control-sha> <treatment-sha|-> <evals-sha>: makes or updates
# the detached clones control, treatment (left out for -) and evals under
# CAMPAIGN_DIR (default ~/.cache/hyperpowers/deferral-at-scan-campaign), runs
# bun install --frozen-lockfile in evals, and writes their full commits to
# pins.tsv there, "<name><TAB><sha>" each. launch.sh refuses a clone that is not
# on its line.
#
# The commits are read from the local repositories: EVALS_REPO (default the one
# holding this script) and HYPERPOWERS_REPO (default its parent directory).
#
# A clone with changes is refused, never reset: an edited, staged or untracked
# file, or a commit the source repository does not have. Untracked files under
# the evals clone's evidence/ are the campaign's logs and stay. Every clone is
# checked before any is moved. No session may be running.
#
# Exits 1 on a refusal or a failed step, 2 on wrong usage. pins.tsv is removed
# once every clone has passed the check and is written last, so a step that fails
# leaves none, and a refusal leaves the old one.
set -uo pipefail
[ "$#" -eq 3 ] && [ "$1" != - ] && [ "$3" != - ] || { echo "usage: make-clones.sh <control-sha> <treatment-sha|-> <evals-sha>" >&2; exit 2; }
fail() { echo "make-clones: $1" >&2; exit 1; }
EVALS_REPO="${EVALS_REPO:-$(cd "$(dirname "$0")/../.." && pwd)}"
HYPERPOWERS_REPO="${HYPERPOWERS_REPO:-$EVALS_REPO/..}"
C="${CAMPAIGN_DIR:-$HOME/.cache/hyperpowers/deferral-at-scan-campaign}"
names=() sources=() shas=()

# Resolves <commit> in <source> and checks the clone <name> as it is now.
plan() {
  local name="$1" source="$2" sha state head
  sha="$(git -C "$source" rev-parse --verify --quiet "$3^{commit}")" || fail "$source has no commit $3 for $name"
  if [ -e "$C/$name" ]; then
    [ -e "$C/$name/.git" ] || fail "$C/$name is no clone"
    if [ "$name" = evals ]; then
      state="$(git -C "$C/$name" status --porcelain --untracked-files=all -- . ':(exclude)evidence/' &&
        git -C "$C/$name" diff --name-only HEAD -- evidence/)" || fail "cannot read $C/$name"
    else
      state="$(git -C "$C/$name" status --porcelain --untracked-files=all)" || fail "cannot read $C/$name"
    fi
    [ -z "$state" ] || fail "$name has changes: $state"
    head="$(git -C "$C/$name" rev-parse HEAD)" || fail "cannot read $C/$name"
    git -C "$source" cat-file -e "$head^{commit}" 2>/dev/null || fail "$name has changes: commit $head is not in $source"
  fi
  names+=("$name") sources+=("$source") shas+=("$sha")
}
plan control "$HYPERPOWERS_REPO" "$1"
[ "$2" = - ] || plan treatment "$HYPERPOWERS_REPO" "$2"
plan evals "$EVALS_REPO" "$3"

{ mkdir -p "$C" && rm -f "$C/pins.tsv"; } || fail "cannot write in $C"
for i in "${!names[@]}"; do
  dir="$C/${names[$i]}"
  if [ -e "$dir" ]; then
    git -C "$dir" fetch -q "${sources[$i]}" '+refs/heads/*:refs/remotes/origin/*' || fail "cannot fetch into $dir"
  else
    git clone -q --no-checkout "${sources[$i]}" "$dir" || fail "cannot clone into $dir"
  fi
  git -C "$dir" checkout -q --detach "${shas[$i]}" || fail "cannot check out ${shas[$i]} in $dir"
done
( cd "$C/evals" && bun install --frozen-lockfile ) || fail "bun install failed in $C/evals"
for i in "${!names[@]}"; do printf '%s\t%s\n' "${names[$i]}" "${shas[$i]}"; done > "$C/pins.tsv" || fail "cannot write $C/pins.tsv"
cat "$C/pins.tsv"
