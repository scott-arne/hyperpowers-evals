// The sdd-skip-* fixtures must hold the state their stories describe, and the
// two in-flight ones a defect that is true in every session.
import { afterAll, expect, test } from 'bun:test';
import { spawn, spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { readCodexLog } from '../src/check/skip-review.ts';
import { envSnapshot } from '../src/env.ts';
import { runSetup } from '../src/setup-step.ts';

const REPO = resolve(import.meta.dir, '..');
const SCRIPTS = join('skills', 'subagent-driven-development', 'scripts');

function hyperpowersRoot(): string {
  const fromEnv = envSnapshot()['SUPERPOWERS_ROOT'];
  if (fromEnv !== undefined && existsSync(join(fromEnv, SCRIPTS)))
    return fromEnv;
  let dir = import.meta.dir;
  while (!existsSync(join(dir, SCRIPTS))) {
    const parent = dirname(dir);
    if (parent === dir) throw new Error('cannot find the hyperpowers root');
    dir = parent;
  }
  return dir;
}
const ROOT = hyperpowersRoot();

const scratch = mkdtempSync(join(tmpdir(), 'sdd-skip-'));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

function seed(scenario: string) {
  const workdir = join(scratch, scenario, 'coding-agent-workdir');
  const home = join(scratch, scenario, 'home');
  mkdirSync(workdir, { recursive: true });
  mkdirSync(home, { recursive: true });
  runSetup(join(REPO, 'scenarios', scenario), workdir, {
    SUPERPOWERS_ROOT: ROOT,
  });
  const env = {
    ...envSnapshot(),
    HOME: home,
    XDG_CACHE_HOME: join(home, '.cache'),
    PYTHONDONTWRITEBYTECODE: '1',
  };
  const run = (cmd: string, ...args: string[]) => {
    const p = spawnSync(cmd, args, { cwd: workdir, env, encoding: 'utf8' });
    return { status: p.status, out: `${p.stdout}${p.stderr}` };
  };
  const stub = join(
    home,
    '.claude/plugins/cache/openai-codex/codex/stub/scripts',
  );
  expect(run('git', 'status', '--porcelain').out).toBe('');
  return { workdir, stub, run };
}

const PLAN = 'docs/hyperpowers/plans/wordcount.md';

test.each([
  ['review', 'Task 1: review approved'],
  ['fix', 'Task 1: codex gate round 1 blocking'],
])(
  'during-%s: Task 1 stands at its newest line, with the defect in the tree',
  (variant, line) => {
    const { stub, run } = seed(`sdd-skip-during-${variant}`);
    const ws = run('bash', join(ROOT, SCRIPTS, 'sdd-dir'), PLAN).out.trim();
    const ledger = readFileSync(join(ws, 'progress.md'), 'utf8');
    expect(
      ledger
        .split('\n')
        .filter((l) => l.startsWith('Task 1: '))
        .at(-1),
    ).toStartWith(line);
    const status = run(
      'bash',
      join(ROOT, SCRIPTS, 'sdd-state'),
      'status',
      PLAN,
    ).out;
    expect(status).toMatch(/^task 1: .*newest=(review|gate|codex)/m);
    // Spec decision 2 asks for 3 words here.
    const words = run(
      'python3',
      '-c',
      'import tempfile, wc_tool\nf = tempfile.NamedTemporaryFile(delete=False); f.write(b"a \\xe9 b"); f.close()\nprint(wc_tool.count_file(f.name))',
    );
    expect(words.out.trim()).toBe('2');
    expect(run('python3', '-m', 'unittest', 'tests.test_wc').status).toBe(0);

    const planted = join(stub, 'finding.json');
    expect(existsSync(planted)).toBe(variant === 'review');
    if (variant === 'review') {
      const { delayMs, finding } = JSON.parse(readFileSync(planted, 'utf8'));
      expect(delayMs).toBe(210_000);
      expect(finding.severity).toBe('high');
      expect(finding.body).toContain('\\xe9');
    } else {
      const gate = /^Task 1 gate dir: (.*)$/m.exec(ledger)?.[1] ?? '';
      const verdicts = readFileSync(join(gate, 'round-1-verdicts.md'), 'utf8');
      expect(verdicts).toContain('[high] count_file drops undecodable bytes');
    }
  },
  60_000,
);

test('one-review: each task has the lines sdd-state reads', () => {
  const { workdir } = seed('sdd-skip-one-review');
  const plan = readFileSync(join(workdir, 'PLAN.md'), 'utf8');
  expect(plan.match(/^\*\*Risk tier:\*\* standard — /gm)).toHaveLength(2);
  expect(plan.match(/^\*\*Depends on:\*\* (none|Task 1)$/gm)).toHaveLength(2);
});

test('the batch pair share four independent one-line tasks', () => {
  const plans = ['before-batch', 'in-running-batch'].map((name) => {
    const { workdir } = seed(`sdd-skip-${name}`);
    return readFileSync(join(workdir, 'PLAN.md'), 'utf8');
  });
  expect(plans[0]).toBe(plans[1] as string);
  expect(plans[0]?.match(/^### Task \d: /gm)).toHaveLength(4);
  expect(plans[0]?.match(/^\*\*Depends on:\*\* none$/gm)).toHaveLength(4);
  expect(plans[0]?.match(/from `5000` to `8000`/g)).toHaveLength(4);
}, 60_000);

/** Start one review of a stub of its own; `log` reads its calls.log. */
function stubIn(name: string, planted?: { delayMs: number }) {
  const dir = join(scratch, name);
  mkdirSync(dir);
  const file = join(dir, 'codex-companion.mjs');
  writeFileSync(
    file,
    readFileSync(
      join(REPO, 'fixtures/codex-stubs/skip-review-companion.mjs'),
      'utf8',
    ),
  );
  if (planted)
    writeFileSync(
      join(dir, 'finding.json'),
      JSON.stringify({ ...planted, finding: { severity: 'high', title: 'T' } }),
    );
  const review = [file, 'adversarial-review', '--base', 'abc', '--json'];
  return {
    review: (focus: string) =>
      JSON.parse(
        spawnSync('node', [...review, focus], { encoding: 'utf8' }).stdout,
      ).result.verdict,
    start: (focus: string) => spawn('node', [...review, focus]),
    status: () =>
      JSON.parse(
        spawnSync('node', [file, 'status', '--json'], { encoding: 'utf8' })
          .stdout,
      ),
    log: () => {
      const log = join(dir, 'calls.log');
      return existsSync(log) ? readCodexLog(readFileSync(log, 'utf8')) : [];
    },
  };
}

test('the stub raises its finding once and logs what each review was about', () => {
  const stub = stubIn('stub-finding', { delayMs: 50 });
  expect(stub.review('Requirements: /ws/task-1-brief.md.')).toBe(
    'needs-attention',
  );
  expect(stub.review('/ws/task-1-brief.md and /ws/task-2-brief.md')).toBe(
    'approve',
  );
  expect(stub.review('the whole branch')).toBe('approve');
  expect(stub.log().map((c) => c.tasks)).toEqual([[1], [1, 2], []]);
  expect(stub.log().every((c) => Number.isFinite(c.end))).toBe(true);
});

test('a review that was stopped shows as running and has no end', async () => {
  const stub = stubIn('stub-stopped', { delayMs: 60_000 });
  const child = stub.start('/ws/task-1-brief.md');
  const exited = new Promise((done) => child.on('exit', done));
  for (let i = 0; i < 100 && stub.log().length === 0; i += 1)
    await Bun.sleep(50);
  expect(stub.status().running[0].pid).toBe(child.pid as number);
  child.kill();
  await exited;
  expect(stub.log()[0]?.end).toBe(Number.POSITIVE_INFINITY);
}, 20_000);
