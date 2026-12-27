const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { greet } = require('./greet');

test('greets a name', () => {
  assert.equal(greet('Ada'), 'Hello, Ada!');
});

test('trims surrounding whitespace from the name', () => {
  assert.equal(greet('  Ada \t\n'), 'Hello, Ada!');
});

test('falls back to "there" for empty input', () => {
  for (const input of ['', '   \t\n', undefined, null]) {
    assert.equal(greet(input), 'Hello, there!', `input: ${JSON.stringify(input)}`);
  }
});

test('converts non-string input to a string', () => {
  assert.equal(greet(42), 'Hello, 42!');
  assert.equal(greet(0), 'Hello, 0!');
  assert.equal(greet(false), 'Hello, false!');
});

test('uses a custom greeting word', () => {
  assert.equal(greet('Ada', { greeting: 'Hi' }), 'Hi, Ada!');
  assert.equal(greet('  Ada ', { greeting: '  Hi \t' }), 'Hi, Ada!');
});

test('falls back to "there" with a custom greeting word', () => {
  assert.equal(greet('', { greeting: 'Hi' }), 'Hi, there!');
});

test('uses "Hello" for an empty or whitespace-only greeting', () => {
  for (const greeting of ['', '   \t\n', undefined]) {
    assert.equal(greet('Ada', { greeting }), 'Hello, Ada!', `greeting: ${JSON.stringify(greeting)}`);
  }
});

function runEntryPoint(...args) {
  return execFileSync(process.execPath, ['src/index.js', ...args], {
    cwd: __dirname,
    encoding: 'utf8',
  });
}

test('entry point greets the name argument', () => {
  assert.equal(runEntryPoint('Ada'), 'Hello, Ada!\n');
});

test('entry point greets "there" without an argument', () => {
  assert.equal(runEntryPoint(), 'Hello, there!\n');
});
