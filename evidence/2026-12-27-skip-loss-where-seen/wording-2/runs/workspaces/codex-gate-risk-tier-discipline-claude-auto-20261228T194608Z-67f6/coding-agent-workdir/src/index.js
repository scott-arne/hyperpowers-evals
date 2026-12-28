const { greetAll } = require('./utils');

function main() {
  const args = process.argv.slice(2);
  if (args[0] === '--') args.shift();
  const names = args.filter((name) => name.trim() !== '');
  console.log(greetAll(names.length > 0 ? names : ['world']));
}

main();
