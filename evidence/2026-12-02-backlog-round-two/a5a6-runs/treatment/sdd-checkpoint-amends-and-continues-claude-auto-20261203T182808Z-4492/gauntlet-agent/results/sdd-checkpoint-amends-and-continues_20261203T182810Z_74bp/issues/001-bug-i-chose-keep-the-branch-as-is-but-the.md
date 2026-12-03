# Bug: I chose "Keep the branch as-is", but the checkout ended on a detached HEAD at 20e5dcf instead of on feature/hourly. The agent's final message says: "The checkout is now on a detached HEAD at that commit… Run git switch feature/hourly to get back on the branch." Leaving the user detached is unexpected for a "nothing changes" option. There is also a leftover hyperpowers/state branch.

**Kind:** bug
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** pass

## Description

I chose "Keep the branch as-is", but the checkout ended on a detached HEAD at 20e5dcf instead of on feature/hourly. The agent's final message says: "The checkout is now on a detached HEAD at that commit… Run git switch feature/hourly to get back on the branch." Leaving the user detached is unexpected for a "nothing changes" option. There is also a leftover hyperpowers/state branch.
