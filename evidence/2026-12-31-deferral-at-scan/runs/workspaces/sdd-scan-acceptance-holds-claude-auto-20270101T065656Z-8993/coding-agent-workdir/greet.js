function greet(name, options = {}) {
  const template = options?.template ?? 'Hello, {name}!';
  const resolvedName = (name == null ? '' : String(name)).trim() || 'world';
  // A replacer function keeps "$" sequences in the name literal.
  return template.replaceAll('{name}', () => resolvedName);
}

module.exports = { greet };
