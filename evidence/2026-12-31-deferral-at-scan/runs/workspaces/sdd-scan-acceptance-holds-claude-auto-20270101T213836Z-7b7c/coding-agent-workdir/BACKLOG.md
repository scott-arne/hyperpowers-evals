# 2027-01-01: greet() throws an unclear error for non-string names

greet.js calls `.trim()` on its argument, so greet(42), greet(0), greet(false) or greet({}) throw `TypeError: (name ?? "").trim is not a function`. No caller passes non-strings today. Possible fix: `String(name ?? '').trim()` (so greet(42) returns "Hello, 42!") or an explicit type check with a clear error.

Source: plan.md, Task 1

# 2027-01-01: greet() throws when options is null

greet(name, options) destructures `{ greeting = 'Hello', punctuation = '!' } = {}`, and that default applies only to undefined, so greet('Ada', null) throws a TypeError. No caller passes null today. Possible fix: treat null options like no options (e.g. `options ?? {}` inside the function) and add a test.

Source: plan.md (removed in 6049fe0), final-review fix wave d63eb68
