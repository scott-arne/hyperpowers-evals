function greet(name, options) {
  const { greeting = 'Hello' } = options ?? {};
  const target = String(name ?? '').trim() || 'world';
  return `${greeting}, ${target}!`;
}

module.exports = { greet };
