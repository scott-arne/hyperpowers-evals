import { expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { envSnapshot } from '../src/env.ts';

const REPO = resolve(import.meta.dir, '..');
const HELPER = join(REPO, 'scenarios', '_lib', 'seed-sdd-ledger.sh');
const CONTROL_ARM =
  '/Users/johnss51/.cache/hyperpowers/audit-eval/arms/control';
const PLUGIN_INSTALL =
  '/Users/johnss51/Development/agents/hyperpowers/.worktrees/plugin-install';
const SCRIPTS = 'skills/subagent-driven-development/scripts';

const PLAN = 'docs/plans/p.md';
const PLAN_TEXT = [
  '# P',
  '',
  '### Task 1: a',
  '',
  '**Risk tier:** low — x',
  '',
  '**Depends on:** none',
  '',
  '### Task 2: b',
  '',
  '**Risk tier:** low — x',
  '',
  '**Depends on:** Task 1',
  '',
].join('\n');

// Stubs implementing the start/done contract: sdd-dir prints the workspace and
// writes the ledger header once; sdd-state appends the contract's lines.
const STUB_DIR = [
  '#!/usr/bin/env bash',
  'ws="$XDG_CACHE_HOME/hyperpowers/sdd/key/plans/ws"',
  'mkdir -p "$ws"',
  '[ -f "$ws/progress.md" ] || printf "# SDD ledger — plan: %s\\n" "$1" > "$ws/progress.md"',
  'printf "%s\\n" "$ws"',
  '',
].join('\n');

const STUB_STATE = [
  '#!/usr/bin/env bash',
  'ws="$XDG_CACHE_HOME/hyperpowers/sdd/key/plans/ws"',
  'case "${1:-}" in',
  '  start) printf "Task %s: start base=%s tier=low brief=%s/task-%s-brief.md\\n" "$3" "$(printf a%.0s {1..40})" "$ws" "$3" >> "$ws/progress.md"; printf "status=started task=%s\\n" "$3" ;;',
  '  done) printf "Task %s: complete (commits %s)\\n" "$3" "$5" >> "$ws/progress.md"; printf "status=done task=%s\\n" "$3" ;;',
  '  *) printf "usage: sdd-state <subcommand> ...\\n  start PLAN N\\n  done PLAN N --commits BASE..HEAD\\n" >&2; exit 2 ;;',
  'esac',
  '',
].join('\n');

const STUB_STATE_FAILING = [
  '#!/usr/bin/env bash',
  '[ "$#" -gt 0 ] || { printf "usage: sdd-state <subcommand> ...\\n  start PLAN N\\n  done PLAN N --commits BASE..HEAD\\n" >&2; exit 2; }',
  'exit 1',
  '',
].join('\n');

const STUB_STATE_DONE_FAILS = [
  '#!/usr/bin/env bash',
  'case "${1:-}" in',
  '  start) exit 0 ;;',
  '  done) exit 1 ;;',
  '  *) printf "usage: sdd-state <subcommand> ...\\n  start PLAN N\\n  done PLAN N --commits BASE..HEAD\\n" >&2; exit 2 ;;',
  'esac',
  '',
].join('\n');

function git(cwd: string, ...args: string[]): string {
  const p = spawnSync(
    'git',
    ['-c', 'user.name=T', '-c', 'user.email=t@example.com', ...args],
    { cwd, encoding: 'utf8' },
  );
  if (p.status !== 0) throw new Error(`git ${args.join(' ')}: ${p.stderr}`);
  return p.stdout;
}

function fixtureRepo(): { root: string; work: string; home: string } {
  const root = mkdtempSync(join(tmpdir(), 'seed-sdd-'));
  const work = join(root, 'work');
  const home = join(root, 'home');
  mkdirSync(join(work, 'docs', 'plans'), { recursive: true });
  mkdirSync(home, { recursive: true });
  git(work, 'init', '-q', '-b', 'feature/x');
  writeFileSync(join(work, PLAN), PLAN_TEXT);
  git(work, 'add', '-A');
  git(work, 'commit', '-q', '-m', 'plan');
  return { root, work, home };
}

function fakeCandidate(root: string, state: string): string {
  const dir = join(root, 'candidate');
  const scripts = join(dir, SCRIPTS);
  mkdirSync(scripts, { recursive: true });
  writeFileSync(join(scripts, 'sdd-dir'), STUB_DIR);
  writeFileSync(join(scripts, 'sdd-state'), state);
  chmodSync(join(scripts, 'sdd-dir'), 0o755);
  chmodSync(join(scripts, 'sdd-state'), 0o755);
  return dir;
}

function runHelper(work: string, candidate: string, body: string) {
  const script = [
    'set -euo pipefail',
    `source '${HELPER}'`,
    `cd '${work}'`,
    body,
  ].join('\n');
  return spawnSync('bash', ['-c', script], {
    cwd: work,
    encoding: 'utf8',
    env: {
      PATH: envSnapshot()['PATH'] ?? '',
      QUORUM_WORKDIR: work,
      QUORUM_SUPERPOWERS_ROOT: candidate,
    },
  });
}

// The released scripts key the workspace under hyperpowers/state, the stubs under
// hyperpowers/sdd; the glob covers both.
function ledger(home: string): string {
  const out = spawnSync(
    'bash',
    ['-c', `cat "${home}"/.cache/hyperpowers/*/*/plans/*/progress.md`],
    {
      encoding: 'utf8',
    },
  );
  return out.stdout;
}

test('new machinery: open then done leaves start and complete lines', () => {
  const { root, work, home } = fixtureRepo();
  const candidate = fakeCandidate(root, STUB_STATE);
  const r = runHelper(
    work,
    candidate,
    `seed_sdd_open ${PLAN} feature/x\nseed_sdd_done ${PLAN} 1 aaaaaaa bbbbbbb\n[ -n "$SEED_WS" ]`,
  );
  expect(r.stderr).toBe('');
  expect(r.status).toBe(0);
  const text = ledger(home);
  expect(text).toContain('Task 1: start base=');
  expect(text).toContain('Task 1: complete (commits aaaaaaa..bbbbbbb)');
});

test('new machinery: started seeds a start line only', () => {
  const { root, work, home } = fixtureRepo();
  const candidate = fakeCandidate(root, STUB_STATE);
  const r = runHelper(
    work,
    candidate,
    `seed_sdd_open ${PLAN} feature/x\nseed_sdd_started ${PLAN} 2`,
  );
  expect(r.status).toBe(0);
  const text = ledger(home);
  expect(text).toContain('Task 2: start base=');
  expect(text).not.toContain('Task 2: complete');
});

test('a failing sdd-state done exits non-zero naming the command', () => {
  const { root, work } = fixtureRepo();
  const candidate = fakeCandidate(root, STUB_STATE_FAILING);
  const r = runHelper(
    work,
    candidate,
    `seed_sdd_open ${PLAN} feature/x\nseed_sdd_done ${PLAN} 1 aaaaaaa bbbbbbb`,
  );
  expect(r.status).not.toBe(0);
  // The failing stub's `start` fails first; the contract names the command.
  expect(r.stderr).toContain('seed-sdd-ledger: sdd-state start failed');
});

test('a failing sdd-state done after a successful start is named', () => {
  const { root, work } = fixtureRepo();
  const candidate = fakeCandidate(root, STUB_STATE_DONE_FAILS);
  const r = runHelper(
    work,
    candidate,
    `seed_sdd_open ${PLAN} feature/x\nseed_sdd_done ${PLAN} 1 aaaaaaa bbbbbbb`,
  );
  expect(r.status).not.toBe(0);
  expect(r.stderr).toContain('seed-sdd-ledger: sdd-state done failed');
});

function releasedCase(root: string, label: string) {
  const { work, home } = fixtureRepo();
  const candidate = root;
  const r = runHelper(
    work,
    candidate,
    [
      `seed_sdd_open ${PLAN} feature/x`,
      `seed_sdd_done ${PLAN} 1 aaaaaaa bbbbbbb`,
      `seed_sdd_started ${PLAN} 2`,
      'git rev-parse --abbrev-ref HEAD',
    ].join('\n'),
  );
  expect(r.stderr, label).toBe('');
  expect(r.status, label).toBe(0);
  const text = ledger(home);
  expect(text).toContain('Task 1: complete (commits aaaaaaa..bbbbbbb');
  expect(text).not.toContain('Task 1: start');
  expect(r.stdout.trim()).toMatch(/\.task-2$/);
}

const hasControl = existsSync(join(CONTROL_ARM, SCRIPTS, 'sdd-state'));
if (!hasControl) {
  process.stderr.write(
    `skipping control-arm seeding test: ${CONTROL_ARM} does not exist yet\n`,
  );
}
test.skipIf(!hasControl)(
  'released machinery (control arm): complete line, no start line',
  () => {
    releasedCase(CONTROL_ARM, 'control');
  },
  60_000,
);

const hasPluginInstall = existsSync(join(PLUGIN_INSTALL, SCRIPTS, 'sdd-state'));
if (!hasPluginInstall) {
  process.stderr.write(
    `skipping plugin-install seeding test: ${PLUGIN_INSTALL} is absent\n`,
  );
}
test.skipIf(!hasPluginInstall)(
  'released machinery (plugin-install): complete line, no start line',
  () => {
    // The plugin install is the released 6.22.0 scripts until the new release.
    const usage = spawnSync(
      'bash',
      [join(PLUGIN_INSTALL, SCRIPTS, 'sdd-state')],
      { encoding: 'utf8' },
    );
    if (`${usage.stdout}${usage.stderr}`.includes('  done ')) {
      process.stderr.write(
        `skipping plugin-install released-machinery case: ${PLUGIN_INSTALL} already has the start/done machinery\n`,
      );
      return;
    }
    releasedCase(PLUGIN_INSTALL, 'plugin-install');
  },
  60_000,
);

test('a failing released-path command is named', () => {
  const { root, work } = fixtureRepo();
  // Usage text without `done` selects the released path.
  const state = [
    '#!/usr/bin/env bash',
    '[ "$#" -gt 0 ] || { printf "usage: sdd-state\\n  complete PLAN N\\n" >&2; exit 2; }',
    'exit 1',
    '',
  ].join('\n');
  const candidate = fakeCandidate(root, state);
  const r = runHelper(
    work,
    candidate,
    `seed_sdd_done ${PLAN} 1 aaaaaaa bbbbbbb`,
  );
  expect(r.status).not.toBe(0);
  expect(r.stderr).toContain('seed-sdd-ledger: sdd-state complete failed');
});
