function greet(name) {
  const trimmed = name?.trim();
  const who = trimmed ? trimmed : 'World';
  return `Hello, ${who}!`;
}

module.exports = { greet };
