function greet(name) {
  const trimmed = String(name ?? '').trim();
  return `Hello, ${trimmed || 'World'}!`;
}

module.exports = { greet };
