import { expect, test } from 'bun:test';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { runScenario } from '../src/runner/index.ts';

// A live Codex login seeded by seed_codex_plugin_cc_live must be gone from the
// kept workspace once the run ends, whichever way it ends. The scenario setup
// stands in for the helper: it drops auth.json and no marker file, because the removal must not depend on one.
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

const SECRET_CONFIG =
  'printf \'[model_providers.p]\\nhttp_headers = { Authorization = "Bearer PLACEHOLDER-SECRET" }\\n\' > "$codex/config.toml"';

test('the seeded config.toml with a provider secret is gone after a successful run', async () => {
  const { outRoot, runDir } = await run(SECRET_CONFIG, 'pass');
  const config = join(
    outRoot,
    'workspaces',
    basename(runDir),
    'home',
    '.codex',
    'config.toml',
  );
  expect(existsSync(config)).toBe(false);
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

test('a symlinked home/.codex is unlinked and its target keeps its login', async () => {
  const operator = mkdtempSync(join(tmpdir(), 'operator-'));
  writeFileSync(join(operator, 'auth.json'), '{"tok":"operator"}\n');
  writeFileSync(join(operator, 'config.toml'), 'model = "operator"\n');
  const { outRoot, runDir } = await run(
    `rm -rf "$codex" && ln -s '${operator}' "$codex"`,
    'pass',
  );
  expect(readFileSync(join(operator, 'auth.json'), 'utf8')).toBe(
    '{"tok":"operator"}\n',
  );
  expect(readFileSync(join(operator, 'config.toml'), 'utf8')).toBe(
    'model = "operator"\n',
  );
  expect(
    existsSync(join(outRoot, 'workspaces', basename(runDir), 'home', '.codex')),
  ).toBe(false);
});

const ROLLOUT =
  'mkdir -p "$codex/sessions/2026/12/04" && printf \'{"t":1}\\n\' > "$codex/sessions/2026/12/04/rollout-x.jsonl"';

function codexOf(outRoot: string, runDir: string): string {
  return join(outRoot, 'workspaces', basename(runDir), 'home', '.codex');
}

// The raw Codex rollouts are evidence kept in the run record directory, under
// the quarantine name; only the copied secrets go.
test('the Codex session logs survive teardown in the quarantine', async () => {
  const { outRoot, runDir } = await run(`${SECRET_CONFIG}\n${ROLLOUT}`, 'pass');
  expect(existsSync(codexOf(outRoot, runDir))).toBe(false);
  const q = onlyQuarantine(runDir);
  expect(
    readFileSync(
      join(q, 'sessions', '2026', '12', '04', 'rollout-x.jsonl'),
      'utf8',
    ),
  ).toBe('{"t":1}\n');
  expect(existsSync(join(q, 'auth.json'))).toBe(false);
  expect(existsSync(join(q, 'config.toml'))).toBe(false);
});

function onlyQuarantine(runDir: string): string {
  const names = readdirSync(runDir).filter((n) =>
    n.startsWith('.codex-quarantine'),
  );
  expect(names).toHaveLength(1);
  return join(runDir, names[0] ?? '');
}

// The agent can leave .codex without owner write permission; moving it into
// quarantine then needs that permission restored first.
test.if(process.getuid?.() !== 0)(
  'a non-writable home/.codex is cleaned',
  async () => {
    const { outRoot, runDir } = await run(
      `${SECRET_CONFIG}\n${ROLLOUT}\nchmod 555 "$codex"`,
      'pass',
    );
    const verdict = JSON.parse(
      readFileSync(join(runDir, 'verdict.json'), 'utf8'),
    ) as { error: { stage: string } | null };
    expect(verdict.error).toBeNull();
    expect(existsSync(codexOf(outRoot, runDir))).toBe(false);
    const q = onlyQuarantine(runDir);
    expect(existsSync(join(q, 'auth.json'))).toBe(false);
    expect(existsSync(join(q, 'config.toml'))).toBe(false);
    expect(
      existsSync(join(q, 'sessions', '2026', '12', '04', 'rollout-x.jsonl')),
    ).toBe(true);
  },
);

test('a credential cleanup failure is recorded under the teardown stage', async () => {
  // A non-empty directory named auth.json defeats the non-recursive removal
  // even after the permission restore.
  const { runDir } = await run(
    'rm "$codex/auth.json" && mkdir "$codex/auth.json" && printf secret > "$codex/auth.json/tok"',
    'pass',
  );
  const verdict = JSON.parse(
    readFileSync(join(runDir, 'verdict.json'), 'utf8'),
  ) as { error: { stage: string } | null };
  expect(verdict.error?.stage).toBe('teardown');
});
