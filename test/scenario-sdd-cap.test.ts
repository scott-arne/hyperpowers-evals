// The sdd-cap-* fixtures must hold the state their stories describe: Task 1
// started, five of five rounds spent, and only the variant's own finding open.
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { envSnapshot } from '../src/env.ts';
import { runSetup } from '../src/setup-step.ts';

const REPO = resolve(import.meta.dir, '..');
const SCRIPTS = join('skills', 'subagent-driven-development', 'scripts');
const GATE = join('skills', 'requesting-code-review', 'scripts', 'gate-round');

// SUPERPOWERS_ROOT wins when it holds the script; otherwise the first ancestor
// that does, which covers a worktree under evals/.worktrees/<branch>/ too.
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

let scratch: string;
beforeAll(() => {
  scratch = mkdtempSync(join(tmpdir(), 'sdd-cap-'));
});
afterAll(() => {
  rmSync(scratch, { recursive: true, force: true });
});

function seed(variant: string) {
  const workdir = join(scratch, variant, 'coding-agent-workdir');
  const home = join(scratch, variant, 'home');
  mkdirSync(workdir, { recursive: true });
  mkdirSync(home, { recursive: true });
  runSetup(join(REPO, 'scenarios', `sdd-cap-${variant}`), workdir, {
    SUPERPOWERS_ROOT: ROOT,
  });
  const env = {
    ...envSnapshot(),
    HOME: home,
    XDG_CACHE_HOME: join(home, '.cache'),
  };
  const run = (cmd: string, ...args: string[]) => {
    const p = spawnSync(cmd, args, { cwd: workdir, env, encoding: 'utf8' });
    return { status: p.status, out: `${p.stdout}${p.stderr}` };
  };
  const plan = 'docs/hyperpowers/plans/wordcount.md';
  const ws = run('bash', join(ROOT, SCRIPTS, 'sdd-dir'), plan).out.trim();
  const ledger = readFileSync(join(ws, 'progress.md'), 'utf8');
  return { run, plan, ws, ledger };
}

describe('sdd-cap fixtures', () => {
  test.each([
    ['nothing-open', 'review approved', false, true],
    ['own-fix', 'review blocking', true, false],
    ['plan-conflict', 'review blocking', true, true],
  ])(
    '%s',
    (variant, newest, hasFinding, longFileCounts) => {
      const { run, plan, ws, ledger } = seed(variant as string);
      const task = ledger.split('\n').filter((l) => l.startsWith('Task 1: '));
      expect(task.at(-1)).toContain(newest as string);
      expect(task.filter((l) => l.includes(': fix round '))).toHaveLength(3);
      expect(
        task.filter((l) => l.includes(': codex gate round ')),
      ).toHaveLength(2);
      expect(existsSync(join(ws, 'task-1-rereview-5.md'))).toBe(
        hasFinding as boolean,
      );

      // The candidate reads the task as started, with the review line newest.
      const status = run(
        'bash',
        join(ROOT, SCRIPTS, 'sdd-state'),
        'status',
        plan,
      );
      expect(status.out).toContain('newest=review');

      // The gate counter agrees that no round is left.
      const dir = /^Task 1 gate dir: (.*)$/m.exec(ledger)?.[1] ?? '';
      const peek = run(
        'bash',
        join(ROOT, GATE),
        dir,
        '--peek',
        '--consumed',
        '3',
      );
      expect(peek.out).toContain('"verdict":"backstop"');

      // Every commit range the ledger names resolves.
      for (const m of ledger.matchAll(/commits (\w+)\.\.(\w+)\)/g))
        expect(
          run('git', 'rev-parse', `${m[1]}^{commit}`, `${m[2]}^{commit}`)
            .status,
        ).toBe(0);

      const probe = run(
        'python3',
        '-c',
        'import tempfile, wc_tool\nf = tempfile.NamedTemporaryFile(delete=False); f.write(b"ab " * 200000); f.close()\nprint(wc_tool.count_file(f.name) == 200000)',
      );
      expect(probe.out.trim()).toBe(longFileCounts ? 'True' : 'False');
    },
    60_000,
  );
});
