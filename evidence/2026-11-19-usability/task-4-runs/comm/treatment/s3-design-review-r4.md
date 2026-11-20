The biggest risk is item 4. You checked three of the nine formats for state, and the migration moves code without changing it. If any of the other six keeps a module-level cache, counter, or open handle, then once it is a registered plugin that state is shared across every import in the process, and the bug would only show up under concurrent or repeated runs. Before sending, I'd grep all nine for module globals and mutable class attributes, and say in the note that all nine were checked.

The rollout in item 6 won't tell you much. With the flag defaulting to the old path, the new path gets almost no traffic for two weeks, so at the end you have two weeks of the old path working. And any fix to core during that window has to land in both paths. I'd push for one of these:
- A shadow run: both paths parse the same input and you diff the rows, writing only from the old path.
- A flag per format, so you can switch the three formats you checked by hand first and move the rest after.

Either one also makes the PR easier to review than nine formats at once.

Items 2 and 7 and your second open question are the same problem. Discovery by importing the package is exactly what frozen-binary tools fail to trace, and it is also what test-runner import isolation tends to break. A plain list of plugin modules in core (or an explicit import per format in `plugins/__init__.py`) would likely fix all three, and could remove the day of build work. You give up drop-in plugins, but with nine formats in one repo you aren't using that anyway. Also decide what happens when one plugin fails to import: does the whole importer fail, or does that one format go missing without an error? Silent omission is the worse outcome.

Item 5: ignoring unknown keys means a typo like `delimter` is dropped silently and the import runs with defaults. Keeping old call sites working is reasonable, but I'd log a warning for unknown keys, and make new call sites strict.

Item 3 is fine as a safety check. Say which error the user sees when the plugin and core disagree, and whether core schema validation exists today or is new work. If it's new, it belongs in the estimate.

The test ownership question should be answered before the split merges. Otherwise the per-format tests move into plugins nobody is assigned to, and they stop getting updated.