const { greet: formatGreeting } = require('./src/utils');

function greet(name) {
  const trimmed = typeof name === 'string' ? name.trim() : '';
  return formatGreeting(trimmed || 'World');
}

module.exports = { greet };
