const test = require('node:test');
const assert = require('node:assert');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { greet } = require('../src/utils');

const entry = path.join(__dirname, '..', 'src', 'index.js');

test('greet defaults to world', () => {
  assert.strictEqual(greet(), 'Hello, world!');
});

test('greet uses a provided name', () => {
  assert.strictEqual(greet('Ada'), 'Hello, Ada!');
});

test('app prints the default greeting with no argument', () => {
  assert.strictEqual(execFileSync('node', [entry], { encoding: 'utf8' }), 'Hello, world!\n');
});

test('app greets the name passed on the command line', () => {
  assert.strictEqual(execFileSync('node', [entry, 'Ada'], { encoding: 'utf8' }), 'Hello, Ada!\n');
});
