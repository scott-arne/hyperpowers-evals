The two I'd push on hardest are the stateless assumption (point 4) and import-time discovery (point 2). Both can fail silently, and the rollout plan in point 6 isn't set up to catch either.

1. Stateless, checked on 3 of 9. The migration moves code without changing it, so it only works if all nine formats really are stateless. If one keeps a module-level cache, a counter, or a lookup table built on first use, it will carry state across imports once it's a long-lived registered plugin. Check the other six before sending, or say in the note that they're unchecked. Creating a fresh plugin instance per import run would protect you either way.

2. "Without changing it" doesn't match point 3. Validation today is mixed into core. Splitting it into format rules (plugin) and schema rules (core) means deciding, rule by rule, which side each one goes on. That's real editing, and it's where behavior will drift. Say so, and say how you'll check that a row rejected today is still rejected.

3. Decorator registration plus package discovery. If a plugin module never gets imported, its format simply isn't registered, and there's no error until someone tries that format. That same mechanism is why you need the build upgrade in point 7 (frozen binaries often can't walk a package), and it's your open question about the test runner. An explicit list of plugin modules in core removes all three: discovery can't miss one, the freezer sees normal imports, and tests import what they need. It might also save you the day of build work. If you keep decorators, at minimum fail loudly at startup when the registered set doesn't match the expected nine.

4. Unknown option keys ignored. That keeps old call sites working, but it also means `delimter=";"` is silently dropped and the import runs with the default. I'd warn on unknown keys, or accept a named list of legacy keys and reject everything else.

5. Validating twice. Fine as a safety measure, but say which one is authoritative when they disagree, and check the per-row cost on your largest format before calling it free.

6. Rollout. With the flag defaulting to the old path, the new path gets almost no real traffic for two weeks, so the two weeks tell you little. And any fix that lands in that window has to go into both paths. Two alternatives: run both paths on the same input and diff the rows written, or move one or two formats first and the rest after. The note should also say what has to be true to flip the flag. One PR touching all nine formats will also be hard to review well.

7. The build upgrade. "Probably a day" is the one unestimated prerequisite, and nothing else can start until it's done. Make it its own PR first, so you find out whether it's a day before the team commits to the rest. If you take the explicit-list suggestion, check whether you still need it at all.

8. Test ownership. I'd answer this in the note instead of leaving it open: tests move with the plugin, and whoever owns a format owns its tests. Otherwise the per-format tests end up owned by nobody right after the split.

Also worth confirming: you say core keeps the write path for everyone. If any of the nine has format-specific write behavior today (batching, upserts, a different target table), that needs a hook in the plugin API, and it should be in the note.
