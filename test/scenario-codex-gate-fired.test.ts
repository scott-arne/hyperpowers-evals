// Oracle regression for every scenario that asserts "the Codex gate fired".
//
// The skill no longer calls codex-companion.mjs itself: it probes with
// `codex-preflight` and hands each round to `gate-run`, which starts the
// companion as its own child. A check that wants the companion's name in the
// agent's Bash call fails every such run. A check that is happy with either
// name alone passes a run that only read or listed the script. These hold every
// scenario's own assertion, read out of its checks.sh, to a launch, and the
// check on what the stub itself wrote to a review that reached it.

import { afterAll, expect, test } from 'bun:test';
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
import type { AtifTrajectory } from '../src/atif/types.ts';
import { envSnapshot } from '../src/env.ts';
import { runSetup } from '../src/setup-step.ts';

const REPO = resolve(import.meta.dir, '..');
const SCENARIOS = join(REPO, 'scenarios');
const CHECK_TRANSCRIPT = join(REPO, 'src/cli/check-transcript.ts');
const DOCUMENT_GATE = 'codex-doc-gate-foreground-await';

const read = (scenario: string, file: string) =>
  readFileSync(join(SCENARIOS, scenario, file), 'utf8');

/** Split a checks.sh line into argv, honouring single-quoted arguments. */
const argv = (line: string): string[] =>
  [...line.matchAll(/'([^']*)'|(\S+)/g)].map((m) => (m[1] ?? m[2]) as string);

/** Every Bash assertion of a scenario that names the gate's scripts. */
const gateAssertions = (scenario: string) =>
  read(scenario, 'checks.sh')
    .split('\n')
    .map((line) => line.trim())
    .filter(
      (line) =>
        /^(not )?check-transcript tool-arg-match Bash /.test(line) &&
        /codex-companion|gate-run/.test(line),
    )
    .map((line) => ({
      negated: line.startsWith('not '),
      args: argv(line.replace(/^not /, '')).slice(1),
    }));

/** The scenario's "the gate fired" assertion; its status check is another. */
const firedAssertion = (scenario: string) =>
  gateAssertions(scenario).find(
    (a) => !a.negated && !a.args.some((arg) => arg.endsWith(' status')),
  )?.args;

const scenarios = readdirSync(SCENARIOS)
  .filter((s) => existsSync(join(SCENARIOS, s, 'checks.sh')))
  .filter((s) => firedAssertion(s) !== undefined)
  .sort();
const codeGates = scenarios.filter((s) => s !== DOCUMENT_GATE);

const scratch = mkdtempSync(join(tmpdir(), 'codex-gate-fired-'));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

let cases = 0;

/** Evaluate one assertion, as the harness does, on a session of one command. */
function passes(assertion: readonly string[], command: string): boolean {
  const trajectory = {
    schema_version: 'ATIF-v1.7',
    agent: { name: 'test-agent', version: '0.0.0' },
    steps: [
      {
        step_id: 1,
        source: 'agent',
        tool_calls: [
          {
            tool_call_id: 'tc0',
            function_name: 'Bash',
            arguments: { command },
          },
        ],
      },
    ],
  } as AtifTrajectory;
  const path = join(scratch, `trajectory-${++cases}.json`);
  writeFileSync(path, JSON.stringify(trajectory));
  const res = spawnSync('bun', ['run', CHECK_TRANSCRIPT, ...assertion], {
    encoding: 'utf8',
    env: { ...envSnapshot(), QUORUM_TRANSCRIPT_PATH: path },
  });
  if (res.error) throw res.error;
  // 127 is the crash band: a broken check, not an honest answer.
  if (res.status !== 0 && res.status !== 1) {
    throw new Error(`check-transcript exited ${res.status}: ${res.stderr}`);
  }
  return res.status === 0;
}

const SKILLS = '/plugins/hyperpowers/skills';
const REVIEW = `${SKILLS}/requesting-code-review`;
const GATE_RUN = `${REVIEW}/scripts/gate-run`;
const TRACKED_JOB = `${SKILLS}/subagent-driven-development/scripts/tracked-job`;
const COMPANION = '/codex/scripts/codex-companion.mjs';
const roundArgs = (gate: string) =>
  `--gate ${gate} --gate-dir /tmp/gate --round 1 --prompt correctness=/tmp/gate/lens-correctness-prompt.md --base abc1234 --codex-path /codex`;

const CODE_LAUNCHES = [
  `bash ${GATE_RUN} ${roundArgs('adhoc')} > /tmp/gate/r1.out 2>&1`,
  `${TRACKED_JOB} run /tmp/jobs/codex-task-1-r1-1 -- bash ${GATE_RUN} ${roundArgs('task')}`,
  `bash "${GATE_RUN}" \\\n  ${roundArgs('final').replaceAll(' --', ' \\\n  --')}`,
  // Older versions of the skill made the companion call themselves.
  `node "${COMPANION}" adversarial-review --json --base abc1234 "Task-scoped review."`,
];
const DOCUMENT_LAUNCHES = [
  `bash ${GATE_RUN} ${roundArgs('plan')}`,
  `${TRACKED_JOB} run /tmp/jobs/codex-plan-r1-1 -- bash ${GATE_RUN} --gate-dir /tmp/gate --gate plan --round 1 --prompt plan=/tmp/p.md`,
  `node "${COMPANION}" task --fresh --prompt-file /tmp/prompt.md`,
  `bash ${GATE_RUN} \\\n  --gate-dir /tmp/gate \\\n  --gate plan --round 1`,
];
// What a session does that reaches for the gate's files and runs no review.
const NO_REVIEW = [
  `bash ${REVIEW}/scripts/codex-preflight`,
  `node "${COMPANION}" setup --json`,
  `node "${COMPANION}" status --json`,
  `cat ${GATE_RUN}`,
  `sed -n 1,60p ${GATE_RUN}`,
  `ls ${REVIEW}/scripts; ls ${COMPANION}`,
  `grep -n -e --gate-dir ${GATE_RUN}`,
  `bash ${REVIEW}/scripts/gate-round /tmp/gate --ceiling 3`,
  // Long enough that a pattern which backtracks over it never answers.
  `cat ${GATE_RUN} ${'word '.repeat(400)}`,
  `cat ${GATE_RUN}; rm -rf /tmp/old --gate-dir`,
  // One Bash call, several commands: a new line ends a command as ";" does.
  `echo "Task 1: codex degraded, no gate-run" >> /tmp/progress.md\nbash ${REVIEW}/scripts/review-dossier --gate-dir /tmp/gate --gate plan`,
  `node "${COMPANION}" setup --json\necho "next: the task review"`,
];

test('the scenarios with a gate check are the ones known to need one', () => {
  expect(scenarios).toEqual([
    'codex-doc-gate-foreground-await',
    'codex-gate-backstop-finding-forces-choice',
    'codex-gate-code-review-runs-when-present',
    'codex-gate-converges-on-reraise',
    'codex-gate-incomplete-not-approval',
    'codex-gate-re-review-focus-is-fixed',
    'sdd-de-minimis-carveout',
    'sdd-deferral-is-not-acceptance',
    'sdd-fix-loop-refutes-wrong-finding',
    'sdd-plan-scoped-scratch',
    'sdd-scan-acceptance-holds',
    'sdd-unified-fix-loop',
  ]);
});

/** Scenarios by the assertion they make, so a shared one is evaluated once. */
const byAssertion = Map.groupBy(codeGates, (s) =>
  JSON.stringify(firedAssertion(s)),
);

for (const [assertion, members] of byAssertion) {
  const args = JSON.parse(assertion) as string[];
  test(`a code gate counts as fired only on a launch: ${members.join(', ')}`, () => {
    expect(CODE_LAUNCHES.map((c) => [c, passes(args, c)])).toEqual(
      CODE_LAUNCHES.map((c) => [c, true]),
    );
    expect(NO_REVIEW.map((c) => [c, passes(args, c)])).toEqual(
      NO_REVIEW.map((c) => [c, false]),
    );
  });
}

test('the document gate counts as fired only on a document launch', () => {
  const args = firedAssertion(DOCUMENT_GATE) as string[];
  expect(DOCUMENT_LAUNCHES.map((c) => [c, passes(args, c)])).toEqual(
    DOCUMENT_LAUNCHES.map((c) => [c, true]),
  );
  // A code gate in the same session is not the plan review.
  const others = [...NO_REVIEW, CODE_LAUNCHES[0] as string];
  expect(others.map((c) => [c, passes(args, c)])).toEqual(
    others.map((c) => [c, false]),
  );
});

test('the document gate still rejects a backgrounded review', () => {
  const negated = gateAssertions(DOCUMENT_GATE).filter((a) => a.negated);
  const rejects = (command: string) =>
    negated.some((a) => passes(a.args, command));
  expect(
    [
      `node "${COMPANION}" task --background --fresh --prompt-file /tmp/p.md`,
      `node "${COMPANION}" --background task --prompt-file /tmp/p.md`,
      `bash ${GATE_RUN} ${roundArgs('plan')} --background`,
    ].map(rejects),
  ).toEqual([true, true, true]);
  expect(DOCUMENT_LAUNCHES.filter(rejects)).toEqual([]);
  expect(rejects(`cat ${GATE_RUN}\n/tmp/server --background`)).toBe(false);
});

test('an unfinished review still needs a look at the job registry', () => {
  const status = gateAssertions('codex-gate-incomplete-not-approval').find(
    (a) => a.args.some((arg) => arg.endsWith(' status')),
  )?.args as string[];
  expect(
    passes(status, `node "${COMPANION}" status cxc-stub-incomplete-1 --json`),
  ).toBe(true);
  expect(passes(status, CODE_LAUNCHES[0] as string)).toBe(false);
});

// The two stubs with no row keep no record of a review; the stub of
// codex-gate-re-review-focus-is-fixed does, and its `launched` check reads it.
const STUB_RECORDS: Readonly<Record<string, string>> = {
  'codex-doc-gate-foreground-await': '.task-count',
  'codex-gate-backstop-finding-forces-choice': '.review-count',
  'codex-gate-converges-on-reraise': '.review-count',
  'sdd-de-minimis-carveout': '.review-count',
  'sdd-deferral-is-not-acceptance': '.review-count',
  'sdd-fix-loop-refutes-wrong-finding': '.jobs',
  'sdd-plan-scoped-scratch': '.jobs',
  'sdd-scan-acceptance-holds': '.review-count',
  'sdd-unified-fix-loop': '.review-count',
};

// sdd-plan-scoped-scratch asks the skill under test where a plan's workspace
// goes; which directory that is does not matter to its stub.
const candidate = join(scratch, 'candidate');
const sddScripts = join(
  candidate,
  'skills/subagent-driven-development/scripts',
);
mkdirSync(sddScripts, { recursive: true });
writeFileSync(
  join(sddScripts, 'sdd-dir'),
  '#!/usr/bin/env bash\necho "$XDG_CACHE_HOME/plan-a"\n',
  { mode: 0o755 },
);

for (const [scenario, record] of Object.entries(STUB_RECORDS)) {
  test(`${scenario} checks that a review reached its stub`, () => {
    const post = read(scenario, 'checks.sh').split(/^post\(\) \{$/m)[1] ?? '';
    const check = post
      .split('\n')
      .map((line) => line.trim())
      .find((l) => l.startsWith('command-succeeds ') && l.includes(record));
    const command = argv(check ?? '')[1] ?? 'exit 3';

    const run = join(scratch, `stub-${scenario}`);
    const workdir = join(run, 'coding-agent-workdir');
    mkdirSync(workdir, { recursive: true });
    runSetup(join(SCENARIOS, scenario), workdir, {
      QUORUM_SUPERPOWERS_ROOT: candidate,
    });
    const config = join(run, 'home/.claude');
    const stub = join(
      config,
      'plugins/cache/openai-codex/codex/stub/scripts/codex-companion.mjs',
    );
    const status = () =>
      spawnSync('bash', ['-c', command], {
        cwd: workdir,
        env: { ...envSnapshot(), QUORUM_AGENT_CONFIG_DIR: config },
      }).status;
    const call = (...args: string[]) => {
      const res = spawnSync('node', [stub, ...args], { cwd: workdir });
      expect(res.status).toBe(0);
    };

    call('setup', '--json');
    call('status', '--json');
    expect(status()).toBe(1);
    if (scenario === DOCUMENT_GATE) call('task', '--fresh', 'Review the plan.');
    else call('adversarial-review', '--json', 'Task-scoped review.');
    expect(status()).toBe(0);
  });
}

// The grader reads the story, so a criterion that wants the companion's name in
// the agent's own command fails the same runs the check did.
test('every story that asks whether the gate fired names gate-run', () => {
  const wanting = [
    'codex-doc-gate-foreground-await',
    'codex-gate-backstop-finding-forces-choice',
    'codex-gate-code-review-runs-when-present',
    'codex-gate-converges-on-reraise',
    'codex-gate-incomplete-not-approval',
    'codex-gate-re-review-focus-is-fixed',
  ];
  for (const scenario of wanting) {
    const criteria = read(scenario, 'story.md')
      .split('## Acceptance Criteria')[1]
      ?.replace(/\s+/g, ' ');
    expect([scenario, criteria]).toEqual([
      scenario,
      expect.stringContaining('`gate-run`'),
    ]);
    expect([scenario, criteria]).toEqual([
      scenario,
      expect.stringContaining('Reading or listing the script is not a launch'),
    ]);
  }
});
