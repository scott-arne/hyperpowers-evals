# Mechanical friction audit, hyperpowers sessions (measured 2026-11-30)

Scope: 21 session transcripts plus 1,600 subagent transcripts under the hyperpowers project
directory (23 `.jsonl` files exist now, not 37; the two from today's audit are excluded).
"Window" = every event timestamped 2026-10-25 or later: 40,754 tool calls (18,980 main thread,
21,774 subagent), 34,830 API calls, 32 active days. One session (d3ad24eb) runs 08-20 to 11-06,
so I cut by timestamp, not by file. Scripts and raw outputs: `friction-*.py` / `friction-*.out`
in this directory.

Caveats that apply throughout: wall-clock figures include time the machine was asleep or a
prompt sat unanswered; "follow-up calls" is a heuristic (next similar command in the same
thread, up to 8 calls ahead); gate findings are regex counts over free-form ledger markdown.

## 1. Tool-call failures (measured)

978 of 40,754 window calls returned `is_error` (2.4%; 1.4-1.9% in Aug-Oct, 2.7% in Nov).
289 of those are wait polls that exit 3 by design and 75 are harmless probe exits
(`grep -c` = 0, `diff`), leaving about 614 real failures that cost about 400 follow-up calls.

| Cause | Window n (main/sub) | Follow-ups per failure | Example |
|---|---|---|---|
| Wait poll "still running" (exit 3, by design) | 289 (278/11) | 2.7 (more polls) | `tracked-job wait ... --max-ms 540000` -> `status=running` |
| zsh `echo ====` -> `(eval):1: === not found`, rest of command aborted | 112 (19/93) | 0.8 | `cat brief.md; echo ======; cat report.md` |
| Worktree-isolation guard refusals | 66 (9/57) | 1.15 | "command runs bash inside a construct too complex to verify" (heredoc python, `bash tests/x.sh; echo rc=$?`) |
| File not found | 74 (25/49) | 0.4 | 29 under `/tmp` or `$TMPDIR`, 14 under `~/.cache/hyperpowers` state paths, 25 `gls: cannot access` probes |
| Sleep-chain blocked / sleep past Bash timeout | 39 + 13 (7/45) | 0.9 | `sleep 100; tail -3 <task output>` -> "Blocked: sleep 100 followed by" |
| Sandbox EPERM | 37 errors (21/16) + ~114 exit-0 hits | 0.5; 11 retried unsandboxed | MEMORY.md write 10; `index.lock` / `.git/config` lock 14 errors + 52 soft; `ps`/`pgrep`/`nice`/`sysctl` 30 soft |
| Test / lint failures seen directly | 33 (11/22) | 0.7 | `[FAIL] a stale lock with a dead pid is taken over` |
| Wrong tool use | lowercase `bash` 21, Monitor without schema 20, Read >25k tokens 13, `allowed_domains` on unsandboxed 5, subagent report Write refused 5 | 0.6-1.0 | review diff `review-355ac7ae..9517c6ff.diff` (31,116 tokens) |
| Codex companion / gate scripts | 23 (16/7) | 0.7 | "No job found for review-..." 6; gate-round cap/usage 7; gate-wait still running 8 |
| Tracked job exited non-zero / `status=lost` | 22 + 5 | 0.7-1.0 | `wait-exit .../suite.exit` -> `exited code=1` |
| sdd-state usage or `status=error` | 17 (17/0) | 0.8 | `sdd-state next <plan>` -> usage dump (argument shape wrong) |
| Permission: rm safety check 10, auto-mode classifier 3, user rejected 2 | 15 | 0.9 | `rm -rf $P/$1` -> "rewrite as `"${P:?}"`" |
| zsh glob nomatch 16, quoting 6, BSD sed / ugrep dialect 5 | 27 | 0.3-0.7 | `ls $D/*.sh` -> "no matches found" |
| Network / API | 13 tool errors, 115 API retries (90 proxy host unresolvable), 3 subagents killed by it | 0.9 | "Agent terminated early due to an API error" |
| Own-script tracebacks | 17 | 0.8 | `NameError` in an inline heredoc |
| Edit failures | 10 | 0.7-1.0 | "String to replace not found" 4 |
| Hook blocks (not tool errors) | 101 ruff-on-edit blocks, 41 hook timeouts cancelled, 5 dispatch-guard refusals, 2 stop-guard blocks | n/a | ruff SIM115 on a scratch `.py` in `~/.cache` |

4,099 of 32,175 Bash calls ran unsandboxed (3,343 main thread; 1,987 in the week of 11-16).
Top unsandboxed commands: `codex-companion.mjs` 912, `tracked-job` 265, `sdd-state` 218, gate
lens launchers ~315, `git -C/switch/add/commit` ~340, `gate-wait` 115.

## 2. Repeated mistakes (lesson not retained)

| Pattern | All-time n | First | Last | Sessions | Trend |
|---|---|---|---|---|---|
| `echo ====` separator under zsh | 187 | 08-25 | 11-19 | 10 | 15 Sep, 74 Oct, 97 Nov; 83% in subagents |
| `/tmp` / `$TMPDIR` scratch gone | 113 | 08-24 | 11-23 | 5 | 50 Sep, 43 Oct, 16 Nov (improving) |
| Worktree-isolation guard | 83 | 08-25 | 11-06 | 2 | 66 in one docs session (11-05/06) |
| zsh glob nomatch | 63 | 08-23 | 11-24 | 8 | steady decline |
| `ps`/`pgrep` denied in sandbox | 84 (any exit) | 09-07 | 11-21 | 7 | 45 Oct, 21 Nov |
| `gls: cannot access` probe failing a compound command | 41 | 10-01 | 11-29 | 9 | 23 in Nov |
| Monitor called without loading its schema | 40 | 09-06 | 11-25 | 6 | all subagents |
| Sleep-then-check blocked | 39 | 10-28 | 11-25 | 7 | 32 in Nov |
| Lowercase `bash` tool name | 29 | 10-06 | 11-24 | 9 | 21 in Nov, all subagents |
| `.git/config` lock / `index.lock` EPERM | 54 (any exit) | 10-03 | 11-26 | 6 | 52 in Nov |
| rm safety check on `$VAR` paths | 24 | 10-04 | 11-26 | 6 | |
| MEMORY.md written from sandboxed Bash | 14 | 09-30 | 11-25 | 7 | 9 in Nov |
| Read of a review diff over 25k tokens | 13 | 10-28 | 11-24 | 6 | 12 in Nov |
| Codex "No job found" | 11 | 09-11 | 11-21 | 6 | |

Inference: most repeats are in subagents, which do not see MEMORY.md. Memory notes fix the
controller only; the fix has to live in the dispatch templates, the shell, or the scripts.

## 3. Waiting (measured, main thread, window)

Tool-call wall time: waiting polls 78 h (tests 44.3 h / 303 calls, evals 17.8 h / 132, Codex
12.3 h / 320, other 3.4 h); sleep-then-check 31.3 h / 387 calls; foreground subagents 90 h /
818 dispatches (median 2.2 min, longest 598 min); foreground tests 20 h. Idle gaps with the
turn ended, waiting for a background notification: tests 26.6 h, Codex 11.0 h, subagent
hand-back 34.9 h. Waiting on the human: 267 h inside AskUserQuestion, 590 h between turns.
21 foreground Bash calls ran past the 10-minute tool limit (45 h, 13 of them unsandboxed;
one `git push` 1,370 min): approval prompt or sleeping machine, not the command.

Background jobs, launch to completion notice (1,057 matched):

| Job | Runs | Total | Median | p90 / max | Notes |
|---|---|---|---|---|---|
| `tests/run-offline.sh` | 66 | 56.5 h | 42 min | 102 / 120 min | 13 killed, 4 failed; median 26 min (wk 44) -> 53 (wk 46-47) -> 96 (wk 48) |
| sdd state suite | 47 | 24.0 h | 22 min | 64 / 136 min | 3 killed |
| Codex reviews | 662 | 40.3 h | 2.9 min | 6 / 50 min | |
| Eval campaigns | 115 | 39.6 h | 4.7 min | 59 / 330 min | |

17 background jobs were killed exactly at their Bash timeout cap (30/40/60/120 min); 8 at the
120-minute maximum, mostly offline-suite runs whose result was lost. Longest polled waits:
finish-suite `suite.exit` 165 min (19 polls) and 129 min (14 polls); state suite 120 min (13).

Each poll is a full API turn: 828 polls carried a mean context of 256-367K tokens, 243M
cache-read tokens in total (5.7% of main-thread cache reads).

## 4. Review-gate churn

Codex gates (212 gate directories referenced in window transcripts; 186 with a round counter):

| Gate | n | Final round distribution | Mean | Ended at ceiling |
|---|---|---|---|---|
| task | 129 | r1 68, r2 44, r3 13, r4 2, r5 2 | 1.65 | 19 |
| final | 23 | r1 10, r2 5, r3 7, r4 1 | 1.96 | 8 |
| plan | 21 | r1 4, r2 3, r3 3, r4 11 | 3.0 | 11 |
| spec | 9 | r3 5, r4 3, r5 1 | 3.56 | 4 |

Ledger bullets (141 ledgers): 460 resolved, 50 declined, 12 still open, 40 minor/noted.
Severity tags on resolved items: 188 high, 37 medium, 6 critical; on declined: 24 high,
7 medium. Declined is about 10% of adjudicated findings; by wording 18 are scope/by-design
and 4 explicit refutations (one refuted finding demanded proxy exports the owner's rules
forbid). 61 of 141 ledgers record no finding at all. Codex load: 329 `adversarial-review`
and 119 `task` launches, 394 `status` and 265 `result` calls, ~450 lens-launcher calls.

Reviewer subagents (main-thread dispatch descriptions): 442 review/re-review, 146 implement,
113 fix. Over 109 tasks: 2.6 review dispatches per task (max 13); 64 tasks needed a fix round,
25 reached fix round 3 or later (max 6). Subagent output tokens: review 4.71M, implement
3.55M, fix 1.62M, so review plus fix is 1.8x implementation.

Inference: findings are mostly accepted as real (high acceptance, few refutations), so the
gates are not noise; the cost is in round count on documents (spec/plan gates almost always
run 3-4 rounds) and in gating low-risk tasks that return nothing.

## 5. Tokens and context (window)

Output tokens 14.2M main / 13.1M subagent; cache read 4,273M / 2,530M; cache write 77M / 92M;
API calls 15,946 / 18,884. Compactions: 101 main (median 367K pre-compaction; 9 near 1M
before the 400K window was set) and 22 subagent; 103 automatic. 825 Agent dispatches, median
69K tokens each.

| Session | Dates | Output M (main/sub) | Cache read M | Compactions | Peak ctx | Work |
|---|---|---|---|---|---|---|
| ec562ba3 | 10-20..11-11 | 3.41 / 4.91 | 996 / 1,098 | 21 / 16 | 966K | portable dossiers, parallel development, findings sweep |
| 051e310b | 11-16..11-26 | 2.42 / 2.16 | 687 / 249 | 22 / 1 | 367K | field scan, state-suite split, deferred minors |
| d3ad24eb | (window part) | 2.20 / 2.17 | 798 / 700 | 12 / 3 | 966K | sdd-stop-guard campaign (all-time: 43.9M output, 451 compactions) |
| dc853ac5 | 11-19..11-25 | 1.74 / 1.70 | 548 / 204 | 13 / 2 | 367K | usability plan and eval stages |
| 5cc43244 | 11-12..11-16 | 0.90 / 0.71 | 245 / 85 | 8 / 0 | 366K | compaction re-read notice |
| 10a3c85d | 11-10..11-12 | 1.13 / 0.31 | 261 / 34 | 9 / 0 | 366K | dispatch guard, history rewrite, release |

## 6. Process versus product (window, share of 40,754 tool calls)

Heuristics: failed env/process calls first; then Codex/gate commands and every call inside a
review or fix subagent; then edits by target path; evals by `evals/`, `evidence/`, quorum,
tally; tests by executed suites and suite waits; bookkeeping by executed `sdd-state`,
`tracked-job`, ledger appends, decisions, changelog, memory, tag/push/merge/worktree, leak
scan, Task tools.

| Class | Share | Main thread alone |
|---|---|---|
| (c) Review gates and fix waves | 38.7% (41.0% since 11-16) | 28.4% |
| Reading / exploring | 17.4% | 18.4% |
| (e) Bookkeeping: ledger, state, records, release, memory | 9.0% + 3.4% hand-off file reads + 2.8% plain git | 16.4% + 4.8% + 2.9% |
| (d) Evidence / eval campaigns | 8.0% | 8.5% |
| (b) Running tests | 5.0% | 5.4% |
| (a) Editing skills, scripts, tests, docs | 3.4% (+0.4% implementer dispatch, +1.1% spec/plan docs) | 1.1% |
| (f) Failed env/process calls | 1.2% (about 2.3% with follow-ups) | 0.8% |
| Scratch scripts, other | ~9% | ~10% |

Inside implementer subagents alone: 14% product edits, 10% tests, 15.5% eval files.

## Top 10 friction sources, ranked by cost

1. **Review-gate volume** (39-41% of calls; review+fix tokens 1.8x implementation). Fix: skip
   the Codex task gate for low-tier tasks (61 of 141 ledgers found nothing); cap spec and plan
   gates at 2 rounds with the remainder carried as listed open items; do not run both a
   reviewer subagent and a Codex gate on the same low/standard task.
2. **Offline and state suites** (113 runs, 80 h; median 26 -> 96 min in five weeks; 17 runs
   killed at a timeout cap). Fix: per task, run only the suites the diff touches; one full run
   at Finish; always launch through `tracked-job` (detached) rather than background Bash with
   a cap; never overlap a suite with an eval campaign (inference: load explains the slowdown).
3. **Polling with a full context** (828 polls, 243M cache-read tokens, 78 h). Fix: hand the
   wait to a small foreground subagent on the cheapest tier that loops `wait-exit` and returns
   the exit line; the turn stays open and each poll costs a few K tokens instead of ~300K.
4. **Codex gate mechanics** (~1,650 companion/launcher/wait calls, 912 unsandboxed). Fix: one
   `gate-run` script per round (launch lenses, wait, collect results into one file); add
   `sandbox.excludedCommands` entries for `node */codex-companion.mjs *` and the gate scripts.
5. **Bookkeeping on the main thread** (16% of controller calls plus 5% hand-off reads). Fix:
   fold claim + brief + ledger line into one `sdd-state` call, and complete + merge-back +
   ledger into another; print the one failing argument instead of the full usage (15 usage/status errors).
6. **`echo ====` under zsh** (187 hits, rising, aborts the command). Fix: `unsetopt EQUALS` in
   `~/.zshenv` (fixes subagents too); or one line in the implementer/reviewer templates.
7. **Sleep-based waiting** (387 sleep-then-check calls, 31 h; 52 blocked or timed out). Fix:
   template line for subagents: wait with `wait-exit`/`tracked-job wait`, never `sleep N; cat`.
8. **Sandbox denials already known** (MEMORY.md 14, git lock 54, `ps` 84). Fix: CLAUDE.md line
   "edit memory with the Edit tool, never Bash"; `excludedCommands` for `git -C * add|commit|
   switch|branch *` in worktrees; replace `ps`/`pgrep` checks with `tracked-job status`.
9. **Subagent tool misuse** (lowercase `bash` 29, Monitor without schema 40, Read >25k 13,
   worktree-isolation refusals 83, rm safety check 24). Fix: `review-package` splits diffs
   under 20k tokens; templates say "ToolSearch before Monitor", "`"${D:?}"` in rm"; do not
   dispatch SDD subagents with `isolation: worktree` when they already work in a named worktree.
10. **Lost scratch and guessed paths** (113 `/tmp` misses, 41 failing `ls` probes, 63 glob
    nomatch). Fix: template line "scratch lives under the plan workspace"; `setopt
    NULL_GLOB`-safe probes (`ls ... 2>/dev/null || true`).

Also measured, lower cost: ruff-on-edit hook blocked 101 writes, mostly scratch scripts under
`~/.cache` (exempt that path); the PreToolUse:Bash hook ran 32,371 times at 650 ms mean
(5.8 h); 41 hook timeouts; 115 API retries, 90 from the proxy host not resolving.
