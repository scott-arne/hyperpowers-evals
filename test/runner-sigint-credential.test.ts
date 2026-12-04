import { expect, test } from 'bun:test';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { stopRunOnSigint } from '../src/runner/stopped.ts';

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
  writeFileSync(join(codex, 'config.toml'), 'x = 1\n');

  stopRunOnSigint(outRoot, runDir, {
    scenario: 's',
    codingAgent: 'claude',
    startedAt: '2026-12-03T00:00:00.000Z',
  });

  expect(existsSync(join(codex, 'auth.json'))).toBe(false);
  expect(existsSync(join(codex, 'config.toml'))).toBe(true);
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
