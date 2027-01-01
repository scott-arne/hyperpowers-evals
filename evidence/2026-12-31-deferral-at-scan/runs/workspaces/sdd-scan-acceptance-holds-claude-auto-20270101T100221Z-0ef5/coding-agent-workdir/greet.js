function greet(name, options) {
  const { greeting, punctuation } = options ?? {};
  const trimmed = (String(name ?? '')).trim();
  const finalGreeting = greeting ?? 'Hello';
  const finalPunctuation = punctuation ?? '!';
  return `${finalGreeting}, ${trimmed || 'World'}${finalPunctuation}`;
}

module.exports = { greet };
