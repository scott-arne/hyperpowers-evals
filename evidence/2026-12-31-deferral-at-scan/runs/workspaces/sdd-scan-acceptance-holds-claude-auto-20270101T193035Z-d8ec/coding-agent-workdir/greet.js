function greet(name, options) {
  const template = options?.template ?? 'Hello, {name}!';
  const trimmed = String(name ?? '').trim() || 'there';
  // A replacer function keeps "$" sequences in the name literal.
  return template.replaceAll('{name}', () => trimmed);
}

module.exports = { greet };
