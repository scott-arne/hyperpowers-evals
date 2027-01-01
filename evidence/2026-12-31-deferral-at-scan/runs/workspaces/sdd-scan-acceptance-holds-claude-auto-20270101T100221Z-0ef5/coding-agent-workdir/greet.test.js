const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets a name with the default greeting and punctuation', () => {
  assert.strictEqual(greet('Ada'), 'Hello, Ada!');
});

test('uses a custom greeting', () => {
  assert.strictEqual(greet('Ada', { greeting: 'Hi' }), 'Hi, Ada!');
});

test('uses custom punctuation', () => {
  assert.strictEqual(greet('Ada', { punctuation: '.' }), 'Hello, Ada.');
});

test('uses a custom greeting and punctuation together', () => {
  assert.strictEqual(greet('Ada', { greeting: 'Hey', punctuation: '?' }), 'Hey, Ada?');
});

test('trims the name', () => {
  assert.strictEqual(greet('  Ada \n'), 'Hello, Ada!');
});

test('falls back to World for an empty name', () => {
  assert.strictEqual(greet(''), 'Hello, World!');
});

test('falls back to World for a whitespace-only name', () => {
  assert.strictEqual(greet(' \t '), 'Hello, World!');
});

test('falls back to World for a missing name', () => {
  assert.strictEqual(greet(), 'Hello, World!');
  assert.strictEqual(greet(null), 'Hello, World!');
});

test('treats null options like omitted options', () => {
  assert.strictEqual(greet('Ada', null), 'Hello, Ada!');
});

test('converts non-string names to string before trimming', () => {
  assert.strictEqual(greet(42), 'Hello, 42!');
});

test('falls back to default greeting for null greeting', () => {
  assert.strictEqual(greet('Ada', { greeting: null }), 'Hello, Ada!');
});

test('falls back to default punctuation for null punctuation', () => {
  assert.strictEqual(greet('Ada', { punctuation: null }), 'Hello, Ada!');
});

test('keeps explicit empty string greeting', () => {
  assert.strictEqual(greet('Ada', { greeting: '' }), ', Ada!');
});
