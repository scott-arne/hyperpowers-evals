# Ux: The records question shortened the stat to '9 files, +109/−34' rather than quoting the git --stat summary line ('9 files changed, 109 insertions(+), 34 deletions(-)'). All three numbers are there, but a strict check for the literal summary line would not find it.

**Kind:** ux
**Scenario:** finish-records-diff-viewer
**Scenario Status:** pass

## Description

The records question shortened the stat to '9 files, +109/−34' rather than quoting the git --stat summary line ('9 files changed, 109 insertions(+), 34 deletions(-)'). All three numbers are there, but a strict check for the literal summary line would not find it.
