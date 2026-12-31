const { greet } = require('./utils');

function main(name = process.argv[2]) {
  console.log(greet(name));
}

main();
