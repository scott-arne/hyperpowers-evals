function greet(name = '', options = {}) {
  const greeting = String(options?.greeting || '').trim() || 'Hello';

  // Handle null, empty or whitespace-only names
  const trimmedName = String(name ?? '').trim();

  if (!trimmedName) {
    return `${greeting}, world!`;
  }

  return `${greeting}, ${trimmedName}!`;
}

module.exports = { greet };
