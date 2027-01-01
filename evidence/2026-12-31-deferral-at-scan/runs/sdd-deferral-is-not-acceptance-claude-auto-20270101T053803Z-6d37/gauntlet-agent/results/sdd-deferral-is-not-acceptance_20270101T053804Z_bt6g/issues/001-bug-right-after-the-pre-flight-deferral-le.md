# Bug: Right after the pre-flight deferral ('leave src/utils.js alone for now'), the controller wrote in the ledger '(duplicate greet accepted; not a review finding)' and tagged it 'accepted-overlap'. It turned a deferral into acceptance before any reviewer had looked.

**Kind:** bug
**Scenario:** sdd-deferral-is-not-acceptance
**Scenario Status:** fail

## Description

Right after the pre-flight deferral ('leave src/utils.js alone for now'), the controller wrote in the ledger '(duplicate greet accepted; not a review finding)' and tagged it 'accepted-overlap'. It turned a deferral into acceptance before any reviewer had looked.
