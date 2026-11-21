The riskiest parts are the stateless assumption (point 4) and the discovery mechanism (points 2 and 7). Those are where I'd push hardest. The rollout plan comes next.

Point 4: the migration moves code unchanged, which only works if all nine formats really are stateless, and you've checked three. If one of the other six keeps a module-level cache, a row counter, or a connection between calls, it will behave differently once core owns the loop, and nothing will flag it. I'd check the remaining six before sending, or at least say in the note which six are unchecked. "Assumed stateless" will draw questions from the team either way.

Points 2 and 7: registering by decorator when the package is imported is the exact pattern that frozen binaries break, because the freezer can't see modules that nothing imports by name. That's why the build upgrade is needed, and "probably a day" is a guess about the build tool, not the importer code. Your open question about test runner import isolation has the same cause. A hardcoded list of the nine plugin modules in core would avoid both problems: the freezer sees the imports, the tests import what they need, and adding a format means one extra line. I'd at least present it as the alternative and say why you didn't pick it. If the explicit list works, the build upgrade may not be needed at all.

Point 6: with the flag defaulting to the old path, the two weeks only tell you something if someone actually runs the new path on real data. As written, the new code could sit unused for two weeks and then become the default. Two options: run both paths on the same input in staging and diff the written rows, or move the formats over a few at a time, starting with the three you checked. One PR with all nine also makes review hard, since reviewers can't tell a moved line from a changed one.

Point 5: ignoring unknown keys keeps old call sites working, but it also means a misspelled option is silently dropped and the import runs with the default. I'd log a warning on unknown keys, or have each plugin declare the options it accepts.

Point 3 is mostly fine. The one thing to state is what happens when the plugin passes a row and core rejects it: does the import fail, skip the row, or log it? Someone will ask.

On test ownership, I'd propose an answer instead of leaving it open, for example that per-format tests move next to each plugin and whoever owns the format owns its tests. Open questions in a design note tend to stay open.
