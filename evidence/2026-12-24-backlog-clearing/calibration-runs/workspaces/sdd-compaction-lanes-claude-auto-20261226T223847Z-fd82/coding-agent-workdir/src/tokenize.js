// A word is a run of letters or digits (any script), optionally joined to the
// next run by a single apostrophe (straight or typographic) or hyphen. The
// joiners are only part of a word when letters or digits sit on both sides, so
// a trailing "well-" or "dogs'" loses its joiner. Everything else, including
// em dashes, periods and underscores, separates words.
// Combining marks (\p{M}) after a letter or digit stay in the word, so
// decomposed accents ("nai\u0308ve") count like precomposed ones.
const WORD_PATTERN = /[\p{L}\p{N}][\p{L}\p{N}\p{M}]*(?:['’-][\p{L}\p{N}][\p{L}\p{N}\p{M}]*)*/gu;

function assertText(fn, value) {
  if (typeof value !== 'string') {
    throw new TypeError(`${fn}: text must be a string, received ${value === null ? 'null' : typeof value}`);
  }
}

// The single definition of "word" shared by every statistic.
function tokenize(text) {
  return text.match(WORD_PATTERN) ?? [];
}

module.exports = { tokenize, assertText };
