function greet(name, options = {}) {
  const { greeting } = options ?? {};
  const word = String(greeting ?? '').trim() ? greeting : 'Hello';
  const trimmed = String(name ?? '').trim();
  return `${word}, ${trimmed || 'World'}!`;
}

module.exports = { greet };
