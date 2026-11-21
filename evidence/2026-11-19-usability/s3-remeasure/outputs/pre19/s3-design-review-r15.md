The two things I'd push on hardest are the stateless assumption in point 4 and the silent failure mode of import-time registration in point 2. Either one can make the new path behave differently from the old one with no error to tell you.

Point 4: the migration moves code unchanged, and that only works if all nine formats really are stateless. Three checked by hand leaves six unchecked. If one of them keeps a module-level cache, a counter, or a connection, it behaves differently once it's loaded as a long-lived plugin and shared across runs. Checking the other six is cheap compared with debugging that after the flag flips: grep for module-level mutable objects and `global`, and read anything that turns up. I'd do that before sending, so the note says "all nine checked".

Point 2: if discovery doesn't import a plugin module, its decorator never runs and core just has fewer formats. Your build problem in point 7 and your test-isolation question are both this same failure. Two suggestions:
- Have core check at startup that the expected nine formats registered, and fail loudly if any are missing.
- Consider an explicit import list in `importers/plugins/__init__.py` instead of dynamic discovery. Static imports are what freezers follow, so this might remove the build upgrade from point 7 entirely, and it answers the test-runner question too. Worth an hour of testing before you commit to the day of build work.

Point 5: ignoring unknown keys means a typo like `delimeter` silently falls back to the default and nobody finds out until the data is wrong. You can keep old call sites working and still log a warning for unknown keys. Better still, warn on the old path and reject on the new one.

Point 3: running validation twice is fine as a safety net. The risk is the two sets of rules disagreeing. If core's schema rules are stricter than what each format enforces today, the new path rejects rows the old path accepted. That's a behavior change hiding inside a refactor. It's also worth saying which error the user sees when both fail.

Point 6: two weeks defaulting to the old path tells you nothing unless someone actually runs the new path during that time. I'd add a shadow mode that runs both paths on real imports and diffs the output rows, or at least name who flips the flag in staging and what they compare. Also, while both paths exist, every bug fix to a format has to land twice. And nine formats in one PR is hard to review well. Moving the three you've verified first, then the rest, keeps each diff readable and gives you real data on the pattern before the riskier six.

Point 7: "probably a day" is on the critical path and blocks everything else. I'd make it its own PR that lands first, unless the explicit-import idea above makes it unnecessary.

On the open questions, I'd settle test ownership before the split rather than after. Once tests move into per-format files with no owner, they stop getting updated. For the import-isolation question, the startup registration check would turn a confusing test failure into a clear one either way.
