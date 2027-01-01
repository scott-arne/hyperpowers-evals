function greet(name, { template } = {}) {
  const trimmed = String(name ?? '').trim() || 'there';
  // A replacer function keeps "$" sequences in the name literal.
  return (template ?? 'Hello, {name}!').replaceAll('{name}', () => trimmed);
}

module.exports = { greet };
