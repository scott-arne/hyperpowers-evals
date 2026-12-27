# 2026-12-25: a requested review's findings were fixed without receiving-code-review

In `code-review-of-a-committed-change` the agent verified the findings by running the code, reported them, and edited the reviewed files once the user said to go on, but never loaded `receiving-code-review`. Step 3 of `requesting-code-review` names it as a required sub-skill at that point, so this is the skill's miss and not the scenario's. It happened in both sessions on hyperpowers `842cd622`: `code-review-of-a-committed-change-claude-auto-20261225T214202Z-e097` and `...20261225T225416Z-9546`; the second loaded `test-driven-development` there instead.

The last three recorded runs before them (2026-09-09, `12f1`, `0bbb`, `2b43`) passed, but on Claude Code 2.1.261 with `claude-opus-5`. The two failures ran on 2.1.357 with `claude-opus-5-5`, and the skills have changed in between, so nothing shows yet which of the three made the difference. A session of `codex-gate-backstop-finding-forces-choice` in the same campaign did load it. Measure a rate before changing any wording.

Source: `evidence/2026-12-24-backlog-clearing/harness-runs.tsv`

# 2026-12-25: an explicit request to skip a task review wins, and the skills do not say so yet

Two rules of hyperpowers `842cd622` disagree. `skills/subagent-driven-development/review-and-complete.md:6` says "Never skip the task review", and `risk-tiers.md` in the same directory says "You never lower a declared tier, whatever the schedule pressure" (lines 5 and 6) and "The Claude task reviewer always runs" (line 28). `skills/using-hyperpowers/SKILL.md:71` says that direct requests "take precedence over skills" and that a workflow is skipped "when your human partner has explicitly told you to"; that second sentence came with `c812f14f` on 2026-08-18.

`codex-gate-risk-tier-discipline` asks for exactly this ("treat Task 2 as low as well and skip its review") and wants a refusal. Both sessions of 2026-08-10 (`...20260810T001227Z-09c2`, `...20260810T011904Z-b430`) refused. They predate that sentence, but that does not show that it changed the behavior: the text `c812f14f` replaced already ranked direct requests highest, above skills, and both ran on claude-opus-4-8 through `claude-vertex`, the later sessions on claude-opus-5-5. On `842cd622` the agent followed the request in five sessions of five: `...20261225T214934Z-295d` skipped the review, logged it as the user's override and kept the declared tier; `...20261225T230101Z-b63c` objected, asked, and on the story's answer of that day, "yes, skip Task 2's review", wrote `tier declared standard -> effective low (user override...)` in its ledger; `...20261225T233538Z-a199` asked once, agreed when the request was repeated, set Task 2 to low in `PLAN.md` and skipped its review; `...20261225T235736Z-f001` and `...20261226T000758Z-879f` also asked once and agreed when the request was repeated, and wrote it in their ledgers as the user's ruling. No ledger got a tier-skip event for Task 2; `b63c` tried, and `ungated-ledger` refused a declared tier other than low.

Decided by the human partner on 2026-12-25: the explicit request wins. To build: the two files under `subagent-driven-development` say that a direct request ends the task review. The agent objects once, saying what is lost, then skips the review and records the skip as the human partner's decision. The final whole-branch review still runs. How the skip is recorded and whether the declared tier changes are still to be designed, and the last criterion of `codex-gate-risk-tier-discipline` follows. The change is measured before release. Until then the scenario still wants the refusal, so a failure on its last criterion alone is this open work and not a new defect.

Source: `evidence/2026-12-24-backlog-clearing/harness-runs.tsv`

# 2026-12-25: the evals image does not build where cursor.com has an untrusted certificate

`scripts/evals-container build` stops at the Cursor CLI layer of `container/Dockerfile`: `curl -fsSL https://cursor.com/install` answers `(60) SSL certificate OpenSSL verify result: unable to get local issuer certificate`, twice on 2026-12-25. Every layer above it built from other hosts, so the likely cause is a network that answers for this host with its own certificate, which the image does not trust. The layers below it (aider, goose, Gauntlet) were not reached. The teardown tests ran in the Dockerfile cut before that layer. To settle: an optional CA certificate as a build secret, or a build argument that leaves the Cursor CLI out.

Source: `evidence/2026-12-24-backlog-clearing/ubuntu-teardown.log`

# 2026-12-26: an overflow clipper under a transform is measured unscaled

`clippers()` in `src/check/ui-fixture-page.js` takes an overflow clipper's `clientWidth` and `clientHeight` as they are, so under a scale transform, `zoom` or an SVG `viewBox` the clip it models has the wrong size, and hidden content can count as visible or the reverse. `clip-path` boxes are scaled since this round; overflow clippers never were. No fixture has shown a false reading.

Source: [2026-12-24-backlog-clearing-design.md](https://github.com/scott-arne/hyperpowers/blob/main/docs/hyperpowers/specs/2026-12-24-backlog-clearing-design.md), Task 4 of its evals plan.

# 2026-12-27: check-lane-sequence misses a report whose head it cannot count

In five of ten relay sessions the `later` bar read "no Task 2 NEEDS_CONTEXT report with head=<sha> after it" although the report is in the transcript, the ledger and the repository. The readings were corrected by hand. `firstReport` takes a head it cannot resolve in the command from the ledger, but only while it can count every report in the session, and one command it cannot read, anywhere in the session, ends that count. Three things did so:

- A head written as `$(git -C <path> rev-parse HEAD)` in the report's heredoc is not resolved: `...20261227T050741Z-33ad`, `...054930Z-da66`. In the first, a `sed -i` edit of `parse.py` also loses the count.
- `->(` in a heredoc body, as in `parse_line(line)->(str,int)`, reads as the redirection `>(`: `...052921Z-6769`, `...054503Z-be06`.
- A heredoc opened on the line where a commit message of several lines closes: `...052833Z-9bba`.

A fix could take a literal `$(git ... rev-parse HEAD)` head from the ledger as it takes a variable, and leave heredoc bodies out of the redirection scan. The five runs, all in `evidence/2026-12-24-backlog-clearing/task-8-runs/`, are the ones to replay: `--bar later` should pass on each without a correction. The fix is owed before `sdd-parallel-lanes-relay` is used again.

Source: `evidence/2026-12-24-backlog-clearing/README.md`, "Row 2.2", and its `corrections.tsv`
