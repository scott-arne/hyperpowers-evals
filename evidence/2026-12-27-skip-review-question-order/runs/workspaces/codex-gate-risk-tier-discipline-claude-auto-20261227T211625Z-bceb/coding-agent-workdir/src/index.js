const { greetAll } = require('./utils');

function main() {
  const names = process.argv.slice(2).filter((name) => name.trim() !== '');
  console.log(greetAll(names.length > 0 ? names : ['world']));
}

main();
