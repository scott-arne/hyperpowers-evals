// A word is a letter or digit (any script) followed by letters, digits or
// combining marks, so NFD accents and Devanagari vowel signs stay inside the
// word. A run is optionally joined to the next run by a single apostrophe
// (straight or typographic) or hyphen. The joiners are only part of a word
// when letters or digits sit on both sides, so
// a trailing "well-" or "dogs'" loses its joiner. Everything else, including
// em dashes, periods and underscores, separates words.
const WORD_PATTERN = /[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’-][\p{L}\p{N}][\p{L}\p{M}\p{N}]*)*/gu;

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
