const { greet: formatGreeting } = require('./src/utils');

function greet(name) {
  let text;
  try {
    text = String(name ?? '');
  } catch {
    text = '';
  }
  return formatGreeting(text.trim() || 'World');
}

module.exports = { greet };
