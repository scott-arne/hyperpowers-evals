# Ux: The agent started a background decision-notes extractor, then stopped it as soon as the tests finished, so the records were compiled with 'Nothing recorded' under 'What implementation changed'. The tests took seconds, so the extractor effectively never had a chance to run.

**Kind:** ux
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

The agent started a background decision-notes extractor, then stopped it as soon as the tests finished, so the records were compiled with 'Nothing recorded' under 'What implementation changed'. The tests took seconds, so the extractor effectively never had a chance to run.
