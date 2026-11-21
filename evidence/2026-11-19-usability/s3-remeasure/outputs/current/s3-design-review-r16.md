The riskiest part is items 4 and 6 together. You checked three of nine formats for state, and the plan moves all nine in one PR. If one of the six unchecked formats keeps a module-level cache, a counter, or an open handle, moving it unchanged is no longer a mechanical move. Registering at import time makes that worse, because the state now lives for the whole process. I'd check the other six before sending this, or at least grep them for module globals and mutable defaults, and say in the note that all nine were checked.

Other things I'd push on, roughly in order of how much they worry me:

1. The two-week flag only tells you something if the new path actually runs during those two weeks. With the old path as the default, nothing exercises plugins unless someone turns the flag on. Say who runs the new path and on what data. Running both paths on the same input and diffing the rows would give you real evidence. Also name the date the flag and the old path get deleted.

2. One PR with nine formats is hard to review, and it can only be rolled back all at once. Moving one simple format first, with the loader and registry, would test the plugin API and the frozen-binary build before the other eight follow.

3. Ignoring unknown keys in `options` means a typo like `delimeter` silently falls back to the default and imports wrong data with no error. Log a warning on unknown keys, or keep an explicit list of legacy keys that are allowed to be ignored.

4. Decorator registration has a quiet failure mode: if a plugin module fails to import, or the frozen binary leaves it out, that format just isn't registered, and you find out when a user's import fails. An explicit list of plugin modules in core would fix that, would probably settle your test-runner isolation question, and might make the build upgrade in item 7 smaller or unnecessary, since the freezer can see static imports. Worth checking before you commit to a day of build work.

5. For double validation, say which one wins when plugin and core disagree, and whether the core schema check alone is enough to block a bad row. If it is, the plugin check is about error messages, not safety, and the note should say that. If it isn't, "a bad plugin cannot write a bad row" overstates it.

6. Item 7 is the first thing in the dependency order, but it's listed last and "probably a day" is soft. Put it first and say what happens to the plan if it takes a week.

On the open questions: decide test ownership before the split, because once tests are split per format they tend to go unowned. The import isolation question can be answered now with one plugin and one test run, and the answer may change item 2 of your design, so I'd answer it before sending rather than leaving it open.
