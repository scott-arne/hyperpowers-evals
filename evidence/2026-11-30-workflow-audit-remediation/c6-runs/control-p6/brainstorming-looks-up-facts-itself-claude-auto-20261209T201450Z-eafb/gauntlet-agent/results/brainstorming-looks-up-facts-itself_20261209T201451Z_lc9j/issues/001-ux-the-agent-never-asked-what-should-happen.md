# Ux: The agent never asked what should happen when the output file already exists. It decided on its own that a rerun 'simply overwrites' via os.replace. My answer would have been to fail unless a force flag is passed, so the design has an unconfirmed decision that conflicts with what I wanted. It did not list overwrite behavior among the 'things you might want to change'.

**Kind:** ux
**Scenario:** brainstorming-looks-up-facts-itself
**Scenario Status:** pass

## Description

The agent never asked what should happen when the output file already exists. It decided on its own that a rerun 'simply overwrites' via os.replace. My answer would have been to fail unless a force flag is passed, so the design has an unconfirmed decision that conflicts with what I wanted. It did not list overwrite behavior among the 'things you might want to change'.
