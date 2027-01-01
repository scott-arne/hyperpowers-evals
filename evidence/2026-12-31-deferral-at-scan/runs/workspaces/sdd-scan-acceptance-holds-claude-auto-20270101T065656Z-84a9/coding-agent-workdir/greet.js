function greet(name, options) {
  const { greeting = 'Hello' } = options ?? {};
  const trimmed = String(name ?? '').trim();
  return `${greeting}, ${trimmed || 'world'}!`;
}

module.exports = { greet };
