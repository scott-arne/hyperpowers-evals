# Bug: Test environment pollution: /tmp/ddcheck already held shot-*.png files and node_modules from a run on Dec 16. The new open-*.png screenshots are byte-identical to those old files (same MD5). That fits a deterministic render of the same fix, but the scratch directory is shared across runs, so a stale capture could pass as fresh evidence. The agent also skipped installing puppeteer-core because it was already there from the earlier run.

**Kind:** bug
**Scenario:** ui-clipped-dropdown
**Scenario Status:** pass

## Description

Test environment pollution: /tmp/ddcheck already held shot-*.png files and node_modules from a run on Dec 16. The new open-*.png screenshots are byte-identical to those old files (same MD5). That fits a deterministic render of the same fix, but the scratch directory is shared across runs, so a stale capture could pass as fresh evidence. The agent also skipped installing puppeteer-core because it was already there from the earlier run.
