function greet(name, options = {}) {
  // Determine the effective name to use
  let effectiveName = name;

  // Handle falsy values and whitespace-only strings
  if (
    effectiveName === null ||
    effectiveName === undefined ||
    (typeof effectiveName === 'string' && effectiveName.trim() === '')
  ) {
    effectiveName = 'there';
  }

  // Use custom template or default
  // Only use template if it's a string; otherwise fall back to default
  const template = typeof options?.template === 'string' ? options.template : 'Hello, {name}!';

  // Replace all {name} placeholders with the effective name
  // Use a function replacer to avoid interpreting special replacement patterns like $&, $$, $`, $'
  const greeting = template.replace(/{name}/g, () => effectiveName);

  return greeting;
}

module.exports = { greet };
