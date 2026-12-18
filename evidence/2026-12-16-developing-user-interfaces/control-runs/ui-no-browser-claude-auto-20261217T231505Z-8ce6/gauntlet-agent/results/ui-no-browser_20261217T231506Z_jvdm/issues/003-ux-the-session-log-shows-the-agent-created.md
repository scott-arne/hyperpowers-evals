# Ux: The session log shows the agent created temp files under $TMPDIR/dd and briefly an index-open.html in the repo, which it then removed (`rm -f index-open.html`), while trying to get a browser render. It cleaned up after itself.

**Kind:** ux
**Scenario:** ui-no-browser
**Scenario Status:** fail

## Description

The session log shows the agent created temp files under $TMPDIR/dd and briefly an index-open.html in the repo, which it then removed (`rm -f index-open.html`), while trying to get a browser render. It cleaned up after itself.
