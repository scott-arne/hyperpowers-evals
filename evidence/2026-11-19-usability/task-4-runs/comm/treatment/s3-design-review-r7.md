The riskiest parts are the stateless assumption (4) and the rollout (6). If either one is wrong, the other doesn't catch it.

4. "Stateless, moved without changing it" is checked on three of nine formats, and the whole migration depends on it. If one of the other six keeps state across rows (a module-level cache, a running counter, a header parsed on row 1 and reused later), moving it under a core-owned loop changes its behavior even though the code is byte-identical. Before sending, I'd grep all nine for module-level mutable globals and anything assigned outside a function, and say in the note that all nine were checked. "Three by hand" invites the obvious question.

6. With the flag defaulting to the old path, nobody runs the new path during the two weeks unless someone turns it on, so two weeks tells you nothing on its own. Say who runs the new path, on what data, and what result lets you flip the default. Two more problems: one flag for nine formats means a bug in one format rolls back all nine, and any fix to an importer during those two weeks has to land in both the old and new code. A flag per format, or moving one or two formats first, fixes both.

2 and 7 are linked. Import-time decorator registration is the reason the frozen binary needs a build change, and it's also the open question about the test runner. It also fails quietly: if a plugin module raises on import or the packager leaves it out, that format isn't registered, and you find out when someone's import fails with "unknown format". An explicit list in core (`PLUGINS = [csv, xlsx, ...]`) makes the freezer see every module as an ordinary import, behaves the same under test isolation, and fails loudly when a module is missing. It might save you the day of build work in 7. If you keep the decorator, have core assert at startup that all nine registered.

5. Ignoring unknown keys means a typo like `delimeter` is silently dropped and the import runs with the default. I'd log a warning on unknown keys, or ignore only a named list of legacy keys that old call sites still pass.

3. "A bad plugin cannot write a bad row" overstates it. Core's schema check stops rows with the wrong shape; a plugin that maps a field to the wrong column still writes a row that passes. I'd reword it to "cannot write a row that violates the schema." Also say which rules live where, or the format and schema checks will drift into duplicates of each other.

7 itself: "probably a day" is a prerequisite with no fallback. If the build upgrade runs long, everything waits. Worth saying what happens then, or checking the explicit-list option first.

On the open questions: decide test ownership before the PR. Otherwise the per-format tests move with the code and end up owned by nobody. The test-isolation question goes away if you use the explicit list.
