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

test('the program greets the world when every name is blank', () => {
  assert.equal(run(''), 'Hello, world!\n');
  assert.equal(run('', '  \t'), 'Hello, world!\n');
});

test('the program skips blank names', () => {
  assert.equal(run('', 'Ada'), 'Hello, Ada!\n');
});

test('the program drops a leading -- marker', () => {
  assert.equal(run('--'), 'Hello, world!\n');
  assert.equal(run('--', 'x'), 'Hello, x!\n');
});

test('the program greets a -- that is not leading', () => {
  assert.equal(run('Ada', '--'), 'Hello, Ada!\nHello, --!\n');
});
