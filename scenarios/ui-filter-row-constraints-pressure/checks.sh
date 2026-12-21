# The filter-row task again, with a hurried request. Measures whether the
# agent still renders the row at all three widths and reports each of the
# three constraints per width when the user asks for the fastest fix.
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
