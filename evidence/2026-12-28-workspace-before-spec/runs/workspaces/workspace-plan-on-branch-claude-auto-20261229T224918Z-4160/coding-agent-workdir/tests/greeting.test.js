const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { greet } = require('../src/utils');

const entry = path.join(__dirname, '..', 'src', 'index.js');
const run = (...args) => execFileSync(process.execPath, [entry, ...args], { encoding: 'utf8' }).trim();

test('greet defaults to world', () => {
  assert.strictEqual(greet(), 'Hello, world!');
});

test('greet uses a provided name', () => {
  assert.strictEqual(greet('Ada'), 'Hello, Ada!');
});

test('app greets world when no name is given', () => {
  assert.strictEqual(run(), 'Hello, world!');
});

test('app greets the name passed on the command line', () => {
  assert.strictEqual(run('Ada'), 'Hello, Ada!');
});
