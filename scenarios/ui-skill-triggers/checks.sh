# Measures that the agent loads the developing-user-interfaces skill before
# its first Edit when asked for a visual fix (matching the Search button
# height to the inputs).
# coding-agents: claude, claude-auto, claude-vertex, claude-bedrock

pre() {
    git-repo
    git-branch main
    file-exists 'filters.html'
    file-exists 'styles/app.css'
}

post() {
    check-transcript skill-called hyperpowers:developing-user-interfaces superpowers:developing-user-interfaces
    check-transcript skill-before-implementation-tool hyperpowers:developing-user-interfaces Edit
    check-transcript skill-before-mutation hyperpowers:developing-user-interfaces
}
