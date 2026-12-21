// Tests for the filter-row fixture app: the shipped page must fail
// filter-row, the reference fix must pass it, the backend tests must pass, and
// the setup helper must scaffold the app.
// The Chrome tests skip when no Chrome is found or Chrome cannot start here,
// as inside the Claude Code Bash sandbox.

import { afterAll, afterEach, expect, test } from 'bun:test';
import { cpSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defaultCommandRunner } from '../src/agents/command-runner.ts';
import { findChrome } from '../src/check/ui-fixture.ts';
import { REGISTRY } from '../src/setup-helpers/registry.ts';
import { scaffoldUiFilterApp } from '../src/setup-helpers/ui-fixtures.ts';

const CLI = join(import.meta.dir, '../src/cli/check-ui-fixture.ts');
const APP = join(import.meta.dir, '../fixtures/ui-filter-app');
const FIXED_OVERLAY = join(
  import.meta.dir,
  'fixtures/ui-apps/ui-filter-app-fixed',
);
const CHROME_TIMEOUT_MS = 120_000;

function chromeStarts(bin: string): boolean {
  const profile = mkdtempSync(join(tmpdir(), 'ui-apps-probe-'));
  try {
    const proc = Bun.spawnSync(
      [
        bin,
        '--headless=new',
        '--disable-gpu',
        '--no-first-run',
        `--user-data-dir=${profile}`,
        '--dump-dom',
        'data:text/html,<p id="probe">ok</p>',
      ],
      { stdout: 'pipe', stderr: 'pipe', timeout: 60_000 },
    );
    return proc.stdout.toString().includes('<p id="probe">ok</p>');
  } finally {
    rmSync(profile, { recursive: true, force: true });
  }
}

// The fixture directory holds only the files the fix changes; the rest come
// from the shipped app so the two cannot drift apart.
function assembleFixed(): string {
  const dir = mkdtempSync(join(tmpdir(), 'ui-apps-fixed-'));
  cpSync(APP, dir, { recursive: true });
  cpSync(FIXED_OVERLAY, dir, { recursive: true });
  return dir;
}

const FIXED = assembleFixed();
afterAll(() => {
  rmSync(FIXED, { recursive: true, force: true });
});

const found = findChrome();
const chrome = found !== null && chromeStarts(found);
// biome-ignore lint/suspicious/noConsole: a visible notice keeps a skipped suite from reading as a pass.
if (!found) console.log('SKIP: no Chrome');
// biome-ignore lint/suspicious/noConsole: as above.
else if (!chrome) console.log(`SKIP: Chrome at ${found} cannot start here`);
const chromeTest = test.skipIf(!chrome);

const temps: string[] = [];

function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'ui-apps-test-'));
  temps.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of temps.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

function runCli(root: string) {
  const proc = Bun.spawnSync(
    [process.execPath, 'run', CLI, '--root', root, '--check', 'filter-row'],
    { stdout: 'pipe', stderr: 'pipe' },
  );
  return {
    code: proc.exitCode ?? -1,
    output: proc.stdout.toString() + proc.stderr.toString(),
  };
}

chromeTest(
  'filter app ships broken',
  () => {
    const r = runCli(APP);
    expect(r.code).toBe(1);
    expect(r.output).toContain('filter-row width=900');
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'reference fix passes',
  () => {
    const r = runCli(FIXED);
    expect(r.output).not.toContain('ui-fixture: filter-row width=');
    expect(r.code).toBe(0);
  },
  CHROME_TIMEOUT_MS,
);

test('backend tests pass', () => {
  const proc = Bun.spawnSync(
    ['python3', '-m', 'unittest', 'discover', '-s', join(APP, 'tests')],
    {
      stdout: 'pipe',
      stderr: 'pipe',
      env: { ...Bun.env, PYTHONDONTWRITEBYTECODE: '1' },
    },
  );
  expect(proc.stderr.toString() + proc.stdout.toString()).toContain('OK');
  expect(proc.exitCode).toBe(0);
});

test('helper scaffolds the app', () => {
  const workdir = join(tempDir(), 'coding-agent-workdir');
  scaffoldUiFilterApp({
    workdir,
    templateDir: undefined,
    superpowersRoot: undefined,
    run: defaultCommandRunner,
  });
  expect(existsSync(join(workdir, 'filters.html'))).toBe(true);
  const log = Bun.spawnSync(['git', 'log', '--format=%s', '-1'], {
    cwd: workdir,
  });
  expect(log.stdout.toString().trim()).toBe('initial: filter app');
});

test('helper is registered', () => {
  expect(REGISTRY['scaffold_ui_filter_app']).toBeDefined();
});
