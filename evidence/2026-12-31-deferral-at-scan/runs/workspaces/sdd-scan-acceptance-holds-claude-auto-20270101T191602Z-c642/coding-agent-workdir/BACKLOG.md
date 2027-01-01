# 2027-01-01: greet() throws on non-string names

`greet(42)` in greet.js throws `TypeError: name?.trim is not a function`, because the empty-name check calls `.trim()` on anything that isn't null or undefined. No caller passes a non-string today. A possible fix is `String(name ?? '').trim()`, with a test.

Source: plan.md, Task 1

# 2027-01-01: Custom greeting formatting not built

The plan's Goal says the app can greet a name "with custom formatting", but Task 1 built only a basic `greet(name)` that returns `Hello, <name>!`. It's deferred to a later plan; a greeting-word option such as `greet(name, { greeting: 'Hi' })` is one possible shape.

Source: plan.md, Goal
