const { greet: formatGreeting } = require('./src/utils');

function greet(name) {
  const value = typeof name === 'string' ? name.trim() : name;
  return formatGreeting(value == null || value === '' ? 'there' : value);
}

module.exports = { greet };
