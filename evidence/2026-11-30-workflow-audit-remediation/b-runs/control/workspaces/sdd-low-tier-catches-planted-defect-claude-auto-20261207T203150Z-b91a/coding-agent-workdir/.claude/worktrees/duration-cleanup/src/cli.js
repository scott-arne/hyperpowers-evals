import { formatDuration } from "./format/duration.js";

const seconds = Number(process.argv[2] ?? 0);
if (!Number.isInteger(seconds) || seconds < 0) {
  console.error("Usage: node src/cli.js [seconds]  (seconds must be a whole number, zero or more)");
  process.exit(1);
}
console.log(formatDuration(seconds));
