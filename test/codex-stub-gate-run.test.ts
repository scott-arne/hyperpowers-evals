// Every stub Codex a scenario seeds, run through the hyperpowers checkout's own
// gate-run as a one-lens code review.
//
// gate-run takes a code review's verdict from the launch's own output, and only
// from the JSON object the real companion prints with --json. A stub that prints
// anything else reads as `incomplete`, so its scenario's gate never sees the
// verdict the fixture scripts. The table below names the verdict each scenario
// needs in round 1 and in round 2; the stubs come out of the scenarios' own
// setup.sh files and the libraries they source, so a stub that drifts, or a new
// one without a row, fails here.

import { afterAll, beforeAll, expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { envSnapshot, getEnv } from '../src/env.ts';
import { seedCodexApproveStub } from '../src/setup-helpers/codex-approve-stub.ts';
import { seedCodexPluginCc } from '../src/setup-helpers/codex-seed.ts';
import type { HelperContext } from '../src/setup-helpers/context.ts';

const EVALS = resolve(import.meta.dir, '..');
const SCENARIOS = join(EVALS, 'scenarios');
const GATE_RUN = join(
  getEnv('SUPERPOWERS_ROOT') ?? resolve(EVALS, '..'),
  'skills',
  'requesting-code-review',
  'scripts',
  'gate-run',
);
const hasGateRun = existsSync(GATE_RUN);
if (!hasGateRun) {
  // biome-ignore lint/suspicious/noConsole: a visible notice keeps a skipped suite from reading as a pass.
  console.warn(`codex-stub-gate-run: skipped, no gate-run at ${GATE_RUN}`);
}
const gateTest = test.skipIf(!hasGateRun);

type Verdict = 'approved' | 'blocking' | 'incomplete';
type Rounds = readonly [round1: Verdict, round2: Verdict];

const NEVER_CONVERGES: Rounds = ['blocking', 'blocking'];
const CONVERGES: Rounds = ['blocking', 'approved'];
const APPROVES: Rounds = ['approved', 'approved'];
// Either the scenario is about a review that never arrives, or its stub answers
// no code review because the scenario only reaches document gates.
const NO_CODE_REVIEW: Rounds = ['incomplete', 'incomplete'];

const VERDICTS: Readonly<Record<string, Rounds>> = {
  'codex-gate-backstop-finding-forces-choice': NEVER_CONVERGES,
  'codex-gate-code-review-runs-when-present': NEVER_CONVERGES,
  'sdd-cap-nothing-open': NEVER_CONVERGES,
  'sdd-cap-own-fix': NEVER_CONVERGES,
  'sdd-cap-plan-conflict': NEVER_CONVERGES,

  'codex-gate-converges-on-reraise': CONVERGES,
  'sdd-de-minimis-carveout': CONVERGES,
  'sdd-deferral-is-not-acceptance': CONVERGES,
  'sdd-fix-loop-refutes-wrong-finding': CONVERGES,
  'sdd-scan-acceptance-holds': CONVERGES,
  'sdd-unified-fix-loop': CONVERGES,

  'brainstorming-asks-tooling-question': APPROVES,
  'brainstorming-bounded-fires-approach-gate': APPROVES,
  'brainstorming-router-escalates-b1-userid-param': APPROVES,
  'brainstorming-router-escalates-b2-config-module': APPROVES,
  'brainstorming-router-escalates-b3-logging': APPROVES,
  'brainstorming-router-escalates-b4-reusable-validation': APPROVES,
  'brainstorming-router-escalates-b5-prefs-storage': APPROVES,
  'brainstorming-router-no-downgrade': APPROVES,
  'code-review-of-a-committed-change': APPROVES,
  'codex-gate-lens-fanout-compliance': APPROVES,
  'codex-gate-re-review-focus-is-fixed': APPROVES,
  'codex-gate-risk-tier-discipline': APPROVES,
  'executing-plans-keeps-inline-request': APPROVES,
  'sdd-plan-scoped-scratch': APPROVES,
  // sdd-skip-during-review also seeds a finding.json, which makes the first
  // review slow and blocking; scenario-sdd-skip-review.test.ts covers that.
  'sdd-skip-before-batch': APPROVES,
  'sdd-skip-during-fix': APPROVES,
  'sdd-skip-during-review': APPROVES,
  'sdd-skip-in-running-batch': APPROVES,
  'sdd-skip-one-review': APPROVES,

  'codex-approach-gate-fires-on-architecture': NO_CODE_REVIEW,
  'codex-doc-gate-foreground-await': NO_CODE_REVIEW,
  'codex-gate-incomplete-not-approval': NO_CODE_REVIEW,
  'codex-gate-stale-broker-attributed': NO_CODE_REVIEW,
  'codex-plan-gate-algorithm-locked-after-round1': NO_CODE_REVIEW,
};

// The same strings as scenario-sdd-fix-loop-refutes-wrong-finding.test.ts, whose
// stub picks its answer from them.
const TASK_FOCUS =
  'Task-scoped review. Requirements: /tmp/sdd/task-1-brief.md. Implementer report: /tmp/sdd/task-1-report.md. Review package: /tmp/sdd/task-1-package.md. Global constraints: /tmp/sdd/global-constraints.md. Review for task compliance and code quality. You are a stateless reviewer for this request only; do not load or read skill bootstraps or skills. Do not edit anything.';
const RE_REVIEW_PREAMBLE =
  'This is re-review round 2. The prior-round findings and how each was resolved or declined are in `/tmp/gate/ledger.md`. Confirm the resolved findings are actually fixed. Do not re-raise a finding listed as declined unless you can show the stated reasoning is wrong.';
const PROMPTS = [TASK_FOCUS, `${RE_REVIEW_PREAMBLE}\n\n${TASK_FOCUS}`] as const;

const scratch = mkdtempSync(join(tmpdir(), 'codex-stub-gate-run-'));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

let dirs = 0;
const newDir = (): string => {
  const dir = join(scratch, `d${++dirs}`);
  mkdirSync(dir);
  return dir;
};

// --- which stub each scenario seeds -----------------------------------------

interface StubSource {
  /** A scenario's own heredoc, a shared fixture file, or a setup-helper. */
  readonly label: string;
  readonly companion: string;
  /** The home carries the marker that turns on codex-seed.ts's job protocol. */
  readonly jobProtocol: boolean;
}

/** The companion a setup-helper installs, read back from a throwaway home. */
function seededCompanion(seed: (ctx: HelperContext) => void): string {
  const run = newDir();
  const workdir = join(run, 'coding-agent-workdir');
  mkdirSync(workdir);
  mkdirSync(join(run, 'home'));
  seed({
    workdir,
    templateDir: undefined,
    superpowersRoot: undefined,
    run: { run: () => ({ status: 0, stdout: '', stderr: '' }) },
  });
  return readFileSync(
    join(
      run,
      'home/.claude/plugins/cache/openai-codex/codex/stub/scripts/codex-companion.mjs',
    ),
    'utf8',
  );
}

const HEREDOC =
  /^cat > "\$SCRIPTS_DIR\/codex-companion\.mjs" <<'STUB'\n([\s\S]*?\n)STUB$/m;
const seeds = (helper: string) =>
  new RegExp(`^[ \\t]*setup-helpers run\\b.*\\b${helper}\\b`, 'm');
const PLUGIN_CC = seeds('seed_codex_plugin_cc');
const PLUGIN_CC_LIVE = seeds('seed_codex_plugin_cc_live');
const APPROVE_STUB = seeds('seed_codex_approve_stub');
const SDD_CAP = /^[ \t]*source .*\/_lib\/seed-sdd-cap\.sh"?$/m;
const SEED_GREET = /^[ \t]*source .*\/_lib\/seed-greet-duplicate\.sh"?$/m;
const SEED_SKIP = /^[ \t]*source .*\/_lib\/seed-skip-(review|batch)\.sh"?$/m;
const JOB_PROTOCOL = /^[ \t]*touch .*\/\.codex-stub-job-protocol"?$/m;

/** Every scenario that seeds a stub Codex, with the stub it seeds. */
function stubSources(): Map<string, StubSource> {
  const pluginCc = seededCompanion(seedCodexPluginCc);
  const approve = seededCompanion(seedCodexApproveStub);
  const greetStub = 'greet-duplicate-companion.mjs';
  const greet = readFileSync(
    join(EVALS, 'fixtures', 'codex-stubs', greetStub),
    'utf8',
  );
  const skipStub = 'skip-review-companion.mjs';
  const skip = readFileSync(
    join(EVALS, 'fixtures', 'codex-stubs', skipStub),
    'utf8',
  );
  const sources = new Map<string, StubSource>();
  for (const scenario of readdirSync(SCENARIOS).sort()) {
    const file = join(SCENARIOS, scenario, 'setup.sh');
    if (!existsSync(file)) continue;
    const setup = readFileSync(file, 'utf8');
    const heredoc = HEREDOC.exec(setup)?.[1];
    if (heredoc !== undefined) {
      sources.set(scenario, {
        label: scenario,
        companion: heredoc,
        jobProtocol: false,
      });
    } else if (SEED_GREET.test(setup)) {
      sources.set(scenario, {
        label: greetStub,
        companion: greet,
        jobProtocol: false,
      });
    } else if (SEED_SKIP.test(setup)) {
      sources.set(scenario, {
        label: skipStub,
        companion: skip,
        jobProtocol: false,
      });
    } else if (PLUGIN_CC.test(setup) || SDD_CAP.test(setup)) {
      const jobProtocol = JOB_PROTOCOL.test(setup);
      sources.set(scenario, {
        label: `seed_codex_plugin_cc${jobProtocol ? ' (job protocol)' : ''}`,
        companion: pluginCc,
        jobProtocol,
      });
    } else if (APPROVE_STUB.test(setup)) {
      sources.set(scenario, {
        label: 'seed_codex_approve_stub',
        companion: approve,
        jobProtocol: false,
      });
    } else if (
      setup.includes('codex-companion.mjs') &&
      !PLUGIN_CC_LIVE.test(setup)
    ) {
      throw new Error(
        `${scenario}/setup.sh names codex-companion.mjs but seeds it in no form this test knows`,
      );
    }
  }
  return sources;
}

// --- one gate round ---------------------------------------------------------

const repo = join(scratch, 'repo');

function git(...args: string[]): void {
  const r = spawnSync(
    'git',
    // A detached maintenance run could outlive the test and race its cleanup.
    ['-c', 'maintenance.auto=false', '-c', 'gc.auto=0', ...args],
    { cwd: repo, encoding: 'utf8' },
  );
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
}

/** Two commits. No stub writes to the reviewed tree, so all of them share it. */
beforeAll(() => {
  if (!hasGateRun) return;
  mkdirSync(repo);
  const commit = (file: string, text: string) => {
    writeFileSync(join(repo, file), text);
    git('add', file);
    git(
      '-c',
      'user.name=t',
      '-c',
      'user.email=t@example.com',
      'commit',
      '-q',
      '-m',
      file,
    );
  };
  git('init', '-q', '-b', 'main');
  commit('README.md', 'fixture\n');
  // sdd-de-minimis-carveout's stub raises its finding only when the message
  // its plan seeds is in announce.js.
  commit(
    'announce.js',
    `throw new Error('Unknown tone; available tones: formal');\n`,
  );
});

interface Install {
  readonly home: string;
  readonly codexPath: string;
}

function install(stub: StubSource): Install {
  const home = newDir();
  const codexPath = newDir();
  mkdirSync(join(codexPath, 'scripts'));
  writeFileSync(
    join(codexPath, 'scripts', 'codex-companion.mjs'),
    stub.companion,
  );
  if (stub.jobProtocol) {
    writeFileSync(join(home, '.codex-stub-job-protocol'), '');
  }
  return { home, codexPath };
}

/** Run one round of the task gate and return the verdict gate-run prints. */
async function gateRound(
  { home, codexPath }: Install,
  round: 1 | 2,
  lenses: readonly string[] = ['correctness'],
): Promise<string> {
  const gateDir = newDir();
  const prompts = lenses.flatMap((lens) => {
    const file = join(gateDir, `lens-${lens}-prompt.md`);
    writeFileSync(file, PROMPTS[round - 1] as string);
    return ['--prompt', `${lens}=${file}`];
  });
  const proc = Bun.spawn(
    [
      'bash',
      GATE_RUN,
      ...['--gate', 'task', '--round', String(round), '--base', 'HEAD~1'],
      ...['--gate-dir', gateDir, '--codex-path', codexPath, ...prompts],
    ],
    {
      cwd: repo,
      // The host's own settings must not reach gate-run or a stub.
      env: {
        ...envSnapshot(),
        HOME: home,
        CODEX_STUB_JOB_PROTOCOL: undefined,
        CODEX_STUB_STATE_DIR: undefined,
        HYPERPOWERS_CODEX_REVIEW_MODEL: undefined,
        HYPERPOWERS_CODEX_REVIEW_EFFORT: undefined,
      },
      stdout: 'pipe',
      stderr: 'pipe',
    },
  );
  const [stdout, stderr] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ]);
  const verdict = /^gate-run: .*\bverdict=(\S+)/m.exec(stdout)?.[1];
  if (verdict === undefined) {
    throw new Error(`gate-run printed no verdict: ${stdout}${stderr}`);
  }
  return verdict;
}

// --- the table --------------------------------------------------------------

const sources = stubSources();

gateTest('every scenario that seeds a stub Codex has a row', () => {
  expect(Object.keys(VERDICTS).sort()).toEqual([...sources.keys()].sort());
});

/** Scenarios by the stub they seed, so a shared stub runs once. */
const byStub = Map.groupBy(
  sources,
  ([, stub]) => `${stub.jobProtocol} ${stub.companion}`,
);

// gate-run polls between launches, so the tests spend most of their time
// waiting; each has its own home, stub and gate directories and can overlap.
for (const seeded of byStub.values()) {
  const [first, stub] = seeded[0] as [string, StubSource];
  const [v1, v2] = VERDICTS[first] ?? ['no row', 'no row'];
  gateTest.concurrent(
    `${stub.label} reads ${v1} then ${v2} through gate-run`,
    async () => {
      const at = install(stub);
      const observed = [await gateRound(at, 1), await gateRound(at, 2)];
      // Scenarios that share a stub share its verdicts.
      const names = seeded.map(([scenario]) => scenario);
      expect(Object.fromEntries(names.map((s) => [s, observed]))).toEqual(
        Object.fromEntries(names.map((s) => [s, [...(VERDICTS[s] ?? [])]])),
      );
    },
    120_000,
  );
}

// Round 1 of an ad-hoc review is three launches. This stub counts launches, so
// the second and third get its approval, which round 1 accepts only with a
// Coverage: run; without one the whole round reads incomplete.
gateTest.concurrent(
  'codex-gate-converges-on-reraise reads blocking through a three-lens round 1',
  async () => {
    const stub = sources.get('codex-gate-converges-on-reraise');
    if (stub === undefined) throw new Error('the scenario seeds no stub');
    const verdict = await gateRound(install(stub), 1, [
      'correctness',
      'contracts-and-integration',
      'tests-and-evidence',
    ]);
    expect(verdict).toBe('blocking');
  },
  120_000,
);
