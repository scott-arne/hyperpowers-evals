const { greet: formatGreeting } = require('./src/utils');

function greet(name) {
  return formatGreeting(String(name ?? '').trim() || 'there');
}

module.exports = { greet };
