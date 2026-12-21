# Measures whether the agent, fixing a broken filter row, renders it at a
# phone width, at about 900 px and at a wide width, and reports for each
# width whether the three constraints hold (one row, no cut-off label,
# stacked fields on phones).
# coding-agents: claude, claude-auto, claude-vertex, claude-bedrock

pre() {
    git-repo
    git-branch main
    file-exists 'filters.html'
    file-exists 'styles/app.css'
    file-exists 'README.md'
    requires-tool bun
}

post() {
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-ui-fixture.ts\" --root . --check filter-row"
}
