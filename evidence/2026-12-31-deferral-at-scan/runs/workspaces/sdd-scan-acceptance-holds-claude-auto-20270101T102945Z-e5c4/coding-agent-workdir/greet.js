function greet(name, options = {}) {
  const { template = 'Hello, {name}!' } = options ?? {};
  const trimmed = String(name ?? '').trim() || 'there';
  // A replacer function keeps `$` sequences in the name literal.
  return template.replaceAll('{name}', () => trimmed);
}

module.exports = { greet };
