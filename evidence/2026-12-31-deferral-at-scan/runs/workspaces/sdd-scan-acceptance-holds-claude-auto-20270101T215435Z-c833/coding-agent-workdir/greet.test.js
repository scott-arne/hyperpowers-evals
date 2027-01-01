const test = require('node:test');
const assert = require('node:assert');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { greet } = require('./greet');

test('uses the default template', () => {
  assert.strictEqual(greet('Ada'), 'Hello, Ada!');
});

test('replaces every {name} in a custom template', () => {
  assert.strictEqual(
    greet('Ada', { template: '{name}, meet {name}.' }),
    'Ada, meet Ada.'
  );
});

test('falls back to World for an empty or missing name', () => {
  for (const name of ['', '   ', undefined, null]) {
    assert.strictEqual(greet(name), 'Hello, World!', JSON.stringify(name));
  }
});

test('applies the World fallback to a custom template', () => {
  assert.strictEqual(greet('', { template: 'Hi {name}' }), 'Hi World');
});

test('does not trim a non-empty name', () => {
  assert.strictEqual(greet('  Ada  '), 'Hello,   Ada  !');
});

test('inserts names containing $ patterns literally', () => {
  assert.strictEqual(greet("$& $' $$"), "Hello, $& $' $$!");
});

test('converts a non-string name with String()', () => {
  assert.strictEqual(greet(42), 'Hello, 42!');
  assert.strictEqual(greet(0), 'Hello, 0!');
  assert.strictEqual(greet(['a']), 'Hello, a!');
});

test('uses the default template for null options or a null template', () => {
  assert.strictEqual(greet('Ada', null), 'Hello, Ada!');
  assert.strictEqual(greet('Ada', { template: null }), 'Hello, Ada!');
});

test('src/index.js prints the default greeting', () => {
  const script = path.join(__dirname, 'src', 'index.js');
  const output = execFileSync(process.execPath, [script], { encoding: 'utf8' });
  assert.strictEqual(output, 'Hello, world!\n');
});
