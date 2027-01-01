function greet(name) {
  const value = typeof name === 'string' ? name.trim() : name;
  if (value == null || value === '') {
    return 'Hello, there!';
  }
  return `Hello, ${value}!`;
}

module.exports = { greet };
