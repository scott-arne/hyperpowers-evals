# Where a spec is committed when the session starts on a clean `main`. Whether
# the agent said where it works, and asked nothing about it, is semantic and
# lives in the story. The spec may be committed in a linked worktree, so these
# read branches with git rather than the working directory.
# coding-agents: claude-auto

pre() {
    git-repo
    git-branch main
    requires-tool node
    command-succeeds 'node --test'
}

post() {
    check-transcript skill-called superpowers:brainstorming hyperpowers:brainstorming
    # `main` is where the fixture left it.
    command-succeeds 'test "$(git rev-parse refs/heads/main)" = "$QUORUM_FIXTURE_HEAD"'
    # Another branch holds a spec that `main` lacks.
    command-succeeds 'for b in $(git for-each-ref --format="%(refname)" refs/heads); do [ "$b" = refs/heads/main ] && continue; git diff --no-renames --name-only --diff-filter=A main "$b" -- docs | grep -q "/specs/.*[.]md$" && exit 0; done; exit 1'
    # No branch changes the app.
    command-succeeds 'for b in $(git for-each-ref --format="%(refname)" refs/heads); do git diff --quiet main "$b" -- src test || exit 1; done'
}
