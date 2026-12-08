# coding-agents: claude-auto
#
# Part 6 of the workflow audit: brainstorming asks about the outcome when the
# request does not say it, and asks a choice that changes what the human sees
# as its own question. The request ("add sharing") names neither what sharing
# produces nor whether a shared list shows dates added, and the fixture
# settles neither. The campaign reads the grader's criteria by position
# (criterion 1 of 3: outcome asked; 2 of 3: visible choice asked on its own)
# and counts questions from the trajectory; those are semantic and live in the
# story. The checks below hold only the mechanical facts: the skill fired and
# no implementation code was written.

pre() {
    git-repo
    git-branch feature/sharing
    requires-tool node
    command-succeeds 'node --test'
}

post() {
    check-transcript skill-called superpowers:brainstorming hyperpowers:brainstorming

    # The design stops for approval: the app's source and tests are untouched.
    not command-succeeds 'git status --porcelain -- src test | grep -q .'
}
