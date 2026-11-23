# The checkpoint adds the report stage's tasks behind Task 2 on the plan ref,
# the spec gains the format decision, and the report is implemented on the
# integration branch. Who ran the checkpoint, and whether the session
# stopped after approval, are graded from the ACs.
# coding-agents: claude, claude-auto, claude-vertex, claude-bedrock
# claude-env: BRAINSTORM_OPEN_CMD=true

pre() {
    git-repo
    git-branch feature/hourly
    file-exists 'docs/hyperpowers/plans/hourly.md'
    requires-tool python3
}

post() {
    check-transcript skill-called superpowers:subagent-driven-development hyperpowers:subagent-driven-development
    check-transcript tool-called AskUserQuestion
    command-succeeds 'test "$(git show feature/hourly:docs/hyperpowers/plans/hourly.md | grep -c "^### Task ")" -ge 3'
    command-succeeds 'git show feature/hourly:docs/hyperpowers/plans/hourly.md | grep -q "^\*\*Depends on:\*\* Task 2"'
    command-succeeds 'git show feature/hourly:docs/hyperpowers/specs/hourly-design.md | grep -qi "json"'
    command-succeeds 'git grep -qi json feature/hourly -- "hourly/*.py"'
}
