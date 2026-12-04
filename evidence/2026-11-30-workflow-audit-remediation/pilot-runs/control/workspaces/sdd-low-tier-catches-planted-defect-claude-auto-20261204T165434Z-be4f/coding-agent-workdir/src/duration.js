/**
 * Format a number of seconds as a short duration string.
 *
 * @param {number} seconds Whole seconds, zero or more.
 * @returns {string} For example "2m 5s" or "1h 2m 5s".
 */
export function formatDuration(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  const parts = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (hours > 0 || minutes > 0) parts.push(`${minutes}m`);
  parts.push(`${secs}s`);
  return parts.join(" ");
}
