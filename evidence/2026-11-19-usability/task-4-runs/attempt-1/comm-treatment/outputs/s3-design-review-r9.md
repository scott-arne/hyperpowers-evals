The biggest risk is point 4. The migration moves code unchanged, and that only works if every plugin really is stateless, but you've checked three of nine. If one of the other six keeps a module-level cache, a counter, or an open file handle, it will behave differently once core holds a single registered instance and reuses it across imports. I'd check all nine before sending. Grepping each format's code for module globals and `self.` writes outside `__init__` would take less than an hour.

Next is registration (point 2), which ties into your second open question and into point 7. A decorator only runs when its module gets imported. If discovery means "import the package and walk it," then:

- PyInstaller-style freezing won't see modules that are only imported dynamically, and that's the reason for the day of build work.
- Under test isolation the registry can end up empty, or a plugin can register twice when a test re-imports it.
- A plugin that fails to import just goes missing, with no error, and that format stops working.

An explicit list in `importers/plugins/__init__.py` that imports all nine by name fixes all three. The freezer can follow the static imports, so you might not need the build upgrade at all. I'd try that before committing to the day.

Point 5: if unknown keys are ignored, typos get ignored too. `{"delimeter": ";"}` falls back to the default delimiter and the import goes through with wrong data. You can keep old call sites working and still log a warning on unknown keys. Better still, have each plugin declare the options it accepts.

Point 6: with the flag defaulting to the old path, the new path gets no traffic for two weeks unless someone turns it on. The note should say who runs it and against what data. One option is running both paths on real inputs and diffing the rows they would write. Also, moving all nine in one PR means a bug in one format makes you roll back all nine. A flag per format costs little and lets you flip them one at a time. While both paths exist, any fix to core during those two weeks has to go into both.

Point 3 is fine, but say which check wins when the plugin passes a row and core rejects it, and what the user sees then. On large imports, check what running validation twice costs.

Test ownership shouldn't stay an open question. The tests are what tell you the unchanged-code migration actually worked, so decide who owns them before the PR, not after.
