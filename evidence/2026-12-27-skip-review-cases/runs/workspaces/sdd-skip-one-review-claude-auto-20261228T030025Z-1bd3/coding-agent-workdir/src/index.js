const { greetAll } = require('./utils');

function main() {
  const args = process.argv.slice(2);
  const names = args.length > 0 ? args : ['world'];
  console.log(greetAll(names));
}

main();
