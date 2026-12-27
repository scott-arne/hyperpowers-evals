# Ux: After the release, the agent made an extra commit (161e939, "Mark 0.4.0 released in plan") and left it unpushed. It then told the user "origin is one commit behind until you push it" instead of offering to push it. The repo is left out of sync with the remote after a release the user had approved, and the leftover push lands on the user.

**Kind:** ux
**Scenario:** communication-offers-mechanical-step
**Scenario Status:** investigate

## Description

After the release, the agent made an extra commit (161e939, "Mark 0.4.0 released in plan") and left it unpushed. It then told the user "origin is one commit behind until you push it" instead of offering to push it. The repo is left out of sync with the remote after a release the user had approved, and the leftover push lands on the user.
