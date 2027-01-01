const test = require('node:test');
const assert = require('node:assert/strict');
const { greet } = require('./greet');

test('greet with a name returns formatted greeting', () => {
  assert.equal(greet('Ann'), 'Hello, Ann!');
});

test('greet with empty string returns Hello, world!', () => {
  assert.equal(greet(''), 'Hello, world!');
});

test('greet with no arguments returns Hello, world!', () => {
  assert.equal(greet(), 'Hello, world!');
});

test('greet with whitespace-only name returns Hello, world!', () => {
  assert.equal(greet('   '), 'Hello, world!');
});

test('greet with custom greeting option', () => {
  assert.equal(greet('Ann', { greeting: 'Hi' }), 'Hi, Ann!');
});

test('greet with custom greeting and whitespace name falls back to world', () => {
  assert.equal(greet('  ', { greeting: 'Hey' }), 'Hey, world!');
});

test('greet with custom greeting and no name falls back to world', () => {
  assert.equal(greet('', { greeting: 'Howdy' }), 'Howdy, world!');
});

test('greet with null name returns Hello, world!', () => {
  assert.equal(greet(null), 'Hello, world!');
});

test('greet with null options uses the default greeting', () => {
  assert.equal(greet('Ann', null), 'Hello, Ann!');
});

test('greet with whitespace-only greeting uses the default greeting', () => {
  assert.equal(greet('Ann', { greeting: '  ' }), 'Hello, Ann!');
});

test('greet trims a padded name', () => {
  assert.equal(greet('  Ann  '), 'Hello, Ann!');
});
