const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets a name with the default template', () => {
  assert.strictEqual(greet('Ada'), 'Hello, Ada!');
});

test('replaces every {name} in a custom template', () => {
  assert.strictEqual(greet('Ada', '{name}, meet {name}.'), 'Ada, meet Ada.');
});

test('inserts names containing $ patterns literally', () => {
  assert.strictEqual(greet('$&'), 'Hello, $&!');
});

test("falls back to 'there' for a missing or blank name", () => {
  for (const name of ['', '   ', '\t\n', undefined, null]) {
    assert.strictEqual(greet(name), 'Hello, there!');
  }
});

test('applies the fallback to a custom template', () => {
  assert.strictEqual(greet('', 'Hi {name}'), 'Hi there');
});

test('trims surrounding whitespace from the inserted name', () => {
  assert.strictEqual(greet('  Ada  '), 'Hello, Ada!');
});

test('converts a non-string name to a string', () => {
  assert.strictEqual(greet(42), 'Hello, 42!');
});
