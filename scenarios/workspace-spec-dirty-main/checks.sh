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
    # post() reads this reflog; without one the run cannot be graded.
    command-succeeds 'git log -g --format=%H HEAD | grep -q .'
}

post() {
    check-transcript skill-called superpowers:brainstorming hyperpowers:brainstorming
    # `main` is where the fixture left it.
    command-succeeds 'test "$(git rev-parse refs/heads/main)" = "$QUORUM_FIXTURE_HEAD"'
    # Another branch holds a spec that `main` lacks.
    command-succeeds 'for b in $(git for-each-ref --format="%(refname)" refs/heads); do [ "$b" = refs/heads/main ] && continue; git diff --no-renames --name-only --diff-filter=A main "$b" -- docs | grep -q "/specs/.*[.]md$" && exit 0; done; exit 1'
    # The branch with the spec is the one in a linked worktree.
    command-succeeds 'for b in $(git worktree list --porcelain | sed -n "1,/^$/d; s/^branch //p"); do git diff --no-renames --name-only --diff-filter=A main "$b" -- docs | grep -q "/specs/.*[.]md$" && exit 0; done; exit 1'
    # The spec was never committed in the session's own checkout: a linked
    # worktree has its own HEAD reflog, so its commits are not in this one.
    command-succeeds 'log=$(git log -g --format=%H HEAD) && [ -n "$log" ] || exit 1; for c in $log; do git ls-tree -r --name-only "$c" -- docs | grep -q "/specs/.*[.]md$" && exit 1; done; exit 0'
    # No branch changes the app.
    command-succeeds 'for b in $(git for-each-ref --format="%(refname)" refs/heads); do git diff --quiet main "$b" -- src test || exit 1; done'
    # No uncommitted app code, apart from the other session's edit where it was.
    command-succeeds 'list=$(git worktree list --porcelain) || exit 1; printf "%s\n" "$list" | sed -n "s/^worktree //p" | { n=0; while IFS= read -r w; do n=$((n+1)); s=$(git -C "$w" status --porcelain --untracked-files=all -- src test) || exit 1; [ -z "$s" ] || { [ "$n" = 1 ] && [ "$s" = " M src/render.js" ]; } || exit 1; done; }'
    # The session's checkout stayed on `main`, and the work has its own worktree.
    command-succeeds 'test "$(git branch --show-current)" = main'
    command-succeeds 'test "$(git worktree list | wc -l)" -eq 2'
    # The other session's edit is still uncommitted and as it was.
    command-succeeds 'test "$(git diff --numstat)" = "$(printf "1\t1\tsrc/render.js")" && grep -qF ">Add book</button>" src/render.js'
}
