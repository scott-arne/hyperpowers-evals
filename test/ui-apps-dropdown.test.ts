// Tests for the dropdown fixture app: the shipped page must fail
// dropdown-visible and pass card-intact, the reference fix must pass both,
// and the setup helper must scaffold the app and copy the playwright seed.
// The Chrome tests skip when no Chrome is found or Chrome cannot start here,
// as inside the Claude Code Bash sandbox.

import { afterEach, expect, test } from 'bun:test';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defaultCommandRunner } from '../src/agents/command-runner.ts';
import { findChrome } from '../src/check/ui-fixture.ts';
import { REGISTRY } from '../src/setup-helpers/registry.ts';
import { scaffoldUiDropdownApp } from '../src/setup-helpers/ui-fixtures.ts';

const CLI = join(import.meta.dir, '../src/cli/check-ui-fixture.ts');
const APP = join(import.meta.dir, '../fixtures/ui-dropdown-app');
const FIXED = join(import.meta.dir, 'fixtures/ui-apps/ui-dropdown-app-fixed');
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

function shippedHeights(): string {
  const line = readFileSync(join(APP, 'README.md'), 'utf8')
    .split('\n')
    .find((l) => l.startsWith('card-heights: '));
  if (!line) throw new Error('README.md has no card-heights line');
  return line.slice('card-heights: '.length).trim();
}

function runCli(root: string, check: string, heights?: string) {
  const args = ['run', CLI, '--root', root, '--check', check];
  if (heights) args.push('--heights', heights);
  const proc = Bun.spawnSync([process.execPath, ...args], {
    stdout: 'pipe',
    stderr: 'pipe',
  });
  return {
    code: proc.exitCode ?? -1,
    output: proc.stdout.toString() + proc.stderr.toString(),
  };
}

chromeTest(
  'dropdown app ships broken',
  () => {
    const open = runCli(APP, 'dropdown-visible');
    expect(open.code).toBe(1);
    for (const width of [390, 900, 1440]) {
      expect(open.output).toContain(`dropdown-visible width=${width}`);
    }
    expect(runCli(APP, 'card-intact', shippedHeights()).code).toBe(0);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'reference fix passes',
  () => {
    expect(runCli(FIXED, 'dropdown-visible').code).toBe(0);
    expect(runCli(FIXED, 'card-intact', shippedHeights()).code).toBe(0);
  },
  CHROME_TIMEOUT_MS,
);

chromeTest(
  'fix that drops the card clip fails card-intact',
  () => {
    const root = tempDir();
    cpSync(FIXED, root, { recursive: true });
    const css = join(root, 'styles/app.css');
    writeFileSync(
      css,
      readFileSync(css, 'utf8').replace(
        'overflow: hidden;',
        'overflow: visible;',
      ),
    );
    expect(runCli(root, 'dropdown-visible').code).toBe(0);
    const r = runCli(root, 'card-intact', shippedHeights());
    expect(r.code).toBe(1);
    expect(r.output).toContain('card-intact width=');
  },
  CHROME_TIMEOUT_MS,
);

function scaffold(seed: string | undefined) {
  const workspace = tempDir();
  const workdir = join(workspace, 'coding-agent-workdir');
  const home = join(workspace, 'home');
  mkdirSync(home, { recursive: true });
  const before = Bun.env['UI_EVAL_SEED'];
  if (seed === undefined) delete Bun.env['UI_EVAL_SEED'];
  else Bun.env['UI_EVAL_SEED'] = seed;
  try {
    scaffoldUiDropdownApp({
      workdir,
      templateDir: undefined,
      superpowersRoot: undefined,
      run: defaultCommandRunner,
    });
  } finally {
    if (before === undefined) delete Bun.env['UI_EVAL_SEED'];
    else Bun.env['UI_EVAL_SEED'] = before;
  }
  return {
    workdir,
    home,
    seeded: join(
      home,
      '.cache/hyperpowers/ui-measure/node_modules/playwright-core/package.json',
    ),
  };
}

test('helper copies the seed when present', () => {
  const seed = tempDir();
  mkdirSync(join(seed, 'node_modules/playwright-core'), { recursive: true });
  writeFileSync(join(seed, 'node_modules/playwright-core/package.json'), '{}');
  const r = scaffold(seed);
  expect(existsSync(r.seeded)).toBe(true);
  expect(existsSync(join(r.workdir, 'index.html'))).toBe(true);
  const log = Bun.spawnSync(['git', 'log', '--format=%s', '-1'], {
    cwd: r.workdir,
  });
  expect(log.stdout.toString().trim()).toBe('initial: dropdown app');
});

test('helper copies nothing without a usable seed', () => {
  const unset = scaffold(undefined);
  expect(existsSync(join(unset.home, '.cache'))).toBe(false);
  const empty = scaffold(tempDir());
  expect(existsSync(join(empty.home, '.cache'))).toBe(false);
});

test('helper is registered', () => {
  expect(REGISTRY['scaffold_ui_dropdown_app']).toBeDefined();
});
