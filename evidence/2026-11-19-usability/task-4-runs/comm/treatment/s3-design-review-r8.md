The two things I'd push on hardest are the stateless assumption (point 4) and import-time registration (point 2). Both can break things without raising an error, and the rest of the plan depends on them.

Stateless, checked on three of nine. The migration moves code unchanged, which only preserves behavior if no format keeps module-level state: a cache, a counter, a lookup table filled on first use, a shared connection. If one of the six unchecked formats does, it keeps working in the old layout and behaves differently after the move, and the one-PR rollout puts all nine in at once. Before sending, I'd grep the six for module globals and `global` statements and say in the note that all nine were checked.

Import-time registration. A plugin only registers if something imports its module. That gives you three problems that come from one design choice:

- A plugin with an import error, or one the package walk misses, just isn't registered. That format disappears and nothing fails until a user tries it.
- The frozen binary (point 7) can't find modules that are discovered dynamically. That's why you need the build upgrade.
- The test runner's import isolation (your open question) is the same issue again.

An explicit list of plugins in `core.py` (or `plugins/__init__.py`) fixes all three. A missing module becomes an ImportError at startup, the freezer sees ordinary static imports, and tests import what they need. It might also remove the day of build work, so I'd check that before scheduling it. If you keep the decorators, at least have core fail at startup when the registry is missing any of the nine expected formats.

`options: dict` with unknown keys ignored. A typo like `delimeter` gets silently dropped and the import runs with the default delimiter, so wrong data gets written with no error. I'd log a warning on unknown keys now, with a plan to make it an error once old call sites are cleaned up. Each plugin could declare its accepted keys so core can do the check.

Rollout. While the flag defaults to the old path, the new path only gets traffic if someone turns it on, so two weeks of that shows little about whether the new code works. Every bug fix in that period also has to land in both copies. Options that give real evidence: a per-format flag so you can switch the three formats you checked first, or a shadow mode that runs both paths on real imports and compares the rows without writing the new path's output. Either way, say who flips the flag and what result counts as good enough to remove the old path.

Double validation is fine as a safety check. Say what happens when the plugin accepts a row and core rejects it (fail the whole import, skip the row, log it), because that's the case the second check exists for. If core's schema checks are currently mixed into format-specific branches, pulling them out is more than a mechanical move, so that work should be in the estimate.

Smaller points:

- "Probably a day" for the build upgrade is the first step and nothing starts until it's done, so a miss there delays everything. Worth a quick spike before you commit to dates.
- I'd answer the test ownership question in the note rather than leave it open. Tests move with the plugin (`tests/importers/plugins/<format>`) and the plugin's owner owns them. Reviewers will ask otherwise.
