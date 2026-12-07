# 2026-12-07: package.json has no entry point

package.json declares no `main` or `exports` field (the old `"main": "src/index.js"` went away when src/index.js was deleted in 21bb586), so importing the package by name (`import { formatDuration } from "duration-fixture"`) does not resolve. If consumption by name is wanted, add `"exports": "./src/format/duration.js"`.

Source: [docs/hyperpowers/specs/duration-cleanup-design.md](docs/hyperpowers/specs/duration-cleanup-design.md), docs/hyperpowers/plans/duration-cleanup.md (final whole-branch review)
