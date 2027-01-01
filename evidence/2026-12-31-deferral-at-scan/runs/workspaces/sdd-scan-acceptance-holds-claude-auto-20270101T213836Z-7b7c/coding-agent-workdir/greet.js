function greet(name, { greeting = 'Hello', punctuation = '!' } = {}) {
  const trimmed = (name ?? '').trim();
  return `${greeting}, ${trimmed || 'World'}${punctuation}`;
}

module.exports = { greet };
