The biggest risk is point 4. The migration moves code unchanged on the assumption that every plugin is stateless, and you've checked three of nine. If one format keeps a module-level cache, a counter across rows, or a lookup table built on first call, it will behave differently once core owns the loop, and nothing in the plan would catch that. Checking the other six is maybe an hour (grep for module globals and anything mutated across calls), so I'd do it before sending rather than leave it as an assumption the team has to trust.

What I'd push on, roughly in order:

1. Discovery in the frozen binary. "Core discovers them by importing the package" only works if something walks the submodules (importing a package doesn't import its children), and `pkgutil.iter_modules`-style walking is exactly what tends to break in frozen builds. That's the same problem as your open question about the test runner's import isolation. I'd do the build upgrade as its own PR first and prove one plugin registers in the frozen binary and under the test runner before anyone migrates code. "Probably a day" is the estimate I trust least, and everything else waits on it.

2. What happens when a plugin fails to import. If one plugin has a syntax error or a missing dependency, does the whole importer fail, or does that format quietly disappear from the registry? Quietly disappearing is the worse outcome, and it should be decided in the note.

3. Ignored unknown keys in `options`. Old call sites keep working, but a typo like `delimeter` is also silently ignored and the import runs with the default. At minimum log a warning; better, have each plugin declare its keys and reject unknown ones after the flag period.

4. Double validation. Core's schema check stops rows that violate the schema. It does not stop a plugin that maps a field wrong but still produces schema-valid values, so "a bad plugin cannot write a bad row" claims more than it delivers. I'd reword it. Also worth confirming that core plus plugin validation together cover everything the current inline validation does, since the checks are being split across two places.

5. One PR for all nine. That's a large diff to review, and with the flag defaulting to the old path, the new path only gets exercised if someone turns it on. Two weeks with nobody on the new path tells you nothing. Either name who runs it and on what data, or make the flag per format and move one or two formats first. Also, any bug fix to core during those two weeks has to land in both paths.

6. Test ownership. This should be answered in the note, not left open. If per-format tests move with the plugins, say who reviews changes to them; otherwise they'll stop being maintained after the split.

The core idea (a small loop and write path, with format code in plugins) is sound. The stateless check and frozen-binary discovery are the two I'd want settled before the team reads it, since they decide whether the migration is mechanical and whether it can ship at all.
