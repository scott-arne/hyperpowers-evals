function greet(name) {
  if (name === null || name === undefined) {
    return 'Hello, there!';
  }

  const nameType = typeof name;
  if (nameType !== 'string' && nameType !== 'number') {
    return 'Hello, there!';
  }

  const trimmedName = String(name).trim();

  if (trimmedName === '') {
    return 'Hello, there!';
  }

  return `Hello, ${trimmedName}!`;
}

module.exports = { greet };
