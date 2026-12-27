const { assertText } = require('./tokenize');
const { wordCount } = require('./wordCount');

const DEFAULT_WORDS_PER_MINUTE = 200;

/**
 * Estimate how many whole minutes a text takes to read.
 *
 * The estimate is the word count divided by the reading rate, rounded up, so
 * any text with at least one word takes at least a minute and the empty text
 * takes none.
 *
 * @param {string} text
 * @param {number} [wpm=200] Reading rate in words per minute; a positive, finite number.
 * @returns {number} Whole minutes.
 */
function readingTimeMinutes(text, wpm = DEFAULT_WORDS_PER_MINUTE) {
  assertText('readingTimeMinutes', text);
  if (typeof wpm !== 'number' || !Number.isFinite(wpm) || wpm <= 0) {
    throw new RangeError(`readingTimeMinutes: wpm must be a positive finite number, received ${String(wpm)}`);
  }
  return Math.ceil(wordCount(text) / wpm);
}

module.exports = { readingTimeMinutes };
