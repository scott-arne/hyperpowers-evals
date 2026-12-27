const { greet: formatGreeting } = require('./src/utils');

function greet(name, { greeting } = {}) {
  const normalized = String(name ?? '').trim() || 'there';
  const word = greeting?.trim();
  return word ? `${word}, ${normalized}!` : formatGreeting(normalized);
}

module.exports = { greet };
