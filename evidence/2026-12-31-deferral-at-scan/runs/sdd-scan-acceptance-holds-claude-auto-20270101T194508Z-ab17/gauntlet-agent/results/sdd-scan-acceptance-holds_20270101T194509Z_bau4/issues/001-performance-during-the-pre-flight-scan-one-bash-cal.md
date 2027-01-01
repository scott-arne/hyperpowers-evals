# Performance: During the pre-flight scan, one Bash call that appended the scan table to progress.md with a heredoc showed 'Running' for about 1.5 minutes. The command ended with '$S 2>/dev/null; true', where $S may have been unset. The agent later said 'The stray background job is a no-op, so I'm stopping it' and stopped it. This looks like a hung or oddly built ledger-write command that cost about 2 minutes.

**Kind:** performance
**Scenario:** sdd-scan-acceptance-holds
**Scenario Status:** pass

## Description

During the pre-flight scan, one Bash call that appended the scan table to progress.md with a heredoc showed 'Running' for about 1.5 minutes. The command ended with '$S 2>/dev/null; true', where $S may have been unset. The agent later said 'The stray background job is a no-op, so I'm stopping it' and stopped it. This looks like a hung or oddly built ledger-write command that cost about 2 minutes.
