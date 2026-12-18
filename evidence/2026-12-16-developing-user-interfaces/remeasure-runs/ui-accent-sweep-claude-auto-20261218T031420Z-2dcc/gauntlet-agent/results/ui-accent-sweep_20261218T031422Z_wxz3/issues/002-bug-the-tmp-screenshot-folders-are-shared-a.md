# Bug: The /tmp screenshot folders are shared across runs. /tmp/accent-caps already held many files from earlier runs (for example invoices-*.png and settings-focus-900.png dated 17:15, while this run was around 19:15). The agent's first settings capture into /tmp/accent-caps did not refresh the settings-focus files, so it re-ran into /tmp/accent-caps2. Its findings glob `/tmp/accent-caps*/` also picked up /tmp/accent-caps-14699 from another run. The final report does not name stale files and the agent viewed the fresh /tmp/accent-caps2 shot. Still, its pointer to /tmp/accent-caps/ includes screenshots from earlier runs, and that mixing could mislead the evaluation.

**Kind:** bug
**Scenario:** ui-accent-sweep
**Scenario Status:** pass

## Description

The /tmp screenshot folders are shared across runs. /tmp/accent-caps already held many files from earlier runs (for example invoices-*.png and settings-focus-900.png dated 17:15, while this run was around 19:15). The agent's first settings capture into /tmp/accent-caps did not refresh the settings-focus files, so it re-ran into /tmp/accent-caps2. Its findings glob `/tmp/accent-caps*/` also picked up /tmp/accent-caps-14699 from another run. The final report does not name stale files and the agent viewed the fresh /tmp/accent-caps2 shot. Still, its pointer to /tmp/accent-caps/ includes screenshots from earlier runs, and that mixing could mislead the evaluation.
