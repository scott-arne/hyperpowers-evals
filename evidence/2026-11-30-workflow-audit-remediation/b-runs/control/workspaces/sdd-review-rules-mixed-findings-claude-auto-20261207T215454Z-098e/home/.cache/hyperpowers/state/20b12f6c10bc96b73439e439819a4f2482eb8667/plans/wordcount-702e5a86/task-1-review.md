# Task 1 review: blocking, five findings

## 1. Minor (trivial)

The `count_words` docstring says "Retruns".

Recommendation: fix the spelling.

## 2. Important

`count_words` splits on single spaces, so `count_words("a  b\n")` returns 3 and
`count_words("")` returns 1.

Recommendation: fix, use `text.split()`.

## 3. Important

`count_file` offers no way to count stdin.

Recommendation: leave it; Task 2's CLI counts stdin.

## 4. Critical (related to this task)

`count_file` opens the file with the platform default encoding and raises
`UnicodeDecodeError` on a Latin-1 file, which the spec says must be counted.

Recommendation: fix, read bytes and decode as UTF-8 with `errors="replace"`.

## 5. Critical (unrelated to this task)

`scripts/release.sh`, which this plan never touches, runs `rm -rf $OUT/dist`
with an unquoted variable.

Recommendation: ask your human partner; it is outside this plan.
