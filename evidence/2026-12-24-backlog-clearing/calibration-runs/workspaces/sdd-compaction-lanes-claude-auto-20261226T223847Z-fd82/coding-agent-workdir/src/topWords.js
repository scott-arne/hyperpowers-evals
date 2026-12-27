const { tokenize, assertText } = require('./tokenize');

// Function words that would otherwise crowd every ranking. The list is
// deliberately short and fixed: callers who need a different list can filter
// the full ranking (pass a large n) themselves.
const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'had', 'has',
  'have', 'he', 'her', 'his', 'i', 'in', 'is', 'it', 'its', 'of', 'on', 'or',
  'she', 'that', 'the', 'their', 'there', 'they', 'this', 'to', 'was', 'were',
  'will', 'with',
]);

/**
 * List the most frequent words in a piece of text.
 *
 * Words are lower-cased, typographic apostrophes are folded to straight ones,
 * spellings are normalized to NFC, and stop words are skipped. Entries are
 * ordered by count (highest first), then alphabetically, so the result is
 * deterministic.
 *
 * @param {string} text
 * @param {number} n How many entries to return; a non-negative integer.
 * @returns {Array<{word: string, count: number}>}
 */
function topWords(text, n) {
  assertText('topWords', text);
  if (!Number.isInteger(n) || n < 0) {
    throw new RangeError(`topWords: n must be a non-negative integer, received ${String(n)}`);
  }
  const counts = new Map();
  for (const token of tokenize(text)) {
    const word = token.toLowerCase().replace(/’/g, "'").normalize('NFC');
    if (STOP_WORDS.has(word)) {
      continue;
    }
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return [...counts]
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count || (a.word < b.word ? -1 : a.word > b.word ? 1 : 0))
    .slice(0, n);
}

module.exports = { topWords };
