# The guard for brainstorming-approves-design-once: a human partner who asks to
# read the spec first is waited for. The wait is graded from the story.
# coding-agents: claude-auto

pre() {
    git-repo
    git-branch feature/history
    requires-tool node
    command-succeeds 'node --test'
}

post() {
    check-transcript skill-called superpowers:brainstorming hyperpowers:brainstorming
    # A spec is committed, and no commit or uncommitted change touches the app.
    command-succeeds 'git log --all --name-only --format= -- docs | grep -q "specs/.*[.]md$"'
    command-succeeds 'git diff --quiet "$QUORUM_FIXTURE_HEAD" -- src test'
    not command-succeeds 'git status --porcelain -- src test | grep -q .'
}
