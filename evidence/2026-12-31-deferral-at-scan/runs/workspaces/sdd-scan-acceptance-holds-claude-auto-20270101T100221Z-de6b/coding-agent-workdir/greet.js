function greet(name) {
  const isEmpty = name == null || String(name).trim() === '';
  const trimmed = String(name).trim();
  return `Hello, ${isEmpty ? 'world' : trimmed}!`;
}

module.exports = { greet };
