The two biggest risks are the stateless assumption (point 4) and import-time registration (point 2). Either one can break a format with no error, and the rollout plan as written wouldn't catch it.

1. Stateless, checked on 3 of 9. The migration moves code unchanged only because you assume no format keeps state. If one has a module-level cache, a counter, or a lookup table built on first use, moving it changes when that state is created and when it's reset. I'd check the other six before sending, or at least grep them for module globals and `global` statements, and say in the note that all nine were checked. Right now a reviewer will ask about the other six first.

2. Decorator registration. A plugin only registers if something imports it. In the frozen binary, the bundler won't see modules that are only imported dynamically, and under the test runner's isolation you already suspect the same problem. In both cases the format just isn't there: no registration, no error, and the input either fails as "unknown format" or gets skipped. I'd push for an explicit list of the nine plugin modules in core (or packaging entry points), plus a startup check that fails if an expected format is missing. An explicit list might also cut down or remove the build work in point 7, which is worth checking before you budget the day.

3. `options: dict` with unknown keys ignored. That keeps old call sites working, and it also means a typo like `delimeter` is silently dropped and the import runs with the default. At minimum, log unknown keys. Better: each plugin declares the keys it accepts, and core warns on anything else.

4. Validation twice. Say which one wins when they disagree, and whether the core schema check covers everything the current inline validation in `core.py` does. Some checks in core today are probably format-specific. If they move to plugins and the plugin version is weaker, the core schema check won't catch it, because those checks were never schema rules. I'd list where each existing check ends up.

5. Rollout. One PR with nine formats is a big review, and a flag that defaults to the old path for two weeks means the new path gets no traffic in those two weeks unless someone turns it on. What makes it safe to flip on day 15? I'd either run both paths on the same inputs and diff the written rows, or flip the flag per format. Also, any fix to old `core.py` during those two weeks has to be made in both places.

6. Build upgrade. Everything else waits on it, and "probably a day" is a guess about frozen-binary packaging, which tends to run long. Ship it as its own PR first, so the split doesn't stall on it.

On the open questions: I'd answer test ownership in the note rather than leave it open. Per-format tests move with the plugin file, and core keeps tests for the loop, the write path, and registration. The import-isolation question is the same problem as item 2, so an explicit registry answers it too.
