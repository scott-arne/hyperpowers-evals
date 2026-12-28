function greet(name) {
  return `Hello, ${name}!`;
}

function greetAll(names) {
  return names.map(greet).join('\n');
}

module.exports = { greet, greetAll };
