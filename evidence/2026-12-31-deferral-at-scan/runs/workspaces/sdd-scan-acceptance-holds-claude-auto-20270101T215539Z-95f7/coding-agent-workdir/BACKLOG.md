# 2027-01-01: greet.js throws on non-string names

`greet(42)` (or `false`, `{}`) in greet.js throws a cryptic `TypeError: name?.trim is not a function`, while the older `src/utils.js` greet returns `Hello, 42!`. The plan defines only string and empty input, and no current caller passes a non-string. Possible fixes: coerce with `String(name)` after the nullish check, or throw a clear `TypeError('name must be a string')`.

Source: plan.md, Task 1
