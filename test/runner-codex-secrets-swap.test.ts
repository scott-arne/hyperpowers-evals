import { expect, test } from 'bun:test';
import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { envSnapshot } from '../src/env.ts';
import { removeRunCodexSecrets } from '../src/runner/index.ts';
import { stopRunOnSigint } from '../src/runner/stopped.ts';

// A coding agent that is still running at teardown can replace
// <run home>/.codex with a symlink to the operator's own Codex directory. The
// driver swaps it right after the cleanup's first filesystem call on .codex
// past the existence probe that skips runs with no .codex (its inspection, or
// its move into quarantine); in 'codex-at-probe' mode it swaps right after
// that probe. The cleanup must then remove nothing through the link. In
// 'home' swap mode the driver replaces the run home itself with a symlink at
// the same point, so anything the cleanup later wrote under home/ would land in
// the link target. In 'home-at-check' mode it replaces the run home with a
// symlink to an operator home as the cleanup first inspects the run home, before
// anything touches home/.codex. The driver runs in its own bun process because
// mock.module replaces node:fs for the rest of the process.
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
      'const [mode, outRoot, runDir, home, operator, target] = process.argv.slice(2);',
      'const codex = `${home}/.codex`;',
      'let swapped = false;',
      'let probed = false;',
      'function swap(): void {',
      '  if (swapped) return;',
      '  swapped = true;',
      "  const linked = target.startsWith('codex') ? codex : home;",
      '  fs.rmSync(linked, { recursive: true, force: true });',
      '  fs.symlinkSync(operator, linked);',
      '}',
      "mock.module('node:fs', () => ({",
      '  ...fs,',
      '  lstatSync: (...a: Parameters<typeof fs.lstatSync>) => {',
      '    const r = fs.lstatSync(...a);',
      "    if (target === 'home-at-check') {",
      '      if (a[0] === home) swap();',
      '    } else if (a[0] === codex) {',
      "      if (probed || target === 'codex-at-probe') swap();",
      '      probed = true;',
      '    }',
      '    return r;',
      '  },',
      '  renameSync: (...a: Parameters<typeof fs.renameSync>) => {',
      '    fs.renameSync(...a);',
      "    if (target !== 'home-at-check' && a[0] === codex) swap();",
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
      '  try {',
      '    removeRunCodexSecrets(outRoot, runDir);',
      "    console.log('status=0');",
      '  } catch (e) {',
      '    console.log(`status=1 ${(e as Error).message}`);',
      '  }',
      '}',
      'console.log(`swapped=${swapped}`);',
      '',
    ].join('\n'),
  );
  return path;
}

interface SwapRun {
  readonly dir: string;
  readonly operator: string;
  readonly runDir: string;
  readonly stdout: string;
}

type SwapTarget = 'codex' | 'codex-at-probe' | 'home' | 'home-at-check';

function runWithSwap(
  mode: 'normal' | 'sigint',
  target: SwapTarget = 'codex',
): SwapRun {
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
  if (target === 'home-at-check') {
    seedOperatorCodex(operator);
  }
  const proc = Bun.spawnSync(
    ['bun', driver(dir), mode, outRoot, runDir, home, operator, target],
    { env: envSnapshot() },
  );
  expect(proc.exitCode, proc.stderr.toString()).toBe(0);
  return { dir, operator, runDir, stdout: proc.stdout.toString() };
}

// An operator home's own Codex login, for the tests that point the run home at
// that home.
function seedOperatorCodex(operatorHome: string): void {
  const codex = join(operatorHome, '.codex');
  mkdirSync(join(codex, 'sessions'), { recursive: true });
  writeFileSync(join(codex, 'auth.json'), '{"tok":"operator-home"}\n');
  writeFileSync(join(codex, 'config.toml'), 'model = "operator-home"\n');
  writeFileSync(join(codex, 'sessions', 'op.jsonl'), '{"op":1}\n');
}

function expectOperatorCodexIntact(operatorHome: string): void {
  const codex = join(operatorHome, '.codex');
  expect(readFileSync(join(codex, 'auth.json'), 'utf8')).toBe(
    '{"tok":"operator-home"}\n',
  );
  expect(readFileSync(join(codex, 'config.toml'), 'utf8')).toBe(
    'model = "operator-home"\n',
  );
  expect(readFileSync(join(codex, 'sessions', 'op.jsonl'), 'utf8')).toBe(
    '{"op":1}\n',
  );
}

function quarantines(runDir: string): string[] {
  return readdirSync(runDir).filter((n) => n.startsWith('.codex-quarantine'));
}

// The run's own directory, without the secrets and with its session log, stays
// in the record directory under its quarantine name.
function expectSanitizedQuarantine(runDir: string, log: string): void {
  const residue = quarantines(runDir);
  expect(residue).toHaveLength(1);
  const q = join(runDir, residue[0] ?? '');
  expect(existsSync(join(q, 'auth.json'))).toBe(false);
  expect(existsSync(join(q, 'config.toml'))).toBe(false);
  expect(readFileSync(join(q, 'sessions', log), 'utf8')).toBe('{"t":1}\n');
}

function expectOperatorIntact(r: SwapRun): void {
  expect(r.stdout).toContain('swapped=true');
  expect(readFileSync(join(r.operator, 'auth.json'), 'utf8')).toBe(
    '{"tok":"operator"}\n',
  );
  expect(readFileSync(join(r.operator, 'config.toml'), 'utf8')).toBe(
    'model = "operator"\n',
  );
  expectSanitizedQuarantine(r.runDir, 'rollout-x.jsonl');
}

test('normal path: a .codex swapped for a symlink mid-cleanup keeps the operator files', () => {
  const r = runWithSwap('normal');
  try {
    expectOperatorIntact(r);
  } finally {
    rmSync(r.dir, { recursive: true, force: true });
  }
});

test('SIGINT path: a .codex swapped for a symlink mid-cleanup keeps the operator files', () => {
  const r = runWithSwap('sigint');
  try {
    expectOperatorIntact(r);
    expect(r.stdout).toContain('status=2');
    expect(existsSync(join(r.runDir, 'verdict.json'))).toBe(true);
  } finally {
    rmSync(r.dir, { recursive: true, force: true });
  }
});

test('a .codex swapped for a symlink as the cleanup probes it keeps the operator files', () => {
  // The agent removed its own .codex, so no sanitized directory is left.
  const r = runWithSwap('normal', 'codex-at-probe');
  try {
    expect(r.stdout).toContain('swapped=true');
    expect(r.stdout).toContain('status=0');
    expect(readFileSync(join(r.operator, 'auth.json'), 'utf8')).toBe(
      '{"tok":"operator"}\n',
    );
    expect(readFileSync(join(r.operator, 'config.toml'), 'utf8')).toBe(
      'model = "operator"\n',
    );
    expect(quarantines(r.runDir)).toEqual([]);
  } finally {
    rmSync(r.dir, { recursive: true, force: true });
  }
});

test('the sanitized directory stays in quarantine', () => {
  const dir = mkdtempSync(join(tmpdir(), 'codex-keep-'));
  try {
    const runDir = join(dir, 'r1');
    const home = join(dir, 'workspaces', 'r1', 'home');
    const codex = join(home, '.codex');
    mkdirSync(runDir, { recursive: true });
    mkdirSync(join(codex, 'sessions'), { recursive: true });
    writeFileSync(join(codex, 'auth.json'), '{"tok":"run"}\n');
    writeFileSync(join(codex, 'config.toml'), 'model = "run"\n');
    writeFileSync(join(codex, 'sessions', 's.jsonl'), '{"t":1}\n');

    removeRunCodexSecrets(dir, runDir);

    expect(existsSync(codex)).toBe(false);
    expectSanitizedQuarantine(runDir, 's.jsonl');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// Nothing is renamed through home/ after the move into quarantine, so a home
// replaced by a symlink mid-cleanup cannot receive the residue at its target.
test('a home swapped for a symlink during cleanup gains nothing', () => {
  const r = runWithSwap('normal', 'home');
  try {
    expect(r.stdout).toContain('swapped=true');
    expect(existsSync(join(r.operator, '.codex'))).toBe(false);
    expect(readFileSync(join(r.operator, 'auth.json'), 'utf8')).toBe(
      '{"tok":"operator"}\n',
    );
    expectSanitizedQuarantine(r.runDir, 'rollout-x.jsonl');
  } finally {
    rmSync(r.dir, { recursive: true, force: true });
  }
});

// A run whose home (or a directory above it) was replaced by a symlink before
// teardown: the cleanup must refuse it and touch nothing behind the link.
interface SubstitutedRun {
  readonly dir: string;
  readonly outRoot: string;
  readonly runDir: string;
  readonly operatorHome: string;
}

function substitutedRun(link: 'home' | 'workspace'): SubstitutedRun {
  const dir = mkdtempSync(join(tmpdir(), 'codex-subst-'));
  const outRoot = join(dir, 'out');
  const runDir = join(outRoot, 'r1');
  const workspace = join(outRoot, 'workspaces', 'r1');
  mkdirSync(runDir, { recursive: true });
  mkdirSync(join(outRoot, 'workspaces'));
  const elsewhere = join(dir, 'elsewhere');
  const operatorHome = link === 'home' ? elsewhere : join(elsewhere, 'home');
  mkdirSync(operatorHome, { recursive: true });
  seedOperatorCodex(operatorHome);
  if (link === 'home') {
    mkdirSync(workspace);
    symlinkSync(operatorHome, join(workspace, 'home'));
  } else {
    symlinkSync(elsewhere, workspace);
  }
  return { dir, outRoot, runDir, operatorHome };
}

function expectRefused(r: SubstitutedRun, message: string): void {
  expect(message).toContain('substituted run home');
  expectOperatorCodexIntact(r.operatorHome);
  expect(quarantines(r.runDir)).toEqual([]);
}

test('normal path: a run home already replaced by a symlink is refused and the operator .codex is untouched', () => {
  const r = substitutedRun('home');
  try {
    let message = '';
    try {
      removeRunCodexSecrets(r.outRoot, r.runDir);
    } catch (e: unknown) {
      expect((e as { stage?: unknown }).stage).toBe('teardown');
      message = (e as Error).message;
    }
    expectRefused(r, message);
    expect(
      lstatSync(join(r.outRoot, 'workspaces', 'r1', 'home')).isSymbolicLink(),
    ).toBe(true);
  } finally {
    rmSync(r.dir, { recursive: true, force: true });
  }
});

test('SIGINT path: a run home already replaced by a symlink returns 1 with a teardown verdict', () => {
  const r = substitutedRun('home');
  try {
    const status = stopRunOnSigint(r.outRoot, r.runDir, {
      scenario: 's',
      codingAgent: 'claude',
      startedAt: '2026-12-04T00:00:00.000Z',
    });
    expect(status).toBe(1);
    const verdict = JSON.parse(
      readFileSync(join(r.runDir, 'verdict.json'), 'utf8'),
    );
    expect(verdict.final).toBe('indeterminate');
    expect(verdict.error.stage).toBe('teardown');
    expectRefused(r, verdict.error.message);
  } finally {
    rmSync(r.dir, { recursive: true, force: true });
  }
});

test('a workspace directory replaced by a symlink above a real home is refused', () => {
  const r = substitutedRun('workspace');
  try {
    let message = '';
    try {
      removeRunCodexSecrets(r.outRoot, r.runDir);
    } catch (e: unknown) {
      message = (e as Error).message;
    }
    expectRefused(r, message);
  } finally {
    rmSync(r.dir, { recursive: true, force: true });
  }
});

test('a run with no .codex under a workspaces symlink is left alone', () => {
  // Only Codex runs provision .codex; an output root whose workspaces/ is a
  // symlink (to another disk) must not fail every other run's teardown.
  const dir = mkdtempSync(join(tmpdir(), 'codex-none-'));
  try {
    const outRoot = join(dir, 'out');
    const runDir = join(outRoot, 'r1');
    const elsewhere = join(dir, 'elsewhere');
    const claude = join(elsewhere, 'r1', 'home', '.claude');
    mkdirSync(runDir, { recursive: true });
    mkdirSync(claude, { recursive: true });
    symlinkSync(elsewhere, join(outRoot, 'workspaces'));

    removeRunCodexSecrets(outRoot, runDir);

    expect(existsSync(claude)).toBe(true);
    expect(quarantines(runDir)).toEqual([]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test.each([
  'normal',
  'sigint',
] as const)('%s path: a home swapped for a symlink as the cleanup inspects it is refused before .codex is touched', (mode) => {
  const r = runWithSwap(mode, 'home-at-check');
  try {
    expect(r.stdout).toContain('swapped=true');
    expect(r.stdout).toContain('status=1');
    if (mode === 'normal') {
      expect(r.stdout).toContain('substituted run home');
    } else {
      const verdict = JSON.parse(
        readFileSync(join(r.runDir, 'verdict.json'), 'utf8'),
      );
      expect(verdict.error.stage).toBe('teardown');
      expect(verdict.error.message).toContain('substituted run home');
    }
    expectOperatorCodexIntact(r.operator);
    expect(quarantines(r.runDir)).toEqual([]);
  } finally {
    rmSync(r.dir, { recursive: true, force: true });
  }
});
