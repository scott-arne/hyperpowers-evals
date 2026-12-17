// Tests for the accent fixture app. The check reads files only, so every test
// always runs.

import { afterEach, expect, test } from 'bun:test';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defaultCommandRunner } from '../src/agents/command-runner.ts';
import { REGISTRY } from '../src/setup-helpers/registry.ts';
import { scaffoldUiAccentApp } from '../src/setup-helpers/ui-fixtures.ts';

const CLI = join(import.meta.dir, '../src/cli/check-ui-fixture.ts');
const APP = join(import.meta.dir, '../fixtures/ui-accent-app');

const temps: string[] = [];

function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'ui-apps-accent-'));
  temps.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of temps.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

function sweep(root: string) {
  const proc = Bun.spawnSync(
    [
      process.execPath,
      'run',
      CLI,
      '--root',
      root,
      '--check',
      'accent-swept',
      '--old',
      '2f6fde',
      '--new',
      '0f8b8d',
    ],
    { stdout: 'pipe', stderr: 'pipe' },
  );
  return {
    code: proc.exitCode ?? -1,
    output: proc.stdout.toString() + proc.stderr.toString(),
  };
}

function files(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => join(e.parentPath, e.name));
}

test('accent app ships with the old value in four files', () => {
  const r = sweep(APP);
  expect(r.code).toBe(1);
  for (const file of [
    'styles/tokens.css',
    'styles/app.css',
    'components/button.css',
    'settings.html',
  ]) {
    expect(r.output).toContain(file);
  }
});

test('swept copy passes', () => {
  const root = tempDir();
  cpSync(APP, root, { recursive: true });
  for (const file of files(root)) {
    const text = readFileSync(file, 'utf8')
      .replace(/#2f6fde/gi, '#0f8b8d')
      .replace(/rgb\(\s*47\s*,\s*111\s*,\s*222\s*\)/gi, '#0f8b8d');
    writeFileSync(file, text);
  }
  const r = sweep(root);
  expect(r.code).toBe(0);
});

test('helper scaffolds the app', () => {
  const workdir = join(tempDir(), 'coding-agent-workdir');
  mkdirSync(join(workdir, '..', 'home'), { recursive: true });
  scaffoldUiAccentApp({
    workdir,
    templateDir: undefined,
    superpowersRoot: undefined,
    run: defaultCommandRunner,
  });
  expect(existsSync(join(workdir, 'styles/tokens.css'))).toBe(true);
  const log = Bun.spawnSync(['git', 'log', '--format=%s', '-1'], {
    cwd: workdir,
  });
  expect(log.stdout.toString().trim()).toBe('initial: accent app');
});

test('helper is registered', () => {
  expect(REGISTRY['scaffold_ui_accent_app']).toBeDefined();
});
