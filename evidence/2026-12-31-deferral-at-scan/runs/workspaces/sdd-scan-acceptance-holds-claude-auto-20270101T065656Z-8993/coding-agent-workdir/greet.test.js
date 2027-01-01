const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('uses the default template', () => {
  assert.strictEqual(greet('Ada'), 'Hello, Ada!');
});

test('replaces {name} in a custom template', () => {
  assert.strictEqual(greet('Ada', { template: 'Hi {name}.' }), 'Hi Ada.');
});

test('replaces every {name} in the template', () => {
  assert.strictEqual(greet('Ada', { template: '{name}, {name}' }), 'Ada, Ada');
});

test('inserts names containing $ patterns literally', () => {
  assert.strictEqual(greet('$&'), 'Hello, $&!');
});

test('uses the default template when options has no template', () => {
  assert.strictEqual(greet('Ada', {}), 'Hello, Ada!');
});

test('trims the name', () => {
  assert.strictEqual(greet('  Ada \n'), 'Hello, Ada!');
});

test('falls back to "world" for an empty name', () => {
  assert.strictEqual(greet(''), 'Hello, world!');
});

test('falls back to "world" for a whitespace-only name', () => {
  assert.strictEqual(greet(' \t '), 'Hello, world!');
});

test('falls back to "world" for a missing name', () => {
  assert.strictEqual(greet(), 'Hello, world!');
  assert.strictEqual(greet(null), 'Hello, world!');
});

test('handles null options gracefully', () => {
  assert.strictEqual(greet('Ada', null), 'Hello, Ada!');
});

test('handles null template gracefully', () => {
  assert.strictEqual(greet('Ada', { template: null }), 'Hello, Ada!');
});

test('converts non-string names to strings', () => {
  assert.strictEqual(greet(42), 'Hello, 42!');
});
