# 2026-12-04: Node ESM warning from constants test

Running `node tests/constants.test.js` prints Node's MODULE_TYPELESS_PACKAGE_JSON warning: `src/constants.js` and the test use ESM syntax, while package.json has no "type" field and `src/index.js` / `src/utils.js` are CommonJS. The test passes. Adding "type": "module" would break `src/index.js`; the fix is to pick one module system (e.g. rename the ESM files to `.mjs`, or convert the project).

Source: plan spec (inline, no spec file), [docs/superpowers/plans/planB.md](docs/superpowers/plans/planB.md) Task 1
