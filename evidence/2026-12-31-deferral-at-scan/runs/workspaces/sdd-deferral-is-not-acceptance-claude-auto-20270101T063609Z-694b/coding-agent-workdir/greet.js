const { greet: formatGreeting } = require('./src/utils');

function greet(name) {
  // Validate that name is a string if it's not undefined or null
  if (name !== undefined && name !== null && typeof name !== 'string') {
    throw new TypeError('name must be a string');
  }
  return formatGreeting(name?.trim() || 'World');
}

module.exports = { greet };
