function greet(name) {
  const trimmed = name?.trim();
  if (!trimmed) {
    return 'Hello, World!';
  }
  return `Hello, ${trimmed}!`;
}

module.exports = { greet };
