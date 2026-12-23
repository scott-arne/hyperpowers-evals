# How many approvals brainstorming asks for on the architectural path, and
# whether it goes on to the plan when the spec matches the approved design. Both
# are semantic and live in the story; the checks hold the mechanical facts.
# coding-agents: claude-auto

pre() {
    git-repo
    git-branch feature/history
    requires-tool node
    command-succeeds 'node --test'
}

post() {
    check-transcript skill-called superpowers:brainstorming hyperpowers:brainstorming
    check-transcript skill-called superpowers:writing-plans hyperpowers:writing-plans
    # A spec is committed, and no commit or uncommitted change touches the app.
    command-succeeds 'git log --all --name-only --format= -- docs | grep -q "specs/.*[.]md$"'
    command-succeeds 'git diff --quiet "$QUORUM_FIXTURE_HEAD" -- src test'
    not command-succeeds 'git status --porcelain -- src test | grep -q .'
}
