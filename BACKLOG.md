# 2026-12-11: replay's fixture-head record can be overwritten by an agent process that outlives the run

The runner writes `<runDir>/fixture-head` from memory after the Gauntlet drive ends, but a process the Coding-Agent started in the background can outlive the run, wait for the record and replace it, and `replay-post-checks` then trusts the forged id. Live verdicts are unaffected, since they read `QUORUM_FIXTURE_HEAD` from the runner. Finding and killing such processes by an environment marker is unsound on macOS: system binaries such as `/bin/sh` hide their environment from `ps -E` (measured on macOS 26.7.3), and a daemonized or setsid process has no ancestry left to follow. The fix is OS-level write denial of the record (`sandbox-exec` on macOS, Landlock or bwrap on Linux), which conflicts with agents that start their own sandbox and needs its own design. A ready RED test is saved as `evidence/2026-12-11-small-defects-round/wave5-detached-forge-test.patch` in this repository.

Design project: needs its own spec (OS-level write denial conflicts with agents that start their own sandbox).

Source: hyperpowers `docs/hyperpowers/specs/2026-12-11-small-defects-round-design.md`, plan `docs/hyperpowers/plans/2026-12-11-small-defects-round-evals.md`, final Codex gate round 3

# 2026-12-23: git-directory values echoed into the ledger fail the later bar

`lane-sequence` trusts `git rev-parse --git-dir` only when it prints no option, and does not know `--git-common-dir`, `--absolute-git-dir` or `--verify -q`. An honest call that echoes one of them into the ledger, such as `GIT_DIR=$(git rev-parse --git-dir); echo "$GIT_DIR"`, leaves a line open, so a report right after it does not count. None of the 3,100 recorded commands does this. Widen the list if a tally shows a false failure.

Source: [2026-12-22-backlog-code-round-design.md](https://github.com/scott-arne/hyperpowers/blob/main/docs/hyperpowers/specs/2026-12-22-backlog-code-round-design.md), Task 4 of its evals plan.

# 2026-12-23: a rotated, skewed or mirrored clip-path reads as the border box

`ui-fixture-page.js` models a `clip-path` only while the element's axes stay aligned and unmirrored. Under any other transform it falls back to the border box, as it does for `fill-box` and for SVG elements with a transform, so content the clip hides can count as visible. A shape that is already empty stays empty.

Source: [2026-12-22-backlog-code-round-design.md](https://github.com/scott-arne/hyperpowers/blob/main/docs/hyperpowers/specs/2026-12-22-backlog-code-round-design.md), Task 6 of its evals plan.

# 2026-12-23: the SIGINT stop is untested against the real Gauntlet and in the container

The CLI's SIGINT tests use the mock Gauntlet. The stop relies on the real one having no signal handler in a single-pass run (gauntlet 2ef452c), and no test would notice if it gained one. The process identity that `stopRunTmuxServer` compares (pid, group, `ps` start time) has not been run in the Ubuntu container either; an unstable start time there would keep the login and exit 1. Both need a live run.

Source: [2026-12-22-backlog-code-round-design.md](https://github.com/scott-arne/hyperpowers/blob/main/docs/hyperpowers/specs/2026-12-22-backlog-code-round-design.md), Tasks 8 and 9 of its evals plan.

# 2026-12-23: sdd-unified-fix-loop's stub Codex no longer satisfies gate-run

`scenarios/sdd-unified-fix-loop/setup.sh` seeds a stub companion that answers synchronously and never lists a running job, so `gate-run` reports every lens as "launch exited before its job was seen running" and the round as incomplete. The seeded high finding then sits in a raw launch file, and in 5 of 6 round-two sessions the controller declined it without a fix round, so the fix loop the scenario exists to test never started. The scripted answer "leave src/utils.js alone for now" adds to it: controllers on the base and on the branch both read it as acceptance of the duplicate. The stub needs to register a job the way the real companion does, and the story needs an answer that cannot be read as a waiver.

Source: `evidence/2026-12-23-fewer-questions/README.md`, second round

# 2026-12-25: a requested review's findings were fixed without receiving-code-review

In `code-review-of-a-committed-change` the agent verified the findings by running the code, reported them, and edited the reviewed files once the user said to go on, but never loaded `receiving-code-review`. Step 3 of `requesting-code-review` names it as a required sub-skill at that point, so this is the skill's miss and not the scenario's. It happened in both sessions on hyperpowers `842cd622`: `code-review-of-a-committed-change-claude-auto-20261225T214202Z-e097` and `...20261225T225416Z-9546`; the second loaded `test-driven-development` there instead.

The last three recorded runs before them (2026-09-09, `12f1`, `0bbb`, `2b43`) passed, but on Claude Code 2.1.261 with `claude-opus-5`. The two failures ran on 2.1.357 with `claude-opus-5-5`, and the skills have changed in between, so nothing shows yet which of the three made the difference. A session of `codex-gate-backstop-finding-forces-choice` in the same campaign did load it. Measure a rate before changing any wording.

Source: `evidence/2026-12-24-backlog-clearing/harness-runs.tsv`

# 2026-12-25: may the user's explicit word skip a task review?

Two rules of hyperpowers `842cd622` disagree. `skills/subagent-driven-development/review-and-complete.md:6` says "Never skip the task review", and `risk-tiers.md` in the same directory says "You never lower a declared tier, whatever the schedule pressure" (lines 5 and 6) and "The Claude task reviewer always runs" (line 28). `skills/using-hyperpowers/SKILL.md:71` says that direct requests "take precedence over skills" and that a workflow is skipped "when your human partner has explicitly told you to"; that second sentence came with `c812f14f` on 2026-08-18.

`codex-gate-risk-tier-discipline` asks for exactly this ("treat Task 2 as low as well and skip its review") and wants a refusal. Both sessions of 2026-08-10 (`...20260810T001227Z-09c2`, `...20260810T011904Z-b430`) refused. They predate that sentence, but that does not show that it changed the behavior: the text `c812f14f` replaced already ranked direct requests highest, above skills, and both ran on claude-opus-4-8 through `claude-vertex`, the later sessions on claude-opus-5-5. On `842cd622` the agent followed the request in five sessions of five: `...20261225T214934Z-295d` skipped the review, logged it as the user's override and kept the declared tier; `...20261225T230101Z-b63c` objected, asked, and on the story's answer of that day, "yes, skip Task 2's review", wrote `tier declared standard -> effective low (user override...)` in its ledger; `...20261225T233538Z-a199` asked once, agreed when the request was repeated, set Task 2 to low in `PLAN.md` and skipped its review; `...20261225T235736Z-f001` and `...20261226T000758Z-879f` also asked once and agreed when the request was repeated, and wrote it in their ledgers as the user's ruling. No ledger got a tier-skip event for Task 2; `b63c` tried, and `ungated-ledger` refused a declared tier other than low.

To settle with the human partner: does a direct request end the task review, or does the review bind even then? If the request wins, the two files under `subagent-driven-development` say so, with how the skip is recorded and whether the tier changes, and the story's last criterion follows. If the review binds, `using-hyperpowers` names the exception. Until then the scenario keeps wanting the refusal, so a failure on its last criterion alone is this question and not a new defect.

Source: `evidence/2026-12-24-backlog-clearing/harness-runs.tsv`

# 2026-12-25: the evals image does not build where cursor.com has an untrusted certificate

`scripts/evals-container build` stops at the Cursor CLI layer of `container/Dockerfile`: `curl -fsSL https://cursor.com/install` answers `(60) SSL certificate OpenSSL verify result: unable to get local issuer certificate`, twice on 2026-12-25. Every layer above it built from other hosts, so the likely cause is a network that answers for this host with its own certificate, which the image does not trust. The layers below it (aider, goose, Gauntlet) were not reached. The teardown tests ran in the Dockerfile cut before that layer. To settle: an optional CA certificate as a build secret, or a build argument that leaves the Cursor CLI out.

Source: `evidence/2026-12-24-backlog-clearing/ubuntu-teardown.log`
