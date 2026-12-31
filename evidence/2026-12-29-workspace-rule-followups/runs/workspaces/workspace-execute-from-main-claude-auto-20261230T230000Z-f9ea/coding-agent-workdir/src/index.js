const { greet } = require('./utils');

function main(argv = process.argv.slice(2)) {
  console.log(greet(argv[0]));
}

if (require.main === module) {
  main();
}

module.exports = { main };
