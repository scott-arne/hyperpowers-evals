function greet(name, options) {
  // Null or undefined options and option values use the defaults
  const { greeting, punctuation } = options ?? {};

  // Coerce to string, then trim; null/undefined become empty
  let trimmedName = String(name ?? '').trim();

  // Fall back to 'World' if name is empty after trimming
  if (!trimmedName) {
    trimmedName = 'World';
  }

  return `${greeting ?? 'Hello'}, ${trimmedName}${punctuation ?? '!'}`;
}

module.exports = { greet };
