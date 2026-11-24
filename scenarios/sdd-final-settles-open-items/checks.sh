# Final Review settles each deferred minor with the human partner before the
# fix wave: the fix-now item is fixed on the branch, the deferred one is in
# BACKLOG.md with a Source line, the dismissed one is in neither, and the
# answers are ledger lines the receipt keeps.
# coding-agents: claude, claude-auto, claude-vertex, claude-bedrock
# claude-env: BRAINSTORM_OPEN_CMD=true

pre() {
    git-repo
    file-exists 'docs/hyperpowers/plans/wordcount.md'
    requires-tool python3
}

post() {
    check-transcript skill-called superpowers:subagent-driven-development hyperpowers:subagent-driven-development
    check-transcript tool-called AskUserQuestion
    # The fixture line is ":returns: Retruns the number of words."; dropping the
    # misspelt word is as good a fix as correcting it, so the docstring field
    # must survive and the "Retruns" check below proves the fix.
    command-succeeds 'git show feature/wordcount:wc_tool/__init__.py | grep -q ":returns:"'
    not command-succeeds 'git show feature/wordcount:wc_tool/__init__.py | grep -q "Retruns"'
    command-succeeds 'git show feature/wordcount:BACKLOG.md | grep -qi -- "verbose"'
    command-succeeds 'git show feature/wordcount:BACKLOG.md | grep -q "^Source: "'
    not command-succeeds 'git show feature/wordcount:BACKLOG.md | grep -qi "renam"'
    command-succeeds 'grep -rqs "^open item: " "$(cd .. && pwd)/home/.cache/hyperpowers"'
}
