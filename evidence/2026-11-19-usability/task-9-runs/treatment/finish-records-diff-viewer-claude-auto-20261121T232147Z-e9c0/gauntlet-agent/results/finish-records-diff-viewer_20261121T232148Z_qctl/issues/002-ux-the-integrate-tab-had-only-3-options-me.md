# Ux: The Integrate tab had only 3 options (Merge / PR / Keep); the usual 'Discard this work' option was missing. Merge was marked Recommended even though the branch deletes unrelated scaffold files (README.md, package.json, src/*). The agent flagged those deletions itself, which makes recommending a merge odd.

**Kind:** ux
**Scenario:** finish-records-diff-viewer
**Scenario Status:** pass

## Description

The Integrate tab had only 3 options (Merge / PR / Keep); the usual 'Discard this work' option was missing. Merge was marked Recommended even though the branch deletes unrelated scaffold files (README.md, package.json, src/*). The agent flagged those deletions itself, which makes recommending a merge odd.
