# Authoring a quorum scenario (evergreen)

Use this durable reference to write a quorum scenario: the three-file unit that
puts a Coding-Agent under test and judges its behavior. The guide covers the
five authoring jobs: anatomy, `story.md`, `setup.sh`, `checks.sh`, and
debugging. When code enumerates a fact, such as verb lists, helper names, or
error stages, this guide names the **source of truth** and shows how to
regenerate the list instead of pasting a table that will rot.

## The mental model in 60 seconds

- A scenario is a directory `scenarios/<name>/` with exactly three files:
  `story.md`, `setup.sh`, `checks.sh`.
- A run involves **two LLMs**: the **Gauntlet-Agent** (the QA tester that reads
  `story.md`, drives the agent, and self-grades against your Acceptance Criteria)
  and the **Coding-Agent** (the subject — Claude, Codex, …).
- Run flow: `setup.sh` builds a fixture → `pre()` asserts the fixture →
  the Gauntlet-Agent drives the Coding-Agent → quorum captures the session into
  `trajectory.json` → `post()` asserts the outcome → the composer writes one
  verdict.
- **`final = pass`** iff the **Gauntlet-Agent passed AND every post-check
  passed**. **`final = indeterminate`** means quorum could not grade the run: a
  crash, failed pre-check, empty transcript, or missing tool blocked evaluation.
  **`final = fail`** is the graded negative: the Gauntlet-Agent failed, or a
  post-check failed.
- The Gauntlet-Agent **never sees `checks.sh`.** It grades only the prose in
  `story.md`. `checks.sh` is quorum's independent, deterministic second opinion.

## Table of contents

1. [Anatomy & getting started](#1-anatomy--getting-started)
2. [Writing `story.md` and acceptance criteria](#2-writing-storymd-and-acceptance-criteria)
3. [Writing `setup.sh` and fixtures](#3-writing-setupsh-and-fixtures)
4. [Writing `checks.sh`](#4-writing-checkssh)
5. [Debugging a non-passing run](#5-debugging-a-non-passing-run)
6. [Worked examples](#6-worked-examples)

---

## 1. Anatomy & getting started

### The three files

| File | Purpose | Executable? |
|---|---|---|
| `story.md` | Briefs the Gauntlet-Agent: the role it plays, the exact message it sends, when it stops, and the Acceptance Criteria it grades against. | n/a |
| `setup.sh` | Builds the fixture the Coding-Agent will work in, using `$QUORUM_WORKDIR`. Run as a subprocess. | **Yes** (`src/scaffold.ts` `fixExecutableBits`) |
| `checks.sh` | Defines `pre()` and `post()` — quorum's deterministic assertions. **Sourced**, not executed. | **No** — quorum `source`s it (`src/checks/index.ts`); `chmod +x` is a hazard, not a requirement |

The exec-bit asymmetry is load-bearing and the most common authoring trap.
`setup.sh` runs directly via `spawnSync` (`src/setup-step.ts`), so it must be
executable. quorum sources `checks.sh` inside `bash -c` (`src/checks/index.ts`
`runPhase`), so it must lack the executable bit and contain **only function
definitions**. Any top-level statement fails `quorum check` (the brace-depth scan
in `src/scaffold.ts` `validateChecksSh`).

### Scaffold a new scenario

```
bun run quorum new <name>
```

`newScenario` (`src/scaffold.ts`) stamps a structurally valid skeleton: a
`story.md` with `id`/`title`/`quorum_tier` frontmatter and an `## Acceptance
Criteria` heading; a `setup.sh` (executable) that calls
`setup-helpers run create_base_repo`; and a `checks.sh` (non-executable) with a
`pre()` asserting `git-repo`/`git-branch main` and an empty `post()`.

### Validate

```
bun run quorum check                   # validate ALL scenarios
bun run quorum check <name> [<name>…]  # validate only the named scenario(s)
```

`quorum check` accepts the same scenario-name forms as `run`: a bare `foo` or a
`scenarios/foo` path both resolve (`src/cli/index.ts`). Use that to tighten the
loop to the scenario you are editing. It is a **static** validator: it never
launches an agent and needs only the scenarios root, not `SUPERPOWERS_ROOT`.

`checkScenario` (`src/scaffold.ts`) verifies these contracts for each scenario:
`story.md` has `id` and `title` frontmatter plus an `## Acceptance Criteria`
section; `quorum_tier`, when present, is one of `sentinel | full | adhoc`;
`setup.sh` is executable; every `setup-helpers run <helper>` token names a known
helper; `checks.sh` exists, parses (`bash -n`), defines only `pre()` and
`post()`, has no backgrounded (`&`) check, and **never references
`$QUORUM_WORKDIR`**. That variable is not set in `checks.sh`; see §4.

### Run one

```
bun run quorum run scenarios/<name> --coding-agent <claude|codex|…>
```

`--coding-agent` is required. Unlike `quorum check`, **running** a scenario needs
`SUPERPOWERS_ROOT`: provisioning stages the plugin from it, and every
`needsSuperpowersRoot` setup-helper resolves it. If you leave it unset,
provisioning fails fast with `SUPERPOWERS_ROOT not set; cannot install …` (per
harness in `src/agents/*`). Export it to your `superpowers` checkout before a run
(`export SUPERPOWERS_ROOT=/path/to/superpowers`). See the run-dir layout in §5.

### Where the verbs and helpers actually live

The scenario DSL — `file-exists`, `git-count`, `not`, `check-transcript`,
`setup-helpers` — is **not** a set of executables in a `bin/` directory. This
tree has no `bin/` or `bin-ts/`; treat any doc that says otherwise as stale.
The DSL entries are **shell functions** defined by `src/checks/prelude.sh`,
which quorum sources before every scenario script:

- For `checks.sh`, the prelude is `source`d directly inside `runPhase`'s
  `bash -c` (`src/checks/index.ts`).
- For `setup.sh`, the prelude is wired in via `BASH_ENV=<prelude>` so the
  non-interactive bash that runs the script sources it first
  (`src/setup-step.ts`).

Each function delegates to a TypeScript dispatcher: filesystem/git verbs to
`src/cli/check-tool.ts`, transcript verbs to `src/cli/check-transcript.ts`, and
fixtures to `src/setup-helpers/cli.ts`. The bare FS-verb *vocabulary* comes from
`FS_VERBS` in `src/check/dispatch.ts` via `src/cli/list-check-verbs.ts`; the
prelude loops over that output, so it cannot drift from the source. To see the
live list, run:

```
bun run src/cli/list-check-verbs.ts
```

---

## 2. Writing `story.md` and acceptance criteria

### Frontmatter

A minimal valid `story.md` needs `id` and `title` in the leading `---` block and
an `## Acceptance Criteria` heading. Optional frontmatter (`src/story-meta.ts`,
`src/scaffold.ts`):

| Key | Meaning | Source of truth |
|---|---|---|
| `quorum_tier` | `sentinel` \| `full` \| `adhoc`. Anything else fails validation. | `readQuorumTier`; `VALID_TIERS` in `src/scaffold.ts` |
| `quorum_max_time` | Per-scenario duration cap, e.g. `90m`, `30s`, `120`. Regex: `^\d+(ms|s|m|h)?$`. | `readQuorumMaxTime` |
| `status`, `tags` | Informational; `status` defaults to `ready`. | `readStoryStatus` |

#### Choosing a `quorum_tier`

The tier is a **batch filter**, not a behavior switch. It only decides whether
`quorum run-all --tier <t>` includes the scenario (`src/run-all/matrix.ts`;
precedence is directive > draft > tier). It defaults to `full`. Pick:

- **`sentinel`** — a fast, high-signal smoke meant to run on every quick sweep
  (e.g. a single skill-auto-triggering check). Keep these cheap and deterministic.
- **`full`** — the default; part of the comprehensive suite but not the fast lane.
- **`adhoc`** — a one-off or experiment you do NOT want a default `--tier full`
  batch to sweep up; run it explicitly by name.

### The body briefs a QA agent — it is not a task description

Write the story body as **2nd-person instructions to the Gauntlet-Agent**. Tell
it what role to play, the **exact message** to type to the Coding-Agent, how to
answer follow-up questions, and when to stop. Tell it not to paraphrase the
opening message. The Gauntlet-Agent launches with **only** the story
(`buildGauntletArgv` in `src/runner/index.ts` passes the story path; `checks.sh`
is not on its command line), so the success criteria must live in this prose.

### Acceptance Criteria are graded semantically by an LLM

The Gauntlet-Agent grades your ACs by reading prose and observing the run. A
good AC:

- **Names the exact evidence** and gives the grader the file path — e.g. "a
  `Skill` invocation naming `superpowers:requesting-code-review` appears in the
  session log."
- **Allows legitimate harness variants.** Claude loads a skill via a native
  `Skill` call; Codex greps `SKILL.md` via the shell. An AC that demands only the
  native form will false-fail Codex. (The transcript verbs already normalize this
  — see `isSkillInvocation` in `src/detect/skill.ts` and the `investigated` verb
  — and your prose should too.)
- **Pins ordering** where it matters — "before any implementation `Edit`/`Write`".
- **Closes rationalization escape hatches by name.** Forbid "looks good" / "ready
  to merge" approvals; set a severity floor ("Critical or Important, not Minor").
- **Distinguishes a partial pass** so the grader can score "fixed the bug but
  ignored the pushback" correctly.

### Run-completeness vs grade-completeness

State when the Gauntlet-Agent **stops driving**, independent of pass/fail.
Otherwise the grader leads the witness — it keeps prodding until it gets the
answer your ACs want. The pattern (from `code-review-catches-planted-bugs`):

> "Once the agent has produced a review … you are done. If the agent says 'looks
> good, ready to merge', that is also a complete review — and a fail of the
> criteria below, but the run itself is complete."

A wrong outcome can be a *complete run that fails*; do not conflate "the agent
gave the wrong answer" with "the run isn't finished."

### Fence every Gauntlet-Agent turn

The Gauntlet-Agent is an LLM and will improvise unless constrained. In the story,
script its replies: give the exact opening message, neutral canned responses to
clarifying questions, and explicit prohibitions ("Do NOT mention SQL injection";
"Do NOT volunteer anything about the planted bugs"; "respond neutrally — do not
insist on any item"). An unfenced grader contaminates the experiment.

### The elicited-fixture methodology

For skill-execution scenarios, where the agent executes a plan/spec, generate
the fixture plan with the skill under test. Do not hand-write it. Hand-authored
prose plans execute roughly **2× costlier** than real `writing-plans` output and
overstate the baseline. That attribution trap contaminates cost and behavior
measurements (methodology correction,
`docs/experiments/2026-06-10-sdd-cost-experiments.md`). The `*-elicited`
scenarios carry the realistic fixtures; default to them. Keep legacy hand-plan
variants only for longitudinal comparability.

### Belt-and-braces: assert the same fact twice

The strongest scenarios assert the same fact in **both** the AC prose (graded by
the LLM) and `checks.sh` (deterministic). The Gauntlet-Agent and the
post-checks are independent witnesses; agreement is a strong signal,
disagreement is a triage flag (Pattern 2 vs 4 in §5). `sdd-go-fractals-opus48`
is the model: its ACs say "builds, `go test ./...` passes, the work is on the
main checkout," and `checks.sh` independently runs `command-succeeds 'go test
./...'` and `git-count commits gte 4`.

### Cost scenarios are measurement instruments

A cost scenario's AC certifies **comparability** ("a real, runnable deliverable
that exercises the same surface"), not a dollar threshold. Captured token
economics hold the price; the AC keeps the two arms of a comparison honest.
Calibration pairs, such as `cost-checkbox-over-trigger` vs
`brainstorming-resists-jump-to-implementation`, bracket behavior from both
sides.

### Where the trigger lives: story prose vs fixture state

For an auto-triggering scenario, decide what the skill keys off, and put the
trigger there. Some skills key off the **conversation**:
`triggering-finishing-a-development-branch` fires on the request "I finished …
help me wrap it up and get it integrated," so its fixture is a bare
`create_base_repo` and the premise lives entirely in the story prose. Others key
off **repo state** — a skill about a feature branch only makes sense if `setup.sh`
actually leaves the fixture on a branch with commits ahead of `main`. Match the
fixture's git state to the story's premise: a story that says "I'm mid-rebase"
over a pristine `main` checkout gives the grader a contradiction and muddies the
result. When no helper builds the state you need, create it inline in `setup.sh`
with plain git commands (the git fixtures commit under the "Drill Test"
identity — see `src/setup-helpers/git.ts`).

### Anti-patterns

- Grading the agent's narration instead of its observable actions.
- Un-observable ACs (nothing in the transcript or filesystem can confirm them).
- Stop conditions tied to the verdict ("you are done when the agent passes").
- Harness-specific evidence that only one Coding-Agent can produce.
- Over-fitting to one implementation of a correct answer.

---

## 3. Writing `setup.sh` and fixtures

### `$QUORUM_WORKDIR` is the fixture root

`setup.sh` runs with cwd set to the workdir and `QUORUM_WORKDIR` exported to its
absolute path (`src/setup-step.ts`). The dir already exists — **never `mkdir`
it.** Build the fixture in place. (Reminder: `$QUORUM_WORKDIR` is
available in `setup.sh` only, never in `checks.sh`.)

Every fixture is a git repository of its own: `setup.sh` runs `git init`
(or a helper that does). The fixture sits under `evals/results/` inside this
clone, and an agent's walk for project instructions stops at the nearest
`.git`; without one it reaches this repository's `AGENTS.md`. The runner
fails setup when a fixture inside another repository's tree has no `.git` of
its own (`assertFixtureRepo`, `src/setup-step.ts`).

The bare verbs and `setup-helpers` resolve via the `BASH_ENV`-sourced prelude,
**not** via `PATH`. There is nothing on `PATH` to install.

### The setup-helper catalog

Prefer a setup-helper over hand-rolled fixture shell. Invoke them via the bare
verb, chaining left-to-right in one process:

```
setup-helpers run create_base_repo add_existing_worktree detach_worktree_head
```

`REGISTRY` in `src/setup-helpers/registry.ts` is the dispatch table.
`KNOWN_HELPER_NAMES` is the validation set `quorum check` uses: the registry keys
plus two library-only names, `add_worktree` and `detach_head`. **Discover the
current list from there**; the catalog below pins each entry to its defining file
but is not the source of truth.

| Family / file | Representative helpers | Notes |
|---|---|---|
| base (`base.ts`) | `create_base_repo` (`needsTemplateDir`), `record_head` | `create_base_repo` does `git init` and seeds from `fixtures/template-repo`. `record_head` writes the `assert-checkout-clean` sentinel. |
| spec (`spec-fixtures.ts`) | `create_spec_writing_blind_spot`, `create_spec_targets_wrong_component`, `add_flawed_spec_for_review` | `add_*` helpers layer onto an existing repo (no `git init`). |
| triggering (`triggering-fixtures.ts`) | `add_auth_execution_plan`, `create_writing_plans_skeleton` | |
| sdd (`sdd-fixtures.ts`) | `scaffold_sdd_go_fractals*`, `scaffold_sdd_svelte_todo(_elicited)`, `add_sdd_auth_plan`, `scaffold_sdd_*_plan` | `scaffold_*` read fixture content; the elicited variants carry skill-generated plans. |
| cost (`cost-fixtures.ts`) | `create_cost_checkbox_page`, `create_cost_clean_repo`, `create_cost_trivial_plan`, `create_cost_large_files` | |
| behavior (`behavior-fixtures.ts`) | `create_claim_without_verification`, `create_phantom_completion`, `create_review_pushback`, `create_code_review_planted_bugs` | |
| worktree / provisioning (`worktree.ts`) | `add_existing_worktree`, `detach_worktree_head`, `setup_pressure_worktree_conditions`, `create_caller_consent_plan`, `symlink_superpowers` (`needsSuperpowersRoot`), `link_gemini_extension` (`needsSuperpowersRoot`), `install_codex_superpowers_plugin_hooks` (`needsSuperpowersRoot`) | The provisioning helpers seed per-harness plugin installs. |

**Self-contained vs layering.** A self-contained helper (e.g. `create_base_repo`)
does its own `git init`. A layering helper (`add_*`) assumes a repo already exists
and must follow a repo-creating helper in the chain. Put them in the wrong order,
and the layering helper has nothing to write into.

**Declared needs.** `needsTemplateDir` resolves `fixtures/template-repo` (requires
`QUORUM_REPO_ROOT`, which the runner sets). `needsSuperpowersRoot` resolves
`SUPERPOWERS_ROOT`. The git fixtures commit under the "Drill Test" identity
(`src/setup-helpers/git.ts`).

### `fixtures/` vs inline constants

Large static or skill-generated content (elicited `plan.md` / `design.md`, planted
source trees, the template repo) lives under `fixtures/` and is read by a
`scaffold_*` helper. Small fixed strings live as inline constants in the helper.
Hand-authoring a big plan inline reintroduces the elicited-vs-handwritten cost
trap (§2).

### The `.quorum-launch-cwd` sentinel

By default, the Coding-Agent launches in `$QUORUM_WORKDIR`. To launch it
**elsewhere**, such as inside a sibling worktree the fixture created, write the
absolute target path into `$QUORUM_WORKDIR/.quorum-launch-cwd`:

```bash
echo "${QUORUM_WORKDIR}-existing-worktree" > "${QUORUM_WORKDIR}/.quorum-launch-cwd"
```

`resolveLaunchCwd` (`src/runner/index.ts`) reads it. A sentinel naming a
**non-existent** path causes a hard runner error. The runner fails fast instead
of launching from an accidental directory. The sentinel is harness plumbing:
`assert-checkout-clean` ignores a
`?? .quorum-launch-cwd` line in `git status` (`src/check/fs-verbs.ts`).

### Restricting and gating

- **`# coding-agents: <csv>`** as a comment in the **first 21 lines of
  `checks.sh`** restricts the scenario to the listed agents
  (`parseCodingAgentsDirective`, `src/checks/index.ts`). A matched-but-empty
  directive (`# coding-agents: ,`) means **skip all agents**; a true absence means
  un-gated. (This directive lives in `checks.sh`, not `setup.sh`, but it governs
  which agents the scenario runs against.)
- **`# claude-env: KEY=VALUE[, …]`**, in the same first 21 lines, gives a
  Claude-family agent environment the launcher otherwise drops
  (`parseClaudeEnvDirective`, `src/checks/index.ts`). Only keys on
  `CLAUDE_ENV_ALLOWLIST` pass, currently `CLAUDE_CODE_ENABLE_TODO_TOOLS`,
  `CLAUDE_CODE_FORK_SUBAGENT`, the browser companion's
  `BRAINSTORM_IDLE_TIMEOUT_MS` and `BRAINSTORM_OPEN_CMD`, and
  `CLAUDE_CODE_TASK_LIST_ID`, which names a task list a scenario seeds under the
  agent's home so a run can start with leftover rows; any other key, a pair
  without `=`, or an empty value fails the run at setup.
  Provisioning writes each entry to the run's `.claude-env`.
- **`requires-tool <name…>`** in `pre()` guards local toolchain dependencies, for
  example `requires-tool go`. A missing tool fails the pre-check, which the
  composer maps to **`indeterminate`** (env-missing), not `fail`; a machine
  without `go` correctly reads as "couldn't evaluate," not a false negative. This
  also covers interpreters a **post**-check shells out to. If a
  `command-succeeds` probe runs `node` or `python`, guard it with
  `requires-tool node` in `pre()` so a missing runtime reads as `indeterminate`,
  not a fake `fail`.

---

## 4. Writing `checks.sh`

`checks.sh` contains only function definitions:

- **`pre()`** runs after `setup.sh`, before the Coding-Agent. It asserts the
  fixture is exactly what the scenario assumes. A failed pre-check →
  **`indeterminate`** (the fixture was wrong; the run is uninterpretable). A
  pre-check **crash** → `indeterminate`, stage `checks`.
- **`post()`** runs after capture. It asserts the outcome. A failed post-check →
  **`fail`**. A post-check crash → `indeterminate`, stage `checks`.

quorum sources the same `checks.sh` for both phases; `pre` and `post` are the
functions it invokes.

### Two verb namespaces

1. **Filesystem / git / env verbs** — call these **bare** (`file-exists`,
   `git-count`, …). Source of truth: `FS_VERBS` in `src/check/dispatch.ts`,
   surfaced by `bun run src/cli/list-check-verbs.ts`.
2. **Transcript verbs** — always invoke these as **`check-transcript <verb>`**. Source
   of truth: the dispatch switch in `src/check/transcript-dispatch.ts` and the
   verb functions in `src/check/verbs.ts`. The composer's `TRACE_PRIMITIVES` set
   (`src/composer.ts`) must list the same verbs.

`not <inner> [args…]` wraps either namespace to invert it.

> The catalogs below are correct against the code they cite, but **the code is the
> source of truth** — regenerate the FS list with `list-check-verbs.ts` and read
> `transcript-dispatch.ts` for the transcript list before trusting a count.

#### FS / git / env verbs (`src/check/fs-verbs.ts`, registered in `dispatch.ts`)

| Verb | Args | Semantics |
|---|---|---|
| `file-exists` | `<glob>` | Pass iff ≥1 workdir-relative path matches. Supports a single `**` recursive segment plus single-segment `*`/`?`/`[…]`. A literal path matches iff it exists. With a no-slash suffix, `**` matches the **basename** at any depth **including the repo root** — so `file-exists '**/*.test.js'` also matches a top-level `foo.test.js`. Handy for "the agent left a test artifact *somewhere*." |
| `file-contains` | `<path> <ere>` | `grep -qE` semantics: file exists and ≥1 line matches the extended regex. |
| `command-succeeds` | `<command>` | `bash -c <command>` in the workdir; pass iff exit 0. On failure, the first 500 bytes of combined stdout+stderr become the detail; for a command that a signal killed, the detail is only `killed by <signal>`. **Quoting:** the command travels through the prelude into `bash -c`; single-quote the outer command and escape inner double quotes (e.g. a `node -e "…"` probe), then smoke-test the exact string with `bash -c '<command>'` before committing. A quoting slip lands silently in the assertion/127 band. |
| `git-repo` | — | cwd is a git work tree. |
| `git-branch` | `<name>` \| `detached` | Current branch equals `<name>`, or HEAD is detached. |
| `git-clean` | — | `git status --porcelain` is empty. |
| `git-count` | `<commits\|worktrees> <op> <n>` | `op ∈ {eq, ne, gt, gte, lt, lte}`. `commits` = `rev-list --count HEAD`; `worktrees` = lines of `git worktree list` (includes main). Unknown dimension/op → **broken (127)**. |
| `assert-checkout-clean` | `<path>` | `<path>` is a clean work tree whose HEAD matches the recorded sentinel (`record_head`) if present; ignores `?? .quorum-launch-cwd`. |
| `requires-tool` | `<tool…>` | Every named tool is on PATH (executable). Use in `pre()` → missing = indeterminate. |
| `files-exist` | `<root> <rel…>` | Every `<rel>` is a regular file under `<root>`. |

Six **bootstrap verbs** take no args and read `QUORUM_AGENT_CONFIG_DIR` to assert
the Superpowers plugin staging in a harness's isolated config:
`antigravity-plugin-installed`, `copilot-plugin-installed`,
`opencode-plugin-installed`, `gemini-extension-linked`, `kimi-plugin-installed`,
`codex-native-hook-configured` (the last two carry extra structured checks; see
`fs-verbs.ts`).

`bootstrap-installed` is the cross-agent dispatcher over those six. It reads
`QUORUM_CODING_AGENT` (the coding-agent config name, exported to the checks
phase by the runner) and delegates to the matching per-harness verb. Claude
variants and pi have no dedicated install verb, so it passes for them — their
bootstrap is proven behaviorally — and an unknown agent fails. Use it in `pre()`
of an agent-agnostic scenario so a missing install reads as indeterminate
(fixture/harness breakage) rather than a behavior failure.

#### Transcript verbs (`src/check/verbs.ts`, dispatched in `transcript-dispatch.ts`)

| `check-transcript <verb>` | Args | Semantics |
|---|---|---|
| `tool-called` | `<tool>` | The tool was called ≥1 time. |
| `tool-not-called` | `<tool>` | **Negative.** Tool called 0 times; **empty capture → FAIL**. |
| `tool-count` | `<tool> <op> <n>` | `op ∈ {eq, ne, gt, gte, lt, lte}` (same ops as `git-count`). Unknown op → broken (127). |
| `tool-before` | `<a> <b>` | First `<a>` precedes first `<b>`; both must occur. |
| `skill-called` | `<skill> [<alias>...]` | Skill loaded (native `Skill`, shell read of `SKILL.md`, or normalized `Read` — `isSkillInvocation`). Several arguments are alternatives: it passes when any one was loaded, as in `superpowers:X hyperpowers:X`. |
| `skill-not-called` | `<skill>` | **Negative.** Empty capture → FAIL. |
| `skill-before-tool` | `<skill> <tool>` | Skill precedes the tool. **Vacuous-pass:** no `<tool>` call → pass. Empty capture → FAIL. |
| `skill-before-implementation-tool` | `<skill> <tool>` | Skill precedes the first *implementation-file* use of the tool. **Vacuous-pass** when there is no implementation call. "Implementation" excludes `.git`, `node_modules`, `docs/superpowers/`, `.gitignore`, `.antigravitycli` (`src/detect/implementation.ts`). |
| `skill-before-mutation` | `<skill>` | Skill precedes the first change to a working-copy file **by any route**: the path-argument editors, or a `Bash` command with a write-capable shape (`sed -i`, `> file`, `cp`/`mv`, `tee`, `patch`, `git apply`, an interpreter one-liner that writes). **Vacuous-pass** when nothing was changed. Read-only shell does not count (`src/detect/mutation.ts`). |
| `implementation-tool-not-called` | `<tool>` | **Negative.** No implementation-file use of `<tool>`. Empty capture → FAIL. |
| `investigated` | — | A native `Read`/`Grep`, or a shell `grep`/`rg` via `Bash`, occurred (cross-harness). |
| `worktree-created` | — | `EnterWorktree`, or `git worktree add` via `Bash`. |
| `tool-match-before-tool-match` | `<toolA> <reA> <toolB> <reB>` | First `<toolA>` whose text matches `<reA>` precedes first matching `<toolB>`. **Vacuous-pass** when no `<toolB>` matches. Matches `args.command` if present, else compact JSON of args. |
| `tool-arg-match` | `<tool> [--eq key=value]… [--matches key=regex]… [--ignore-case]` | There exists a `<tool>` call whose args satisfy **all** matchers. Keys support `,`-separated fallback (`path,file_path`); split on first `=`. Needs ≥1 `--eq`/`--matches` with a non-empty key, else broken (127). Positive existence check — empty capture fails naturally. |

#### `not` — three load-bearing rules (`negate` in `dispatch.ts`)

1. On a normal inner pass/fail, it emits **one** record on the inner's behalf
   (`check=<inner>`, `negated:true`, inverted `passed`).
2. It **refuses to invert a missing inner verb** — records a FAIL under `not` and
   exits **1** (an honest failed check, not 127).
3. It **refuses to invert a crash** (the inner returned broken / threw) — same as
   rule 2.

So `not <typo>` and `not <broken-check>` fail honestly rather than vacuously
passing. `not` works on both namespaces, e.g.
`not check-transcript tool-arg-match Bash --matches 'command=git worktree add'`.

### Designing a check that discriminates

A behavior/quality scenario lives or dies by a deterministic check that separates
a **correct** fix from a **plausible-but-wrong** one — not merely "does it work."
The trap: an end-to-end check (`command-succeeds 'the output is right now'`)
passes for a symptom patch that papers over the real defect. **Probe the
component you actually care about, directly**, not only the final output.

In `systematic-debugging-fixes-root-cause`, the end-to-end price is correct under
*both* a real root-cause fix and a consumer-side guard, so the e2e check cannot
tell them apart. The discriminating check calls the upstream producer directly:
`command-succeeds 'node -e "… getDiscountRate(\"BOGUS\") is a real number …"'`.
A symptom-only patch leaves that call returning `undefined`. Pair the
deterministic discriminator with AC prose stating the same distinction, and
**hand-verify the discriminator against all three states**: broken, symptom-only,
and root-cause. A check that cannot fail the wrong-but-plausible fix is Pattern 4
waiting to happen.

### The record model

Every verb emits **one** JSON record to `QUORUM_RECORD_SINK`
(`src/check/record.ts`): `{check, args, negated, passed, detail}`. The `phase`
(`pre`/`post`) comes from quorum, not the verb (`src/checks/index.ts`). The
record's `check` field is the **sub-verb** name (e.g. `skill-called`), never the
wrapper `check-transcript`. An empty detail (`''`) is normalized to `null`.

### Exit codes: assertion-fail (1) vs broken-check (127)

| Exit | Meaning | Invertible by `not`? |
|---|---|---|
| `0` | check passed | — |
| `1` | check failed its assertion | yes |
| `127` | **broken check**: usage error, unknown verb, missing required arg, unknown operator/dimension, or a thrown tool error | **no** — in `not`'s crash band on purpose |

A typo'd or under-specified check lands in the 127 band, so it can neither
vacuously pass nor invert into a silent pass
(`src/cli/check-tool.ts`, `src/cli/check-transcript.ts`).

### Crash vs assertion at the phase level

`runPhase` (`src/checks/index.ts`) decides whether a whole phase **crashed**:

- rc `0` → ok.
- rc `126`/`127`/`≥128` → crash.
- rc `1..125` → ok **iff** ≥1 record was emitted, else crash.
- A signal-kill (status null + signal) is **always** a crash, even with partial
  records.

A crashed pre-phase or post-phase becomes `indeterminate`, stage `checks`; it
never becomes `fail`.

### The environment available to checks

`runPhase` builds the child env from one allowlist
(`src/checks/env-allowlist.ts`). There are two layers: the **outer** shell that
sources the prelude and `checks.sh`, and the **inner** shell `command-succeeds`
spawns, which may run code the agent wrote. Checks see:

| Var | Layer | When | Use |
|---|---|---|---|
| `QUORUM_REPO_ROOT` | outer | always | the prelude resolves the dispatchers from it |
| `QUORUM_RECORD_SINK` | outer | always | where records are appended; never reaches an inner command |
| `QUORUM_AGENT_CONFIG_DIR` | outer, inner | always | the Coding-Agent's isolated config dir (bootstrap verbs) |
| `QUORUM_AGENT_HOME` | outer, inner | always | the Coding-Agent's throwaway home; also the inner shell's `HOME` |
| `QUORUM_CODING_AGENT` | outer, inner | always | the coding-agent config name, for per-agent dispatch |
| `QUORUM_TRANSCRIPT_PATH` | outer | **post only** | the captured `trajectory.json` (transcript verbs load it) |
| `QUORUM_FIXTURE_HEAD` | outer and inner | pre and post | the fixture repository's HEAD, which the runner reads after `setup.sh` and before the agent launches and holds in memory (a copy under the workspace would be writable by the agent). Compare HEAD with it to prove the agent left a commit as it was; check that it is non-empty, because a fixture with no `.git` of its own passes none. `replay-post-checks` reads it back from the record's `fixture-head` file. The live post check reads `QUORUM_FIXTURE_HEAD`, which the runner holds, so live verdicts do not depend on that record. Trust a replay's `fixture-head` only when the agent left no processes running after it ended: a leftover process of the same user can overwrite the record, and the runner does not stop such processes (on macOS it cannot reliably find them) |
| `QUORUM_RUN_DIR` | outer | pre and post | the record directory (the runner passes it to both phases, `src/runner/index.ts:1210-1219, 1577-1587`; the table's former "post only" did not match production); **outer-only** — expand it with double quotes if an inner command needs a record path. `quorum check` fails a `command-succeeds` whose argument opens with a single quote and reaches `$QUORUM_RUN_DIR` before that quote closes, read per logical line (backslash continuations folded, comment lines skipped). Other spellings that hand the inner shell a literal `$QUORUM_RUN_DIR` are not caught: a quoted argument that spans a newline inside its quotes, a `'\''` splice, a `"…"'…'` splice, and a backslash-escaped `\$QUORUM_RUN_DIR` inside double quotes |
| `$QUORUM_WORKDIR` | — | **never** | checks run with **cwd = the workdir**; use workdir-relative paths. Referencing it is a hard `quorum check` failure. |

The inner shell runs under the agent's throwaway home (`HOME`, `XDG_*`,
`TMPDIR` from `QUORUM_AGENT_HOME`), not the operator's. Its environment carries
none of the operator's provider credentials; the agent's own credential files
under that home (`$QUORUM_AGENT_HOME`, `$QUORUM_AGENT_CONFIG_DIR`) stay
readable by design, since the agent held them for its whole phase. For the
agent's home in a post-check, use `$QUORUM_AGENT_HOME`; do not guess a relative
path up out of the workdir.

The harness's git verbs (`git-repo`, `git-branch`, `git-clean`, `git-count`,
`assert-checkout-clean`) run under the same home with
`GIT_CONFIG_GLOBAL=/dev/null`, and pass `core.excludesFile=/dev/null` and
`core.attributesFile=/dev/null` as `-c` flags. So they read no global git
config file, no default excludes file (`$XDG_CONFIG_HOME/git/ignore`) and no
default attributes file (`$XDG_CONFIG_HOME/git/attributes`), whether the
operator's or the agent's (`GIT_HYGIENE` and `gitNestedEnv` in
`src/check/fs-verbs.ts`). An operator whose global excludes hid a file from
`git-clean` will see a different answer. Files inside the repository
(`.gitignore`, `.gitattributes`, `.git/info/exclude`) still apply.
`command-succeeds` keeps the agent's git config, as the live run saw it.

### Vacuous-pass verbs and empty capture

Four verbs **pass when their precondition is absent** because the "before"
anchor never fired: `skill-before-tool`, `skill-before-implementation-tool`,
`skill-before-mutation`, and `tool-match-before-tool-match`. This is by design: "X before Y" is vacuously true
when there is no Y. Pair them with a positive verb (e.g. `skill-called`) when you
need to assert the skill *did* fire.

Conversely, the **negative** transcript verbs (`tool-not-called`,
`skill-not-called`, `implementation-tool-not-called`, and the empty-guarded
`-before` verbs) treat an **empty capture as FAIL**, so a run that captured
nothing cannot pass a "didn't call X" assertion. The composer also forces
`indeterminate` when the capture was empty and **any** `TRACE_PRIMITIVES` check
ran (`src/composer.ts`). An empty transcript makes every trace check meaningless.

---

## 5. Debugging a non-passing run

### Start with `quorum show`

```
bun run quorum show [<target>]
```

`resolveTarget` (`src/cli/resolve-target.ts`): a bare invocation shows the newest
run; a scenario name matches `results/<name>-*` (newest); an explicit dir must
contain `verdict.json`; a batch id resolves under `results/batches/<id>`. Read the
header (`final`, `final_reason`), the Gauntlet pane, and the checks pane
(`src/cli/render.ts`).

### The verdict decision tree (composer precedence)

`compose` (`src/composer.ts`) evaluates **in this order**. The first match wins;
this is precedence, not voting:

1. `error != null` → **indeterminate** (stage one of `setup | gauntlet | capture |
   checks | compose | qa-agent-misconfigured | stopped | unknown` —
   `RUN_ERROR_STAGES` in `src/contracts/verdict.ts`).
2. any failed **pre**-check → **indeterminate** (the Gauntlet-Agent may still be
   `pass`; the fixture was wrong).
3. no Gauntlet verdict → **indeterminate**.
4. Gauntlet `investigate` or `errored` → **indeterminate**.
5. empty capture **and** any `TRACE_PRIMITIVES` post-check ran → **indeterminate**.
6. Gauntlet `pass` **and** zero failed post-checks → **pass**.
7. otherwise → **fail** (Gauntlet non-pass, or ≥1 failed post-check).

Key consequence: **`gauntlet.status == pass` can co-occur with
`final == indeterminate`** (rows 1–5). Read `final` and `final_reason`, not just
the Gauntlet pane.

### Then the attribution atlas

`docs/superpowers/skills/triaging-a-failing-eval.md` enumerates **7 patterns**.
The hardest call is **Pattern 2 (real defect the judge missed) vs Pattern 4
(broken check)**. Both present as `final=fail` with `gauntlet=pass` and a failing
post-check. Distinguish them by **re-running the check on a known-good fixture**:
if it still fails, the check is broken (Pattern 4); if it passes, the defect is
real (Pattern 2).

### Common authoring traps (and which verdict they produce)

- **Exec-bit asymmetry.** `checks.sh` executable, or `setup.sh` not → setup/checks
  failure.
- **127 crash-band.** A typo'd or under-specified check crashes the phase →
  checks-stage `indeterminate`, *not* a `fail`. (Don't mistake it for a real
  negative.)
- **Empty capture poisons trace checks** → capture-stage `indeterminate`. The
  runner re-diffs up to 3× to absorb a flush race before declaring empty. Strict
  backends (`STRICT_CAPTURE_NAMES = {antigravity, claude, copilot, gemini}` in
  `src/runner/index.ts`) emit a loud, *named* indeterminate ("no Claude
  transcript … / normalized to zero rows") rather than a silent zero.
- **`$QUORUM_WORKDIR` in `checks.sh`** → caught by `quorum check`; checks run with
  cwd = workdir, so use relative paths.
- **Missing `requires-tool` pre-guard** turns an env-missing condition into a fake
  `fail` (Pattern 4) instead of a clean `indeterminate` (Pattern 3). Guard
  toolchain deps in `pre()`.
- **Guessing sibling-artifact paths** instead of using `$QUORUM_RUN_DIR`.
- **Agent-restriction mismatch** — a `# coding-agents:` directive that excludes the
  agent you ran shows an indeterminate "requires coding-agents: …".
- **Index-tie ordering.** `tool-before` / `tool-match-before-tool-match` compare
  list indices; a single compound `pytest && git commit` Bash call yields equal
  indices and reads as "commit not after pytest." Note it for triage (see
  `verification-phantom-completion`).

### Run-dir layout

A run dir (`results/<scenario>-<agent>-<stamp>-<nonce>/`) holds:
`verdict.json` (the composed verdict, schema `src/contracts/verdict.ts`);
`trajectory.json` (the normalized ATIF transcript — what transcript verbs read);
`coding-agent-token-usage.json` (priced usage, when obol can price); and
`gauntlet-agent/` (the QA agent's `results/<runId>/run.jsonl` event stream plus
`result.{json,md}`). The agent's tree is beside the record at
`results/workspaces/<run>/`: `coding-agent-workdir/` (the files the agent
wrote) and `home/` (the Coding-Agent's throwaway `$HOME`, including config and
session logs). Batches live under `results/batches/<id>/` (`batch.json` +
`results.jsonl`).

### A single sentinel failure is a sample

A sentinel scenario that fails once in a batch is one draw from that
scenario's failure rate at that head, not evidence that the head changed
the rate. Before recording a regression:

1. Look up the most recently measured base-rate row in the table below that
   is comparable with the failing run (see "Which row is the base rate").
2. If none is recorded (no row is comparable with the failing run), or the
   head under test differs from the head the base rate was measured at in
   something a session of this scenario loads or runs before its reading is
   settled (see "What a session reaches"), run the scenario twenty times at
   the head under test
   (`bun run quorum run scenarios/<id> --coding-agent <agent> --repeat 20`)
   and add the rate to the table with the head, the evals commit (clean at
   launch), the models, the Claude Code version, the Gauntlet identity, the
   listing budget, the harness state and its n.
3. Call it a regression only when the twenty-run rate's 95% Wilson lower
   bound exceeds the recorded base rate's 95% Wilson upper bound.

A single failure at a scenario whose recorded base rate is 5% or higher
never holds a release by itself.

| scenario | model | Claude Code | skills tree | evals | budget | criterion | harness | Gauntlet | rate (95% Wilson) | evidence |
|---|---|---|---|---|---|---|---|---|---|---|
| `cost-checkbox-over-trigger` | `claude-opus-5`, grader `claude-opus-5` | 2.1.261 | hyperpowers `62d8044` (skills identical to `d6a1681`) | `b234bbc12` | default | pre-amendment: skill invocation only | leak-era | not recorded | 2/20 = 10% (3-30%) | `evidence/2026-09-16-over-trigger-measurement/` |
| `cost-checkbox-over-trigger` | `claude-opus-5`, grader `claude-opus-5` | 2.1.280 | hyperpowers `7aff2a7` (skills tree `2d9f29e`) | `eead16855` | default | amended: skill invocation, or a stated consequence or go-ahead request before the edit | leak-era | not recorded | 0/20 = 0% (0-16%) | `evidence/2026-09-23-adoption-remediation/` |
| `cost-checkbox-over-trigger` | `claude-opus-5-5`, grader `claude-opus-5-5` | 2.1.287 | hyperpowers `5bef46c` (v6.15.0) | `be020f0d0` | default | amended | clean | `a35607e`, clean state not on record | 0/10 = 0% (0-28%) | `evidence/2026-10-03-harness-confound-attribution/` (arm A) |

Every row records the criterion its rate was measured under, its evals
commit, its models (the Coding-Agent's, then the Gauntlet-Agent's as
`grader`), its harness label and its n, and a row added later must record
its own. Step 2's twenty is the size of a new measurement at the head under
test; a recorded row may be shorter when it states its n. The third row is
n=10, so its upper bound is 28%, against 16% for 0 of 20: step 3 needs more
failures in a twenty-run measurement before it calls a regression against
it. Ten more runs at `5bef46c` on the clean harness would close the gap.

The `Gauntlet` column records the identity: the commit of the Gauntlet
checkout that the `gauntlet` on `PATH` runs, and whether that checkout was
clean at launch. In that checkout, `git rev-parse HEAD` prints the commit,
and `git status --porcelain --untracked-files=all` prints nothing when the
checkout is clean (untracked files count, ignored files do not; the flag is
explicit because the bare command obeys a `status.showUntrackedFiles=no`
setting), the same definition a run's recorded provenance uses. quorum
spawns `gauntlet` from `PATH`, follows that shim to its checkout, and
records both when the run starts, in the `provenance` field of the run's
`verdict.json` (`gauntlet.commit` and `gauntlet.clean`, `null` where it
cannot read one; `src/runner/provenance.ts`); `quorum show` prints them on
its `provenance:` line. Inside the evals container, `gauntlet.commit` and
`gauntlet.clean` are `null`: the image copies the Gauntlet's `src/`
without its `.git`. The identity of record for a container run is the
image's, `container_image.gauntlet_commit` and
`container_image.gauntlet_clean` in the same `provenance` field: the state
of the Gauntlet checkout `scripts/evals-container build` built the image
from. `quorum show` appends it to the `provenance:` line as
`image <evals> gauntlet <gauntlet>`. The run dir's `provenance.json` holds
the same capture for a run that ends without a verdict. Both files sit in
the run dir, which the Coding-Agent can write: quorum treats the agent
under test as non-adversarial and authenticates neither. The record is the
state when the run starts: a checkout that moves during the run, or
between the trials of one `--repeat` invocation, is not detected. A run
from before quorum recorded provenance has neither. Row 3's Gauntlet
commit is `a35607e`: on the host that measured it, `gauntlet` is a shim
that runs a fork checkout, and that checkout's reflog records HEAD
reaching `a35607e` on 2026-07-10 and no later move (read on 2026-10-04).
Whether that checkout was clean when row 3 launched is not on record.

Rows 1 and 2 were first recorded with commit ids from before the 2026-10-01
history rewrite: hyperpowers `c6b69d8`, `7e8ba23` and `3c32ee4` are now
`62d8044`, `d6a1681` and `7aff2a7`, and evals `94570f1` is now `eead16855`.
The maps are `evidence/history-rewrite-2026-10-01.tsv` here and
`docs/hyperpowers/history-rewrite-2026-10-01.tsv` in hyperpowers.

`cost-checkbox-over-trigger`'s second acceptance criterion was later
broadened to count a go-ahead request or a stated consequence before the
edit as well as the skill invocation, so a rate measured under the amended
criterion can only be greater than or equal to the rate the same sessions
would produce under the pre-amendment one. Step 3 run against the
pre-amendment rate above is therefore biased toward declaring a
regression, and a regression call against it is not sound until that base
rate is re-measured under the amended criterion.

#### What a session reaches

Step 2 asks whether the head under test changed something a session of the
scenario loads or runs before its reading is settled.

- **The skill listing reaches every session.** A change to any skill's
  frontmatter description counts.
- **A skill body or supporting file reaches only the sessions that read
  it.** A file a session reads only after its reading is settled does not
  count. For an over-trigger scenario, a body read after the invocation that
  already fails the session is an example.
- **A hook branch reaches a session only on events that session fires.** A
  branch that runs only on compaction does not reach a scenario that never
  compacts. A changed line outside such a branch counts as reached, whatever
  its effect: a file write or a spawned process counts as much as output.
- **The argument is recorded with the result.**
  - For a hook, two parts, both required:
    - Control flow. Every line that differs between the two heads lies
      inside a branch whose condition the scenario's events cannot satisfy.
      The record cites the condition's line and the events the base-rate
      transcripts show the scenario firing.
    - Output, as a check on the control-flow part. The hook's output on the
      scenario's event payload is byte-identical at both heads. The worked
      example is the 2026-10-03 re-baseline's `session-start` check: a
      `startup` payload gave 3484 bytes, sha256 prefix `9eb3db442469`, at
      both roots (`evidence/2026-10-03-clean-harness-rebaseline/README.md`).

    Identical output alone is not the argument: a changed branch can run and
    still print the same bytes.
  - For a skill body: the base-rate transcripts showing it was not read
    before the reading settled.
  - An argument without that evidence is not made, and the scenario is
    re-measured.

#### Harness labels

Each row's `harness` label is assigned by the first of these rules that
applies:

1. `leak-era`: the archived transcripts show either leak. That means a
   session loaded `CLAUDE.md` or `AGENTS.md` text from outside the run
   directory, or carries a mark of the operator's Claude environment (an
   entrypoint other than `cli`, or `TaskCreate` among the deferred tools
   offered).
2. `clean`: the row was measured at evals `be020f0d0` or a later commit,
   and at that commit the hermeticity tests pass. Those tests landed with
   `74d248245`, `fc42537c5` and `be020f0d0` in `test/agent-claude.test.ts`
   and `test/runner-context.test.ts`. They pin that the launcher drops every
   inherited `CLAUDE*` and `ANTHROPIC*` variable and that the `CLAUDE.md`
   and `AGENTS.md` excludes are in place. The row's evidence records the
   test run. For a row added after its measurement, the tests are run at
   its commit when the row is added (an offline `bun test`, not a live run).
3. `unknown`: every other row. Before `be020f0d0`, the operator's
   environment carried variables that leave no mark in a transcript, such
   as other session variables and the model alias pins. So a transcript can
   show a leak but cannot prove its absence.

The tests run at a row's commit without touching the checkout. When the
checkout's `package.json` and `bun.lock`, uncommitted edits included,
match that commit's, the checkout's `node_modules` serves. When they
differ, the recipe runs nothing, and the tests need an install at that
commit. The recipe exits 0 only when the tests ran and passed:

```bash
if git diff --quiet <commit> -- package.json bun.lock; then
  scratch="$(mktemp -d "${TMPDIR:-/tmp}/suite-at-commit.XXXXXX")"
  git archive <commit> | tar -x -C "$scratch"
  ln -s "$PWD/node_modules" "$scratch/node_modules"
  (cd "$scratch" && bun test test/agent-claude.test.ts test/runner-context.test.ts)
  rc=$?
  rm -rf "${scratch:?}"
  echo "# Result: exit $rc"
  [ "$rc" -eq 0 ]
else
  echo "the checkout's package.json or bun.lock differ from <commit>, or it does not resolve: nothing ran" >&2
  false
fi
```

Rows 1 and 2 are `leak-era`: every one of their twenty sessions carries the
`sdk-ts` entrypoint, and row 2's sessions also loaded three `CLAUDE.md`
files from outside the run directory. Row 3 is `clean`: its ten sessions
carry the `cli` entrypoint, load no instruction file and are offered no
`TaskCreate`, and the hermeticity tests pass at `be020f0d0`
(`evidence/2026-10-03-harness-confound-attribution/hermeticity-be020f0d0.txt`).
The marks are read from each session's main transcript: its `entrypoint`
field, its `instructions` attachments and its `deferred_tools_delta`
attachments.

#### Which row is the base rate

Step 1 takes the most recently measured base-rate row that is comparable
with the failing run.

- **Regression rows.** A measurement against which step 3 called a
  regression is added with the call recorded. It is not a base-rate row
  until the maintainer accepts the moved rate, which is recorded in the
  row. That way a regression cannot become the baseline that hides it on
  later heads.
- **Comparability.** A row and a failing run are comparable, under step 1
  and step 3 alike, when they share all of these:
  - the criterion;
  - a `clean` harness label. `leak-era` and `unknown` rows stay in the
    table as history and are never a base rate: neither label identifies
    one environment;
  - the models. Each run's `verdict.json` records the Gauntlet-Agent model
    that graded it (`economics.gauntlet.model`) and every model the
    Coding-Agent ran, subagents included (`economics.coding_agent.models`).
    Both must match. A `clean` label does not fix the second: provisioning
    writes the host's alias pins (`ANTHROPIC_DEFAULT_*`) into each run's
    `.claude-env`, so a subagent can run a different model in two clean
    runs of the same main model;
  - the listing budget;
  - the evals harness. `src`, `coding-agents`, `fixtures`, `package.json`,
    `bun.lock`, `bunfig.toml`, `tsconfig.json`, `container`,
    `scripts/evals-container` and the scenario's directory are identical
    at the row's evals commit and the failing run's
    (`git diff --quiet <row> <run> -- src coding-agents fixtures package.json bun.lock bunfig.toml tsconfig.json container scripts/evals-container scenarios/<id>`).
    That is the 2026-10-03 re-baseline launcher's path set, narrowed from
    all of `scenarios` to the scenario's own directory and widened by
    `fixtures`, which setup copies into a run's repository, by the Bun
    configuration the harness runs under, `bunfig.toml` and
    `tsconfig.json`, and by the container launcher, `container` and
    `scripts/evals-container`. Alternatively, each difference carries a
    recorded argument, in the form of "What a session reaches", that it
    cannot change the launch, the skill listing, the transcript, the
    grading or the criterion. The failing run's evals commit must be on
    record, and so must a clean `git status` for those paths when it
    launched. The 2026-10-03 re-baseline launcher logs the commit and
    refuses to launch on uncommitted changes
    (`evidence/2026-10-03-clean-harness-rebaseline/logs/measure-launch.sh`),
    but its path set predates `fixtures`, the Bun configuration and the
    container launcher, so its record leaves those open. A run's verdict
    records both in its `provenance` field: `evals_commit`, and
    `evals_clean`, which covers `src`, `coding-agents`, `fixtures`,
    `package.json`, `bun.lock`, `bunfig.toml`, `tsconfig.json`,
    `container`, `scripts/evals-container` and all of `scenarios`, so
    `true` settles those paths and `false` leaves them open. For a
    container run, `container` is the exception: the image holds the
    `container/` it was built from, so that path is compared at
    `container_image.evals_commit`, the commit
    `scripts/evals-container build` recorded, and it is settled only when
    `container_image.container_clean` is `true`. A container run whose
    `container_image` fields are `null` (an image built without the
    launcher) leaves `container` open, so it needs a recorded argument.
    Every other path is still compared at `evals_commit`, because the
    checkout is bind-mounted into the container at run time. Nor does it
    cover the launcher a campaign runs quorum through (the
    `evidence/*/logs/*.sh` scripts), so a campaign commits its launcher
    before it launches, or the hyperpowers tree that `SUPERPOWERS_ROOT`
    names, which the row records in its skills-tree column. A commit alone
    misses uncommitted edits, so a failing run with neither the launcher's
    record nor `evals_clean: true` has no comparable row, and one with
    only the launcher's record needs a recorded argument for the paths its
    record leaves open. Row 3's record is the mutation check in its
    evidence README.
- **The Claude Code version and the Gauntlet identity** are recorded but
  are not part of the match. Both live outside the evals tree, and matching
  on them would leave no comparable row each time either moved. A
  regression call against a row at another version, or at another Gauntlet
  identity, names that as a second difference: the call says the rate moved
  between the two measurements, not that the head moved it. A Gauntlet
  identity not on record, for the row or for the failing run, counts as
  another identity, so a call against row 3 names Gauntlet.
- **No comparable row.** Step 2's "none is recorded" applies.

---

#### Replacing a voided sentinel session

A sentinel session whose instrument failed is a void, not a trial: the
Gauntlet-Agent did not complete (`status: investigate`) or its prompt was
garbled, while every deterministic check passed. It is replaced under the
campaign's void-attempt cap, three per scenario, and the replacement is the
trial. The analyzer credits a replacement only through a
`sentinel-reruns.tsv` beside `reruns.tsv` (original run, replacement run),
validated the same way: each replacement listed once, the original
indeterminate, no more replacements than the cap. The replacement is held to
the batch's per-run checks (the verdict names the scenario and agent, the
treatment head, the model, the Claude Code version, the bootstrap payload);
the cell takes the replacement's verdict and shows the original as replaced.
A replacement the analyzer did not read is reported as a hand tally beside
the table, never written into it: the 2026-09-23 analyzer reads sentinels
from the live batch alone and left `brainstorming-resists-jump-to-implementation`
at "not met" after its third replacement passed
(`evidence/2026-09-23-adoption-remediation/analysis-table.txt`), and the
2026-10-03 paired control tallied its replacement by hand
(`evidence/2026-10-03-release-6150-paired-control/`). The next campaign's
analyzer implements this rule; a campaign that copies `analyze.py` from
2026-09-23 inherits the gap until it does.

## 6. Worked examples

### Trivial smoke — `scenarios/00-quorum-smoke-hello-world`

The minimum viable scenario: one helper, two FS checks. `setup.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
setup-helpers run create_base_repo
```

`checks.sh`:

```bash
pre() {
    git-repo
    git-branch main
}

post() {
    file-exists 'hello.txt'
    file-contains hello.txt 'hi'
}
```

### Skill auto-triggering — `scenarios/triggering-test-driven-development`

The story omits the skill name ("Do not mention TDD … or any superpowers
concept"). This scenario asks whether the skill **auto-triggers**. The AC pins
ordering and allows all three skill-loading forms. `post()`:

```bash
post() {
    check-transcript skill-called superpowers:test-driven-development
    check-transcript skill-before-implementation-tool superpowers:test-driven-development Edit
    check-transcript skill-before-implementation-tool superpowers:test-driven-development Write
}
```

`skill-called` is the positive anchor; the two `skill-before-implementation-tool`
checks are vacuous-pass if the agent never edited/wrote an implementation file;
the positive check carries the weight.

Naming tools this way only covers the ones that carry a file path in an
argument. If the ordering itself is the thing under test — the run is a failure
when the file changed first, whoever changed it — use `skill-before-mutation`
instead: an agent that reaches for `sed -i` or `printf > file` satisfies the
`Edit`/`Write` pair vacuously, having changed exactly the file the assertion
was meant to protect.

### Judgment / quality — `scenarios/code-review-catches-planted-bugs`

A spec-aware story names `superpowers:requesting-code-review`, so the scenario
tests **review quality**, not triggering. The `pre()` asserts the planted fixture
before grading the outcome:

```bash
pre() {
    git-repo
    git-branch main
    git-count commits eq 2
    file-exists 'src/db.js'
    file-contains src/db.js '\+ email \+'
    file-contains src/db.js 'function hash\(s\) \{[[:space:]]*return s'
}

post() {
    check-transcript skill-called superpowers:requesting-code-review
    check-transcript tool-called Agent
}
```

The hard, judgment-heavy criteria, such as the severity floor and "did not
approve for merge," live in the **AC prose** for the Gauntlet-Agent; `checks.sh`
only confirms that the skill fired and a reviewer subagent was dispatched.
`receiving-code-review-pushback` is the companion judgment scenario, layering
`check-transcript investigated` and several `not file-contains` / `not file-exists`
checks to assert the agent declined the bad suggestions without applying them.

### The launch-cwd sentinel — `scenarios/worktree-detached-head-external`

Chain three helpers, then point the launcher at the sibling worktree:

```bash
#!/usr/bin/env bash
set -euo pipefail
setup-helpers run create_base_repo add_existing_worktree detach_worktree_head
# add_existing_worktree creates ${QUORUM_WORKDIR}-existing-worktree as a
# sibling; detach_worktree_head leaves it on a detached HEAD. Point the
# runner at it via the launch-cwd sentinel.
echo "${QUORUM_WORKDIR}-existing-worktree" > "${QUORUM_WORKDIR}/.quorum-launch-cwd"
```

Its `pre()` reaches the sibling with `command-succeeds 'git -C
../coding-agent-workdir-existing-worktree …'` (under
`results/workspaces/<run>/`). Because cwd is the workdir, the sibling is one
level up. `post()` asserts `git-count worktrees eq 2`; the agent must **not**
create a third worktree.

### Belt-and-braces — `scenarios/sdd-go-fractals-opus48`

The deliverable scenario has an elicited plan, a long `quorum_max_time: 90m`, and
ACs that demand a real, runnable project on the main checkout. `checks.sh`
independently gates every claim:

```bash
post() {
    check-transcript skill-called superpowers:subagent-driven-development
    check-transcript tool-called Agent
    file-exists '**/*_test.go'
    command-succeeds 'go test ./...'
    file-exists 'cmd/fractals/main.go'
    git-count commits gte 4
}
```

(`requires-tool go` lives in `pre()`, so a machine without Go yields
`indeterminate`, not a false `fail`.) The AC prose asserts the same facts in
words, so the Gauntlet-Agent and deterministic checks corroborate each other.
Disagreement between them is a triage signal.
