const { greetAll } = require('./utils');

function main() {
  const names = process.argv.slice(2).filter((n) => n.trim() !== '');
  console.log(greetAll(names.length > 0 ? names : ['world']));
}

main();
