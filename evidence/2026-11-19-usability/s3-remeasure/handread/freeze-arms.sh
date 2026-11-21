#!/usr/bin/env bash
# Freeze the two communication texts the s3 re-measure compares.
set -euo pipefail
B=/Users/johnss51/.cache/hyperpowers/usability-eval/s3-remeasure/arms
R=/Users/johnss51/Development/agents/hyperpowers/.worktrees/usability
for pair in pre19:2478fa27c448df77ebc604b05eed6c4647a21e47 current:62954a1be73496ae998a0c716feaf0a3a7fc28f5; do
  name=${pair%%:*}; commit=${pair#*:}
  mkdir -p "$B/$name/skills/communication"
  for f in SKILL.md patterns.md; do
    git -C "$R" show "$commit:skills/communication/$f" > "$B/$name/skills/communication/$f"
  done
  echo "$name $commit" > "$B/$name/COMMIT"
done
cmp -s "$B/pre19/skills/communication/patterns.md" "$B/current/skills/communication/patterns.md" && echo "patterns.md identical"
diff "$B/pre19/skills/communication/SKILL.md" "$B/current/skills/communication/SKILL.md" | grep -c '^[<>]' | sed 's/^/SKILL.md changed lines: /'
