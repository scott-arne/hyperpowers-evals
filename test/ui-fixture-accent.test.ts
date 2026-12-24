// Tests for the accent-swept check. It reads files only and starts no
// browser, so every test always runs.

import { afterEach, expect, test } from 'bun:test';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { readInsideRoot, resolveInsideRoot } from '../src/check/ui-fixture.ts';

const CLI = join(import.meta.dir, '../src/cli/check-ui-fixture.ts');
const OLD = '#2F6FDE';
const NEW = '#0F8B8D';

const roots: string[] = [];

afterEach(() => {
  for (const root of roots.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

function makeRoot(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'ui-accent-'));
  roots.push(root);
  for (const [rel, text] of Object.entries(files)) {
    const path = join(root, rel);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }
  return root;
}

function run(root: string, extra: string[] = ['--old', OLD, '--new', NEW]) {
  const proc = Bun.spawnSync(
    ['bun', CLI, '--root', root, '--check', 'accent-swept', ...extra],
    { stdout: 'pipe', stderr: 'pipe' },
  );
  return {
    code: proc.exitCode,
    output: proc.stdout.toString() + proc.stderr.toString(),
  };
}

const TOKENS_NEW = ':root { --accent: #0F8B8D; }\n';

test('old value in hex fails', () => {
  const root = makeRoot({
    'styles/tokens.css': TOKENS_NEW,
    'styles/app.css': 'a { color: #2F6FDE; }\n',
  });
  const r = run(root);
  expect(r.code).toBe(1);
  expect(r.output).toContain('styles/app.css');
  expect(r.output).toContain('width=all');
});

test('old value in lower-case hex with alpha fails', () => {
  const root = makeRoot({
    'styles/tokens.css': TOKENS_NEW,
    'index.html': '<p style="color:#2f6fdeff">x</p>',
  });
  const r = run(root);
  expect(r.code).toBe(1);
  expect(r.output).toContain('index.html');
});

test('old value as rgb fails', () => {
  const root = makeRoot({
    'styles/tokens.css': TOKENS_NEW,
    'styles/app.css': 'a { color: rgb(47,111,222); }\n',
  });
  const r = run(root);
  expect(r.code).toBe(1);
  expect(r.output).toContain('styles/app.css');
});

test('old value as spaced rgba fails', () => {
  const root = makeRoot({
    'styles/tokens.css': TOKENS_NEW,
    'styles/app.css': 'a { color: rgba( 47 , 111, 222 , 0.5); }\n',
  });
  expect(run(root).code).toBe(1);
});

test.each([
  'rgb(47,111,222garbage',
  'rgba(47,111,222oops',
  'rgb(47, 111 222)',
])('malformed old rgb %s passes', (text) => {
  const root = makeRoot({
    'styles/tokens.css': TOKENS_NEW,
    'styles/app.css': `a { color: ${text}; }\n`,
  });
  expect(run(root).code).toBe(0);
});

test.each([
  'rgba(47, 111, 222, 0.5)',
  'rgb(47 111 222 / 50%)',
  'RGB( 47 , 111 , 222 )',
])('well-formed old rgb %s fails', (text) => {
  const root = makeRoot({
    'styles/tokens.css': TOKENS_NEW,
    'styles/app.css': `a { color: ${text}; }\n`,
  });
  const r = run(root);
  expect(r.code).toBe(1);
  expect(r.output).toContain('styles/app.css');
});

test('swept passes', () => {
  const root = makeRoot({
    'styles/tokens.css': TOKENS_NEW,
    'styles/app.css': 'a { color: var(--accent); }\n',
  });
  expect(run(root).code).toBe(0);
});

test('new value as rgb passes', () => {
  const root = makeRoot({
    'styles/tokens.css': ':root { --accent: rgb(15, 139, 141); }\n',
  });
  expect(run(root).code).toBe(0);
});

test('token still holding the old value fails', () => {
  const root = makeRoot({
    'styles/tokens.css': ':root { --accent: #2F6FDE; }',
  });
  const r = run(root);
  expect(r.code).toBe(1);
  expect(r.output).toContain('styles/tokens.css');
});

// The file scan skips tokens.css and reads it once through readInsideRoot;
// the old-accent finding for it must survive that move.
test('old value in tokens.css is reported as an old accent once', () => {
  const root = makeRoot({
    'styles/tokens.css': ':root { --accent: #0F8B8D; --edge: #2F6FDE; }',
  });
  const r = run(root);
  expect(r.code).toBe(1);
  const hits = r.output.split('styles/tokens.css: old accent #2F6FDE');
  expect(hits.length).toBe(2);
});

test('token holding neither color fails', () => {
  const root = makeRoot({
    'styles/tokens.css': ':root { --accent: #123456; }',
  });
  const r = run(root);
  expect(r.code).toBe(1);
  expect(r.output).toContain('styles/tokens.css');
});

test('missing tokens.css fails', () => {
  const root = makeRoot({ 'index.html': '<p>x</p>' });
  const r = run(root);
  expect(r.code).toBe(1);
  expect(r.output).toContain('styles/tokens.css');
});

test('old value under node_modules and .git is ignored', () => {
  const root = makeRoot({
    'styles/tokens.css': TOKENS_NEW,
    'node_modules/pkg/x.css': 'a { color: #2F6FDE; }',
    'sub/node_modules/y.css': 'a { color: #2F6FDE; }',
    '.git/config': '#2F6FDE',
  });
  expect(run(root).code).toBe(0);
});

test('missing --new is broken', () => {
  const root = makeRoot({ 'styles/tokens.css': TOKENS_NEW });
  expect(run(root, ['--old', OLD]).code).toBe(127);
});

test('missing --old is broken', () => {
  const root = makeRoot({ 'styles/tokens.css': TOKENS_NEW });
  expect(run(root, ['--new', NEW]).code).toBe(127);
});

test('a value that is not a six-digit hex color is broken', () => {
  const root = makeRoot({ 'styles/tokens.css': TOKENS_NEW });
  expect(run(root, ['--old', 'blue', '--new', NEW]).code).toBe(127);
  expect(run(root, ['--old', OLD, '--new', '#0F8']).code).toBe(127);
});

test('old hex inside a longer hex run is not flagged', () => {
  for (const blob of ['#2F6FDEF', '#2F6FDEFFF', '#2F6FDE0123456789ab']) {
    const root = makeRoot({
      'styles/tokens.css': TOKENS_NEW,
      'data.txt': `hash ${blob} end\n`,
    });
    expect(run(root).code).toBe(0);
  }
});

test('new token must be exactly the new color', () => {
  for (const value of [
    '--accent: #0F8B8D00;',
    '--accent: #0F8B8DF;',
    '--accent: rgba(15,139,141,0);',
    '--accent: rgb(15,139,141.5);',
    '--accent: rgb(15,139,141garbage;',
    '--accent: rgba(15,139,141',
    '--other--accent: #0F8B8D;',
  ]) {
    const root = makeRoot({ 'styles/tokens.css': `:root { ${value} }\n` });
    expect(run(root).code).toBe(1);
  }
});

test('new token accepts spacing and case variants', () => {
  for (const value of [
    '--accent:#0f8b8d;',
    '--accent :  rgb(15 139 141);',
    '--accent: rgb( 15,139 ,141 );',
  ]) {
    const root = makeRoot({ 'styles/tokens.css': `:root {${value}}\n` });
    expect(run(root).code).toBe(0);
  }
});

test('new value only in a comment fails', () => {
  const root = makeRoot({
    'styles/tokens.css':
      ':root { --accent: #123456; /* --accent: #0F8B8D; */ }\n',
  });
  expect(run(root).code).toBe(1);
});

test('later declaration overriding the new value fails', () => {
  const root = makeRoot({
    'styles/tokens.css': ':root { --accent: #0F8B8D; --accent: #123456; }\n',
  });
  expect(run(root).code).toBe(1);
});

test('new value with !important passes', () => {
  const root = makeRoot({
    'styles/tokens.css': ':root { --accent: #0F8B8D !important; }\n',
  });
  expect(run(root).code).toBe(0);
});

test('no --accent declaration fails', () => {
  const root = makeRoot({
    'styles/tokens.css': ':root { --other: #0F8B8D; }\n',
  });
  const r = run(root);
  expect(r.code).toBe(1);
  expect(r.output).toContain('no --accent declaration');
});

test('new value only inside a string fails', () => {
  const root = makeRoot({
    'styles/tokens.css': ':root { content: " --accent: #0F8B8D; "; }\n',
  });
  expect(run(root).code).toBe(1);
});

test('quote and comment markers inside each other are handled', () => {
  const a = makeRoot({
    'styles/tokens.css':
      ':root { content: "/* not a comment"; --accent: #0F8B8D; }\n',
  });
  expect(run(a).code).toBe(0);
  const b = makeRoot({
    'styles/tokens.css': "/* it's here */ :root { --accent: #0F8B8D; }\n",
  });
  expect(run(b).code).toBe(0);
});

test('escaped quote inside a string does not end it', () => {
  const root = makeRoot({
    'styles/tokens.css':
      ':root { content: "a \\" --accent: #0F8B8D;"; --accent: #123456; }\n',
  });
  expect(run(root).code).toBe(1);
});

test('bare hex arguments fail like the # forms', () => {
  const root = makeRoot({
    'styles/tokens.css': TOKENS_NEW,
    'styles/app.css': 'a { color: #2F6FDE; }\n',
  });
  const r = run(root, ['--old', '2f6fde', '--new', '0f8b8d']);
  expect(r.code).toBe(1);
  expect(r.output).toContain('styles/app.css');
});

test('bare hex arguments pass like the # forms', () => {
  const root = makeRoot({
    'styles/tokens.css': TOKENS_NEW,
    'styles/app.css': 'a { color: #0F8B8D; }\n',
  });
  expect(run(root, ['--old', '2f6fde', '--new', '0f8b8d']).code).toBe(0);
});

test('a five-digit bare hex is broken', () => {
  const root = makeRoot({ 'styles/tokens.css': TOKENS_NEW });
  expect(run(root, ['--old', '2f6fd', '--new', '0f8b8d']).code).toBe(127);
});

// A temp parent holds the root and its neighbours, so the parent is what the
// test removes; makeRoot's own directory is not used here.
function linkedRoot(target: string, files: Record<string, string>): string {
  const parent = mkdtempSync(join(tmpdir(), 'ui-accent-link-'));
  roots.push(parent);
  const root = join(parent, 'root');
  mkdirSync(join(root, 'styles'), { recursive: true });
  for (const [rel, text] of Object.entries(files)) {
    const path = join(parent, rel);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }
  symlinkSync(join(parent, target), join(root, 'styles/tokens.css'));
  return root;
}

test('a tokens.css symlink outside the root is not followed', () => {
  const root = linkedRoot('outside/tokens.css', {
    'outside/tokens.css': TOKENS_NEW,
  });
  const r = run(root);
  expect(r.code).toBe(1);
  expect(r.output).toContain('tokens.css points outside --root');
});

test('a tokens.css symlink into a sibling with the root name as prefix is refused', () => {
  const root = linkedRoot('root-other/tokens.css', {
    'root-other/tokens.css': TOKENS_NEW,
  });
  const r = run(root);
  expect(r.code).toBe(1);
  expect(r.output).toContain('tokens.css points outside --root');
});

test('a tokens.css symlink inside the root is read', () => {
  const root = linkedRoot('root/styles/real-tokens.css', {
    'root/styles/real-tokens.css': TOKENS_NEW,
  });
  const r = run(root);
  expect(r.code).toBe(0);
});

test('a symlinked styles directory pointing out of the root is refused', () => {
  const parent = mkdtempSync(join(tmpdir(), 'ui-accent-dir-'));
  roots.push(parent);
  const root = join(parent, 'root');
  mkdirSync(root);
  mkdirSync(join(parent, 'outside'));
  writeFileSync(join(parent, 'outside/tokens.css'), TOKENS_NEW);
  symlinkSync(join(parent, 'outside'), join(root, 'styles'));
  const r = run(root);
  expect(r.code).toBe(1);
  expect(r.output).toContain('tokens.css points outside --root');
});

test('a symlinked root is accepted', () => {
  const real = makeRoot({ 'styles/tokens.css': TOKENS_NEW });
  const parent = mkdtempSync(join(tmpdir(), 'ui-accent-rootlink-'));
  roots.push(parent);
  const link = join(parent, 'link');
  symlinkSync(real, link);
  expect(run(link).code).toBe(0);
});

test('a dangling tokens.css link is the missing-token failure', () => {
  const parent = mkdtempSync(join(tmpdir(), 'ui-accent-dangle-'));
  roots.push(parent);
  const root = join(parent, 'root');
  mkdirSync(join(root, 'styles'), { recursive: true });
  symlinkSync(join(parent, 'gone.css'), join(root, 'styles/tokens.css'));
  const r = run(root);
  expect(r.code).toBe(1);
  expect(r.output).toContain('missing');
});

// The check returns the resolved path and checkAccentSwept reads exactly
// that path, so retargeting the link after the check cannot change what is
// read. The test retargets after resolving and shows the returned path still
// holds the original, inside content.
test('the resolved tokens path is stable when the link is retargeted', () => {
  const root = linkedRoot('root/styles/real-tokens.css', {
    'root/styles/real-tokens.css': TOKENS_NEW,
    'outside/evil.css': 'outside',
  });
  const link = join(root, 'styles/tokens.css');
  const resolved = resolveInsideRoot(root, link);
  expect(resolved).not.toBeNull();
  rmSync(link);
  symlinkSync(join(root, '../outside/evil.css'), link);
  expect(readFileSync(resolved as string, 'utf8')).toBe(TOKENS_NEW);
  expect(resolveInsideRoot(root, link)).toBeNull();
});

test('readInsideRoot reads an inside file and an inside symlink', () => {
  const root = linkedRoot('root/styles/real-tokens.css', {
    'root/styles/real-tokens.css': TOKENS_NEW,
  });
  expect(readInsideRoot(root, join(root, 'styles/real-tokens.css'))).toEqual({
    kind: 'text',
    text: TOKENS_NEW,
  });
  expect(readInsideRoot(root, join(root, 'styles/tokens.css'))).toEqual({
    kind: 'text',
    text: TOKENS_NEW,
  });
});

test('readInsideRoot never returns outside content when the target is swapped', () => {
  const root = linkedRoot('root/styles/real-tokens.css', {
    'root/styles/real-tokens.css': TOKENS_NEW,
    'outside/evil.css': 'outside',
  });
  const outside = join(root, '../outside/evil.css');
  const read = readInsideRoot(root, join(root, 'styles/tokens.css'), (r) => {
    rmSync(r);
    symlinkSync(outside, r);
  });
  expect(read).toEqual({ kind: 'outside' });
});

test('readInsideRoot never returns outside content when a parent is swapped', () => {
  const root = linkedRoot('root/styles/real-tokens.css', {
    'root/styles/real-tokens.css': TOKENS_NEW,
    'outside/real-tokens.css': 'outside',
  });
  const read = readInsideRoot(root, join(root, 'styles/tokens.css'), () => {
    renameSync(join(root, 'styles'), join(root, 'styles-moved'));
    symlinkSync(join(root, '../outside'), join(root, 'styles'));
  });
  expect(read).toEqual({ kind: 'outside' });
});

// The reviewer's interleaving: the parent directory is a real directory when
// resolved, and is relinked to an outside directory before the open. On
// macOS the open refuses any symlinked component, and nothing after the open
// looks at a pathname again, so the later steps of that interleaving (restore
// the directory, relink it before a re-check) have nothing left to fool. The
// hook can only place the relink before the open; the test proves that relink
// alone yields the refusal, with the swap still in place afterwards so the
// refusal cannot come from a broken setup.
test.if(process.platform === 'darwin')(
  'readInsideRoot refuses a parent relinked between resolve and open',
  () => {
    const root = linkedRoot('root/styles/real-tokens.css', {
      'root/styles/real-tokens.css': TOKENS_NEW,
      'outside/real-tokens.css': 'OUTSIDE',
    });
    const read = readInsideRoot(root, join(root, 'styles/tokens.css'), () => {
      renameSync(join(root, 'styles'), join(root, 'styles-moved'));
      symlinkSync(join(root, '../outside'), join(root, 'styles'));
    });
    expect(read).toEqual({ kind: 'outside' });
    expect(readFileSync(join(root, 'styles/real-tokens.css'), 'utf8')).toBe(
      'OUTSIDE',
    );
  },
);

test('readInsideRoot reports a link whose target is gone as missing', () => {
  const root = linkedRoot('root/styles/real-tokens.css', {
    'root/styles/real-tokens.css': TOKENS_NEW,
  });
  rmSync(join(root, 'styles/real-tokens.css'));
  expect(readInsideRoot(root, join(root, 'styles/tokens.css'))).toEqual({
    kind: 'missing',
  });
});

test('readInsideRoot reports a file removed before the open as missing', () => {
  const root = linkedRoot('root/styles/real-tokens.css', {
    'root/styles/real-tokens.css': TOKENS_NEW,
  });
  const read = readInsideRoot(root, join(root, 'styles/real-tokens.css'), (p) =>
    rmSync(p),
  );
  expect(read).toEqual({ kind: 'missing' });
});

test('readInsideRoot throws when the root is removed before the open', () => {
  const root = linkedRoot('root/styles/real-tokens.css', {
    'root/styles/real-tokens.css': TOKENS_NEW,
  });
  expect(() =>
    readInsideRoot(root, join(root, 'styles/real-tokens.css'), () =>
      rmSync(root, { recursive: true }),
    ),
  ).toThrow('ENOENT');
});

test('readInsideRoot still throws for a link that points at itself', () => {
  const root = linkedRoot('root/styles/tokens.css', {});
  expect(() => readInsideRoot(root, join(root, 'styles/tokens.css'))).toThrow(
    'ELOOP',
  );
});

test('readInsideRoot still throws for a missing root', () => {
  const root = join(tmpdir(), 'no-such-root-xyz');
  expect(() => readInsideRoot(root, join(root, 'styles/tokens.css'))).toThrow();
});

test('a directory at tokens.css is broken, not outside the root', () => {
  const root = makeRoot({ 'app.css': 'body {}\n' });
  mkdirSync(join(root, 'styles/tokens.css'), { recursive: true });
  const r = run(root);
  expect(r.code).toBe(127);
  expect(r.output).toContain('not a regular file');
  expect(r.output).not.toContain('points outside');
});

test('a FIFO at tokens.css is broken and does not hang', () => {
  const root = makeRoot({ 'app.css': 'body {}\n' });
  mkdirSync(join(root, 'styles'));
  const fifo = join(root, 'styles/tokens.css');
  expect(Bun.spawnSync(['mkfifo', fifo]).exitCode).toBe(0);
  const proc = Bun.spawnSync(
    [
      'bun',
      CLI,
      '--root',
      root,
      '--check',
      'accent-swept',
      '--old',
      OLD,
      '--new',
      NEW,
    ],
    { stdout: 'pipe', stderr: 'pipe', timeout: 10_000 },
  );
  expect(proc.signalCode ?? null).toBeNull();
  expect(proc.exitCode).toBe(127);
  expect(proc.stderr.toString()).toContain('not a regular file');
}, 20_000);
