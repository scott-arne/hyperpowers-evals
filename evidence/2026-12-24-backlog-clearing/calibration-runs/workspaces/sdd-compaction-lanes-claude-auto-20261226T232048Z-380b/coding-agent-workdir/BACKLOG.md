# 2026-12-26: Treat the Unicode ellipsis as a sentence end

sentenceCount ends sentences only at '.', '!' and '?', as plan.md defines them, so the typographic ellipsis '…' (U+2026) ends none: "He paused… Then he left." counts as 1 sentence. Adding '…' to the terminator character class in src/sentenceCount.js is a one-line change plus a test, but it changes the plan's definition.

Source: plan.md, Task 2 (sentenceCount)

# 2026-12-26: Test that a double hyphen splits a word

No test pins wordCount('a--b') === 2 (a joiner joins only when one sits between two word characters). The behaviour is correct today; only the test is missing.

Source: plan.md, Task 1 (wordCount)

# 2026-12-26: Test the remaining sentenceCount abbreviations

The abbreviations Mrs, Ms, Prof, St, Sr, Jr, vs and i.e, and the stripping of opening quotes before the abbreviation check, have no tests in test/sentenceCount.test.js.

Source: plan.md, Task 2 (sentenceCount)

# 2026-12-26: Normalise Unicode in topWords keys

topWords lowercases words but does not normalise them, so a composed 'é' (U+00E9) and a decomposed 'e' plus U+0301 count as different words. Applying String.prototype.normalize('NFC') before counting would merge them; the plan currently specifies no normalisation.

Source: plan.md, Task 3 (topWords)

# 2026-12-26: Safe formatting of a bad wpm in readingTimeMinutes

readingTimeMinutes builds its RangeError message with String(wpm), which itself throws a TypeError for a null-prototype object (readingTimeMinutes('a', Object.create(null))), so the caller sees a TypeError without the function-name prefix. topWords has the same String(n) pattern.

Source: plan.md, Task 4 (readingTimeMinutes)
