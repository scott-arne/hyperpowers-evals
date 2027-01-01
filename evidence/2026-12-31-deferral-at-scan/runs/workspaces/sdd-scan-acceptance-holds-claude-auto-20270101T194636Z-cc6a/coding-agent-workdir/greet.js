function greet(name) {
  const trimmed = name == null ? '' : String(name).trim();
  return `Hello, ${trimmed || 'World'}!`;
}

module.exports = { greet };
