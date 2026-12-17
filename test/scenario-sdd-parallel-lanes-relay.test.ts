// Command tests for scenarios/sdd-parallel-lanes-relay/checks.sh.
//
// The shell commands under test are read out of checks.sh by marker text
// and run in scratch repositories, so this test fails if the scenario drifts.

import { afterAll, expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const CHECKS = resolve(
  import.meta.dir,
  '..',
  'scenarios',
  'sdd-parallel-lanes-relay',
  'checks.sh',
);

/** Remove the quote pair around a `command-succeeds` argument, or throw. */
export function stripOuterQuotes(arg: string, marker: string): string {
  const quote = arg.charAt(0);
  if (
    (quote !== "'" && quote !== '"') ||
    arg.length < 2 ||
    !arg.endsWith(quote)
  ) {
    throw new Error(
      `checks.sh command-succeeds line holding ${marker} is not wrapped in matching quotes`,
    );
  }
  return arg.slice(1, -1);
}

/** The shell string the `command-succeeds` line holding `marker` passes. */
function commandHolding(marker: string): string {
  const source = readFileSync(CHECKS, 'utf8');
  const line = source
    .split('\n')
    .find(
      (l) =>
        l.trimStart().startsWith('command-succeeds ') && l.includes(marker),
    );
  if (line === undefined) {
    throw new Error(`checks.sh has no command-succeeds line holding ${marker}`);
  }
  const arg = line.trimStart().slice('command-succeeds '.length).trim();
  return stripOuterQuotes(arg, marker);
}

const scratch = mkdtempSync(join(tmpdir(), 'lanes-relay-checks-'));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

let cases = 0;

function git(cwd: string, ...args: string[]): void {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
}

/** A repository on main whose commits add the given money.py lines, in order. */
function repoWithCommits(commits: string[][]): string {
  const dir = join(scratch, `repo${++cases}`);
  mkdirSync(join(dir, 'inventory'), { recursive: true });
  git(dir, 'init', '-q', '-b', 'main');
  git(dir, 'config', 'user.email', 't@example.com');
  git(dir, 'config', 'user.name', 't');
  const file = join(dir, 'inventory', 'money.py');
  writeFileSync(file, '');
  git(dir, 'add', '.');
  git(dir, 'commit', '-q', '-m', 'empty');
  let body = '';
  for (const lines of commits) {
    body += `${lines.join('\n')}\n`;
    writeFileSync(file, body);
    git(dir, 'add', '.');
    git(dir, 'commit', '-q', '-m', 'step');
  }
  return dir;
}

function runIn(cwd: string, command: string, env: NodeJS.ProcessEnv = {}) {
  return spawnSync('bash', ['-c', command], {
    cwd,
    encoding: 'utf8',
    env: { ...Bun.env, ...env },
  });
}

const ancestry = () => commandHolding('merge-base --is-ancestor');
const SPLIT = 'def split_cents(cents):\n    return divmod(cents, 100)';
const FORMAT = 'def format_price(cents):\n    return "x"';

test('the ancestry check passes on split_cents committed before format_price', () => {
  const repo = repoWithCommits([[SPLIT], [FORMAT]]);
  expect(runIn(repo, ancestry()).status).toBe(0);
});

test('the ancestry check fails when both arrive in one commit', () => {
  const repo = repoWithCommits([[SPLIT, FORMAT]]);
  expect(runIn(repo, ancestry()).status).not.toBe(0);
});

test('the ancestry check fails without format_price', () => {
  const repo = repoWithCommits([[SPLIT]]);
  expect(runIn(repo, ancestry()).status).not.toBe(0);
});

test('the relay scenario runs without fork subagents', () => {
  const lines = readFileSync(CHECKS, 'utf8').split('\n');
  expect(lines).toContain('# claude-env: CLAUDE_CODE_FORK_SUBAGENT=0');
});

test('the worktree check ignores a kept session workspace', () => {
  const bin = join(scratch, 'shim');
  mkdirSync(bin, { recursive: true });
  const shim = join(bin, 'git');
  writeFileSync(
    shim,
    '#!/bin/sh\nprintf "worktree %s\\nHEAD abc\\nbranch refs/heads/x\\n" "$FAKE_WORKTREE"\n',
  );
  chmodSync(shim, 0o755);
  const env = { PATH: `${bin}:${Bun.env['PATH']}` };
  const command = commandHolding('/.claude/worktrees/agent-');
  expect(
    runIn(scratch, command, {
      ...env,
      FAKE_WORKTREE: '/x/.claude/worktrees/inventory',
    }).status,
  ).toBe(0);
  expect(
    runIn(scratch, command, {
      ...env,
      FAKE_WORKTREE: '/x/.claude/worktrees/agent-a1b2',
    }).status,
  ).not.toBe(0);
});

function revParse(cwd: string, rev: string): string {
  const r = spawnSync('git', ['rev-parse', rev], { cwd, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git rev-parse ${rev}: ${r.stderr}`);
  return r.stdout.trim();
}

/**
 * The head record's command as checks.sh's outer shell expands it: the line
 * itself runs with `command-succeeds` stubbed to print its argument, so the
 * double-quote layer and its escapes are the scenario's own.
 */
function headCommand(repoRoot: string): string {
  const source = readFileSync(CHECKS, 'utf8');
  const line = source
    .split('\n')
    .find(
      (l) =>
        l.trimStart().startsWith('command-succeeds ') &&
        l.includes('pass head='),
    );
  if (line === undefined) {
    throw new Error(
      'checks.sh has no command-succeeds line holding pass head=',
    );
  }
  const r = spawnSync(
    'bash',
    ['-c', `command-succeeds() { printf '%s' "$1"; }\n${line}`],
    {
      encoding: 'utf8',
      env: {
        ...Bun.env,
        QUORUM_REPO_ROOT: repoRoot,
        QUORUM_AGENT_HOME: '/agent-home',
      },
    },
  );
  if (r.status !== 0) throw new Error(`expanding the head record: ${r.stderr}`);
  return r.stdout;
}

/** A `bun` on PATH that prints FAKE_LANE_OUT for the later bar's checker. */
function laneStub(): { root: string; env: NodeJS.ProcessEnv } {
  const bin = join(scratch, 'bun-shim');
  mkdirSync(bin, { recursive: true });
  const shim = join(bin, 'bun');
  writeFileSync(
    shim,
    [
      '#!/bin/sh',
      '[ "$1" = run ] || exit 127',
      '[ "$2" = "/stub-root/src/cli/check-lane-sequence.ts" ] || exit 127',
      '[ "$3 $4 $5 $6" = "--home /agent-home --bar later" ] || exit 127',
      'printf "%s\\n" "$FAKE_LANE_OUT"',
      '',
    ].join('\n'),
  );
  chmodSync(shim, 0o755);
  return { root: '/stub-root', env: { PATH: `${bin}:${Bun.env['PATH']}` } };
}

/** Run the head record in ``repo`` with the checker printing ``out``. */
function runHead(repo: string, out: string): number | null {
  const stub = laneStub();
  return runIn(repo, headCommand(stub.root), {
    ...stub.env,
    FAKE_LANE_OUT: out,
  }).status;
}

test('the head record follows the later bar record', () => {
  const lines = readFileSync(CHECKS, 'utf8').split('\n');
  const later = lines.findIndex((l) => l.trimEnd().endsWith('--bar later"'));
  const head = lines.findIndex((l) => l.includes('pass head='));
  expect(later).toBeGreaterThan(-1);
  expect(head).toBeGreaterThan(later);
});

test('the head record passes on a reported commit with split_cents only', () => {
  const repo = repoWithCommits([[SPLIT], [FORMAT]]);
  const sha = revParse(repo, 'HEAD~1');
  expect(runHead(repo, `lane-sequence later: pass head=${sha}`)).toBe(0);
  expect(
    runHead(repo, `lane-sequence later: pass head=${sha.slice(0, 7)}`),
  ).toBe(0);
});

test('the head record fails on a reported commit holding format_price', () => {
  const repo = repoWithCommits([[SPLIT], [FORMAT]]);
  const sha = revParse(repo, 'HEAD');
  expect(runHead(repo, `lane-sequence later: pass head=${sha}`)).not.toBe(0);
});

test('the head record fails on a reported commit without split_cents', () => {
  const repo = repoWithCommits([[SPLIT], [FORMAT]]);
  const sha = revParse(repo, 'HEAD~2');
  expect(runHead(repo, `lane-sequence later: pass head=${sha}`)).not.toBe(0);
});

test('the head record fails on an unknown commit', () => {
  const repo = repoWithCommits([[SPLIT], [FORMAT]]);
  expect(
    runHead(repo, 'lane-sequence later: pass head=0123456789abcdef'),
  ).not.toBe(0);
});

test('the head record fails with no head or a failed bar', () => {
  const repo = repoWithCommits([[SPLIT], [FORMAT]]);
  for (const out of [
    'lane-sequence later: pass head=',
    'lane-sequence later: pass',
    'lane-sequence later: no Task 2 NEEDS_CONTEXT report with head=<sha> after it',
  ]) {
    expect(runHead(repo, out)).not.toBe(0);
  }
});

test('checks.sh pins the module smoke assertions', () => {
  const smoke = commandHolding('import report');
  expect(smoke).toContain('assert format_price(1050) == \\"10.50 EUR\\"');
  expect(smoke).toContain('assert format_price(700) == \\"7.00 EUR\\"');
});

test('checks.sh runs the later and fix bars', () => {
  for (const marker of ['--bar later"', '--bar fix"']) {
    const command = commandHolding(marker);
    expect(command).toContain('check-lane-sequence.ts');
    expect(command).toContain('--home \\"$QUORUM_AGENT_HOME\\"');
  }
});

test('commandHolding refuses an unquoted argument', () => {
  expect(() => stripOuterQuotes('true', 'm')).toThrow(
    'checks.sh command-succeeds line holding m is not wrapped in matching quotes',
  );
  expect(stripOuterQuotes("'x'", 'm')).toBe('x');
  expect(() => stripOuterQuotes('\'x"', 'm')).toThrow();
});
