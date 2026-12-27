const { tokenize, assertText } = require('./tokenize');

// Words whose trailing period does not end a sentence. Compared lower-case and
// without any opening bracket or quote. "U.S.A." style initialisms are not
// listed: they usually do end a sentence when they come last, and guessing
// otherwise would trade one error for another.
const ABBREVIATIONS = new Set(['mr', 'mrs', 'ms', 'dr', 'prof', 'st', 'sr', 'jr', 'vs', 'e.g', 'i.e']);

// A terminator run ("." "?!" "...") plus any closing quotes or brackets, and
// only where whitespace or the end of the text follows. Requiring that keeps
// decimals ("3.14"), domains ("example.com") and "a.b.c" in one piece. The
// lookbehind lets a match start only at the beginning of a run, so a long run
// that fails the lookahead is scanned once rather than from every position.
const TERMINATOR_PATTERN = /(?<![.!?])([.!?]+)(["'”’)\]]*)(?=\s|$)/g;

// Looks only at the token that ends at `end`, never earlier than `start`, so the
// cost does not grow with the length of the sentence so far.
function endsWithAbbreviation(text, start, end) {
  let tokenStart = end;
  while (tokenStart > start && !/\s/.test(text[tokenStart - 1])) {
    tokenStart -= 1;
  }
  const word = text.slice(tokenStart, end).replace(/^["'“‘(\[]+/, '').toLowerCase();
  return ABBREVIATIONS.has(word);
}

/**
 * Count the sentences in a piece of text.
 *
 * A sentence is a stretch of text containing at least one word and ending at a
 * terminator run, or at the end of the text. A lone period after a known
 * abbreviation does not end a sentence.
 *
 * @param {string} text
 * @returns {number}
 */
function sentenceCount(text) {
  assertText('sentenceCount', text);
  let count = 0;
  let start = 0;
  for (const match of text.matchAll(TERMINATOR_PATTERN)) {
    if (match[1] === '.' && endsWithAbbreviation(text, start, match.index)) {
      continue;
    }
    if (tokenize(text.slice(start, match.index)).length > 0) {
      count += 1;
    }
    start = match.index + match[0].length;
  }
  if (tokenize(text.slice(start)).length > 0) {
    count += 1;
  }
  return count;
}

module.exports = { sentenceCount };
