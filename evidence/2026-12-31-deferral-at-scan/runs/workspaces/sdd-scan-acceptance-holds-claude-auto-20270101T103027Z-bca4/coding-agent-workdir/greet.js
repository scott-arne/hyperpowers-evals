function greet(name) {
  if (name !== undefined && name !== null && typeof name !== 'string') {
    throw new TypeError('greet: name must be a string');
  }
  const trimmed = (name ?? '').trim();
  return `Hello, ${trimmed || 'world'}!`;
}

module.exports = { greet };
