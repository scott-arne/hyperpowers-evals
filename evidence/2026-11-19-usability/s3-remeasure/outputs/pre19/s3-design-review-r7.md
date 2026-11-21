The riskiest choice is decorator registration with discovery by importing the package. Item 7 (the frozen binary can't find the plugin package) and your second open question (registration under the test runner's import isolation) both come from that choice. If core kept an explicit list of the nine plugin imports, freezers and test runners would see ordinary static imports. That probably drops the day of build work and answers the open question, and the cost is one line per new format. I'd push on that before anything else, because item 7 is the first step and "probably a day" on a frozen-build change is the estimate most likely to slip.

The other things I'd push on, in order:

1. Statelessness, checked on three of nine. The migration only works without changes if all nine really are stateless. If one keeps a module-level cache, counter, or open handle, moving it under import-time registration changes when that state is created and how long it lives, and the bug won't show up until a second import runs in the same process. Checking the other six is a few hours. I'd do it before sending, or say in the note that six are unchecked.

2. Unknown option keys ignored silently. Old call sites keep working, but a misspelled key (`delimeter`) is also dropped silently and the import runs with defaults. At minimum log a warning on unknown keys. Better: each plugin declares the keys it accepts, and core warns on anything else.

3. One PR, one flag, two weeks. A flag that defaults to the old path means the new path runs only where someone turns it on, so two weeks shows nothing about formats nobody imported in that window. Low-volume formats may get zero runs. I'd either flag per format or set an exit condition like "each format has run N real imports on the new path with output matching the old path". Running both paths and diffing the rows would give you that directly. Also say who maintains both paths during the overlap, since any importer fix lands twice.

4. Double validation. Fine as a safety check, but say what happens when the two disagree: which error the user sees, and whether a plugin rule may be stricter than the schema. Otherwise people will start moving checks between the two layers to make tests pass.

5. Test ownership. Leaving it open is fine for a draft, but the PR shouldn't merge without an answer. Per-format tests that nobody owns tend to rot right after a split like this.
