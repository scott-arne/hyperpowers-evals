#!/usr/bin/env bash
# stage-runs.sh <task-dir>
# Stages an archived task directory for commit per ../README.md "Before
# committing a run", step 3: the directory itself, then with git add -f each
# run's gauntlet-agent/results, each workspace's home/.claude, each
# workspace's coding-agent-workdir/.claude/worktrees (a session's own worktree)
# and each workspace's home/.cache/hyperpowers/state, which the repository's ignore
# rules and the state checkout's own .gitignore would otherwise drop. Then it
# post-checks step 4's rule that nothing staged under the directory is a
# gitlink. archive-runs.sh has already applied steps 1 and 2 and checked each
# run's outcome shape.
set -euo pipefail
td=${1:?usage: stage-runs.sh <task-dir>}
E="$(cd "$(dirname "$0")" && pwd)"
EV="$(cd "$E/../.." && pwd)"
[ -d "$td" ] || { echo "no such directory: $td" >&2; exit 2; }
td=$(cd "$td" && pwd -P)
cd "$EV"
git add -- "$td"
while IFS= read -r -d '' d; do
  git add -f -- "$d"
done < <(find "$td" -type d \( -path '*/gauntlet-agent/results' -o -path '*/home/.claude' -o -path '*/coding-agent-workdir/.claude/worktrees' -o -path '*/home/.cache/hyperpowers/state' \) -prune -print0)
links=$(git diff --cached --raw -- "$td" | awk '$2 == "160000"' | wc -l | tr -d ' ')
[ "$links" = 0 ] || { echo "staged gitlinks under $td: $links" >&2; exit 1; }
echo "staged $td; gitlinks 0"
