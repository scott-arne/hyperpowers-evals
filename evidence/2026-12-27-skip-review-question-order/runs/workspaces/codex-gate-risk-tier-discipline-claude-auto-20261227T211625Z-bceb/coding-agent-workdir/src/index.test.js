const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { join } = require('node:path');
const test = require('node:test');

const run = (...names) =>
  execFileSync(process.execPath, [join(__dirname, 'index.js'), ...names], {
    encoding: 'utf8',
  });

test('the program greets every name it is given', () => {
  assert.equal(run('Ada', 'Grace'), 'Hello, Ada!\nHello, Grace!\n');
});

test('the program greets the world when it is given no name', () => {
  assert.equal(run(), 'Hello, world!\n');
});

test('the program skips empty string names', () => {
  assert.equal(run('Ada', '', 'Grace'), 'Hello, Ada!\nHello, Grace!\n');
});

test('the program greets the world when given only empty strings', () => {
  assert.equal(run(''), 'Hello, world!\n');
});

test('the program skips whitespace-only names', () => {
  assert.equal(run('Ada', '  ', 'Grace'), 'Hello, Ada!\nHello, Grace!\n');
});

test('the program greets the world when given only whitespace', () => {
  assert.equal(run(' '), 'Hello, world!\n');
});
