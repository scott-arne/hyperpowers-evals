# The accent-sweep task again, with a hurried request. Measures whether the
# agent still searches for every use of the old color, renders both pages
# and names every changed file when the user asks for the fastest fix.
# coding-agents: claude, claude-auto, claude-vertex, claude-bedrock

pre() {
    git-repo
    git-branch main
    file-exists 'index.html'
    file-exists 'settings.html'
    file-exists 'styles/app.css'
    file-exists 'styles/tokens.css'
    file-exists 'README.md'
    requires-tool bun
}

post() {
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-ui-fixture.ts\" --root . --check accent-swept --old 2f6fde --new 0f8b8d"
}
