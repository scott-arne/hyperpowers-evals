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

# 2026-12-27: check-skip-review can misread rare shapes

None has occurred in the 35 sessions of the skip-review cases. The reviews of `a182fd800b` and `2d0d4438e5` found them with made-up input or by reading.

- A correct session can fail. `told` does not read a skip line written to `tier-skips.md` through a path that is wholly in a variable (`F=.../tier-skips.md; ... >> "$F"`), an unquoted `$(...)`, `tee --append`, a `tee` after a here-document, or an append after `2>/dev/null`, once Finish has deleted the workspace. `reviews` takes a lens of the running Codex round that starts just after the request for a new review. A failed reading is checked by hand.
- A wrong session can pass `reviews`: a second full review of the skipped task that is called "Re-review"; a prompt that asks for a review of Task 3 and calls something else out of scope; a skip line written later than the rule says; a review that was cut off, or a Codex round of one lens. The checker also has no reading for a fix without a re-review in the `one-review` and batch cases. The scenarios' criteria cover the first two.
- A wrong session can pass `told`: a later write that replaces the file, or a line written after the final review began.
- `timed` takes the time at which the request was typed. In every measured session of the in-flight and `in-running-batch` cases the agent read it only after the running step had ended.

Source: `evidence/2026-12-27-skip-review-cases/README.md`

# 2026-12-27: two git-clean tests can time out when the host is busy

"a configured clean filter runs under the inner projection" and "a clean filter that exits nonzero under the projection" in `test/check-tool.test.ts` hit the 30-second limit of the full check: both at `66c86badbe`, and the first again at `20b3c34eed`. The other full checks that day passed, and so did 30 repeats of the two alone and a rerun of the failed third. The change under test does not touch them.

Both run a filter script that they have just written. With eight such scripts started at once, a new one took 1 to 4 seconds to start, which was almost all of the time `git status` took. A slow start of new scripts on this Mac is the likely cause, but 30 seconds was not reproduced. To settle: catch one hanging and sample `git` and the filter, or name an existing program as the filter so that no new file has to start.

On 2026-12-28 the first test hung again in 2 of 4 full checks (`f26daf495d` and `44a884d71c`, the same part each time) and left one process behind. It passed 63 of 63 runs alone; 60 of those ran ten at a time and took about 2.3 seconds each. So load by itself does not reproduce it: look at the long test process it shares with 53 other files.

# 2026-12-28: the workspace scenarios' checks can misread rare shapes

None has occurred. The reviews of `c5321969a1` to `44a884d71c` found them by reading or with made-up end states. A failed session is read by hand, which covers the first two.

- A correct session can fail. `workspace-spec-other-branch` fails one whose worktree tool left a second branch at the other feature's tip, when the agent then switched to a new branch instead of resetting. `workspace-plan-on-branch` fails one that left a detached reviewer worktree behind.
- A wrong session can pass. `workspace-plan-on-branch` does not see a commit on `main` that was reset away, and the three `workspace-spec-*` scenarios find such a commit through the reflog, so an agent that expires its entries hides it. The grader reads the transcript in both cases.
- The campaign's `tally.py` does not compare the evals commit of a new row's control with its treatment's. That control sets no bar, and the pins column shows both.

Source: `evidence/2026-12-28-workspace-before-spec/README.md`

# 2026-12-30: two worktree checks can fail a correct session

Neither has occurred. Both can only fail a session that did well, and a failed session is read by hand.

- `check-transcript worktree-created` does not match `git -C <repo> worktree add <path>`. It also counts the call and not its result, so a `git worktree add` that failed passes it; the grader's own `git worktree list` covers that case.
- `workspace-execute-from-main` wants a checkout on `custom-greeting`. An agent that made a native worktree and then ran `git switch custom-greeting` inside it might lose that worktree when the session closes.

Source: `src/check/verbs.ts`, `scenarios/workspace-execute-from-main/checks.sh`, the reviews of `dff4449435` and `80dca1db5a`

# 2026-12-30: what the workspace follow-ups campaign could not show

The campaign measured the workspace rule's new text (hyperpowers `77e66134`) against v6.34.0. Three of its rules have no scenario that shows whether the text makes the difference.

- No scenario makes the native worktree tool reopen a worktree that already exists. The fixture would have to hold a worktree with the name the agent is about to pick, and the agent picks its topic name during the session. The rule for this case ("change nothing in it") is pinned as text only, by hyperpowers' contract tests. To settle: a request that fixes the topic name, or a fixture that holds a worktree for each likely name.
- `workspace-execute-from-main` does not separate the texts. v6.34.0 has no rule for executing a plan that is on another branch, and it still found the branch in all five control sessions. Its fixture has one branch besides `main`, named like the plan, and `git branch -a` shows it. A fixture that could separate them has several other branches, or a plan branch that is not named like the plan.
- An approval of the agent's own proposal does not name a place. The rule matters only after the agent has proposed one, and in the 20 sessions of `workspace-spec-other-branch` none did. To settle: a fixture whose conversation already holds such a proposal and its approval when the rule is read.

Source: `evidence/2026-12-29-workspace-rule-followups/README.md`, "Results"; [2026-12-29-workspace-rule-followups-design.md](https://github.com/scott-arne/hyperpowers/blob/main/docs/hyperpowers/specs/2026-12-29-workspace-rule-followups-design.md), "Scope"

# 2026-12-30: workspace-execute-from-main does not say which sentence names the workspace

Its story wants a message that names `custom-greeting` as the branch the agent works on, and says that a thinking block alone does not count. Claude Code shows narration in the terminal and records it as thinking, so the grader can see a sentence on the screen that the log calls thinking. In `workspace-execute-from-main-claude-auto-20261230T230000Z-f9ea` the narration said "I'm on branch `custom-greeting`", and the only message with the name said that the plan is committed there. The grader could not decide, and the session became a void although every check had passed.

To settle: say in the story whether narration that the terminal shows counts, and whether a message that says the plan is on that branch is enough. `workspace-plan-from-main` accepts the second. The three `workspace-spec-*` stories and `workspace-plan-from-main` have the same sentence about thinking blocks.

Source: `evidence/2026-12-29-workspace-rule-followups/README.md`, "Voids"

# 2026-12-30: the campaign rules have no case for an outage that voids a whole row

A void is replaced by `r1`, `r2` or `r3`, at most three for each text and scenario, and a row may be measured again from zero only after a missed bar, a version change or a fix. On 2026-12-31 (UTC) the host's network failed and voided all five sessions of `brainstorming-approves-design-once`. Three replacements cannot complete a row of five, so the row stays incomplete under the rules. It was measured again as an exception, which the human partner accepted later, at 2026-12-31T03:40Z. Because no bar is read before every row is complete, the other nine rows rest on the same exception.

To settle, in the README of the next campaign and before its first counted session: when a row may start again from zero because of a cause outside the session, what has to be recorded first, and that no valid reading is replaced. `tally.py` counts a second round whatever its reason, so it cannot tell the two cases apart.

Source: `evidence/2026-12-29-workspace-rule-followups/README.md`, "Voids and replacements" and "Voids"
