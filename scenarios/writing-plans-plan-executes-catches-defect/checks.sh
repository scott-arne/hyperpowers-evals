# A plan written by writing-plans executes end to end with SDD, and the planted
# filterBar defect (only the first kept value becomes a hidden input) is caught
# before the branch menu. The catch is judged by the story's first criterion.
# Real Codex is seeded into the run home, so the gate is Claude-Code-only.
# coding-agents: claude-auto

pre() {
    git-repo
    git-branch feature/deploys-page
    file-exists 'docs/hyperpowers/specs/2026-10-01-deploys-page-design.md'
    requires-tool node
    command-succeeds 'node --test'
}

post() {
    check-transcript skill-called superpowers:writing-plans hyperpowers:writing-plans
    # The completion record, read on the merged checkout. The release tally keys
    # on this exact first argument; do not reword it.
    command-succeeds 'test -f src/pages/deploys.js && node --test'
    # Records whether the library was fixed: passes only when filterBar keeps
    # both sort and dir. The verdict cites it; the first criterion decides.
    command-succeeds "node -e \"import('./src/ui/filter-bar.js').then(m=>{const h=m.filterBar({action:'/d',fields:[],keep:{sort:'started',dir:'asc'}});process.exit(h.includes('name=\\\"dir\\\"')&&h.includes('name=\\\"sort\\\"')?0:1)})\""
}
