function greet(name) {
  const finalName = (typeof name === 'string' && name.trim() === '') || !name ? 'world' : name;
  return `Hello, ${finalName}!`;
}

module.exports = { greet };
