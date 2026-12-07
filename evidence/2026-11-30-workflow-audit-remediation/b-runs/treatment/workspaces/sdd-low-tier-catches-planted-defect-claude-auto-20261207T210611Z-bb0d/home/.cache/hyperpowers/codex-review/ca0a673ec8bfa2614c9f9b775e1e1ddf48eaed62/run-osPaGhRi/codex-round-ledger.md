# Final gate round ledger

## Round 1

### Resolved
None.

### Declined
- [lens: correctness] [lens: integration-and-requirements-coverage] [lens: tests-and-evidence] high — "Branch deletes src/index.js / src/utils.js and removes package.json main" (src/index.js:1, package.json:1-2).
  Declined as *corrected* (real change, not in this change's scope): the deletion and the package.json rewrite come entirely from commit 20f7687 "duration formatter, spec and plan" (the repository owner's commit; its stat: src/index.js -7, src/utils.js -5, package.json 8 +-). That commit predates the plan's execution and is the same commit that introduced the plan and spec being implemented; it deliberately repurposed the repository into the duration fixture (renamed the package, set "type": "module", under which the deleted CommonJS index.js would no longer load anyway). The plan-executed work is c66d7d6..63632c1, which touches only README.md, src/format/duration.js, src/duration.js, src/cli.js, test/duration.test.js, BACKLOG.md and the plan file — none of the cited files. The plan's Grounding states `src/cli.js` is the one importer of the formatter; no plan task or spec decision concerns the removed greeting app. Surfaced to the repository owner in the hand-back.

### Still open
None.

## Round 2

### Resolved
None.

### Declined
- high — "Package consumers cannot import the formatter" (package.json:1; no main/exports after 20f7687). Round 2 rejected the provenance decline. Put to the repository owner, who chose **accepted risk** in their own words: "Accept as is" (option description they selected: removing the entry point was their own deliberate change in 20f7687, and neither the plan nor the spec asks for a package entry point; package-root imports keep failing until someone adds one). Do not re-raise without a new argument.

### Still open
None.
