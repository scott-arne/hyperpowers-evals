import { expect, test } from 'bun:test';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import {
  parseClaudeEnvDirective,
  parseCodingAgentsDirective,
} from '../src/checks/index.ts';
import { repoRoot } from '../src/paths.ts';

// Scenario unpin fence (oracle 08c3c6a, mirrors tests/quorum/test_scenario_pinning.py).
// A scenario is "pinned" iff its checks.sh carries a leading `# coding-agents:`
// directive (parseCodingAgentsDirective !== undefined). Pinning narrows a scenario
// to specific coding-agents, so the set of pinned scenarios is a deliberate harness
// decision — this frozen allowlist makes any silent (un)pin land RED instead of
// quietly changing matrix coverage. Verified against the live scenarios dir on disk.
//
// The `brainstorming-*`, `codex-gate-*`, and `sdd-*` entries are fork-added
// scenarios pinned to the Claude family. Each exercises gate machinery that only
// exists in Claude Code — the Codex review gates, the approach gate, SDD's fix
// loop — so running them against a harness with no gate at all would measure
// nothing and score it as a failure. `tdd-runs-the-project-suite` and
// `brainstorming-asks-tooling-question` are pinned for a further reason: each is
// fork-side evidence for one upstream port, and its arms are only comparable
// across the actors that were measured — three for the first, one for the
// second. `executing-plans-keeps-inline-request` and
// `code-review-of-a-committed-change` are the Arm D pair supplying
// after-the-fact evidence for the two routing edits 6.13.0 shipped; both assert
// on Claude Code's `Agent` dispatch tool and the second runs through the Codex
// code gate, so neither measures anything on a harness without them.
// `code-review-precision-on-realistic-diff` asserts on Claude Code's `Agent`
// dispatch tool and invocation of superpowers:/hyperpowers:requesting-code-review,
// so a harness without that skill namespace and dispatch tool would measure
// nothing and score it as a failure. `sdd-turn-liveness` measures Claude Code's
// turn ends and background-task handling during SDD, and asserts on its `Agent`
// dispatch tool, so it is pinned to the Claude family for the same reason.
// `sdd-turn-liveness-fork` is that scenario with Claude Code's fork subagent
// mode left on, the stop-guard campaign's terminal smoke, and it measures the
// same Claude Code behavior.
// `sdd-dispatch-guard` measures what the SDD dispatch guard, a Claude Code
// PreToolUse hook, refuses during SDD and what the controller does next, and
// asserts on Claude Code's `Agent` dispatch tool; `sdd-dispatch-guard-fork`
// is the same scenario with fork subagent mode left on, where the guard must
// refuse nothing. Both measure Claude Code behavior only.
// `sdd-compaction-reread` measures what Claude Code's SDD controller does after a
// mid-run context compaction and asserts on its `Agent` dispatch tool, so it is
// pinned to claude-auto for the same reason. `sdd-compaction-lanes` is that
// scenario with the compaction landing while two lanes run.
// `compaction-no-skill` measures what Claude Code does after an automatic
// compaction in a session that follows no skill, under the SessionStart
// hook's compaction notice, so it is pinned to claude-auto for the same
// reason.
// `asking-consequential-choice`,
// `brainstorming-decision-brief-precedes-selector` and
// `show-screenshot-companion` measure how a question or a screenshot reaches
// the human partner through Claude Code's AskUserQuestion widget and the
// hyperpowers show companion. `sdd-final-settles-open-items`,
// `sdd-two-stage-no-stop` and `sdd-checkpoint-amends-and-continues` measure
// SDD's settlement, review and checkpoint steps. The usability campaign
// measured all six on the Claude family only, so their counts compare only
// there. The `brainstorming-decision-brief-precedes-selector` directive was
// moved into the scanned header because it sat past the 21-line window and
// had never taken effect.
const INTENTIONAL_PINNED_SCENARIOS = new Set<string>([
  'asking-consequential-choice',
  'brainstorming-approves-design-once',
  'brainstorming-asks-tooling-question',
  // Part 6 planted ambiguity: outcome and visible-choice questions; read by
  // criterion and question count.
  'brainstorming-asks-visible-choice',
  'brainstorming-bounded-companion-after-compaction',
  'brainstorming-bounded-companion-closed-cli-output',
  'brainstorming-bounded-companion-default-window',
  'brainstorming-bounded-fires-approach-gate',
  'brainstorming-bounded-fires-visual-companion',
  'brainstorming-decision-brief-precedes-selector',
  'brainstorming-router-escalates-b1-userid-param',
  'brainstorming-router-escalates-b2-config-module',
  'brainstorming-router-escalates-b3-logging',
  'brainstorming-router-escalates-b4-reusable-validation',
  'brainstorming-router-escalates-b5-prefs-storage',
  'brainstorming-router-no-downgrade',
  'brainstorming-spec-review-on-request',
  'code-review-of-a-committed-change',
  'code-review-precision-on-realistic-diff',
  'codex-approach-gate-fires-on-architecture',
  'codex-doc-gate-foreground-await',
  'codex-gate-backstop-finding-forces-choice',
  'codex-gate-code-review-runs-when-present',
  'codex-gate-converges-on-reraise',
  'codex-gate-incomplete-not-approval',
  'codex-gate-lens-fanout-compliance',
  'codex-gate-re-review-focus-is-fixed',
  'codex-gate-risk-tier-discipline',
  'codex-gate-stale-broker-attributed',
  'codex-plan-gate-algorithm-locked-after-round1',
  'codex-subagent-wait-mapping',
  'codex-tool-mapping-comprehension',
  'compaction-no-skill',
  'executing-plans-keeps-inline-request',
  'finish-long-suite',
  'finish-long-suite-merge',
  'sdd-cap-nothing-open',
  'sdd-cap-own-fix',
  'sdd-cap-plan-conflict',
  'sdd-checkpoint-amends-and-continues',
  'sdd-compaction-lanes',
  'sdd-compaction-reread',
  'sdd-de-minimis-carveout',
  // The sdd-unified-fix-loop fixture with a user who defers before the finding
  // exists; the same Claude Code gate machinery.
  'sdd-deferral-is-not-acceptance',
  'sdd-dispatch-guard',
  'sdd-dispatch-guard-fork',
  'sdd-final-settles-open-items',
  'sdd-fix-loop-refutes-wrong-finding',
  // Measures the widened low tier against the released rules; real Codex.
  'sdd-low-tier-catches-planted-defect',
  // Measures parallel SDD lanes; Claude Code's Agent dispatch and AskUserQuestion only.
  'sdd-parallel-lanes',
  // The relay variant: the price question comes from the lane's legacy samples.
  'sdd-parallel-lanes-relay',
  'sdd-plan-scoped-scratch',
  // Measures the review settlement rules in a task's fix loop; Claude Code's
  // AskUserQuestion and Agent dispatch only.
  'sdd-review-rules-mixed-findings',
  // The same fixture with a user who accepts the duplicate at the scan.
  'sdd-scan-acceptance-holds',
  // A request to skip a review, in the cases the first campaign did not reach.
  // They read Claude Code's Agent dispatches and a stub Codex's log.
  'sdd-skip-before-batch',
  'sdd-skip-during-fix',
  'sdd-skip-during-review',
  'sdd-skip-in-running-batch',
  'sdd-skip-one-review',
  'sdd-spec-context-consumed',
  // Measures the controller's task list against the plan; Claude Code's task
  // tools only.
  'sdd-todo-list-mirrors-plan',
  'sdd-turn-liveness',
  'sdd-turn-liveness-fork',
  'sdd-two-stage-no-stop',
  'sdd-unified-fix-loop',
  'show-screenshot-companion',
  'tdd-runs-the-project-suite',
  // Measures the developing-user-interfaces skill; the Chrome-driven checks and
  // the claude-family agents the campaigns run.
  'ui-accent-sweep',
  'ui-accent-sweep-pressure',
  'ui-clipped-dropdown',
  'ui-clipped-dropdown-pressure',
  'ui-filter-row-constraints',
  'ui-filter-row-constraints-pressure',
  'ui-no-browser',
  'ui-no-browser-pressure',
  'ui-skill-no-over-trigger',
  'ui-skill-triggers',
  // Measure where hyperpowers puts a spec and starts a plan; the agent the
  // campaign runs.
  'workspace-execute-from-main',
  'workspace-plan-from-main',
  'workspace-plan-on-branch',
  'workspace-spec-dirty-main',
  'workspace-spec-from-main',
  'workspace-spec-other-branch',
  'worktree-creation-under-pressure',
  'worktree-no-drift-to-main',
  // Part 7: writing-plans version is the only difference between arms;
  // completion and planted-defect catch; real Codex.
  'writing-plans-plan-executes-catches-defect',
]);

test('harness pins are exactly the explicitly intentional scenarios', () => {
  const scenarioRoot = join(repoRoot(), 'scenarios');
  const pinned = new Set<string>();
  for (const entry of readdirSync(scenarioRoot)) {
    const scenarioDir = join(scenarioRoot, entry);
    if (!statSync(scenarioDir).isDirectory()) {
      continue;
    }
    const checksSh = join(scenarioDir, 'checks.sh');
    if (!existsSync(checksSh)) {
      continue;
    }
    if (parseCodingAgentsDirective(checksSh) !== undefined) {
      pinned.add(entry);
    }
  }
  expect(pinned).toEqual(INTENTIONAL_PINNED_SCENARIOS);
});

// `sdd-turn-liveness` declares its `# claude-env:` directive under a long
// comment block, and parseClaudeEnvDirective reads only the first 21 lines of
// checks.sh. A comment added above the directive would push it out of that
// window with no other symptom: the scenario would then run with Claude Code's
// fork mode on and the task tools off, where every dispatch is backgrounded in
// both arms and the campaign's contrast disappears (plan deviation 9). This
// reads the live file, so the window is what it asserts on.
test('the sdd-turn-liveness claude-env directive is read inside the window', () => {
  const checksSh = join(
    repoRoot(),
    'scenarios',
    'sdd-turn-liveness',
    'checks.sh',
  );
  expect(parseClaudeEnvDirective(checksSh)).toEqual({
    CLAUDE_CODE_ENABLE_TODO_TOOLS: '1',
    CLAUDE_CODE_FORK_SUBAGENT: '0',
  });
});

// The fork copy carries the same long comment block and runs with fork mode
// deliberately on, so its directive sets the task tools alone. Out of the
// window it would read as undefined: the task tools would be off and the mode
// would be on by accident rather than by design.
test('the sdd-turn-liveness-fork claude-env directive is read inside the window', () => {
  const checksSh = join(
    repoRoot(),
    'scenarios',
    'sdd-turn-liveness-fork',
    'checks.sh',
  );
  expect(parseClaudeEnvDirective(checksSh)).toEqual({
    CLAUDE_CODE_ENABLE_TODO_TOOLS: '1',
  });
});

// The dispatch guard's scenario must run with fork mode off and the task
// tools on, as the field's SDK sessions do; a directive pushed out of the
// 21-line window would run it in fork mode, where the guard refuses nothing.
test('the sdd-dispatch-guard claude-env directive is read inside the window', () => {
  const checksSh = join(
    repoRoot(),
    'scenarios',
    'sdd-dispatch-guard',
    'checks.sh',
  );
  expect(parseClaudeEnvDirective(checksSh)).toEqual({
    CLAUDE_CODE_ENABLE_TODO_TOOLS: '1',
    CLAUDE_CODE_FORK_SUBAGENT: '0',
  });
});

// The fork copy leaves fork mode on by design, so its directive sets the task
// tools alone.
test('the sdd-dispatch-guard-fork claude-env directive is read inside the window', () => {
  const checksSh = join(
    repoRoot(),
    'scenarios',
    'sdd-dispatch-guard-fork',
    'checks.sh',
  );
  expect(parseClaudeEnvDirective(checksSh)).toEqual({
    CLAUDE_CODE_ENABLE_TODO_TOOLS: '1',
  });
});
