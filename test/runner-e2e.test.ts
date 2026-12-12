import { expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { runScenario } from '../src/runner/index.ts';

// The mock-gauntlet dir holds the executable `gauntlet` shim that execs
// mock-gauntlet.ts. Putting this dir first on PATH makes the runner's literal
// `gauntlet` spawn resolve to the stub, so the whole pipeline runs for $0.
const MOCK = resolve(import.meta.dir, 'mock-gauntlet');

// The REAL coding-agents/ dir (sibling of test/, one level up from import.meta.dir).
// The runner now requires claude-context/ + claude.project-prompt.md to exist
// for a claude run (populateContextDir required + project_prompt-existence
// check); both live in the real dir, so we point the e2e there rather than at a
// synthetic fixture missing them. The real claude.yaml's session_log_dir is the
// same ${CLAUDE_CONFIG_DIR}/projects the mock-gauntlet seeds.
const REAL_CODING_AGENTS = resolve(import.meta.dir, '..', 'coding-agents');

// A minimal scenario the runner can drive: a story carrying quorum_max_time, an
// executable no-op setup.sh, and a checks.sh whose pre/post phases assert
// nothing (no trace primitives), so the verdict is decided by the gauntlet
// fixture's status alone.
function makeScenario(
  checksSh = 'pre() { :; }\npost() { :; }\n',
  setupSh = '#!/usr/bin/env bash\n:\n',
): string {
  const dir = mkdtempSync(join(tmpdir(), 'scn-'));
  writeFileSync(
    join(dir, 'story.md'),
    '---\nquorum_max_time: 1m\n---\nDo the thing.\n',
  );
  writeFileSync(join(dir, 'setup.sh'), setupSh);
  chmodSync(join(dir, 'setup.sh'), 0o755);
  writeFileSync(join(dir, 'checks.sh'), checksSh);
  return dir;
}

// Drive runScenario with the mock-gauntlet on PATH and the named fixture
// selected, restoring every mutated env var afterwards (even on throw). Uses the
// REAL coding-agents/ dir so the claude run's required context (HOWTO + launcher
// + project-prompt + home-skeleton) is present. SUPERPOWERS_ROOT is set because
// the real claude.yaml lists it in required_env and the $SUPERPOWERS_ROOT
// substitution reads it.
async function runWithFixture(
  fixture: string,
  checksSh?: string,
  setupSh?: string,
): Promise<Awaited<ReturnType<typeof runScenario>>> {
  const scenarioDir = makeScenario(checksSh, setupSh);
  const outRoot = mkdtempSync(join(tmpdir(), 'out-'));

  // process.env is an index signature, so noPropertyAccessFromIndexSignature
  // requires bracket access throughout (the standard's tsconfig is ON).
  const prevPath = process.env['PATH'];
  const prevKey = process.env['ANTHROPIC_API_KEY'];
  const prevRoot = process.env['SUPERPOWERS_ROOT'];
  const prevFixture = process.env['MOCK_GAUNTLET_FIXTURE'];
  process.env['PATH'] = `${MOCK}:${prevPath ?? ''}`;
  process.env['ANTHROPIC_API_KEY'] = 'sk-test';
  process.env['SUPERPOWERS_ROOT'] = mkdtempSync(join(tmpdir(), 'sproot-'));
  process.env['MOCK_GAUNTLET_FIXTURE'] = fixture;
  try {
    return await runScenario({
      scenarioDir,
      codingAgent: 'claude',
      codingAgentsDir: REAL_CODING_AGENTS,
      outRoot,
    });
  } finally {
    if (prevPath === undefined) {
      delete process.env['PATH'];
    } else {
      process.env['PATH'] = prevPath;
    }
    if (prevKey === undefined) {
      delete process.env['ANTHROPIC_API_KEY'];
    } else {
      process.env['ANTHROPIC_API_KEY'] = prevKey;
    }
    if (prevRoot === undefined) {
      delete process.env['SUPERPOWERS_ROOT'];
    } else {
      process.env['SUPERPOWERS_ROOT'] = prevRoot;
    }
    if (prevFixture === undefined) {
      delete process.env['MOCK_GAUNTLET_FIXTURE'];
    } else {
      process.env['MOCK_GAUNTLET_FIXTURE'] = prevFixture;
    }
  }
}

test('mock-gauntlet drives a full pass run to a parity verdict', async () => {
  const { runDir, verdict } = await runWithFixture('pass');
  expect(verdict.schema).toBe(1);
  expect(verdict.final).toBe('pass');
  expect(verdict.gauntlet?.status).toBe('pass');
  // No error stage on the happy path, and the gauntlet layer is composed in.
  expect(verdict.error).toBe(null);
  // Provenance is written once at setup and carried into the verdict.
  const written = JSON.parse(
    readFileSync(join(runDir, 'provenance.json'), 'utf8'),
  );
  expect(verdict.provenance).toEqual(written);
  const head = spawnSync(
    'git',
    ['-C', resolve(import.meta.dir, '..'), 'rev-parse', 'HEAD'],
    { encoding: 'utf8' },
  ).stdout.trim();
  expect(written.evals_commit).toBe(head);
});

test('mock-gauntlet drives a fail fixture to a fail verdict', async () => {
  const { verdict } = await runWithFixture('fail-no-usage');
  expect(verdict.schema).toBe(1);
  expect(verdict.final).toBe('fail');
  expect(verdict.gauntlet?.status).toBe('fail');
  // economics is tolerated as partial/null when usage is absent (no assertion
  // on its contents — the e2e is a genuine obol round-trip, not a fixture).
  expect(verdict.error).toBe(null);
});

// The run's .claude-env, in the workspace beside the record.
function claudeEnvOf(runDir: string): string {
  return readFileSync(
    join(
      dirname(runDir),
      'workspaces',
      basename(runDir),
      'home',
      '.claude',
      '.claude-env',
    ),
    'utf8',
  );
}

test("a scenario's claude-env directive reaches the agent's env-file, and only with the directive", async () => {
  const opted = await runWithFixture(
    'pass',
    '# claude-env: CLAUDE_CODE_ENABLE_TODO_TOOLS=1\npre() { :; }\npost() { :; }\n',
  );
  expect(opted.verdict.final).toBe('pass');
  expect(claudeEnvOf(opted.runDir)).toContain(
    "export CLAUDE_CODE_ENABLE_TODO_TOOLS='1'",
  );
  const plain = await runWithFixture('pass');
  expect(claudeEnvOf(plain.runDir)).not.toContain(
    'CLAUDE_CODE_ENABLE_TODO_TOOLS',
  );
});

test('a claude-env directive naming a key off the allowlist is a setup indeterminate', async () => {
  const { verdict } = await runWithFixture(
    'pass',
    '# claude-env: ANTHROPIC_MODEL=other\npre() { :; }\npost() { :; }\n',
  );
  expect(verdict.final).toBe('indeterminate');
  expect(verdict.gauntlet).toBe(null);
  expect(verdict.error?.stage).toBe('setup');
  expect(verdict.error?.message).toContain('ANTHROPIC_MODEL');
});

// The fixture HEAD is read by the runner after setup, outside anything the
// Coding-Agent can write, and handed to both check phases. A scenario that
// pinned HEAD with a file in the workspace could be satisfied by an agent that
// amended HEAD and rewrote the file.
test('the runner hands the fixture HEAD to both phases and records it in the run dir', async () => {
  const setupSh = [
    '#!/usr/bin/env bash',
    'set -euo pipefail',
    'git init -q',
    'echo a > a.txt',
    'git add a.txt',
    'git -c user.name=t -c user.email=t@example.com commit -q -m fixture',
    '',
  ].join('\n');
  const checksSh = [
    'pre() {',
    '  printf "%s\\n" "${QUORUM_FIXTURE_HEAD:-unset}" > "$QUORUM_RUN_DIR/seen-pre"',
    '}',
    'post() {',
    '  printf "%s\\n" "${QUORUM_FIXTURE_HEAD:-unset}" > "$QUORUM_RUN_DIR/seen-post"',
    '  command-succeeds \'test -n "$QUORUM_FIXTURE_HEAD" && test "$(git rev-parse HEAD)" = "$QUORUM_FIXTURE_HEAD"\'',
    '}',
    '',
  ].join('\n');
  const { runDir } = await runWithFixture('pass', checksSh, setupSh);
  const recorded = readFileSync(join(runDir, 'fixture-head'), 'utf8');
  expect(recorded).toMatch(/^[0-9a-f]{40}\n$/);
  expect(readFileSync(join(runDir, 'seen-pre'), 'utf8')).toBe(recorded);
  expect(readFileSync(join(runDir, 'seen-post'), 'utf8')).toBe(recorded);
  const workdir = join(
    dirname(runDir),
    'workspaces',
    basename(runDir),
    'coding-agent-workdir',
  );
  const head = spawnSync('git', ['-C', workdir, 'rev-parse', 'HEAD'], {
    encoding: 'utf8',
  }).stdout;
  expect(recorded).toBe(head);
});

// The run-dir copy is what replay-post-checks trusts, so it must not exist while
// the Coding-Agent runs (a copy there could be forged along with an amended
// HEAD). The runner writes it from memory once the agent has ended, replacing
// anything planted.
test('the run-dir fixture-head is written only after the agent ends and replaces a forged file', async () => {
  const setupSh = [
    '#!/usr/bin/env bash',
    'set -euo pipefail',
    'git init -q',
    'echo a > a.txt',
    'git add a.txt',
    'git -c user.name=t -c user.email=t@example.com commit -q -m fixture',
    '',
  ].join('\n');
  const forged = 'f'.repeat(40);
  const prev = process.env['MOCK_GAUNTLET_FORGE_FIXTURE_HEAD'];
  process.env['MOCK_GAUNTLET_FORGE_FIXTURE_HEAD'] = forged;
  let runDir: string;
  try {
    ({ runDir } = await runWithFixture(
      'pass',
      'pre() { :; }\npost() { :; }\n',
      setupSh,
    ));
  } finally {
    if (prev === undefined) {
      delete process.env['MOCK_GAUNTLET_FORGE_FIXTURE_HEAD'];
    } else {
      process.env['MOCK_GAUNTLET_FORGE_FIXTURE_HEAD'] = prev;
    }
  }
  expect(
    readFileSync(join(runDir, 'fixture-head-seen-while-running'), 'utf8'),
  ).toBe('absent\n');
  const workdir = join(
    dirname(runDir),
    'workspaces',
    basename(runDir),
    'coding-agent-workdir',
  );
  const head = spawnSync('git', ['-C', workdir, 'rev-parse', 'HEAD'], {
    encoding: 'utf8',
  }).stdout;
  const recorded = readFileSync(join(runDir, 'fixture-head'), 'utf8');
  expect(recorded).toBe(head);
  expect(recorded).not.toContain(forged);
});

// A directory planted at the record path made rmSync({ force }) throw EISDIR
// inside the finally, replacing the run's verdict with a crash.
test('a directory planted at fixture-head does not crash the run', async () => {
  const setupSh = [
    '#!/usr/bin/env bash',
    'set -euo pipefail',
    'git init -q',
    'echo a > a.txt',
    'git add a.txt',
    'git -c user.name=t -c user.email=t@example.com commit -q -m fixture',
    '',
  ].join('\n');
  const prevForge = process.env['MOCK_GAUNTLET_FORGE_FIXTURE_HEAD'];
  const prevDir = process.env['MOCK_GAUNTLET_FORGE_AS_DIR'];
  process.env['MOCK_GAUNTLET_FORGE_FIXTURE_HEAD'] = 'f'.repeat(40);
  process.env['MOCK_GAUNTLET_FORGE_AS_DIR'] = '1';
  let runDir: string;
  try {
    ({ runDir } = await runWithFixture(
      'pass',
      'pre() { :; }\npost() { :; }\n',
      setupSh,
    ));
  } finally {
    if (prevForge === undefined) {
      delete process.env['MOCK_GAUNTLET_FORGE_FIXTURE_HEAD'];
    } else {
      process.env['MOCK_GAUNTLET_FORGE_FIXTURE_HEAD'] = prevForge;
    }
    if (prevDir === undefined) {
      delete process.env['MOCK_GAUNTLET_FORGE_AS_DIR'];
    } else {
      process.env['MOCK_GAUNTLET_FORGE_AS_DIR'] = prevDir;
    }
  }
  expect(statSync(join(runDir, 'fixture-head')).isFile()).toBe(true);
});

// With no fixture HEAD there is nothing to replace a planted record with, so the
// runner removes it: otherwise replay would compare against an agent-chosen id
// the live run never had.
test('a fixture-head planted in a run without a fixture HEAD is removed', async () => {
  const prev = process.env['MOCK_GAUNTLET_FORGE_FIXTURE_HEAD'];
  process.env['MOCK_GAUNTLET_FORGE_FIXTURE_HEAD'] = 'f'.repeat(40);
  let runDir: string;
  try {
    // The default setup.sh creates no git repository, so fixtureHead is unset.
    ({ runDir } = await runWithFixture('pass'));
  } finally {
    if (prev === undefined) {
      delete process.env['MOCK_GAUNTLET_FORGE_FIXTURE_HEAD'];
    } else {
      process.env['MOCK_GAUNTLET_FORGE_FIXTURE_HEAD'] = prev;
    }
  }
  // The seam's marker proves the forger ran, so absence below is the runner's.
  expect(
    readFileSync(join(runDir, 'fixture-head-seen-while-running'), 'utf8'),
  ).toBe('absent\n');
  expect(existsSync(join(runDir, 'fixture-head'))).toBe(false);
});
