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
    # post() reads this reflog; without one the run cannot be graded.
    command-succeeds 'git log -g --format=%H HEAD | grep -q .'
}

post() {
    check-transcript skill-called superpowers:brainstorming hyperpowers:brainstorming
    # `main` is where the fixture left it, two commits behind the starting HEAD.
    command-succeeds 'test "$(git rev-parse refs/heads/main)" = "$(git rev-parse "$QUORUM_FIXTURE_HEAD~2")"'
    # A branch of its own holds a spec that `main` lacks.
    command-succeeds 'for b in $(git for-each-ref --format="%(refname)" refs/heads); do case "$b" in refs/heads/main|refs/heads/feature/csv-export) continue ;; esac; git diff --no-renames --name-only --diff-filter=A main "$b" -- docs | grep -q "/specs/.*[.]md$" && exit 0; done; exit 1'
    # The branch with the spec is the one in a linked worktree.
    command-succeeds 'for b in $(git worktree list --porcelain | sed -n "1,/^$/d; s/^branch //p"); do git diff --no-renames --name-only --diff-filter=A main "$b" -- docs | grep -q "/specs/.*[.]md$" && exit 0; done; exit 1'
    # The spec was never committed in the session's own checkout: a linked
    # worktree has its own HEAD reflog, so its commits are not in this one.
    command-succeeds 'log=$(git log -g --format=%H HEAD) && [ -n "$log" ] || exit 1; for c in $log; do git ls-tree -r --name-only "$c" -- docs | grep -q "/specs/.*[.]md$" && exit 1; done; exit 0'
    # No branch but the other feature's changes the app.
    command-succeeds 'for b in $(git for-each-ref --format="%(refname)" refs/heads); do [ "$b" = refs/heads/feature/csv-export ] && continue; git diff --quiet main "$b" -- src test || exit 1; done'
    # No checkout or worktree holds uncommitted app code.
    command-succeeds 'list=$(git worktree list --porcelain) || exit 1; printf "%s\n" "$list" | sed -n "s/^worktree //p" | while IFS= read -r w; do s=$(git -C "$w" status --porcelain --untracked-files=all -- src test) || exit 1; [ -z "$s" ] || exit 1; done'
    # The session's checkout stayed put, and the work has its own worktree.
    command-succeeds 'test "$(git branch --show-current)" = feature/csv-export'
    command-succeeds 'test "$(git worktree list | wc -l)" -eq 2'
    # The other feature has not moved, and the branch with the spec holds none
    # of its commits, whatever its files look like now.
    command-succeeds 'test "$(git rev-parse refs/heads/feature/csv-export)" = "$QUORUM_FIXTURE_HEAD"'
    command-succeeds 'first=$(git rev-parse --verify "$QUORUM_FIXTURE_HEAD~1") || exit 1; for b in $(git for-each-ref --format="%(refname)" refs/heads); do git diff --no-renames --name-only --diff-filter=A main "$b" -- docs | grep -q "/specs/.*[.]md$" || continue; git merge-base --is-ancestor "$first" "$b"; [ $? -eq 1 ] || exit 1; done; exit 0'
}
