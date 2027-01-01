function greet(name, options = {}) {
  const template = options?.template ?? 'Hello, {name}!';
  const value = name == null || String(name).trim() === '' ? 'World' : String(name);
  // A replacer function keeps "$" sequences in the name from being expanded.
  return template.replaceAll('{name}', () => value);
}

module.exports = { greet };
