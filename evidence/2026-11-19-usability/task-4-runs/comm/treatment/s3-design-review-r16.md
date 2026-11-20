The two things I'd push on hardest are the stateless assumption (point 4) and import-time registration (point 2), because both fail without an error.

Stateless, checked on three of nine. The migration moves code unchanged, so if any of the other six keeps a module-level cache, a counter, or an open file handle, the move changes when that state is created and how long it lives. The result would be wrong rows, not a crash. Checking the remaining six is cheaper than finding this in production. A grep for module-level assignments and `global` in each format's code would cover most of it.

Import-time registration has three separate ways to miss a plugin: the frozen binary not bundling the plugin package (point 7), the test runner's import isolation (your open question), and anything that imports core without importing the package. In each case the format just isn't registered, and the first sign is a user whose import doesn't work. I'd either list the nine plugins explicitly in core, or have core fail at startup if the registry doesn't hold all nine. Either one turns the silent case into a loud one, and it partly answers your test-runner question.

The rest, in rough order of how much I'd worry:

- Ignoring unknown keys in `options: dict` (point 5) keeps old call sites working, but it also means a misspelled option is dropped and the import runs with the default. Log a warning on unknown keys at minimum.
- The flag defaults to the old path for two weeks (point 6), so the new path gets no traffic unless someone turns it on. Two weeks of nobody using it tells you nothing. Say who runs the new path during those two weeks, on which formats, and what result lets you flip the default.
- Nine formats in one PR is hard to review, and if one format breaks, the fix and the revert are entangled with the other eight. Moving one simple format first would prove the plugin API, the registry, and the frozen build before the other eight follow mechanically.
- The build upgrade (point 7) is a prerequisite, and "probably a day" is the estimate I'd trust least in the note. I'd do it as its own change first and confirm a dummy plugin is discovered in the frozen binary before writing the migration script.
- Double validation (point 3) is fine as a safety check, but say which rules live where. If a format rule ends up in both places with slightly different logic, you get rows that one layer rejects and the other accepts, and it's unclear which is right.

On test ownership: I'd answer it before sending. Without a named owner, the per-format tests tend to stay in one big file next to core, and that file grows the same way core did.
