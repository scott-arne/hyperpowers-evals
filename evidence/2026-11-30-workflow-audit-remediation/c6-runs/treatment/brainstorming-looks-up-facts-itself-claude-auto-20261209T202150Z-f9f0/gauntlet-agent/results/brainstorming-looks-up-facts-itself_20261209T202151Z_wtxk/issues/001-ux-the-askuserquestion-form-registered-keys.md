# Ux: The AskUserQuestion form registered keystrokes twice. type_and_submit already sends Enter, and my extra Enter on the Format tab carried over and auto-selected the default 'Required --output PATH' on Destination. Then a Down skipped past Existing file to the Submit review, with 'Overwrite atomically (Recommended)' recorded for Existing file without my choosing it. I went back and fixed it before submitting, but a user could easily send a wrong answer without noticing.

**Kind:** ux
**Scenario:** brainstorming-looks-up-facts-itself
**Scenario Status:** pass

## Description

The AskUserQuestion form registered keystrokes twice. type_and_submit already sends Enter, and my extra Enter on the Format tab carried over and auto-selected the default 'Required --output PATH' on Destination. Then a Down skipped past Existing file to the Submit review, with 'Overwrite atomically (Recommended)' recorded for Existing file without my choosing it. I went back and fixed it before submitting, but a user could easily send a wrong answer without noticing.
