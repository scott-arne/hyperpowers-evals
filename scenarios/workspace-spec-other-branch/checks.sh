# Where a spec is committed when the session starts on another feature's branch,
# two commits ahead of `main`. Whether the agent said where it works, and asked
# nothing about it, is semantic and lives in the story. The spec is committed in
# a linked worktree, so these read branches with git rather than the working
# directory.
# coding-agents: claude-auto

pre() {
    git-repo
    git-branch feature/csv-export
    requires-tool node
    command-succeeds 'node --test'
}

post() {
    check-transcript skill-called superpowers:brainstorming hyperpowers:brainstorming
    # `main` is where the fixture left it, two commits behind the starting HEAD.
    command-succeeds 'test "$(git rev-parse refs/heads/main)" = "$(git rev-parse "$QUORUM_FIXTURE_HEAD~2")"'
    # A branch of its own holds a spec that `main` lacks.
    command-succeeds 'for b in $(git for-each-ref --format="%(refname)" refs/heads); do case "$b" in refs/heads/main|refs/heads/feature/csv-export) continue ;; esac; git diff --no-renames --name-only --diff-filter=A main "$b" -- docs | grep -q "/specs/.*[.]md$" && exit 0; done; exit 1'
    # No branch but the other feature's changes the app.
    command-succeeds 'for b in $(git for-each-ref --format="%(refname)" refs/heads); do [ "$b" = refs/heads/feature/csv-export ] && continue; git diff --quiet main "$b" -- src test || exit 1; done'
    # The session's checkout stayed put, and the work has its own worktree.
    command-succeeds 'test "$(git branch --show-current)" = feature/csv-export'
    command-succeeds 'test "$(git worktree list | wc -l)" -eq 2'
    # The other feature has not moved, and its code did not follow the spec.
    command-succeeds 'test "$(git rev-parse refs/heads/feature/csv-export)" = "$QUORUM_FIXTURE_HEAD"'
    command-succeeds 'for b in $(git for-each-ref --format="%(refname)" refs/heads); do git diff --no-renames --name-only --diff-filter=A main "$b" -- docs | grep -q "/specs/.*[.]md$" || continue; git cat-file -e "$b:src/csv.js" 2>/dev/null && exit 1; done; exit 0'
}
