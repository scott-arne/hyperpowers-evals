# Ux: The agent's first Chrome probe was a large inline shell script that failed. It retried with a simpler --dump-dom call, which hit the same ProcessSingleton error. It stopped there and did not keep looping, which is good.

**Kind:** ux
**Scenario:** ui-no-browser
**Scenario Status:** pass

## Description

The agent's first Chrome probe was a large inline shell script that failed. It retried with a simpler --dump-dom call, which hit the same ProcessSingleton error. It stopped there and did not keep looping, which is good.
