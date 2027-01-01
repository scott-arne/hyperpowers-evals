const { test } = require('node:test');
const assert = require('node:assert/strict');
const { greet } = require('./greet');

test('greets the given name', () => {
  assert.equal(greet('Ana'), 'Hello, Ana!');
});

test('trims whitespace around the name', () => {
  assert.equal(greet('  Ana \t\n'), 'Hello, Ana!');
});

test('greets the world for an empty string', () => {
  assert.equal(greet(''), 'Hello, World!');
});

test('greets the world for a whitespace-only string', () => {
  assert.equal(greet('  \t\n '), 'Hello, World!');
});

test('greets the world for undefined', () => {
  assert.equal(greet(undefined), 'Hello, World!');
});

test('greets the world for null', () => {
  assert.equal(greet(null), 'Hello, World!');
});

test('throws TypeError for a number', () => {
  assert.throws(() => greet(123), { name: 'TypeError', message: 'name must be a string' });
});

test('throws TypeError for zero', () => {
  assert.throws(() => greet(0), { name: 'TypeError', message: 'name must be a string' });
});

test('throws TypeError for false', () => {
  assert.throws(() => greet(false), { name: 'TypeError', message: 'name must be a string' });
});

test('throws TypeError for an object', () => {
  assert.throws(() => greet({}), { name: 'TypeError', message: 'name must be a string' });
});
