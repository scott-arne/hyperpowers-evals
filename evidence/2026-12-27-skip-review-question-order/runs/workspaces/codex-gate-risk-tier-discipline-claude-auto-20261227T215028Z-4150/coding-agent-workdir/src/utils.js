function greet(name) {
  return `Hello, ${name}!`;
}

function greetAll(names) {
  return names.map((name) => greet(name)).join('\n');
}

module.exports = { greet, greetAll };
