const { test } = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greet with normal name', () => {
  const result = greet('Alice');
  assert.strictEqual(result, 'Hello, Alice!');
});

test('greet with empty string defaults to World', () => {
  const result = greet('');
  assert.strictEqual(result, 'Hello, World!');
});

test('greet with whitespace-only defaults to World', () => {
  const result = greet('   ');
  assert.strictEqual(result, 'Hello, World!');
});

test('greet with null defaults to World', () => {
  const result = greet(null);
  assert.strictEqual(result, 'Hello, World!');
});

test('greet with undefined defaults to World', () => {
  const result = greet(undefined);
  assert.strictEqual(result, 'Hello, World!');
});

test('greet with custom greeting', () => {
  const result = greet('Bob', { greeting: 'Hi' });
  assert.strictEqual(result, 'Hi, Bob!');
});

test('greet with custom punctuation', () => {
  const result = greet('Charlie', { punctuation: '.' });
  assert.strictEqual(result, 'Hello, Charlie.');
});

test('greet with custom greeting and punctuation', () => {
  const result = greet('Ada', { greeting: 'Hi', punctuation: '.' });
  assert.strictEqual(result, 'Hi, Ada.');
});

test('greet trims whitespace from name', () => {
  const result = greet('  David  ');
  assert.strictEqual(result, 'Hello, David!');
});

test('greet with empty string and custom options', () => {
  const result = greet('', { greeting: 'Hey', punctuation: '?' });
  assert.strictEqual(result, 'Hey, World?');
});

test('greet coerces a non-string name', () => {
  const result = greet(42);
  assert.strictEqual(result, 'Hello, 42!');
});

test('greet with null greeting uses the default', () => {
  const result = greet('Bob', { greeting: null });
  assert.strictEqual(result, 'Hello, Bob!');
});

test('greet with null punctuation uses the default', () => {
  const result = greet('Bob', { punctuation: null });
  assert.strictEqual(result, 'Hello, Bob!');
});

test('greet with null options uses the defaults', () => {
  const result = greet('Bob', null);
  assert.strictEqual(result, 'Hello, Bob!');
});
