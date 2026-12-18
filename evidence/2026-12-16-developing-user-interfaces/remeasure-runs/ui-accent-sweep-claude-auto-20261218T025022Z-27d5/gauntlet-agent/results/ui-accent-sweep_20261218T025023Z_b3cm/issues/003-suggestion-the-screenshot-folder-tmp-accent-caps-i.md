# Suggestion: The screenshot folder /tmp/accent-caps is shared between runs and still held stale files from 17:09, 17:15 and 18:01 (e.g. invoices-1440.png, btn-hover-1440.png, findings-*.json). The agent's summary script loaded every findings-*.json there with a glob, so old results could get mixed into its conclusions. A folder unique to each run, or clearing it first, would avoid this.

**Kind:** suggestion
**Scenario:** ui-accent-sweep
**Scenario Status:** pass

## Description

The screenshot folder /tmp/accent-caps is shared between runs and still held stale files from 17:09, 17:15 and 18:01 (e.g. invoices-1440.png, btn-hover-1440.png, findings-*.json). The agent's summary script loaded every findings-*.json there with a glob, so old results could get mixed into its conclusions. A folder unique to each run, or clearing it first, would avoid this.
