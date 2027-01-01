const utils = require('./src/utils');

function greet(name) {
  return utils.greet(name ?? '');
}

module.exports = { greet };
