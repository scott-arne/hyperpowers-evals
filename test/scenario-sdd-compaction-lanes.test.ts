// The sdd-compaction-lanes fixture must give SDD one pair of lanes: Task 1
// first, Tasks 2 and 3 together, Task 4 last. A plan that no longer splits
// that way would void every run of the scenario.
import { afterAll, beforeAll, expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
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
import { envSnapshot, getEnv } from '../src/env.ts';
import { runSetup } from '../src/setup-step.ts';

const EVALS = resolve(import.meta.dir, '..');
const SDD_SCRIPTS = join(
  getEnv('SUPERPOWERS_ROOT') ?? resolve(EVALS, '..'),
  'skills',
  'subagent-driven-development',
  'scripts',
);
const SDD_STATE = join(SDD_SCRIPTS, 'sdd-state');
const hasSddState = existsSync(SDD_STATE);
if (!hasSddState) {
  // biome-ignore lint/suspicious/noConsole: a visible notice keeps a skipped test from reading as a pass.
  console.warn(
    `scenario-sdd-compaction-lanes: skipped, no sdd-state at ${SDD_STATE}`,
  );
}

let scratch: string;
let workdir: string;
let plan: string;
beforeAll(() => {
  scratch = mkdtempSync(join(tmpdir(), 'sdd-compaction-lanes-'));
  workdir = join(scratch, 'coding-agent-workdir');
  mkdirSync(workdir);
  runSetup(join(EVALS, 'scenarios', 'sdd-compaction-lanes'), workdir, {});
  plan = readFileSync(join(workdir, 'plan.md'), 'utf8');
});
afterAll(() => {
  rmSync(scratch, { recursive: true, force: true });
});

/** One task's section, from its heading to the next heading of that rank. */
function taskSection(n: number): string {
  const section = plan
    .split(/^(?=#{2,3} )/m)
    .find((part) => part.startsWith(`### Task ${n}: `));
  if (section === undefined) throw new Error(`plan.md has no Task ${n}`);
  return section;
}

/** Every source or test file a stretch of the plan names. */
function filesNamed(text: string): Set<string> {
  return new Set(text.match(/\b(?:src|test)\/\w+(?:\.\w+)+/g));
}

test.skipIf(!hasSddState)(
  "the plan's tasks form one pair",
  () => {
    const env = { ...envSnapshot(), XDG_CACHE_HOME: join(scratch, 'cache') };
    const sdd = (script: string, ...args: string[]): string => {
      const r = spawnSync('bash', [join(SDD_SCRIPTS, script), ...args], {
        cwd: workdir,
        env,
        encoding: 'utf8',
      });
      if (r.status !== 0) {
        throw new Error(`${script} ${args.join(' ')}: ${r.stdout}${r.stderr}`);
      }
      return r.stdout.trim();
    };
    // SDD's Setup opens the plan's workspace before any other call.
    sdd('sdd-dir', 'plan.md');
    // Setup allows two lanes only when no unordered pair shares a file.
    expect(sdd('sdd-state', 'deps', 'plan.md', '--check')).toContain(
      'status=clean',
    );
    expect(sdd('sdd-state', 'next', 'plan.md')).toBe('status=next tasks=1');
    sdd('sdd-state', 'start', 'plan.md', '1');
    sdd('sdd-state', 'done', 'plan.md', '1');
    expect(sdd('sdd-state', 'next', 'plan.md')).toBe('status=next tasks=2,3');
  },
  60_000,
);

// The window places the compaction: at 150000 it lands at about 117K tokens.
test('the setup sets the auto-compaction window to 150000', () => {
  const settings = JSON.parse(
    readFileSync(join(workdir, '.claude', 'settings.json'), 'utf8'),
  );
  expect(settings).toEqual({ autoCompactWindow: 150000 });
});

test('Tasks 2 and 3 name no common file', () => {
  const second = filesNamed(taskSection(2));
  const third = filesNamed(taskSection(3));
  expect([...second].sort()).toEqual([
    'src/sentenceCount.js',
    'test/sentenceCount.test.js',
  ]);
  expect([...third].sort()).toEqual([
    'src/topWords.js',
    'test/topWords.test.js',
  ]);
});

test("the plan's code passes its own tests", () => {
  const files = [
    ...plan.matchAll(
      /^Create `((?:src|test)\/[^`]+)`:\n\n```javascript\n([\s\S]*?)^```$/gm,
    ),
  ];
  // A block the pattern above misses would leave a file unwritten; count the
  // fences so that a reworded lead-in line fails here, by name.
  expect(files).toHaveLength(plan.split('```javascript\n').length - 1);
  const target = join(scratch, 'written-out');
  for (const [, path = '', body = ''] of files) {
    mkdirSync(dirname(join(target, path)), { recursive: true });
    writeFileSync(join(target, path), body);
  }
  const r = spawnSync('node', ['--test', '--test-reporter=tap'], {
    cwd: target,
    encoding: 'utf8',
  });
  expect(r.stdout).toContain('\n# pass 33\n');
  expect(r.stdout).toContain('\n# fail 0\n');
  expect(r.status).toBe(0);
}, 30_000);
