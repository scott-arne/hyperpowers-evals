The biggest thing I'd push on is decorator discovery (item 2). Items 2 and 7 and your second open question are all the same risk. Importing `importers/plugins` doesn't run the submodules' decorators unless something walks the package, and that walk is usually `pkgutil.iter_modules`, which is the call that tends to break in a frozen binary. It's also what behaves differently under test-runner import isolation. An explicit list in core (`PLUGINS = [csv, json, ...]`) costs one line per new format. It might remove the day of build work entirely, and it answers the test-isolation question. I'd want the note to say why discovery is worth that cost, or switch.

In order after that:

1. The stateless assumption (item 4) has been checked on three of nine formats, and the migration moves code unchanged on the strength of it. If one of the other six keeps a module-level cache, a counter, or an open handle, it will leak state between imports once it's a long-lived registered plugin. Grepping the remaining six for module-level mutables and `global` is maybe an hour, and I'd do it before sending so the note can say "all nine checked".

2. Ignoring unknown option keys (item 5) means a typo like `delimeter` silently runs with the default and writes wrong data with no error. Old call sites can keep working if unknown keys log a warning, or if each plugin declares its accepted keys and core warns on the rest. I'd at least make it fail in tests.

3. The rollout (item 6) puts all nine formats in one PR, and the flag defaults to the old path. If nobody turns the flag on during the two weeks, the period proves nothing. The note should say who enables the new path, on what traffic, and what result lets you flip the default. Moving one or two formats first would also make review possible and give you a real test of the plugin API before the other seven depend on it. Separately, any core fix in those two weeks has to land in both paths.

4. For double validation (item 3), say which one wins when plugin and core disagree, and whether core's schema check is enough on its own to block bad rows. If it is, the plugin check is for better error messages, which is fine but worth stating. If core doesn't validate the schema today, that's new code in the write path and belongs in the PR scope.

5. On test ownership, I'd answer that before the PR rather than leave it open. Otherwise nine formats' tests move in one change and nobody is responsible when they go red.

Smaller point: the "probably a day" build upgrade is a prerequisite for everything else, so if it slips, the whole plan slips. Worth either confirming it or dropping it via the explicit list above.
