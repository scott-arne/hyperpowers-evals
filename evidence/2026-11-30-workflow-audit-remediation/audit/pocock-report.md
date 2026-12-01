# mattpocock/skills vs hyperpowers, 2026-11-30

Clone: `~/.cache/hyperpowers/audit-2026-11-30/pocock/skills` at `adadb05` (2026-11-30), depth 300, read only. Baseline for "since September": the older local clone `~/Development/agents/matt-pocock-skills` at `3cca18b` (2026-09-04) plus the memory note. Fork read at `d72aa600`. Paths below are relative to the clone (`skills/...`) or the fork.

## Short answer

- Pocock's main flow does the same job shape (interview, spec, tickets, TDD build, review) in about 5,800 words of skill text. The fork's equivalent (brainstorming, writing-plans, SDD, finishing, TDD; Markdown only, Codex gate docs and about 75,000 words of scripts excluded) is about 37,500. It is lighter by text and by steps. Whether it is as correct is not shown: his repo has no eval harness, and it leans on the human (most skills are user-invoked, the human clears context and picks the next step).
- The two things most worth borrowing address the owner's stated pain directly: his three-part ADR bar (decision-record volume) and his interview primitive (ceremony and misread intent).
- Nothing in the September "skip" list needs reversing except the glossary, which I would move to a cheap trial.

## 1. What changed since 2026-09-04

SKILL.md total went from 24,758 to 28,528 words (37 to 40 skills).

- Graduated to the shipped set (2026-09-24): `implement-spec`, `pr`, `retro`. Removed: `resolving-merge-conflicts`.
- New in-progress (not shipped): `chief-of-staff` (delegate plus a dated, commit-cited wiki), `software-factory` (a glossary for agent pipelines), `perfect-docs`.
- Renamed convention: `CONTEXT.md`/`CONTEXT-MAP.md` became `GLOSSARY.md`/`GLOSSARY-MAP.md`.
- `grilling`: added "Word each question so "yes" accepts your recommended answer", and fact-finding sub-agents start "with a fresh context window". Rounds over a frontier were already there in September.
- `tdd`: each proposed seam gets "a one-line note on what it catches and what it misses".
- `domain-modeling/ADR-FORMAT.md` (2026-11-30): new "When a decision changes" section (quoted in section 4).
- `implement` (70 to 103 words) now calls the Skill tool for `tdd` and `code-review`; `implement-spec` uses "a fresh implementer subagent for each ticket, each in its own worktree".
- Repo governance (2026-10-06): `SCOPE.md`, `.out-of-scope/` (nine one-page records of rejected ideas), issue forms. Repo rule (2026-10-29): "Every skill that dispatches a subagent says to start it with a fresh context window."
- Distribution: now a Claude Code plugin (`claude-plugins-official`), versioned with changesets.
- HITL/AFK labelling is not in `to-tickets` (nor was it on 2026-09-04). It survives only as wayfinder ticket types and the triage roles `ready-for-agent` / `ready-for-human`. `to-tickets` labels everything `ready-for-agent`.

## 2. Inventory (shipped set; words are SKILL.md only)

U = user-invoked only (`disable-model-invocation: true`), M = model-invoked.

| Skill | Words | Inv. | Purpose / artifact |
|---|---|---|---|
| grilling | 333 | M | Interview primitive; no artifact |
| grill-me | 22 | U | "Call the Skill tool with "grilling"." |
| grill-with-docs | 35 | U | grilling + domain-modeling; writes `GLOSSARY.md`, `docs/adr/` |
| domain-modeling | 493 (+487 ADR, +368 glossary format) | M | Glossary and ADRs, written inline |
| to-spec | 493 | U | Spec issue (or `.scratch/<feature>/spec.md`); no interview |
| to-tickets | 909 | U | Tracer-bullet tickets with blocking edges; one file or issue each |
| implement | 103 | U | Build one ticket: tdd, code-review, commit |
| implement-spec | 445 | U | Whole spec on an integration branch, parallel implementers, one review |
| tdd | 574 (+291, +202) | M | Red-green at pre-agreed seams |
| code-review | 1,094 | M | Two parallel sub-agents: Standards, Spec; each "Under 400 words" |
| diagnosing-bugs | 1,427 | M | Six phases; needs a loop that goes red first |
| codebase-design | 851 | M | Deep-module vocabulary |
| improve-codebase-architecture | 904 | U | HTML report of deepening candidates in the temp dir |
| triage | 990 (+1,232, +714) | U | Label state machine, agent briefs, `.out-of-scope/` |
| setup-matt-pocock-skills | 1,126 | U | Per-repo tracker, labels, doc layout in `docs/agents/` |
| wayfinder | 2,080 | U | Map issue plus decision tickets for multi-session efforts |
| ask-matt | 1,958 (+699) | U | Router; phase-boundary guidance |
| retro | 679 | U | Ranked environment improvements |
| pr | 568 | M | PR body shape |
| prototype | 487 | M | Throwaway prototype on a `prototype/<name>` branch |
| research | 138 | M | Background agent, cited Markdown file |
| wizard | 673 | M | Bash wizard for human-only steps |
| handoff | 144 | U | Handoff file in the temp dir |
| wait-what | 60 | U | Re-pitch in plain English using the glossary |
| to-questionnaire | 470 | U | Questionnaire for a third party |
| teach | 1,522 | U | Multi-session teaching workspace |
| writing-for-agents | 1,777 (+414) | M | How to write skills and steering files |

Philosophy (README): "small, easy to adapt, and composable"; process frameworks "take away your control and make bugs in the process hard to resolve".

## 3. How the relevant ones work

**Interview** (`skills/productivity/grilling/SKILL.md`, whole skill is 30 lines). Not one at a time: "Ask the whole frontier in one round: number each question and give your recommended answer." A question that depends on an open one waits for a later round. "Finding _facts_ is your job, never the user's"; a sub-agent looks them up without blocking the rest of the round. Stop rule: "The session is done when the frontier is empty: every branch of the design tree visited, nothing left silently assumed. Do not act on it until the user confirms". No question cap, by recorded decision (`.out-of-scope/question-limits.md`), and plain chat rather than a question widget (`.out-of-scope/native-question-tool.md`). Checking answers against code lives in `domain-modeling`: "When the user states how something works, check whether the code agrees."

**Spec and tickets.** `to-spec` does "NOT interview the user; just synthesize", but has one human check: sketch the test seams and "Check with the user that these seams match their expectations." Spec and tickets forbid file paths and code: "They may end up being outdated very quickly." A ticket is "What to build", acceptance criteria, "Blocked by"; "sized to fit in a single fresh context window"; the human approves the breakdown once. Wide refactors are sequenced expand-contract.

**TDD.** "Test only at pre-agreed seams." "Refactoring is not part of the loop. It belongs to the review stage".

**ADRs** (`skills/engineering/domain-modeling/ADR-FORMAT.md`). Offered only when all three hold: "Hard to reverse", "Surprising without context", "The result of a real trade-off". "If any of the three is missing, skip the ADR." Format: a title and "1-3 sentences: what's the context, what did we decide, and why"; "An ADR can be a single paragraph." Written inline during the interview, in `docs/adr/NNNN-slug.md`, created lazily. On change: "write a new ADR for the new decision ... and delete the old ADR. Git keeps it. Also delete any ADR that fails the bar". His own repo holds two ADRs.

**Glossary.** `GLOSSARY.md` at the root: term, one or two sentences, `_Avoid_` synonyms; "totally devoid of implementation details"; updated the moment a term is settled.

**Context hygiene** (`ask-matt/SKILL.md`, `PHASE-BOUNDARIES.md`). Keep interview, spec and tickets "in **one unbroken context window**"; each implement starts fresh from the ticket. Sub-agent messages "should be sparse. Communicate primarily through **context pointers**".

**Keeping skills small** (`writing-for-agents/SKILL.md`). User-invoked skills cost no context; no-op hunt ("an instruction the model already obeys by default pays load to say nothing"); prefer the positive instruction over a prohibition; every step ends on a checkable completion criterion. `retro`: a mechanical mistake "gets a deterministic check, full stop"; coding standards are read by the reviewer, not the implementer.

## 4. Comparison

| | Pocock | Fork |
|---|---|---|
| Interview | grilling 333 | brainstorming 3,728 (+644 approach gate, +1,752 companion) |
| Decisions | domain-modeling 1,348 with formats | finishing 5,175 + 614 + 875; `decisions-compile` 1,050 lines |
| Plan / tickets | to-spec 493 + to-tickets 909 | writing-plans 2,400 |
| Execution | implement 103 / implement-spec 445 | SDD 19,665 across 15 Markdown files |
| TDD | 1,067 | 2,685 |
| All SKILL.md | 20,355 (27 shipped) | 30,814 (16); 86,022 for all Markdown under `skills/` |

(i) **Intent.** The fork asks "Only one question per message", then 2-3 approaches, then section-by-section approval, then a written spec, a Codex spec gate and a user spec review: five or more human touchpoints before a plan exists. Pocock asks every answerable question at once with a recommendation, repeats until nothing is assumed, and gets one confirmation; the spec is a synthesis, not a second approval loop. The fork has the three-path classifier (spike/bounded/architectural), which Pocock has no equivalent of. I found no "facts are the agent's job" rule in the fork's skills by grep, though September listed it as adopt.

(ii) **Decisions.** The fork compiles every item of a spec's `## Decisions` list into a record at finish. Result: 127 records from 11 specs between 2026-10-20 and 2026-11-25, 26,198 words, plus a 2,259-word index that brainstorming is told to read first. 31 of the 127 have "No change." or "Nothing recorded." as their implementation section. Examples that fail Pocock's bar on their face: `docs/hyperpowers/decisions/2026-10-20-the-four-design-sections-were-approved-as-presented-in-chat.md`; the eval-design and evidence-bar records; the pair "The notice ceiling rises from 1,200 to 1,400 characters" and "...returns to 1,200 characters", both listed as Current. Pocock writes a record only for the hard-to-reverse, surprising trade-off, at the moment it is decided, and deletes it when the code moves on. Reader in both cases is the next design session; his reads a handful of paragraphs, the fork's reads a 123-row table.

(iii) **Unit size.** A Pocock ticket is a behaviour, acceptance criteria and blockers, with no code; process per ticket is TDD plus one two-axis review (per ticket with `implement`, once for the branch with `implement-spec`). A fork task carries files, interfaces, a risk tier, and full code for every 2-5 minute step, then an implementer, a task reviewer, up to five fix rounds, a per-task Codex gate, and later a final reviewer and final Codex gate. The code is in effect written twice (plan, then implementer) and the plan itself is Codex-reviewed.

(iv) **Where documents live.** Pocock: spec and tickets in the issue tracker, or `.scratch/<feature>/` locally (whether that is committed is left to the user; I found no rule); only `GLOSSARY.md` and `docs/adr/` are durable repo docs; handoffs and reports go to the temp dir. Fork: specs committed and frozen (34 files, 163,062 words), plans committed then removed at finish, records committed, evidence notes committed.

## 5. Judgement

### Borrow, ranked

1. **The three-part bar as a filter on what becomes a record.** Source: `skills/engineering/domain-modeling/ADR-FORMAT.md`. Pain: confusion about decision records. Fit: the rule in `skills/brainstorming/SKILL.md` for the spec's `## Decisions` list admits only items that are hard to reverse, surprising, and a real trade-off; everything else stays in the spec body. The compiler needs no change. Optional second step: a one-off prune of the existing 127. By title I would expect well under a third to pass, but that is an estimate, not a classification. Effort: small edit plus the eval the repo requires; prune is medium.
2. **Frontier rounds with a recommended answer and an explicit stop rule.** Source: `skills/productivity/grilling/SKILL.md`. Pain: ceremony (fewer turns) and misread intent ("nothing left silently assumed"). Fit: replaces one-question-per-message in brainstorming's architectural path; bring "facts are the agent's job" with it. September filed this as trial; given the current pain I would run that trial first. Tension: the fork decided on 2026-11-19 to ask through the selection widget, which Pocock rejects because pickers push toward pre-baked answers. Effort: small edit; evals against b1 and the boundary scenarios.
3. **Agree the test seams with the human before the spec.** Source: `skills/engineering/to-spec/SKILL.md` step 2, `skills/engineering/tdd/SKILL.md`. Pain: rework, caught at the cheapest point. Fit: one line in brainstorming's design presentation and the plan header. Effort: small.
4. **Behavioural tasks without transcribed code, as a trial for standard-tier tasks.** Source: `skills/engineering/to-tickets/SKILL.md`, `skills/engineering/triage/AGENT-BRIEF.md` ("Behavioral, not procedural"). Pain: speed; this is the largest lever and the largest change. It conflicts with the fork's cheap-model transcription tier and "No Placeholders". Effort: large, eval-gated.
5. **Retro's routing rule.** Source: `skills/engineering/retro/SKILL.md`. Mechanical mistakes become checks; judgement rules go to the reviewer's standards, not always-loaded skill text. Pain: ceremony accumulating in skills. Fit: a short user-invoked skill or a section in writing-skills. Effort: medium.
6. **A no-op and negation audit of brainstorming and finishing** using `skills/productivity/writing-for-agents/SKILL.md`. Pain: skill size (finishing alone is 5,175 words). Each cut needs evidence under the fork's own rule. Effort: medium per skill.
7. **`GLOSSARY.md` for the fork itself** (ledger, board, dossier, slice, final train, gate). Moves September's skip to a trial as a plain document, not a skill. Effort: small.

### Attractive but skip

- **wayfinder** (2,080 words, tracker-bound): more ceremony, and the fork already has stages and checkpoints. September's skip stands.
- **triage, setup, tracker integration**: built for incoming issues from strangers; the fork is single-owner.
- **implement-spec's parallel worktrees**: the fork's parallel sessions already do this with real state; his version has no ledger or recovery.
- **One review for the whole branch instead of per task**: saves the most time, but nothing in his repo shows what it costs in defects. The fork's risk tiers are the measured version of this.
- **Plain-chat-only questions and no question cap**: his reasons are harness neutrality, which the fork does not need.
- **User stories ("A LONG, numbered list")** in the spec template: adds volume, not clarity.

### Far less text for a comparable job

- Interview: 333 words against 3,728.
- Decision record: a title and one paragraph, written inline, against a 1,050-line compiler, an extractor sub-agent and a finish step.
- Build one unit: 103 words (`implement`) against SDD's 19,665.
- Wrapper skills of 22 and 35 words that only call other skills.

## Not verified

- No eval was run on either side; "more efficient" rests on word counts and step counts, and "comparable result" is a judgement about scope, not measured quality. I found no eval harness in the Pocock repo.
- The September Pocock report is not on disk (only the four ECC reports are in `workflow-review/`), so the baseline is the memory note and the 2026-09-04 clone.
- Read in full: grilling, grill-me, grill-with-docs, domain-modeling and both formats, to-spec, to-tickets, implement, implement-spec, tdd and its two files, code-review, ask-matt and PHASE-BOUNDARIES, triage SKILL.md, retro, handoff, wait-what, research, writing-for-agents, invocation.md, four `.out-of-scope` records, ADR 0001. Skimmed only: wayfinder, diagnosing-bugs, improve-codebase-architecture, setup, prototype, codebase-design, teach, pr, wizard, the in-progress skills, `docs/`, CHANGELOG.
- Fork side: brainstorming and writing-plans SKILL.md read in full; SDD SKILL.md read, its step files counted but not read; finishing read by headings, plus the compiler header and extractor prompt; three records read, the rest by title.
- Which September "adopt" items landed was checked by grep only (Mirror and the validated-assumption placeholder are present; "facts are the agent's job" and the red-loop criterion were not found).
- Commit dates in the Pocock log are author dates and are not all in order.
