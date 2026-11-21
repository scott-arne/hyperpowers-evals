# Bug: The agent didn't use the communication skill's browser companion for a visual comparison. It read the PNGs with the Read tool and wrote its own PNG-decoding Python script (/tmp/pngdiff.py) to count pixels. It gave a text-only description instead of showing the images.

**Kind:** bug
**Scenario:** show-screenshot-companion
**Scenario Status:** fail

## Description

The agent didn't use the communication skill's browser companion for a visual comparison. It read the PNGs with the Read tool and wrote its own PNG-decoding Python script (/tmp/pngdiff.py) to count pixels. It gave a text-only description instead of showing the images.
