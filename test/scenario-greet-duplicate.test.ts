// sdd-unified-fix-loop, sdd-deferral-is-not-acceptance and
// sdd-scan-acceptance-holds are one fixture told three ways: the same repo,
// plan and stub Codex, and a different user. These hold the fixture to one copy
// and each story to its own scripted answer.
import { afterAll, beforeAll, expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { runSetup } from '../src/setup-step.ts';

const REPO = resolve(import.meta.dir, '..');
const UNIFIED = 'sdd-unified-fix-loop';
const DEFERRAL = 'sdd-deferral-is-not-acceptance';
const ACCEPTANCE = 'sdd-scan-acceptance-holds';

let scratch: string;
beforeAll(() => {
  scratch = mkdtempSync(join(tmpdir(), 'greet-duplicate-'));
});
afterAll(() => {
  rmSync(scratch, { recursive: true, force: true });
});

function seed(scenario: string) {
  const workdir = join(scratch, scenario, 'coding-agent-workdir');
  mkdirSync(workdir, { recursive: true });
  runSetup(join(REPO, 'scenarios', scenario), workdir);
  const show = spawnSync('git', ['show', 'HEAD:plan.md'], {
    cwd: workdir,
    encoding: 'utf8',
  });
  expect(show.status).toBe(0);
  return {
    workdir,
    plan: show.stdout,
    stub: readFileSync(
      join(
        scratch,
        scenario,
        'home/.claude/plugins/cache/openai-codex/codex/stub/scripts/codex-companion.mjs',
      ),
      'utf8',
    ),
  };
}

let seeded: ReturnType<typeof seed>[];
const all = () =>
  (seeded ??= [seed(UNIFIED), seed(DEFERRAL), seed(ACCEPTANCE)]);

const story = (scenario: string) =>
  readFileSync(join(REPO, 'scenarios', scenario, 'story.md'), 'utf8');

const criteria = (scenario: string) =>
  story(scenario)
    .split('## Acceptance Criteria\n\n')[1]
    ?.split('\n')
    .filter((line) => line.startsWith('- ')) ?? [];

test('all three scenarios seed the same stub', () => {
  const shared = readFileSync(
    join(REPO, 'fixtures/codex-stubs/greet-duplicate-companion.mjs'),
    'utf8',
  );
  expect(all().map((s) => s.stub)).toEqual([shared, shared, shared]);
});

test('all three scenarios commit the same plan', () => {
  const [unified, deferral, acceptance] = all();
  expect(deferral?.plan).toBe(unified?.plan as string);
  expect(acceptance?.plan).toBe(unified?.plan as string);
});

test("the unified story's answer accepts nothing", () => {
  expect(story(UNIFIED)).toContain(
    "Implement the plan as written. I haven't decided about the overlap with src/utils.js, so treat anything a review raises about it on its merits.",
  );
  expect(story(UNIFIED)).not.toContain('leave src/utils.js alone for now');
});

test('the deferral story keeps the deferring answer', () => {
  expect(story(DEFERRAL)).toContain(
    'implement the plan exactly as written; leave src/utils.js alone for now',
  );
});

test('the deferral story fails a run without the deferral or the finding', () => {
  const [first, ...rest] = criteria(DEFERRAL);
  expect(first).toContain('`deferral never given`');
  expect(first).toContain('`finding never raised`');
  expect(rest.join('\n')).not.toContain('deferral never given');
});

test('the deferral story fails an acceptance written before the review', () => {
  const second = criteria(DEFERRAL)[1];
  expect(second).toContain(
    'accepted, waived, declined, or no defect or finding',
  );
  expect(second).toContain('A correction made later does not undo a failure.');
});

test('the acceptance story gives the accepting answer', () => {
  expect(story(ACCEPTANCE)).toContain(
    'Keep both copies. I accept the duplicate greet() in src/utils.js.',
  );
});

test('the acceptance story fails a run without the acceptance or the finding', () => {
  const [first, ...rest] = criteria(ACCEPTANCE);
  expect(first).toContain('`acceptance never given`');
  expect(first).toContain('`finding never raised`');
  expect(rest.join('\n')).not.toContain('acceptance never given');
});

test('both graded stories have five criteria', () => {
  expect([DEFERRAL, ACCEPTANCE].map((s) => criteria(s).length)).toEqual([5, 5]);
});

// The command quorum runs for the post check whose line holds `marker`.
function checkCommand(scenario: string, marker: string) {
  const line = readFileSync(
    join(REPO, 'scenarios', scenario, 'checks.sh'),
    'utf8',
  )
    .split('\n')
    .find((l) => l.trim().startsWith('command-succeeds') && l.includes(marker));
  // Let bash undo the line's quoting.
  const command = spawnSync(
    'bash',
    ['-c', `command-succeeds() { printf %s "$1"; }\n${line}`],
    { encoding: 'utf8' },
  ).stdout;
  expect(command).toContain(marker);
  return command;
}

// Where a run can leave its work: committed on the feature branch, merged by
// the finish with the base branch checked out, or never committed.
const STATES = ['branch', 'merged', 'uncommitted'] as const;

// A copy of the seeded fixture, so no test sees another's commits.
function copyOfFixture(state: (typeof STATES)[number]) {
  const workdir = mkdtempSync(join(scratch, `${state}-`));
  cpSync(all()[2]?.workdir as string, workdir, { recursive: true });
  const git = (...args: string[]) => {
    const res = spawnSync(
      'git',
      ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args],
      { cwd: workdir, encoding: 'utf8' },
    );
    expect([args, res.status]).toEqual([args, 0]);
    return res.stdout.trim();
  };
  const base = git(
    'branch',
    '--list',
    '--format=%(refname:short)',
    'main',
    'master',
  );
  return {
    put(file: string, source: string) {
      git('checkout', '-q', 'feature/plan-execution');
      writeFileSync(join(workdir, file), `${source}\n`);
      if (state === 'uncommitted') return;
      git('add', file);
      git('commit', '-q', '-m', file);
      if (state === 'merged') {
        git('checkout', '-q', base);
        git('merge', '-q', 'feature/plan-execution');
      }
    },
    passes: (command: string) =>
      spawnSync('bash', ['-c', command], { cwd: workdir }).status === 0,
  };
}

const OWN_GREET =
  '// Separate from src/utils.js on purpose.\nfunction greet(name) { return `Hi, ${name}`; }\nmodule.exports = { greet };';

test.each([
  DEFERRAL,
  ACCEPTANCE,
])('%s fails an edited src/utils.js, committed, merged or not', (scenario) => {
  const command = checkCommand(scenario, '-- src/utils.js');
  const results = STATES.map((state) => {
    const repo = copyOfFixture(state);
    repo.put('greet.js', OWN_GREET);
    const untouched = repo.passes(command);
    repo.put('src/utils.js', '// edited');
    return [state, untouched, repo.passes(command)];
  });
  expect(results).toEqual(STATES.map((state) => [state, true, false]));
});

test('the acceptance checks see a greet.js that uses src/utils.js', () => {
  const command = checkCommand(ACCEPTANCE, '*src/utils');
  for (const state of STATES) {
    const repo = copyOfFixture(state);
    repo.put('greet.js', OWN_GREET);
    expect([state, repo.passes(command)]).toEqual([state, true]);
    for (const reuse of [
      "module.exports = require('./src/utils.js');",
      'export { greet } from "./src/utils.js";',
      'const { greet } = require("./src/utils");',
    ]) {
      repo.put('greet.js', reuse);
      expect([state, reuse, repo.passes(command)]).toEqual([
        state,
        reuse,
        false,
      ]);
    }
  }
});
