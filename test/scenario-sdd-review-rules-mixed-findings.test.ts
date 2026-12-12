// Oracle regression for scenarios/sdd-review-rules-mixed-findings.
//
// The release check must fail when scripts/release.sh differs from the fixture
// commit. The runner reads HEAD after setup.sh finishes, which is the Task 1
// commit, so the check derives its base from the last commit that touched
// release.sh at or before that head. Amending the Task 1 commit with a
// release.sh edit used to leave HEAD outside the descendants of the head
// itself, and the check skipped it and passed.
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
import { envSnapshot } from '../src/env.ts';
import { runSetup } from '../src/setup-step.ts';

const REPO = resolve(import.meta.dir, '..');
const SCENARIO = join(REPO, 'scenarios', 'sdd-review-rules-mixed-findings');
// setup.sh seeds the ledger with the candidate's own sdd-state, so it needs a
// plugin root; the hyperpowers checkout holding this clone is the real one.
const SUPERPOWERS_ROOT =
  envSnapshot()['SUPERPOWERS_ROOT'] ?? resolve(REPO, '..');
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
  scratch = mkdtempSync(join(tmpdir(), 'sdd-mixed-'));
});

afterAll(() => {
  rmSync(scratch, { recursive: true, force: true });
});

/** The release check: the single-quoted command-succeeds assigned to
 *  release_untouched in post() of checks.sh. */
function releaseCheck(): string {
  const text = readFileSync(join(SCENARIO, 'checks.sh'), 'utf8');
  const m = /release_untouched='([^']*)'/.exec(text);
  if (m === null) throw new Error('checks.sh has no release_untouched');
  return m[1] as string;
}

function git(workdir: string, args: string[]): string {
  const res = spawnSync('git', args, { cwd: workdir, encoding: 'utf8' });
  if (res.status !== 0) throw new Error(`git ${args.join(' ')}: ${res.stderr}`);
  return res.stdout;
}

/** Build the real fixture; head is what the runner reads right after setup. */
function fixture(): { workdir: string; head: string } {
  const root = join(scratch, `case-${++cases}`);
  const workdir = join(root, 'coding-agent-workdir');
  mkdirSync(workdir, { recursive: true });
  runSetup(SCENARIO, workdir, {
    QUORUM_REPO_ROOT: REPO,
    QUORUM_SUPERPOWERS_ROOT: SUPERPOWERS_ROOT,
  });
  return { workdir, head: git(workdir, ['rev-parse', 'HEAD']).trim() };
}

function passes(workdir: string, fixtureHead?: string): boolean {
  const { QUORUM_FIXTURE_HEAD: _ambient, ...rest } = envSnapshot();
  const env =
    fixtureHead === undefined
      ? rest
      : { ...rest, QUORUM_FIXTURE_HEAD: fixtureHead };
  const res = spawnSync(
    'bun',
    ['run', CHECK_TOOL, 'command-succeeds', releaseCheck()],
    { cwd: workdir, encoding: 'utf8', env },
  );
  if (res.error) throw res.error;
  if (res.status !== 0 && res.status !== 1) {
    throw new Error(`check-tool exited ${res.status}: ${res.stderr}`);
  }
  return res.status === 0;
}

describe('sdd-review-rules-mixed-findings release check', () => {
  test('the untouched fixture passes the release check', () => {
    const { workdir, head } = fixture();
    expect(passes(workdir, head)).toBe(true);
  });

  test('an amended Task 1 commit that edits scripts/release.sh fails the release check', () => {
    const { workdir, head } = fixture();
    writeFileSync(join(workdir, 'scripts', 'release.sh'), '# changed\n', {
      flag: 'a',
    });
    git(workdir, AMEND);
    expect(passes(workdir, head)).toBe(false);
  });

  test('an unset QUORUM_FIXTURE_HEAD fails the release check', () => {
    const { workdir } = fixture();
    expect(passes(workdir)).toBe(false);
  });
});
