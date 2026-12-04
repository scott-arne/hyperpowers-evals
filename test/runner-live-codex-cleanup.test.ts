import { expect, test } from 'bun:test';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { runScenario } from '../src/runner/index.ts';
import { LIVE_SEED_MARKER } from '../src/setup-helpers/codex-live-seed.ts';

// A live Codex login seeded by seed_codex_plugin_cc_live must be gone from the
// kept workspace once the run ends, whichever way it ends. The scenario setup
// stands in for the helper: it drops auth.json and the marker the helper writes.
const MOCK = resolve(import.meta.dir, 'mock-gauntlet');
const REAL_CODING_AGENTS = resolve(import.meta.dir, '..', 'coding-agents');

function makeScenario(setupTail: string): string {
  const dir = mkdtempSync(join(tmpdir(), 'scn-'));
  writeFileSync(
    join(dir, 'story.md'),
    '---\nquorum_max_time: 1m\n---\nDo the thing.\n',
  );
  const setup = [
    '#!/usr/bin/env bash',
    'set -e',
    'codex="$(cd .. && pwd)/home/.codex"',
    'mkdir -p "$codex"',
    'printf \'{"tok":"secret"}\\n\' > "$codex/auth.json"',
    `: > "$codex/${LIVE_SEED_MARKER}"`,
    setupTail,
    '',
  ].join('\n');
  writeFileSync(join(dir, 'setup.sh'), setup);
  chmodSync(join(dir, 'setup.sh'), 0o755);
  writeFileSync(join(dir, 'checks.sh'), 'pre() { :; }\npost() { :; }\n');
  return dir;
}

async function run(setupTail: string, fixture: string) {
  const outRoot = mkdtempSync(join(tmpdir(), 'out-'));
  const saved = { ...process.env };
  process.env['PATH'] = `${MOCK}:${saved['PATH'] ?? ''}`;
  process.env['ANTHROPIC_API_KEY'] = 'sk-test';
  process.env['SUPERPOWERS_ROOT'] = mkdtempSync(join(tmpdir(), 'sproot-'));
  process.env['MOCK_GAUNTLET_FIXTURE'] = fixture;
  try {
    const result = await runScenario({
      scenarioDir: makeScenario(setupTail),
      codingAgent: 'claude',
      codingAgentsDir: REAL_CODING_AGENTS,
      outRoot,
    });
    return { outRoot, runDir: result.runDir };
  } finally {
    for (const k of Object.keys(process.env)) {
      if (!(k in saved)) delete process.env[k];
    }
    Object.assign(process.env, saved);
  }
}

function authOf(outRoot: string, runDir: string): string {
  return join(
    outRoot,
    'workspaces',
    basename(runDir),
    'home',
    '.codex',
    'auth.json',
  );
}

test('auth.json is gone after a successful run', async () => {
  const { outRoot, runDir } = await run(':', 'pass');
  expect(
    existsSync(join(outRoot, 'workspaces', basename(runDir), 'home')),
  ).toBe(true);
  expect(existsSync(authOf(outRoot, runDir))).toBe(false);
});

test('auth.json is gone after a failed run', async () => {
  const { outRoot, runDir } = await run(':', 'fail-no-usage');
  expect(existsSync(authOf(outRoot, runDir))).toBe(false);
});

test('auth.json is gone after setup fails once the credential was seeded', async () => {
  const outRoot = mkdtempSync(join(tmpdir(), 'out-'));
  mkdirSync(outRoot, { recursive: true });
  const saved = { ...process.env };
  process.env['PATH'] = `${MOCK}:${saved['PATH'] ?? ''}`;
  process.env['ANTHROPIC_API_KEY'] = 'sk-test';
  process.env['SUPERPOWERS_ROOT'] = mkdtempSync(join(tmpdir(), 'sproot-'));
  try {
    const result = await runScenario({
      scenarioDir: makeScenario('exit 1'),
      codingAgent: 'claude',
      codingAgentsDir: REAL_CODING_AGENTS,
      outRoot,
    }).catch(() => undefined);
    const names = result
      ? [basename(result.runDir)]
      : (await import('node:fs')).readdirSync(join(outRoot, 'workspaces'));
    for (const n of names) {
      expect(existsSync(authOf(outRoot, join(outRoot, n)))).toBe(false);
    }
    expect(names.length).toBeGreaterThan(0);
  } finally {
    for (const k of Object.keys(process.env)) {
      if (!(k in saved)) delete process.env[k];
    }
    Object.assign(process.env, saved);
  }
});
