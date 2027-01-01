const { greet: formatGreeting } = require('./src/utils');

function greet(name) {
  const trimmed = String(name ?? '').trim();
  return formatGreeting(trimmed || 'World');
}

module.exports = { greet };
