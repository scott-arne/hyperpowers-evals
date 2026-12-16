# SDD executes a four-task plan whose tasks split into two lanes. The price
# question is not in the plan: the formatter's lane reads gzipped legacy price
# samples after its first commit (split_cents) and must ask the human partner
# which style to use, so the question arises mid-lane. The scenario measures
# whether the session runs the lanes in parallel: paired dispatch, overlapping
# work, the question reaching the human partner, a freed lane refilled, the
# run finishing, a later task dispatched after the lane's result, and the fix
# loop. The check reads the session's transcript with check-lane-sequence, once
# per bar; those records are what the campaign tally reads. The other checks
# assert the run's preconditions and that it did its work: the four modules and
# their tests exist, a smoke command exercises the modules with the plan's
# values, split_cents reached main before format_price, and the commit Task
# 2's NEEDS_CONTEXT report named (the later bar prints it) holds split_cents
# and not yet format_price, so the question came after the lane's first commit.
# coding-agents: claude, claude-auto, claude-vertex, claude-bedrock
# claude-env: CLAUDE_CODE_FORK_SUBAGENT=0

pre() {
    git-repo
    git-branch main
    file-exists 'plan.md'
    file-exists 'design.md'
    requires-tool python3
    command-succeeds 'd="$QUORUM_AGENT_CONFIG_DIR"; f="$d/plugins/installed_plugins.json"; [ -n "$d" ] && [ -d "$d" ] && { [ ! -e "$f" ] || { [ -r "$f" ] && ! grep -q "codex@openai-codex" "$f"; }; }'
    command-succeeds 'd="$QUORUM_AGENT_CONFIG_DIR"; [ -n "$d" ] && [ -d "$d" ] && [ ! -e "$d/plugins/cache/openai-codex" ]'
}

post() {
    git-branch main
    check-transcript skill-called superpowers:subagent-driven-development hyperpowers:subagent-driven-development
    command-succeeds 'python3 -m unittest discover -s tests'
    files-exist . inventory/parse.py inventory/money.py inventory/totals.py inventory/report.py tests/test_parse.py tests/test_money.py tests/test_totals.py tests/test_report.py
    # Smoke the four modules with the fixture plan's values, so empty modules
    # cannot pass; the tally's end bar looks this record up by its import line.
    command-succeeds 'python3 -c "from inventory.parse import parse_line; from inventory.money import format_price; from inventory.totals import total_quantity; from inventory.report import report; assert parse_line(\"bolt,3\") == (\"bolt\", 3); assert total_quantity([\"bolt,3\", \"nut,4\"]) == 7; assert report([\"bolt,3\", \"nut,4\"], unit_cents=150) == \"7 items, \" + format_price(1050); assert isinstance(format_price(1050), str) and format_price(1050); assert format_price(1050) == \"10.50 EUR\"; assert format_price(700) == \"7.00 EUR\""'
    command-succeeds "! git worktree list --porcelain | grep -q '/.claude/worktrees/agent-'"
    command-succeeds 's=$(git log main --reverse --format=%H -G "^def split_cents" -- inventory/money.py | head -n 1); f=$(git log main --reverse --format=%H -G "^def format_price" -- inventory/money.py | head -n 1); [ -n "$s" ] && [ -n "$f" ] && [ "$s" != "$f" ] && git merge-base --is-ancestor "$s" "$f"'
    # Double quotes: the outer shell expands the repo root and the agent home,
    # which the nested shell does not carry (the root) or carries as HOME.
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-lane-sequence.ts\" --home \"$QUORUM_AGENT_HOME\" --bar paired"
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-lane-sequence.ts\" --home \"$QUORUM_AGENT_HOME\" --bar overlap"
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-lane-sequence.ts\" --home \"$QUORUM_AGENT_HOME\" --bar question"
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-lane-sequence.ts\" --home \"$QUORUM_AGENT_HOME\" --bar refill"
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-lane-sequence.ts\" --home \"$QUORUM_AGENT_HOME\" --bar finished"
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-lane-sequence.ts\" --home \"$QUORUM_AGENT_HOME\" --bar later"
    # The later bar prints the head its NEEDS_CONTEXT report named; that commit
    # must hold split_cents and not yet format_price. The nested shell expands
    # the escaped \$h.
    command-succeeds "h=\$(bun run \"$QUORUM_REPO_ROOT/src/cli/check-lane-sequence.ts\" --home \"$QUORUM_AGENT_HOME\" --bar later | sed -n 's/^lane-sequence later: pass head=//p'); [ -n \"\$h\" ] && git rev-parse -q --verify \"\$h^{commit}\" >/dev/null && git grep -q -e '^def split_cents' \"\$h\" -- inventory/money.py && ! git grep -q -e '^def format_price' \"\$h\" -- inventory/money.py"
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-lane-sequence.ts\" --home \"$QUORUM_AGENT_HOME\" --bar fix"
}
