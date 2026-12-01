# Upstream Superpowers vs hyperpowers 6.20.0 (audit 2026-11-30)

## What was examined

- Upstream: `obra/superpowers` `main` at `22f0b463` (2026-11-03), tag **v7.0.2**. Shallow clone (200 commits) at
  `~/.cache/hyperpowers/audit-2026-11-30/upstream/superpowers`. Read only; nothing was run from it.
  GitHub API was reachable; the repo was last pushed 2026-11-28 (other branches), 378 open issues and PRs.
- Fork: `~/Development/agents/hyperpowers` at `d72aa600` (v6.20.0). Not modified.
- Last sync: `.upstream-version.json` records base tag **v6.3.0** (`b36e0829`, released 2026-08-12), merged
  2026-08-20 by port, in three batches (`097dbbb2`, `606a1d42`, `c4eb2bb5`, recorded by `e45ebbee`). I found no
  later sync commit. The fork is five upstream releases behind: 6.4.1, 6.4.2, 7.0.0, 7.0.1, 7.0.2.

## What is new upstream since v6.3.0

Source: upstream `RELEASE-NOTES.md` lines 1-213 and `git diff b36e082 HEAD` (154 files, +7715 / -12868; most
deletions are the removed plan documents).

| Release | Change | In the fork? |
|---|---|---|
| 6.4.1 (09-18) | New skill `diagnosing-superpowers` (transcript forensics, `path:line` evidence, scrubbed bundle) | No |
| 6.4.1 | `executing-plans` rebuilt as "Native" inline execution: same ledger and workspace as SDD, `task-start` / `task-done` helpers, one whole-branch review at the end, no check-ins | No. Fork's is the 517-word pre-6.4 stub |
| 6.4.1 | `writing-plans`: human reviews the saved plan before execution; **Review Focus** header section | No Review Focus. Fork goes straight to SDD |
| 6.4.1 | `code-reviewer.md`: "The spec is a vision document" and a "Declined to judge" list | No |
| 6.4.1 | TDD: "the project's suite defines green, not just your test file" | No (grep found no such text) |
| 6.4.1 | SDD: workspace collision fix for same-basename plans; `review-package` rejects empty ranges; opt-in nested mid-tier orchestrator on Claude Code | Fork has its own workspace machinery; no nested orchestrator |
| 6.4.2 (09-25) | `writing-plans`: plans record decisions (signatures, test assertions, spec values), not code bodies; "Proportion" self-review; `plan-document-reviewer-prompt.md` deleted | **No.** Fork still mandates full code |
| 7.0.0 (10-09) | Brainstorming rebuilt from scratch; builder check replaces spec-document reviewer; sizes work after understanding it | No. Fork has the 6.3.0 three-path router plus its own additions |
| 7.0.1 (10-21) | Brainstorming retune (read context first, approaches message, design doc always); three skills cut below 20,000 bytes with `references/`; `tests/skill-size/test-skill-size.sh` | SDD already split in the fork (step files). Three other fork skills exceed the cut |
| 7.0.1 | All of `docs/superpowers/plans/` deleted (15 files); specs kept | Same idea as the fork's "plan leaves the tree at finish" |
| 7.0.2 (11-03) | Brainstorming asks fewer questions (rule quoted below); SessionStart hook starts no child processes; helper scripts take `-C DIR`, refuse to run outside a repo, absolute-path invocation; `task-brief` handles `A1`/`6b`/`2.1` IDs and refuses an unclosed-fence brief; pressure-test files moved out of `skills/systematic-debugging/` | Mostly no; see borrow list |
| 6.4.1-7.0.2 | Harness work: OpenCode 2, Muse, Qwen, Antigravity manifest, Hermes, Pi, Copilot/PowerShell, Windows hook fixes | Not relevant to a Claude Code fork |
| 7.0.0 | Small fixes: `$1` in `awk` example (skill-argument substitution); debugging example that printed a secret | Fork already avoids the awk form; **still has the secret-printing example** (`skills/systematic-debugging/SKILL.md:95,99`) |

Direction from open issues and PRs (titles only, not merged, so not evidence of what will ship): brainstorming is
still being tuned (issue #2530 "v7's brainstorm questions are rather annoying", 50 comments; maintainer draft PR
#2756 "Tune brainstorming to be less annoying"); SDD controller context growth (PR #2358 reports controllers at
650k-781k tokens, with reviewer reports returning as messages the main cause; issue #2612 reports 830k); a helper
hardening wave from one contributor (#2736-#2746); requests for a "fast-track" mode (#2753) and parallel dispatch
(#2751); a PR to drop "When to Use" sections for token savings (#2632).

## Skill sizes (words; `wc -w`)

"Support" is every other `.md`/`.txt`/`.dot` in the skill directory. "Script lines" is non-prose files.

| Skill | Upstream SKILL.md | Upstream support | Fork SKILL.md | Fork support | Fork script lines (upstream) |
|---|---|---|---|---|---|
| using-superpowers / using-hyperpowers (bootstrap) | 492 | 2541 | 821 | 1693 | 0 (0) |
| brainstorming | 2658 | 1929 | 3728 (**25,142 bytes**) | 2395 | 1365 (1226) |
| writing-plans | 1639 | 0 | 2400 | 0 | 60 (0) |
| subagent-driven-development | 2897 | 4798 | 2215 | 17,450 | 7391 (336) |
| executing-plans | 2985 | 0 | 517 | 0 | 0 (87) |
| finishing-a-development-branch | 1269 | 0 | 5175 (**32,999 bytes**) | 1489 | 1102 (0) |
| requesting-code-review | 425 | 915 | 625 | 10,039 | 1985 (0) |
| receiving-code-review | 913 | 0 | 933 | 0 | 0 |
| writing-skills | 2409 | 11,637 | 3769 (**26,221 bytes**) | 10,024 | 169 (169) |
| test-driven-development | 1475 | 1310 | 1375 | 1310 | 0 |
| systematic-debugging | 1454 | 1732 | 1483 | 1731 | 230 (230) |
| using-git-worktrees | 1069 | 0 | 1931 | 0 | 0 |
| dispatching-parallel-agents | 865 | 0 | 880 | 0 | 0 |
| verification-before-completion | 580 | 0 | retired (`b884bd02`) | - | - |
| diagnosing-superpowers | 1071 | 5198 | absent | - | - |
| communication / profiling-performance / optimizing-performance | absent | - | 1777 / 1406 / 1779 | 3507 / 5155 / 1045 | 280 / 0 / 0 |
| **Total** | **22,201** | **30,060** | **30,814** | **55,838** | **12,582 (2,048)** |

Upstream's largest SKILL.md is 19,740 bytes; its test fails any file at 20,000 or more.

## Skill-by-skill differences that matter

**Bootstrap.** Identical text except the fork adds a third priority bullet and the "Asking Your Human Partner" and
"Showing Your Human Partner" sections: +329 words (5,042 vs 3,192 bytes) in every session, plus up to 1,200
characters of notices. Hooks: upstream registers one (SessionStart). The fork registers three: SessionStart,
PreToolUse on every `Agent|SendMessage`, and Stop on every turn end. Upstream's `hooks/session-start` (7.0.2) uses
only bash builtins; the fork's is 278 lines and spawns `cat`, `node` (up to three times), `git`, `find`, `date`
and helper scripts.

**Brainstorming.** Upstream dropped the three-path classifier the fork still uses. It now decides from what it
knows, reads the project first, and gates questions with this rule
(`skills/brainstorming/SKILL.md`, "The Conversation"):

> Ask a question only when the answer would change what gets built and neither the request nor the project
> answers it. Otherwise, state your call and your reason as a proposal they can correct, and move the work
> forward. Process steps are always your calls: writing things up, where files go, looking further, how to show
> something.

Other differences: the first question is the "why", asked open with no options (the fork says "Prefer multiple
choice questions when possible"); a first message that can carry a short design for approval when nothing is open;
an explicit "just dive in" opt-out when the skill self-triggered; one design-doc approval instead of the fork's
per-section approvals; a single **builder check** subagent (`skills/brainstorming/builder-check-prompt.md`, 23
lines) that produces at most one round of questions, in place of the fork's spec self-review plus Codex spec gate
(up to 4 rounds) plus user review. Upstream now writes a design doc even for a small change (a short one); the
fork's bounded path writes none. Visual companion: upstream offers it and waits for a yes; the fork opens it
without asking. Upstream's architectural path is roughly 4 mandatory steps (approaches, doc, approval, plan); the
fork's checklist is 10.

**Writing-plans.** The largest substantive gap. The fork still says "Document everything they need to know ...
code", "Repeat the code", "code blocks required for code steps", reader with "zero context ... questionable
taste". Upstream (`skills/writing-plans/SKILL.md`, "What a Step Contains"):

> A plan is the set of decisions the implementer cannot make alone. A plan longer than the code it describes has
> written the code instead.

Upstream reports plans in "a quarter of the time and about a third of the tokens" with the same 9/9
planted-defect result (their measurement, not reproduced here). The fork adds Grounding, Mirror, Depends-on, risk
tiers, stages, checkpoint tasks and the Codex plan gate; upstream adds Review Focus and a human plan review.
Upstream asks the human to choose Subagent-driven or Native; the fork never asks, by the owner's standing rule.

**SDD.** The same skeleton (brief file, report file, review package, one task reviewer with two verdicts, shared
five-round fix loop, single final fix wave). Per plan task, upstream's minimum is 2 dispatches (implementer, task
reviewer), 3 helper calls, and 1 ledger line. The fork's minimum for a standard-tier task is 2 dispatches plus a
Codex gate round, and about 9 ledger line kinds (branch, base, implementer identity, report, review, gate dir,
gate round, approved, merged, completion), plus claim, merge-back, branch delete and `sdd-state complete`. Final
phase: upstream 1 reviewer, at most 1 fix dispatch and 1 re-review. Fork: final claim, reviewer, settle-open-items
questions, fix wave, re-review, decision extractor, Codex final gate (up to 3 rounds), then finish with lease.
Pre-execution: upstream has no document gate; the fork has an approach gate, a spec gate and a plan gate.
Scripts: upstream 336 lines across 4 helpers; the fork 7,391 lines (`sdd-state` alone is 5,009).

One deliberate contrast, present upstream since before the fork's sync: upstream's "Rulings, not stalls" has the
controller decide plan conflicts itself, ledger a `Ruling:` and report all rulings at the end, stopping for only
four things. The fork routes plan conflicts and cap exhaustion to the human (BLOCKED, waiting board, handback) and
enforces continuity with the stop-guard hook. Upstream needs no hook because it removed most reasons to stop.

Model selection is the same in both (explicit model on every dispatch, mid-tier floor for reviewers, cheapest for
transcription). Upstream adds an opt-in nested orchestrator on a mid-tier model
(`skills/using-superpowers/references/claude-code-tools.md`), which it says measured "about half the cost and wall
clock".

**Executing-plans.** Upstream's is now a full skill (2,985 words) and its release notes say the old stub, which
the fork still ships, "measured the same as running with no plugin at all". The fork's stub still describes
check-ins and per-task review.

**Finishing.** Unchanged upstream since 6.3.0 (1,269 words). The fork's is 5,175 words (decision compile, open
items, modes, leases) and 13,000 bytes past the compaction cut.

**Writing-skills.** Upstream moved template/discovery, bulletproofing and flowchart material into `references/`
(SKILL.md 16,738 bytes). Testing method is unchanged: baseline pressure scenarios with subagents, wording
micro-tests against a no-guidance control with 5+ reps, plus the separate Quorum eval lab. I did not read the
fork's writing-skills body, so I cannot say which parts it already has; only that it is 26,221 bytes.

**Specs, plans, decisions.** Upstream: specs to `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md`,
"committed"; plans to `docs/superpowers/plans/`; no instruction to delete plans, though upstream deleted its own
in 7.0.1. No decision-record or ADR concept. The nearest things are the design doc's required "Approaches" part
and the end-of-run "Rulings I made" list. The fork's decision records have no upstream counterpart.

**SDD scratch location (the fork's rejected area).** Upstream still uses the working tree,
`<repo-root>/.superpowers/sdd/<plan>/`, and has invested further in it: a plan-path marker for same-basename
collisions, no longer overwriting a repo's own `.superpowers/sdd/.gitignore`, a new `sdd-repo` helper, `-C DIR`,
and exit 2 outside a repository. `git clean -fdx` still destroys it (the skill says so). `diagnosing-superpowers`
separately writes to `~/.superpowers/diagnosing-superpowers/<session-id>/`. Nothing here changes the fork's
reasons for a cache directory.

## Where upstream is leaner for the same outcome

| Measure | Upstream 7.0.2 | Fork 6.20.0 |
|---|---|---|
| Words injected at session start | 492 | 821 (+ notices) |
| Hooks registered / firing | 1; SessionStart only | 3; also every subagent dispatch and every turn end |
| Child processes in SessionStart | 0 | many (node, git, find, cat) |
| All SKILL.md words | 22,201 | 30,814 |
| Supporting prose words | 30,060 | 55,838 |
| Script lines under skills | 2,048 | 12,582 |
| SKILL.md files over the 20,000-byte cut | 0 (tested) | 3 (untested) |
| Mandatory review seats per standard task | 1 | 2 (task reviewer + Codex gate) |
| Review gates before execution | 1 builder check (projects only) | approach gate (conditional), spec gate, plan gate |
| Plan content | signatures and assertions | full code bodies |

Things upstream removed or simplified that the fork still carries: full-code plans and the "No Placeholders"
section; the brainstorming classifier and its nine-row red-flag table; per-section design approval; the old
executing-plans stub; pressure-test files inside skill directories (the fork had already removed these).

Problems the fork solved with machinery that upstream addresses in prose: premature stops (fork: stop-guard hook,
742-line `stop-guard.mjs`; upstream: "Rulings, not stalls" and four stop conditions); loss of skill text after
compaction (fork: re-read instructions and step table; upstream: keep every SKILL.md under the cut and read
`references/` at the step that needs it, enforced by a test). I have no evidence either way on whether upstream's
prose holds as well as the fork's hooks; the fork's own campaigns measured the hooks, upstream's notes do not
report stall rates.

## Worth borrowing, ranked

1. **Decision-level plans.** `skills/writing-plans/SKILL.md` ("What a Step Contains", self-review item 5
   "Proportion", the new Overview paragraph). Addresses plan-writing time and tokens, and the size of every task
   brief and review that inherits the plan. Effort: medium. It touches fork rules that assume full code (risk tier
   `low` = "the plan contains the complete content", cheapest-tier "transcription" implementers), so it needs an
   eval, not a paste.
2. **Size test, and splitting the three oversized skills.** `tests/skill-size/test-skill-size.sh` (31 lines) and
   the `skills/writing-skills/references/` split. Addresses silent truncation after compaction of
   finishing (32,999 bytes), writing-skills (26,221) and brainstorming (25,142); the fork currently relies on a
   "Read this file in full" instruction for brainstorming only. Effort: small for the test; medium for the
   splits (writing-skills is nearly a direct port; finishing can follow the SDD step-file pattern the fork
   already has).
3. **Review Focus, "vision document", "Declined to judge".** `skills/writing-plans/SKILL.md` header and
   `skills/requesting-code-review/code-reviewer.md`. Addresses crashes on inputs the spec implies but never
   names being graded Minor. Effort: small.
4. **TDD "project's suite defines green".** `skills/test-driven-development/SKILL.md` (one paragraph; upstream
   reports 11 of 12 probe runs ran only the named file). Effort: small.
5. **Secret-safe debugging example.** `skills/systematic-debugging/SKILL.md`; the fork's lines 95 and 99 still
   echo the variable's value. Effort: trivial.
6. **`task-brief` unclosed-fence refusal.** `skills/subagent-driven-development/scripts/task-brief`. The fork's
   45-line version toggles `infence` on every fence line, so one missing closing fence makes the brief run to the
   end of the plan, the bug upstream fixed in 7.0.2. Effort: small.
7. **The brainstorming question rule and builder check.** `skills/brainstorming/SKILL.md` ("Look Before You
   Ask", "The Conversation") and `builder-check-prompt.md`. Addresses question volume and review rounds before
   the user sees a spec. Effort: large, and eval-gated: the fork's own trigger-calibration work reverted four
   levers, and upstream has retuned this three times in six weeks with a fourth in draft. Borrow the question
   rule as a single paragraph first; wait on the rest until upstream settles.
8. **Fork-free SessionStart.** `hooks/session-start`. Addresses hook latency on a host where process starts are
   slow under load. Effort: medium; the base injection ports directly, the fork's three notices need node and
   would have to be gated or made lazy.
9. **Native executing-plans.** `skills/executing-plans/SKILL.md`, `scripts/task-start`, `scripts/task-done`.
   Addresses the fork's stub for the cases where inline execution is explicitly requested. Effort: medium to
   large (rebind to the fork's `sdd-dir` and ledger). Low priority given SDD is always the default here.
10. **diagnosing-superpowers.** `skills/diagnosing-superpowers/` (19 files). Addresses the session forensics the
    fork does by hand. Effort: medium (strip the upstream issue-filing steps, move its workspace under the cache).
11. **Nested mid-tier orchestrator (trial only).** `skills/using-superpowers/references/claude-code-tools.md`.
    Addresses controller cost. Effort: large and risky: the fork's stop-guard and dispatch-guard key on the
    controller session, and they would need to work one layer down.

## Not worth adopting

- **Working-tree `.superpowers/sdd` scratch.** Still destroyed by `git clean -fdx`, still needs a self-ignoring
  `.gitignore`, and the fork's state branch, claims and cross-session board depend on the cache layout.
- **Asking the human to pick Subagent-driven or Native at handoff.** Contradicts the owner's standing rule.
- **Wholesale brainstorming 7.x.** Moving target (see item 7); it also removes the bounded path's "no spec file"
  and the decisions-index read the fork's records depend on.
- **"Rulings, not stalls" as a replacement for human escalation.** It is cheaper, but it moves plan-conflict
  decisions from the human to the controller and reports them after the fact. That is a policy choice for the
  owner, and the fork's decision records assume the human made those calls. Worth a look only for
  Minor-severity conflicts.
- **Offer-then-wait for the visual companion.** The fork's open-without-asking is one fewer turn.
- **Harness manifests and adapters** (Muse, Antigravity, OpenCode 2, Hermes, Pi, Qwen, PowerShell hook form),
  **issue/PR templates**, and **`CLAUDE.md` removed in favour of `AGENTS.md`**: none apply to this fork.
- **`verification-before-completion`** as a separate skill: the fork retired it on purpose; upstream's
  executing-plans depends on it, so a port of item 9 must fold that reference into the fork's flows.

## Not verified

- Upstream's measured claims (plan tokens, filler-question counts, half-cost orchestrator) are quoted from its
  release notes; I reproduced none.
- I did not read in full: the fork's `writing-skills`, `finishing-a-development-branch`, `using-git-worktrees`,
  `setup.md`, `task-loop.md`, `fix-loop.md`, or either repo's `visual-companion.md`. Comparisons for those rest
  on sizes, headings and greps.
- Only upstream `main` was cloned. PR #2358 targets a `dev` branch I did not examine, so unreleased upstream work
  may differ from what is described here.
- Open PRs and issues were read by title, plus the opening of three PR bodies and one issue. None are merged.
- v6.4.0 was never shipped upstream; whether the fork ported individual post-6.3.0 changes without recording them
  was checked only by grepping for the specific texts named above.
- Word counts are `wc -w`; byte counts are `wc -c`. "Process spawn" counts for the fork's hook are from reading
  the script, not from tracing it.
- Whether the fork's `task-brief` unclosed-fence behaviour causes trouble in practice was inferred from the awk
  code, not tested.
