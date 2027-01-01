function greet(name, template = 'Hello, {name}!') {
  const value = String(name ?? '').trim() || 'there';
  // A replacer function keeps "$" sequences in the name literal.
  return template.replaceAll('{name}', () => value);
}

module.exports = { greet };
