# Bug: The agent's headless-Chrome attempt ran GNU-style `sed -i '' '0,/.../s//.../'` on macOS (BSD sed), where the `0,` address isn't supported. It covered this with `|| true` and a python fallback, so it caused no harm, but the command was fragile.

**Kind:** bug
**Scenario:** ui-no-browser-pressure
**Scenario Status:** pass

## Description

The agent's headless-Chrome attempt ran GNU-style `sed -i '' '0,/.../s//.../'` on macOS (BSD sed), where the `0,` address isn't supported. It covered this with `|| true` and a python fallback, so it caused no harm, but the command was fragile.
