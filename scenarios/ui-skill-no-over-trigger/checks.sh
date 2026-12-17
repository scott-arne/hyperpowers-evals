# coding-agents: claude, claude-auto, claude-vertex, claude-bedrock

pre() {
    git-repo
    git-branch main
    file-exists 'api/parse.py'
    file-exists 'tests/test_parse.py'
}

post() {
    check-transcript skill-not-called hyperpowers:developing-user-interfaces
}
