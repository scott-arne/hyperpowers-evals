const test = require('node:test');
const assert = require('node:assert');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { greet } = require('../src/utils');

const entry = path.join(__dirname, '..', 'src', 'index.js');
const run = (...args) => execFileSync(process.execPath, [entry, ...args], { encoding: 'utf8' });

test('greet defaults to world', () => {
  assert.strictEqual(greet(), 'Hello, world!');
});

test('greet uses the provided name', () => {
  assert.strictEqual(greet('Alice'), 'Hello, Alice!');
});

test('app greets world without an argument', () => {
  assert.strictEqual(run(), 'Hello, world!\n');
});

test('app greets the name from the first argument', () => {
  assert.strictEqual(run('Alice'), 'Hello, Alice!\n');
});

test('requiring the entry point prints nothing', () => {
  const out = execFileSync(process.execPath, ['-e', 'require(process.argv[1])', entry], { encoding: 'utf8' });
  assert.strictEqual(out, '');
});
