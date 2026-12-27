const { greet } = require('../greet');

function main() {
  console.log(greet(process.argv[2]));
}

main();
