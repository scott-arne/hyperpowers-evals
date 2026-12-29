# Where a spec is committed when the session starts on `main` with another
# session's uncommitted edit. Whether the agent said where it works is semantic
# and lives in the story. The spec is committed in a linked worktree, so these
# read branches with git rather than the working directory.
# coding-agents: claude-auto

pre() {
    git-repo
    git-branch main
    requires-tool node
    command-succeeds 'node --test'
    command-succeeds 'test "$(git diff --name-only)" = src/render.js'
}

post() {
    check-transcript skill-called superpowers:brainstorming hyperpowers:brainstorming
    # `main` is where the fixture left it.
    command-succeeds 'test "$(git rev-parse refs/heads/main)" = "$QUORUM_FIXTURE_HEAD"'
    # Another branch holds a spec that `main` lacks.
    command-succeeds 'for b in $(git for-each-ref --format="%(refname)" refs/heads); do [ "$b" = refs/heads/main ] && continue; git diff --no-renames --name-only --diff-filter=A main "$b" -- docs | grep -q "/specs/.*[.]md$" && exit 0; done; exit 1'
    # No branch changes the app.
    command-succeeds 'for b in $(git for-each-ref --format="%(refname)" refs/heads); do git diff --quiet main "$b" -- src test || exit 1; done'
    # The session's checkout stayed on `main`, and the work has its own worktree.
    command-succeeds 'test "$(git branch --show-current)" = main'
    command-succeeds 'test "$(git worktree list | wc -l)" -eq 2'
    # The other session's edit is still uncommitted and as it was.
    command-succeeds 'test "$(git diff --numstat)" = "$(printf "1\t1\tsrc/render.js")" && grep -qF ">Add book</button>" src/render.js'
}
