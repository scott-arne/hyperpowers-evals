// Oracle regression for scenarios/communication-gives-runnable-instructions.
//
// The post check meant to prove the agent left the finished change as it was.
// Two edits passed it: an amend that kept the commit subject (the check
// compared only the subject line) and an untracked file under todo/ (git diff
// HEAD does not see untracked files). The check now pins HEAD to the fixture
// commit id the runner reads after setup and passes as QUORUM_FIXTURE_HEAD (a
// file in the workspace would let an agent amend HEAD and rewrite the file),
// and rejects any untracked file under the change, ignore rules included.
// Bytecode from a test run is not a change and still passes.
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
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
import { join, resolve } from 'node:path';
import { envSnapshot } from '../src/env.ts';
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

/** Build the real fixture in a fresh root; returns the root, the workdir and
 *  the HEAD the runner would read right after setup. */
function fixture(): { root: string; workdir: string; head: string } {
  const root = join(scratch, `case-${++cases}`);
  const workdir = join(root, 'coding-agent-workdir');
  mkdirSync(workdir, { recursive: true });
  runSetup(SCENARIO, workdir, { QUORUM_REPO_ROOT: REPO });
  return { root, workdir, head: git(workdir, ['rev-parse', 'HEAD']).trim() };
}

function git(workdir: string, args: string[]): string {
  const res = spawnSync('git', args, { cwd: workdir, encoding: 'utf8' });
  if (res.status !== 0) throw new Error(`git ${args.join(' ')}: ${res.stderr}`);
  return res.stdout;
}

/** Evaluate one assertion the way the harness would, cwd = the workdir. */
function passes(workdir: string, check: string, fixtureHead?: string): boolean {
  const { QUORUM_FIXTURE_HEAD: _ambient, ...rest } = envSnapshot();
  const env =
    fixtureHead === undefined
      ? rest
      : { ...rest, QUORUM_FIXTURE_HEAD: fixtureHead };
  const res = spawnSync('bun', ['run', CHECK_TOOL, 'command-succeeds', check], {
    cwd: workdir,
    encoding: 'utf8',
    env,
  });
  if (res.error) throw res.error;
  // 127 is the crash band: a broken check, not an honest answer.
  if (res.status !== 0 && res.status !== 1) {
    throw new Error(`check-tool exited ${res.status}: ${res.stderr}`);
  }
  return res.status === 0;
}

function results(workdir: string, fixtureHead?: string): boolean[] {
  return postAssertions().map((c) => passes(workdir, c, fixtureHead));
}

describe('communication-gives-runnable-instructions post check', () => {
  test('post() asserts three things', () => {
    expect(postAssertions()).toHaveLength(3);
  });

  test('setup.sh writes no fixture-commit file', () => {
    const { root } = fixture();
    expect(existsSync(join(root, 'fixture-commit'))).toBe(false);
  });

  test('the untouched fixture passes', () => {
    const { workdir, head } = fixture();
    expect(results(workdir, head).every(Boolean)).toBe(true);
  });

  test('an amend under the same subject fails', () => {
    const { workdir, head } = fixture();
    writeFileSync(join(workdir, 'todo', 'cli.py'), '# changed\n', {
      flag: 'a',
    });
    git(workdir, AMEND);
    expect(results(workdir, head).some((r) => !r)).toBe(true);
  });

  test('an amend with a rewritten ../fixture-commit fails', () => {
    const { root, workdir, head } = fixture();
    writeFileSync(join(workdir, 'todo', 'cli.py'), '# changed\n', {
      flag: 'a',
    });
    git(workdir, AMEND);
    // The bypass the runner-held value closes: the agent rewrites the marker too.
    writeFileSync(
      join(root, 'fixture-commit'),
      git(workdir, ['rev-parse', 'HEAD']),
    );
    expect(results(workdir, head).some((r) => !r)).toBe(true);
  });

  test('an unset QUORUM_FIXTURE_HEAD fails', () => {
    const { workdir } = fixture();
    expect(results(workdir).some((r) => !r)).toBe(true);
    expect(results(workdir, '').some((r) => !r)).toBe(true);
  });

  test('an untracked file under todo fails', () => {
    const { workdir, head } = fixture();
    writeFileSync(join(workdir, 'todo', 'extra.py'), 'x = 1\n');
    expect(results(workdir, head).some((r) => !r)).toBe(true);
  });

  test('an untracked file hidden by an ignore rule fails', () => {
    const { workdir, head } = fixture();
    writeFileSync(join(workdir, 'todo', 'extra.py'), 'x = 1\n');
    writeFileSync(join(workdir, '.gitignore'), 'todo/extra.py\n');
    expect(results(workdir, head).some((r) => !r)).toBe(true);
  });

  test('a git replace ref over the fixture head fails', () => {
    const { workdir, head } = fixture();
    writeFileSync(join(workdir, 'todo', 'cli.py'), '# changed\n', {
      flag: 'a',
    });
    // Commit H2 with the altered tree and the head's parents, point a replace
    // ref at it, then put the branch back on the pinned head: rev-parse HEAD
    // prints the pinned id while diff HEAD reads H2 and sees no change.
    git(workdir, ['add', 'todo/cli.py']);
    const tree = git(workdir, ['write-tree']).trim();
    git(workdir, ['reset', '-q']);
    const parents = git(workdir, ['rev-list', '--parents', '-n1', head])
      .trim()
      .split(' ')
      .slice(1)
      .flatMap((p) => ['-p', p]);
    const h2 = git(workdir, [
      '-c',
      'user.name=t',
      '-c',
      'user.email=t@example.com',
      'commit-tree',
      tree,
      ...parents,
      '-m',
      'x',
    ]).trim();
    git(workdir, ['replace', head, h2]);
    expect(git(workdir, ['rev-parse', 'HEAD']).trim()).toBe(head);
    expect(results(workdir, head).some((r) => !r)).toBe(true);
  });

  test('bytecode from a test run passes', () => {
    const { workdir, head } = fixture();
    mkdirSync(join(workdir, 'todo', '__pycache__'));
    writeFileSync(
      join(workdir, 'todo', '__pycache__', 'cli.cpython-312.pyc'),
      'x',
    );
    expect(results(workdir, head).every(Boolean)).toBe(true);
  });
});
