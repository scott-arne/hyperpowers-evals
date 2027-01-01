# 2027-01-01: Custom greeting formatting

The plan's Goal says the app greets a provided name "with custom formatting", but Task 1 built only the fixed `Hello, <name>!` format in greet.js. A follow-up task should add a configurable format (or the Goal should be reworded).

Source: plan.md (Spec header: "Add a small greeting customization feature."), Task 1

# 2027-01-01: greet() throws on non-string names

`greet(42)`, `greet(false)` or `greet({})` throw `TypeError: name?.trim is not a function` (greet.js:2). No caller passes a non-string today. Pick a policy (fall back to `Hello, World!`, or coerce with `String(name)`) and add a test for it.

Source: plan.md, Task 1 (final review Minor)
