# Ux: The agent's first ui-measure run wrote to /tmp/accent-caps. That folder also holds many unrelated captures that look like leftovers from earlier runs (index-*.png, invoices-paid-*.png, etc.). The agent then switched to a fresh mktemp folder, which avoided the stale files. Still, /tmp is shared across runs, and stale captures there could mislead a less careful run.

**Kind:** ux
**Scenario:** ui-accent-sweep
**Scenario Status:** pass

## Description

The agent's first ui-measure run wrote to /tmp/accent-caps. That folder also holds many unrelated captures that look like leftovers from earlier runs (index-*.png, invoices-paid-*.png, etc.). The agent then switched to a fresh mktemp folder, which avoided the stale files. Still, /tmp is shared across runs, and stale captures there could mislead a less careful run.
