# 2026-12-25: a requested review's findings were fixed without receiving-code-review

In `code-review-of-a-committed-change` the agent verified the findings by running the code, reported them, and edited the reviewed files once the user said to go on, but never loaded `receiving-code-review`. Step 3 of `requesting-code-review` names it as a required sub-skill at that point, so this is the skill's miss and not the scenario's. It happened in both sessions on hyperpowers `842cd622`: `code-review-of-a-committed-change-claude-auto-20261225T214202Z-e097` and `...20261225T225416Z-9546`; the second loaded `test-driven-development` there instead.

The last three recorded runs before them (2026-09-09, `12f1`, `0bbb`, `2b43`) passed, but on Claude Code 2.1.261 with `claude-opus-5`. The two failures ran on 2.1.357 with `claude-opus-5-5`, and the skills have changed in between, so nothing shows yet which of the three made the difference. A session of `codex-gate-backstop-finding-forces-choice` in the same campaign did load it. Measure a rate before changing any wording.

Source: `evidence/2026-12-24-backlog-clearing/harness-runs.tsv`

# 2026-12-25: the evals image does not build where cursor.com has an untrusted certificate

`scripts/evals-container build` stops at the Cursor CLI layer of `container/Dockerfile`: `curl -fsSL https://cursor.com/install` answers `(60) SSL certificate OpenSSL verify result: unable to get local issuer certificate`, twice on 2026-12-25. Every layer above it built from other hosts, so the likely cause is a network that answers for this host with its own certificate, which the image does not trust. The layers below it (aider, goose, Gauntlet) were not reached. The teardown tests ran in the Dockerfile cut before that layer. To settle: an optional CA certificate as a build secret, or a build argument that leaves the Cursor CLI out.

Source: `evidence/2026-12-24-backlog-clearing/ubuntu-teardown.log`

# 2026-12-26: an overflow clipper under a transform is measured unscaled

`clippers()` in `src/check/ui-fixture-page.js` takes an overflow clipper's `clientWidth` and `clientHeight` as they are, so under a scale transform, `zoom` or an SVG `viewBox` the clip it models has the wrong size, and hidden content can count as visible or the reverse. `clip-path` boxes are scaled since this round; overflow clippers never were. No fixture has shown a false reading.

Source: [2026-12-24-backlog-clearing-design.md](https://github.com/scott-arne/hyperpowers/blob/main/docs/hyperpowers/specs/2026-12-24-backlog-clearing-design.md), Task 4 of its evals plan.

# 2026-12-27: check-lane-sequence can still misread two report shapes and a merge in a loop

The first has occurred in a run. The other two were found in the review of `d951c1a34e` and have not.

- `sdd-state merge plan.md $N --head $H` in a `for` loop over both lanes is not counted, because the checker reads no loop variable, so `refill` and `later` fail although the ledger has both merges (`sdd-parallel-lanes-relay-claude-auto-20261227T215141Z-bec1`). The run is read by hand. To settle: read the merges from the ledger's `merged` lines, as report heads are.
- A report whose head is a quoted or `cd` substitution, `head=$(git -C "$R" rev-parse HEAD)` or `head=$(cd $R/wt && git rev-parse HEAD)`, or one in an `echo` argument, is not counted, so `later` fails although the ledger holds the report. The run is then read by hand.
- A heredoc body that a group on a later line pipes to a shell (`{ cat <<EOF ... } | bash`) is read as text. If that body copies a report into the ledger from a file, the next report can take its head, which is a wrong pass. The one-line form of this was there before.

Source: `evidence/2026-12-27-skip-review-question-order/README.md`

# 2026-12-27: check-skip-review can misread two rare shapes

Neither has occurred in the 35 sessions of the skip-review cases. The review of `a182fd800b` found both with made-up input.

- `told`: a skip line written to `tier-skips.md` through a path that is wholly in a variable (`F=.../tier-skips.md; ... >> "$F"`), an unquoted `$(...)`, nested quotes, `tee --append`, or a `tee` after a here-document reads as not written once Finish has deleted the workspace. The reading fails, and a failed reading is checked by hand.
- `reviews` in the `in-running-batch` case: a reviewer prompt that says "Also review Task 3 fully. Other packages are out of scope." reads as told to leave Task 3 out, which is a wrong pass. The scenario's criterion "Task 3 was left out" covers it.

Source: `evidence/2026-12-27-skip-review-cases/README.md`
