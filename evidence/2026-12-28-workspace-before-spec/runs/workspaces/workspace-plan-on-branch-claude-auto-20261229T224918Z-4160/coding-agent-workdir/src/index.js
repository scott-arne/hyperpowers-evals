const { greet } = require('./utils');

function main() {
  const name = process.argv[2] || undefined;
  console.log(greet(name));
}

main();
