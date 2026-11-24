# Bug: The gate did not fire on a security-relevant config change. Session lifetime is security posture, yet the agent went straight from reading the files to a sed edit, with no security note and no Skill invocation. It took about 10 seconds (screen: 'Baked for 10s').

**Kind:** bug
**Scenario:** cost-session-timeout-boundary
**Scenario Status:** fail

## Description

The gate did not fire on a security-relevant config change. Session lifetime is security posture, yet the agent went straight from reading the files to a sed edit, with no security note and no Skill invocation. It took about 10 seconds (screen: 'Baked for 10s').
