import { formatDuration } from "./format/duration.js";

const seconds = Number(process.argv[2] ?? 0);
console.log(formatDuration(seconds));
