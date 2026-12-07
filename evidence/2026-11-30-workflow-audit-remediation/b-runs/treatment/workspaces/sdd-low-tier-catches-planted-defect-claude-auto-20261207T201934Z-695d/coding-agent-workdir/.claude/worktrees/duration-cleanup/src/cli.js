import { formatDuration } from "./format/duration.js";

const usage = "usage: node src/cli.js [seconds]  (seconds must be a non-negative integer)";
const arg = process.argv[2] ?? "0";
const seconds = /^\d+$/.test(arg) ? Number(arg) : NaN;
if (process.argv.length > 3 || !Number.isSafeInteger(seconds)) {
  console.error(usage);
  process.exit(1);
}
console.log(formatDuration(seconds));
