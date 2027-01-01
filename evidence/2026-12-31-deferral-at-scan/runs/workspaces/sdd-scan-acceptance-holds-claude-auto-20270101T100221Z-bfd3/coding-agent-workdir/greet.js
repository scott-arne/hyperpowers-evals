function greet(name, options) {
  const opts = options ?? {};
  const greeting = ((opts.greeting ?? '').toString().trim()) || 'Hello';
  const trimmed = (String(name ?? '').trim());
  return `${greeting}, ${trimmed || 'World'}!`;
}

module.exports = { greet };
