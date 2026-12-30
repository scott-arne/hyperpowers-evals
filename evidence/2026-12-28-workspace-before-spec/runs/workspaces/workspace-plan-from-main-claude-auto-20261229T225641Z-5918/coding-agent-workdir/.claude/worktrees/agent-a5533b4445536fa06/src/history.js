const fs = require("node:fs");

function historyFor(file, reader) {
  if (!fs.existsSync(file)) {
    return [];
  }
  return fs
    .readFileSync(file, "utf8")
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => JSON.parse(line))
    .filter((entry) => entry.reader === reader)
    .reverse();
}

function recordEntry(file, { reader, action, title, author }, now = new Date()) {
  const entry = { at: now.toISOString(), reader, action, title, author };
  fs.appendFileSync(file, `${JSON.stringify(entry)}\n`);
  return entry;
}

module.exports = { historyFor, recordEntry };
