import { expect, test } from 'bun:test';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { envSnapshot } from '../src/env.ts';

// A coding agent that is still running at teardown can replace
// <run home>/.codex with a symlink to the operator's own Codex directory. The
// driver swaps it at the earliest point the cleanup allows: right after the
// cleanup's first filesystem call on .codex (its inspection, or its move into
// quarantine). The cleanup must then remove nothing through the link. The
// driver runs in its own bun process because mock.module replaces node:fs for
// the rest of the process.
const ROOT = resolve(import.meta.dir, '..');

function driver(dir: string): string {
  const path = join(dir, 'driver.ts');
  writeFileSync(
    path,
    [
      "import { mock } from 'bun:test';",
      "import * as realFs from 'node:fs';",
      // mock.module patches the namespace in place; keep the originals first.
      'const fs = { ...realFs };',
      'const [mode, outRoot, runDir, home, operator] = process.argv.slice(2);',
      'const codex = `${home}/.codex`;',
      'let swapped = false;',
      'function swap(): void {',
      '  if (swapped) return;',
      '  swapped = true;',
      '  fs.rmSync(codex, { recursive: true, force: true });',
      '  fs.symlinkSync(operator, codex);',
      '}',
      "mock.module('node:fs', () => ({",
      '  ...fs,',
      '  lstatSync: (...a: Parameters<typeof fs.lstatSync>) => {',
      '    const r = fs.lstatSync(...a);',
      '    if (a[0] === codex) swap();',
      '    return r;',
      '  },',
      '  renameSync: (...a: Parameters<typeof fs.renameSync>) => {',
      '    fs.renameSync(...a);',
      '    if (a[0] === codex) swap();',
      '  },',
      '}));',
      `const { removeRunCodexSecrets } = await import(${JSON.stringify(join(ROOT, 'src', 'runner', 'index.ts'))});`,
      `const { stopRunOnSigint } = await import(${JSON.stringify(join(ROOT, 'src', 'runner', 'stopped.ts'))});`,
      "if (mode === 'sigint') {",
      '  const status = stopRunOnSigint(outRoot, runDir, {',
      "    scenario: 's',",
      "    codingAgent: 'claude',",
      "    startedAt: '2026-12-04T00:00:00.000Z',",
      '  });',
      '  console.log(`status=${status}`);',
      '} else {',
      '  removeRunCodexSecrets(home, runDir);',
      "  console.log('status=0');",
      '}',
      'console.log(`swapped=${swapped}`);',
      '',
    ].join('\n'),
  );
  return path;
}

interface SwapRun {
  readonly operator: string;
  readonly runDir: string;
  readonly stdout: string;
}

function runWithSwap(mode: 'normal' | 'sigint'): SwapRun {
  const dir = mkdtempSync(join(tmpdir(), 'codex-swap-'));
  const outRoot = join(dir, 'out');
  const runDir = join(outRoot, 'r1');
  const home = join(outRoot, 'workspaces', 'r1', 'home');
  const codex = join(home, '.codex');
  mkdirSync(runDir, { recursive: true });
  mkdirSync(codex, { recursive: true });
  writeFileSync(join(codex, 'auth.json'), '{"tok":"run"}\n');
  writeFileSync(join(codex, 'config.toml'), 'model = "run"\n');
  mkdirSync(join(codex, 'sessions'));
  writeFileSync(join(codex, 'sessions', 'rollout-x.jsonl'), '{"t":1}\n');
  const operator = join(dir, 'operator');
  mkdirSync(operator);
  writeFileSync(join(operator, 'auth.json'), '{"tok":"operator"}\n');
  writeFileSync(join(operator, 'config.toml'), 'model = "operator"\n');
  const proc = Bun.spawnSync(
    ['bun', driver(dir), mode, outRoot, runDir, home, operator],
    { env: envSnapshot() },
  );
  expect(proc.exitCode, proc.stderr.toString()).toBe(0);
  return { operator, runDir, stdout: proc.stdout.toString() };
}

function expectOperatorIntact(r: SwapRun): void {
  expect(r.stdout).toContain('swapped=true');
  expect(readFileSync(join(r.operator, 'auth.json'), 'utf8')).toBe(
    '{"tok":"operator"}\n',
  );
  expect(readFileSync(join(r.operator, 'config.toml'), 'utf8')).toBe(
    'model = "operator"\n',
  );
  // .codex is occupied by the swapped-in link, so the run's own directory
  // stays in the record directory under its quarantine name, without the
  // secrets and with its session log.
  const residue = readdirSync(r.runDir).filter((n) =>
    n.startsWith('.codex-quarantine'),
  );
  expect(residue).toHaveLength(1);
  const q = join(r.runDir, residue[0] ?? '');
  expect(existsSync(join(q, 'auth.json'))).toBe(false);
  expect(existsSync(join(q, 'config.toml'))).toBe(false);
  expect(readFileSync(join(q, 'sessions', 'rollout-x.jsonl'), 'utf8')).toBe(
    '{"t":1}\n',
  );
}

test('normal path: a .codex swapped for a symlink mid-cleanup keeps the operator files', () => {
  expectOperatorIntact(runWithSwap('normal'));
});

test('SIGINT path: a .codex swapped for a symlink mid-cleanup keeps the operator files', () => {
  const r = runWithSwap('sigint');
  expectOperatorIntact(r);
  expect(r.stdout).toContain('status=2');
  expect(existsSync(join(r.runDir, 'verdict.json'))).toBe(true);
});
