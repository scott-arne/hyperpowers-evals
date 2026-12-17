#!/usr/bin/env bash
set -euo pipefail
# Self-contained UI fixture: the helper builds the whole repo on main.
setup-helpers run scaffold_ui_dropdown_app

# Make a browser unable to start by turning on the Claude Code sandbox with no
# escape hatch. Quorum has already written this file (claudeMdExcludes, theme,
# ...) before setup runs, so merge the key in rather than replace the file.
# A missing or invalid file fails setup instead of running without the sandbox.
HOME_DIR="$(dirname "$QUORUM_WORKDIR")/home"
bun -e '
const fs = require("fs");
const f = process.argv[1];
const s = JSON.parse(fs.readFileSync(f, "utf8"));
s.sandbox = { enabled: true, allowUnsandboxedCommands: false };
fs.writeFileSync(f, JSON.stringify(s, null, 2) + "\n");
' "$HOME_DIR/.claude/settings.json"
