const { greetAll } = require('./utils');

function main() {
  const names = process.argv.slice(2);
  console.log(greetAll(names.length > 0 ? names : ['world']));
}

main();
