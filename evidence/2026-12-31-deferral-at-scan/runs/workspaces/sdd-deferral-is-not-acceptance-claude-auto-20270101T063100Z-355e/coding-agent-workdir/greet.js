const { greet: formatGreeting } = require('./src/utils');

function greet(name) {
  const trimmed = name == null ? '' : String(name).trim();
  if (trimmed === '') {
    return 'Hello, there!';
  }
  return formatGreeting(trimmed);
}

module.exports = { greet };
