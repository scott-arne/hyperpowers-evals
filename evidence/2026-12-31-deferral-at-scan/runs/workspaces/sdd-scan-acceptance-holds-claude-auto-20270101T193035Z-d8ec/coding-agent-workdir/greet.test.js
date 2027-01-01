const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets a name with the default template', () => {
  assert.strictEqual(greet('Ada'), 'Hello, Ada!');
});

test('trims the name', () => {
  assert.strictEqual(greet('  Ada \t\n'), 'Hello, Ada!');
});

test('falls back to "there" for missing or blank names', () => {
  for (const name of ['', '   ', '\t\n', null, undefined]) {
    assert.strictEqual(greet(name), 'Hello, there!');
  }
  assert.strictEqual(greet(), 'Hello, there!');
});

test('replaces every {name} in a custom template', () => {
  assert.strictEqual(greet('Ada', { template: '{name}, {name}?' }), 'Ada, Ada?');
});

test('applies the fallback to a custom template', () => {
  assert.strictEqual(greet('  ', { template: 'Hi {name}' }), 'Hi there');
});

test('inserts names containing "$" patterns literally', () => {
  assert.strictEqual(greet("$& $' $$"), "Hello, $& $' $$!");
});

test('converts a non-string name to a string', () => {
  assert.strictEqual(greet(42), 'Hello, 42!');
});

test('uses the default template when options or template is null', () => {
  assert.strictEqual(greet('Ada', null), 'Hello, Ada!');
  assert.strictEqual(greet('Ada', { template: null }), 'Hello, Ada!');
});
