import { expect, test } from 'bun:test';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { stopRunOnSigint } from '../src/runner/stopped.ts';

// Placeholder provider table: the seeded config can carry a literal header.
const SEEDED_CONFIG =
  '[model_providers.p]\nhttp_headers = { Authorization = "Bearer PLACEHOLDER-SECRET" }\n';

// The CLI's SIGINT handler exits the process without running runInner's
// finally, so the handler's own helper must delete the live Codex login. The
// helper is tested directly because the handler is a closure inside the
// commander action and calls process.exit.
test('stopRunOnSigint removes the live Codex login and writes the verdict', () => {
  const outRoot = mkdtempSync(join(tmpdir(), 'out-'));
  const runDir = join(outRoot, 'runs', 'r1');
  mkdirSync(runDir, { recursive: true });
  const codex = join(outRoot, 'workspaces', 'r1', 'home', '.codex');
  mkdirSync(codex, { recursive: true });
  writeFileSync(join(codex, 'auth.json'), '{"tok":"secret"}\n');
  writeFileSync(join(codex, 'config.toml'), SEEDED_CONFIG);

  stopRunOnSigint(outRoot, runDir, {
    scenario: 's',
    codingAgent: 'claude',
    startedAt: '2026-12-03T00:00:00.000Z',
  });

  expect(existsSync(join(codex, 'auth.json'))).toBe(false);
  expect(existsSync(join(codex, 'config.toml'))).toBe(false);
  expect(
    JSON.parse(readFileSync(join(runDir, 'verdict.json'), 'utf8')).error.stage,
  ).toBe('stopped');
});

test('stopRunOnSigint removes the login without any marker file', () => {
  const outRoot = mkdtempSync(join(tmpdir(), 'out-'));
  const runDir = join(outRoot, 'runs', 'r1');
  mkdirSync(runDir, { recursive: true });
  const codex = join(outRoot, 'workspaces', 'r1', 'home', '.codex');
  mkdirSync(codex, { recursive: true });
  writeFileSync(join(codex, 'auth.json'), '{"tok":"secret"}\n');

  stopRunOnSigint(outRoot, runDir, {
    scenario: 's',
    codingAgent: 'claude',
    startedAt: '2026-12-03T00:00:00.000Z',
  });

  expect(existsSync(join(codex, 'auth.json'))).toBe(false);
});

function stoppedRun(): { outRoot: string; runDir: string; codex: string } {
  const outRoot = mkdtempSync(join(tmpdir(), 'out-'));
  const runDir = join(outRoot, 'runs', 'r1');
  mkdirSync(runDir, { recursive: true });
  const codex = join(outRoot, 'workspaces', 'r1', 'home', '.codex');
  mkdirSync(codex, { recursive: true });
  return { outRoot, runDir, codex };
}

const ID = {
  scenario: 's',
  codingAgent: 'claude',
  startedAt: '2026-12-03T00:00:00.000Z',
};

// The agent can leave .codex without owner write permission; the first removal
// then fails with EACCES, and a swallowed failure would keep the login.
test('stopRunOnSigint restores write permission on .codex and removes the login', () => {
  if (process.getuid?.() === 0) {
    return;
  }
  const { outRoot, runDir, codex } = stoppedRun();
  writeFileSync(join(codex, 'auth.json'), '{"tok":"secret"}\n');
  writeFileSync(join(codex, 'config.toml'), SEEDED_CONFIG);
  chmodSync(codex, 0o500);
  try {
    const status = stopRunOnSigint(outRoot, runDir, ID);
    expect(existsSync(join(codex, 'auth.json'))).toBe(false);
    expect(existsSync(join(codex, 'config.toml'))).toBe(false);
    expect(status).toBe(2);
    expect(
      JSON.parse(readFileSync(join(runDir, 'verdict.json'), 'utf8')).error
        .stage,
    ).toBe('stopped');
  } finally {
    chmodSync(codex, 0o700);
  }
});

test('stopRunOnSigint records a teardown error when the login cannot be removed', () => {
  const { outRoot, runDir, codex } = stoppedRun();
  // A non-empty directory named auth.json defeats the non-recursive removal
  // even after the permission restore.
  mkdirSync(join(codex, 'auth.json'));
  writeFileSync(join(codex, 'auth.json', 'tok'), 'secret\n');

  const status = stopRunOnSigint(outRoot, runDir, ID);

  expect(status).not.toBe(0);
  const verdict = JSON.parse(
    readFileSync(join(runDir, 'verdict.json'), 'utf8'),
  );
  expect(verdict.final).toBe('indeterminate');
  expect(verdict.error.stage).toBe('teardown');
  expect(verdict.error.message).toContain(codex);
});
