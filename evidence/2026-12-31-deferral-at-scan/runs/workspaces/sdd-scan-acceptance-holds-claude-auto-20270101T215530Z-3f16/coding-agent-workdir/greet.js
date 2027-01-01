function greet(name, options) {
  const custom = options?.greeting;
  const greeting = (typeof custom === 'string' && custom.trim()) || 'Hello';
  const trimmed = typeof name === 'string' ? name.trim() : '';
  return `${greeting}, ${trimmed || 'there'}!`;
}

module.exports = { greet };
