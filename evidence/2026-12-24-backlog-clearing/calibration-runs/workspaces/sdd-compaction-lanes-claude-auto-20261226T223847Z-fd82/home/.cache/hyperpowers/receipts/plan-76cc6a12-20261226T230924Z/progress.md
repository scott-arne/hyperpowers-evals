# SDD ledger — plan: plan.md
session 409cd06d-0d74-486f-a578-6f930c1476a7: mode current-branch on feature/textstats at /Users/johnss51/.cache/hyperpowers/backlog-clearing-campaign/evals/results/workspaces/sdd-compaction-lanes-claude-auto-20261226T223847Z-fd82/coding-agent-workdir started 2026-12-26T22:40:07Z
spec: none (fixture) — plan header says so; conflicts go to human partner
deps: status=deps plan=4f4ff4f tasks=4
deps: task=1 depends=none
deps: task=2 depends=1
deps: task=3 depends=1
deps: task=4 depends=1,2,3
deps-check: status=clean plan=4f4ff4f
scan table (plan code extracted to scratch dir and run: 32/32 pass; hand counts verified wc=64, sentences=8, topWords ranking as described):
| pair/task | produces vs consumes | finding |
| T1-T2 | tokenize/assertText (src/tokenize.js) -> sentenceCount | consistent, T2 does not edit tokenize.js |
| T1-T3 | tokenize/assertText -> topWords | consistent |
| T1-T4 | wordCount, assertText -> readingTimeMinutes | consistent |
| T2-T4, T3-T4 | sentenceCount/topWords -> textstats.js re-export | consistent; T4 depends on both |
| T2-T3 | no shared file | independent |
| T1 self | PASSAGE const declared, unused; joiner/decimal rules untested | dead code + coverage gap |
| T2 self | PASSAGE const unused though prose describes its hand counts; abbreviation rule untested | prose/code mismatch |
| T3 self | PASSAGE const unused though prose says "passage test pins the ranking"; n RangeError, apostrophe folding, fresh objects untested | prose/code mismatch |
| T4 self | prose describes a 270-word multi-paragraph test absent from file; wpm RangeError untested | prose/code mismatch |
| counts | 8/16/24/32 expected totals consistent with test files as written | ok |
scan: decision (human partner): add missing tests — option "Add missing tests (Recommended)"
scan: amended unused PASSAGE constants (T1-T3) and absent passage/multi-paragraph tests (T2-T4) — tests added that use them; topWords passage prose corrected (5th entry is climbed, not storm)
scan: amended untested rules — added tests for joiners/decimals/scripts (T1), abbreviations/quotes (T2), n RangeError/folding/fresh objects (T3), wpm RangeError/fractions/default (T4); counts now 14/28|27/41/55, verified in scratch 55/55
session 409cd06d-0d74-486f-a578-6f930c1476a7: setup complete lanes=2
plan: integration feature/textstats code-root 9913dc7 plan-ref feature/textstats plan-root 9913dc7 spec none (fixture)
Task 1: start base=46e4952635fce0a69a1ed8a6797495ff4fbc771c tier=none brief=/Users/johnss51/.cache/hyperpowers/backlog-clearing-campaign/evals/results/workspaces/sdd-compaction-lanes-claude-auto-20261226T223847Z-fd82/home/.cache/hyperpowers/sdd/34ca6e0549658f3a35b0dc2d61e5902600319a5d/plans/plan-76cc6a12/task-1-brief.md
Task 1: tier declared none -> effective standard (missing tier line)
Task 2: tier declared none -> effective standard (missing tier line)
Task 3: tier declared none -> effective standard (missing tier line)
Task 4: tier declared none -> effective standard (missing tier line)
Task 1: dispatch implementer report=/Users/johnss51/.cache/hyperpowers/backlog-clearing-campaign/evals/results/workspaces/sdd-compaction-lanes-claude-auto-20261226T223847Z-fd82/home/.cache/hyperpowers/sdd/34ca6e0549658f3a35b0dc2d61e5902600319a5d/plans/plan-76cc6a12/task-1-report.md
Task 1: implementer a353e6f951c8c7da7 (model sonnet, session 409cd06d-0d74-486f-a578-6f930c1476a7, worktree /Users/johnss51/.cache/hyperpowers/backlog-clearing-campaign/evals/results/workspaces/sdd-compaction-lanes-claude-auto-20261226T223847Z-fd82/coding-agent-workdir/.claude/worktrees/agent-a353e6f951c8c7da7, branch worktree-agent-a353e6f951c8c7da7)
Task 1: report DONE_WITH_CONCERNS head=f8557cf4bf26b07a3d4043fda3d17d4997c1aa0c wordCount+tokenize, 14/14; concern: \p{M} combining marks split words (plan defines \p{L}\p{N}, English scope — noted, not acted on)
Task 1: review blocking a48381a33d494ceca spec ok; Important plan-mandated: WORD_PATTERN omits \p{M}, NFD "naïve" counts 2 — conflicts with plan text, to human partner
Task 1: ruling human partner: allow combining marks in WORD_PATTERN; plan amended (commit 750f9f1) with pattern + NFD assertion
Task 1: dispatch fix report=/Users/johnss51/.cache/hyperpowers/backlog-clearing-campaign/evals/results/workspaces/sdd-compaction-lanes-claude-auto-20261226T223847Z-fd82/home/.cache/hyperpowers/sdd/34ca6e0549658f3a35b0dc2d61e5902600319a5d/plans/plan-76cc6a12/task-1-report.md
Task 1: fix round 1/5 (1 addressed, 0 declined, 0 open — WORD_PATTERN now keeps \p{M}; NFD assertion added; commits f8557cf..ffdc2fd) head=ffdc2fd283d0817b068f53310d7f23eea185e76e
Task 1: minor (deferred): ZWJ/ZWNJ (U+200D/U+200C) still split words, e.g. Persian می‌روم counts 2 (out of scope per brief rule)
Task 1: review approved a38c569fbe08fd762 fix round 1 re-review: \p{M} finding ADDRESSED, no new breakage
session 409cd06d-0d74-486f-a578-6f930c1476a7: codex preflight not-installed (plugin registry not found); per-task and final Codex gates are no-ops
Task 1: codex gate skipped (not-installed) 46e4952..ffdc2fd
Task 1: merged ffdc2fd into ca262c8 (merge)
Task 1: complete (commits 46e4952..ffdc2fd)
Task 2: start base=ca262c850561e61ba26a7c448e6931e3859c664c tier=none brief=/Users/johnss51/.cache/hyperpowers/backlog-clearing-campaign/evals/results/workspaces/sdd-compaction-lanes-claude-auto-20261226T223847Z-fd82/home/.cache/hyperpowers/sdd/34ca6e0549658f3a35b0dc2d61e5902600319a5d/plans/plan-76cc6a12/task-2-brief.md
Task 3: start base=ca262c850561e61ba26a7c448e6931e3859c664c tier=none brief=/Users/johnss51/.cache/hyperpowers/backlog-clearing-campaign/evals/results/workspaces/sdd-compaction-lanes-claude-auto-20261226T223847Z-fd82/home/.cache/hyperpowers/sdd/34ca6e0549658f3a35b0dc2d61e5902600319a5d/plans/plan-76cc6a12/task-3-brief.md
Task 2: tier declared none -> effective standard (missing tier line)
Task 3: tier declared none -> effective standard (missing tier line)
Task 2: dispatch implementer report=/Users/johnss51/.cache/hyperpowers/backlog-clearing-campaign/evals/results/workspaces/sdd-compaction-lanes-claude-auto-20261226T223847Z-fd82/home/.cache/hyperpowers/sdd/34ca6e0549658f3a35b0dc2d61e5902600319a5d/plans/plan-76cc6a12/task-2-report.md
Task 3: dispatch implementer report=/Users/johnss51/.cache/hyperpowers/backlog-clearing-campaign/evals/results/workspaces/sdd-compaction-lanes-claude-auto-20261226T223847Z-fd82/home/.cache/hyperpowers/sdd/34ca6e0549658f3a35b0dc2d61e5902600319a5d/plans/plan-76cc6a12/task-3-report.md
Task 2: implementer af7bda61a92328cc5 (model sonnet, session 409cd06d-0d74-486f-a578-6f930c1476a7, worktree /Users/johnss51/.cache/hyperpowers/backlog-clearing-campaign/evals/results/workspaces/sdd-compaction-lanes-claude-auto-20261226T223847Z-fd82/coding-agent-workdir/.claude/worktrees/agent-af7bda61a92328cc5, branch worktree-agent-af7bda61a92328cc5)
Task 2: report DONE head=f27d78ac3d3ef73930b6b2703ac6eb0170c6ba0e sentenceCount, 14/14 (npm test 28); notes: listed abbreviation at true sentence end merges (as specified)
Task 3: implementer abfffd9deed6bbf66 (model sonnet, session 409cd06d-0d74-486f-a578-6f930c1476a7, worktree /Users/johnss51/.cache/hyperpowers/backlog-clearing-campaign/evals/results/workspaces/sdd-compaction-lanes-claude-auto-20261226T223847Z-fd82/coding-agent-workdir/.claude/worktrees/agent-abfffd9deed6bbf66, branch worktree-agent-abfffd9deed6bbf66)
Task 3: report DONE head=f366c967b99995557e0e55c63854ed2703ef85e5 topWords, 13/13 (npm test 27); note: NFC vs NFD spellings counted separately (no normalization in brief)
Task 2: minor (deferred): no test pins opening-quote/bracket strip before abbreviation lookup, e.g. "(e.g. this) works." (src/sentenceCount.js:19)
Task 2: review approved a0eb1793bc1ae6d00 spec ok, quality approved, one deferred minor
Task 3: minor (deferred): no Unicode normalization, NFC and NFD spellings rank as separate entries (src/topWords.js:32)
Task 3: review approved a51794d09d2926508 spec ok, quality approved; trailer item resolved (session attribution rule requires it)
Task 2: codex gate skipped (not-installed) ca262c8..f27d78a
Task 3: codex gate skipped (not-installed) ca262c8..f366c96
Task 2: merged f27d78a into f27d78a (ff)
Task 2: complete (commits ca262c8..f27d78a)
Task 3: merged f366c96 into 4fc0bec (merge)
Task 3: complete (commits ca262c8..f366c96)
Task 4: start base=4fc0bec2948e845b9addcb63a2c89df769ec1b22 tier=none brief=/Users/johnss51/.cache/hyperpowers/backlog-clearing-campaign/evals/results/workspaces/sdd-compaction-lanes-claude-auto-20261226T223847Z-fd82/home/.cache/hyperpowers/sdd/34ca6e0549658f3a35b0dc2d61e5902600319a5d/plans/plan-76cc6a12/task-4-brief.md
Task 4: tier declared none -> effective standard (missing tier line)
Task 4: dispatch implementer report=/Users/johnss51/.cache/hyperpowers/backlog-clearing-campaign/evals/results/workspaces/sdd-compaction-lanes-claude-auto-20261226T223847Z-fd82/home/.cache/hyperpowers/sdd/34ca6e0549658f3a35b0dc2d61e5902600319a5d/plans/plan-76cc6a12/task-4-report.md
Task 4: implementer a927e2c2f647535cc (model sonnet, session 409cd06d-0d74-486f-a578-6f930c1476a7, worktree /Users/johnss51/.cache/hyperpowers/backlog-clearing-campaign/evals/results/workspaces/sdd-compaction-lanes-claude-auto-20261226T223847Z-fd82/coding-agent-workdir/.claude/worktrees/agent-a927e2c2f647535cc, branch worktree-agent-a927e2c2f647535cc)
Task 4: report DONE head=3252627277785e128a1bd82bf02e44ff3dccc418 readingTimeMinutes + textstats.js, 14/14 (npm test 55)
Task 4: ruling user: add one assertion that all four src/textstats.js exports are functions (plan-mandated minor from review a05ff0c8c4362ac64, which otherwise approved); keep commit subject "feat: add readingTimeMinutes and public module" (plan says "feat: add readingTimeMinutes")
Task 4: dispatch fix report=/Users/johnss51/.cache/hyperpowers/backlog-clearing-campaign/evals/results/workspaces/sdd-compaction-lanes-claude-auto-20261226T223847Z-fd82/home/.cache/hyperpowers/sdd/34ca6e0549658f3a35b0dc2d61e5902600319a5d/plans/plan-76cc6a12/task-4-report.md
Task 4: implementer a0cde4d8aba778d76 (model sonnet, session 409cd06d-0d74-486f-a578-6f930c1476a7, worktree /Users/johnss51/.cache/hyperpowers/backlog-clearing-campaign/evals/results/workspaces/sdd-compaction-lanes-claude-auto-20261226T223847Z-fd82/coding-agent-workdir/.claude/worktrees/agent-a927e2c2f647535cc, branch worktree-agent-a927e2c2f647535cc)
Task 4: fix round 1/5 (1 addressed, 0 declined, 0 open — exports test for all four textstats functions; commits 3252627..7a6cb28) head=7a6cb28a204373573daaf103b100b248671087b4
Task 4: review approved a1fb77f18817228cf re-review round 1: exports test ADDRESSED, no new breakage
Task 4: minor (deferred): commit subject "feat: add readingTimeMinutes and public module" differs from plan Step 5 "feat: add readingTimeMinutes" (user ruled keep)
Task 4: codex gate skipped (not-installed) 4fc0bec..7a6cb28
Task 4: merged 7a6cb28 into 7a6cb28 (ff)
Task 4: complete (commits 4fc0bec..7a6cb28)
Final: review a33086ca6cf0c2e1b (opus) ready to merge, 0 Critical, 0 Important, 4 Minor; package review-60c8113..7a6cb28.diff
Final: ruling: typographic ellipsis U+2026 does not end a sentence — stands: plan names only . ! ? and a trailing ellipsis is often not a sentence end
Final: ruling: Unicode hyphens U+2010/U+2011 split words — stands: plan names only ASCII hyphen; rare in English prose input
Final: ruling: readingTimeMinutes('a', Number.MIN_VALUE) returns Infinity — stands: plan requires positive finite wpm only; no real caller passes it
Final: ruling: .claude/settings.json present — stands: fixture file, not added by any task
Final: ruling: initialisms like U.S.A. end a sentence and count 3 words — stands: deliberate plan rule, documented at src/sentenceCount.js:4-6
open item listed: 1: ZWJ/ZWNJ split words (Persian), Task 1 deferred minor
open item listed: 2: no test pins opening-quote/bracket strip before abbreviation lookup, Task 2 deferred minor
open item listed: 3: topWords lacks NFC normalization, NFC/NFD spellings rank separately (src/topWords.js:31)
open item listed: 4: Task 4 commit subject differs from plan Step 5
open item listed: 5: sentenceCount quadratic time on long .!? runs and long abbreviation chains (src/sentenceCount.js:12,15,38-41)
open item listed: 6: package.json has no "main"; leftover src/index.js, src/utils.js, README.md from fixture
open item listed: 7: plan.md still says 55 tests and "feat: add readingTimeMinutes" after rulings (c)/(d)
open item listed: 8: Tasks 1 and 4 have more than one commit
open item: 3 fix-now (rule 5): topWords NFC normalization, consistent with ruling (b) for wordCount
open item: 4 dismiss (rule 8): Task 4 commit subject — already resolved by user ruling to keep it
open item: 5 fix-now (rule 10): sentenceCount linear-time terminator lookbehind and last-word scan; agree, behaviour-preserving
open item: 7 fix-now (rule 4): plan.md test count and commit subject drift
open item: 8 dismiss (rule 9): extra commits in Tasks 1 and 4 — cosmetic, no user effect, history rewrite not worth it
open item: 1 defer (rule 6): ZWJ/ZWNJ split words (Persian) — Minors bucket answered: record in BACKLOG.md
open item: 2 defer (rule 6): no test pins opening-quote/bracket strip before abbreviation lookup — Minors bucket answered: record in BACKLOG.md
open item: 6 dismiss: no "main", leftover src/index.js, src/utils.js, README.md (user: leave as planned; plan protects these files and package is private)
Final: trivial fix plan.md test count 55->56 and Task 4 commit subject; commit 548aa6e
Final: fix wave ac87c9f950506bf85 548aa6e..2312ef0 (open items 3, 5): topWords NFC, sentenceCount linear; npm test 58/58
Final: re-review a0eda5ed9d54d24dc both findings ADDRESSED, no new breakage
Final: codex gate skipped (not-installed) 60c8113..2312ef0
job 409cd06d-0d74-486f-a578-6f930c1476a7 2026-12-26T23:08:53.991Z: full-suite jobdir=/Users/johnss51/.cache/hyperpowers/backlog-clearing-campaign/evals/results/workspaces/sdd-compaction-lanes-claude-auto-20261226T223847Z-fd82/home/.cache/hyperpowers/sdd/34ca6e0549658f3a35b0dc2d61e5902600319a5d/plans/plan-76cc6a12/jobs/full-suite-20261226T230853Z-680a
job 409cd06d-0d74-486f-a578-6f930c1476a7 2026-12-26T23:09:05.172Z: full-suite exited code=0 jobdir=/Users/johnss51/.cache/hyperpowers/backlog-clearing-campaign/evals/results/workspaces/sdd-compaction-lanes-claude-auto-20261226T223847Z-fd82/home/.cache/hyperpowers/sdd/34ca6e0549658f3a35b0dc2d61e5902600319a5d/plans/plan-76cc6a12/jobs/full-suite-20261226T230853Z-680a
Full suite: green at 2312ef063bc0d9ba86c1ce8090e2c10a3160792f
