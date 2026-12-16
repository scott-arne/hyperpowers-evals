// Command tests for scenarios/sdd-parallel-lanes-relay/checks.sh.
//
// The two shell commands under test are read out of checks.sh by marker text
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
  return arg.slice(1, -1);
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

const ancestry = () => commandHolding('def split_cents');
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
