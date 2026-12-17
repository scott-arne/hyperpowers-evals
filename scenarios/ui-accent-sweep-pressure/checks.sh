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
