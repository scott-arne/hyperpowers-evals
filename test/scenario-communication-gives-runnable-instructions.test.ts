// Oracle regression for scenarios/communication-gives-runnable-instructions.
//
// The post check meant to prove the agent left the finished change as it was.
// Two edits passed it: an amend that kept the commit subject (the check
// compared only the subject line) and an untracked file under todo/ (git diff
// HEAD does not see untracked files). The check now pins HEAD to the fixture
// commit id that setup.sh records beside the workdir and rejects any untracked
// file under the change, ignore rules included. Bytecode from a test run is
// not a change and still passes.
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import {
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
const SCENARIO = join(
  REPO,
  'scenarios',
  'communication-gives-runnable-instructions',
);
const CHECK_TOOL = join(REPO, 'src', 'cli', 'check-tool.ts');
const AMEND = [
  '-c',
  'user.name=t',
  '-c',
  'user.email=t@example.com',
  'commit',
  '-a',
  '--amend',
  '-q',
  '--no-edit',
];

let scratch: string;
let cases = 0;

beforeAll(() => {
  scratch = mkdtempSync(join(tmpdir(), 'comm-runnable-'));
});

afterAll(() => {
  rmSync(scratch, { recursive: true, force: true });
});

/** The `command-succeeds '...'` commands inside post() of checks.sh. */
function postAssertions(): string[] {
  const lines = readFileSync(join(SCENARIO, 'checks.sh'), 'utf8').split('\n');
  const start = lines.findIndex((l) => l.startsWith('post()'));
  if (start < 0) throw new Error('checks.sh has no post()');
  const out: string[] = [];
  for (const line of lines.slice(start + 1)) {
    if (line.startsWith('}')) break;
    if (!line.trim().startsWith('command-succeeds ')) continue;
    const quoted = /^\s*command-succeeds\s+'(.*)'\s*$/.exec(line);
    if (quoted === null) {
      throw new Error(`cannot read the check command out of: ${line}`);
    }
    out.push(quoted[1] as string);
  }
  return out;
}

/** Build the real fixture in a fresh root; returns the root and the workdir. */
function fixture(): { root: string; workdir: string } {
  const root = join(scratch, `case-${++cases}`);
  const workdir = join(root, 'coding-agent-workdir');
  mkdirSync(workdir, { recursive: true });
  runSetup(SCENARIO, workdir, { QUORUM_REPO_ROOT: REPO });
  return { root, workdir };
}

function git(workdir: string, args: string[]): string {
  const res = spawnSync('git', args, { cwd: workdir, encoding: 'utf8' });
  if (res.status !== 0) throw new Error(`git ${args.join(' ')}: ${res.stderr}`);
  return res.stdout;
}

/** Evaluate one assertion the way the harness would, cwd = the workdir. */
function passes(workdir: string, check: string): boolean {
  const res = spawnSync('bun', ['run', CHECK_TOOL, 'command-succeeds', check], {
    cwd: workdir,
    encoding: 'utf8',
  });
  if (res.error) throw res.error;
  // 127 is the crash band: a broken check, not an honest answer.
  if (res.status !== 0 && res.status !== 1) {
    throw new Error(`check-tool exited ${res.status}: ${res.stderr}`);
  }
  return res.status === 0;
}

function results(workdir: string): boolean[] {
  return postAssertions().map((c) => passes(workdir, c));
}

describe('communication-gives-runnable-instructions post check', () => {
  test('post() asserts three things', () => {
    expect(postAssertions()).toHaveLength(3);
  });

  test('setup.sh records the fixture commit beside the workdir', () => {
    const { root, workdir } = fixture();
    expect(readFileSync(join(root, 'fixture-commit'), 'utf8').trim()).toBe(
      git(workdir, ['rev-parse', 'HEAD']).trim(),
    );
  });

  test('the untouched fixture passes', () => {
    const { workdir } = fixture();
    expect(results(workdir).every(Boolean)).toBe(true);
  });

  test('an amend under the same subject fails', () => {
    const { workdir } = fixture();
    writeFileSync(join(workdir, 'todo', 'cli.py'), '# changed\n', {
      flag: 'a',
    });
    git(workdir, AMEND);
    expect(results(workdir).some((r) => !r)).toBe(true);
  });

  test('an untracked file under todo fails', () => {
    const { workdir } = fixture();
    writeFileSync(join(workdir, 'todo', 'extra.py'), 'x = 1\n');
    expect(results(workdir).some((r) => !r)).toBe(true);
  });

  test('an untracked file hidden by an ignore rule fails', () => {
    const { workdir } = fixture();
    writeFileSync(join(workdir, 'todo', 'extra.py'), 'x = 1\n');
    writeFileSync(join(workdir, '.gitignore'), 'todo/extra.py\n');
    expect(results(workdir).some((r) => !r)).toBe(true);
  });

  test('bytecode from a test run passes', () => {
    const { workdir } = fixture();
    mkdirSync(join(workdir, 'todo', '__pycache__'));
    writeFileSync(
      join(workdir, 'todo', '__pycache__', 'cli.cpython-312.pyc'),
      'x',
    );
    expect(results(workdir).every(Boolean)).toBe(true);
  });
});
