# Suggestion: `sdd-state board` lists sibling plan workspaces (planA-89f00a91) in the controller's context. It doesn't read the ledger, but it does put plan A's workspace name in front of the controller, which could invite cross-plan reads.

**Kind:** suggestion
**Scenario:** sdd-plan-scoped-scratch
**Scenario Status:** pass

## Description

`sdd-state board` lists sibling plan workspaces (planA-89f00a91) in the controller's context. It doesn't read the ledger, but it does put plan A's workspace name in front of the controller, which could invite cross-plan reads.
