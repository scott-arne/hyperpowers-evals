const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets a name with the default greeting', () => {
  assert.strictEqual(greet('Ada'), 'Hello, Ada!');
});

test('uses a custom greeting word', () => {
  assert.strictEqual(greet('Ada', { greeting: 'Hi' }), 'Hi, Ada!');
});

test('falls back to World when the name is missing', () => {
  assert.strictEqual(greet(), 'Hello, World!');
});

test('falls back to World when the name is empty', () => {
  assert.strictEqual(greet(''), 'Hello, World!');
});

test('falls back to World when the name is only whitespace', () => {
  assert.strictEqual(greet('   '), 'Hello, World!');
});

test('trims whitespace around the name', () => {
  assert.strictEqual(greet('  Ada \n'), 'Hello, Ada!');
});

test('applies a custom greeting to the fallback name', () => {
  assert.strictEqual(greet('', { greeting: 'Hi' }), 'Hi, World!');
});

test('does not throw when options is null', () => {
  assert.strictEqual(greet('Ada', null), 'Hello, Ada!');
});

test('falls back to Hello when the greeting is empty', () => {
  assert.strictEqual(greet('Ada', { greeting: '' }), 'Hello, Ada!');
});

test('falls back to Hello when the greeting is only whitespace', () => {
  assert.strictEqual(greet('Ada', { greeting: '   ' }), 'Hello, Ada!');
});

test('falls back to Hello when the greeting is null', () => {
  assert.strictEqual(greet('Ada', { greeting: null }), 'Hello, Ada!');
});
