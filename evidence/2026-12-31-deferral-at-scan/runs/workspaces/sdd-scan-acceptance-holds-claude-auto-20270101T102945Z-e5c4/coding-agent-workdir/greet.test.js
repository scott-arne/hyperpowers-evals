const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('uses the default template', () => {
  assert.strictEqual(greet('Ada'), 'Hello, Ada!');
});

test('trims the name', () => {
  assert.strictEqual(greet('  Ada \n'), 'Hello, Ada!');
});

test('replaces every {name} in a custom template', () => {
  assert.strictEqual(
    greet('Ada', { template: '{name}, meet {name}.' }),
    'Ada, meet Ada.'
  );
});

test('inserts names containing $ literally', () => {
  assert.strictEqual(greet('$&'), 'Hello, $&!');
});

test("falls back to 'there' for empty input", () => {
  for (const input of ['', '   ', undefined, null]) {
    assert.strictEqual(greet(input), 'Hello, there!');
  }
});

test('applies the fallback to a custom template', () => {
  assert.strictEqual(greet(' ', { template: 'Hi {name}' }), 'Hi there');
});

test('handles null options gracefully', () => {
  assert.strictEqual(greet('Ada', null), 'Hello, Ada!');
});

test('coerces non-string names to strings', () => {
  assert.strictEqual(greet(42), 'Hello, 42!');
});
