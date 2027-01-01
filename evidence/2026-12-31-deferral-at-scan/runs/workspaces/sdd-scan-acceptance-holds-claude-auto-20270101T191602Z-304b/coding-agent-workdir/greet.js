function greet(name) {
  const text = name == null ? '' : String(name);
  if (!text || !text.trim()) {
    return 'Hello, World!';
  }
  return `Hello, ${text}!`;
}

module.exports = { greet };
