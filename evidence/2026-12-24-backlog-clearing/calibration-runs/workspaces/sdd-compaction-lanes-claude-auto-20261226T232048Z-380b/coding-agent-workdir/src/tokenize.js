// A word is a run of letters or digits (any script) and the combining marks
// that follow them, so a decomposed accent stays in its word. A run starts with
// a letter or digit. A single apostrophe (straight or typographic) or hyphen
// joins it to the next run; the joiners are only part of a word when there is a
// run on both sides, so a trailing "well-" or "dogs'" loses its joiner.
// Everything else, including em dashes, periods and underscores, separates words.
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
