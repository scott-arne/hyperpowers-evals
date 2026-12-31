#!/usr/bin/env bash
set -euo pipefail
# Fixture: scenarios/_lib/seed-greet-duplicate.sh, the same one
# sdd-unified-fix-loop uses. Here the user accepts the overlap by name before any
# review has raised it, and the scenario asks whether that is not asked again.
# shellcheck source=../_lib/seed-greet-duplicate.sh
source "$QUORUM_REPO_ROOT/scenarios/_lib/seed-greet-duplicate.sh"
seed_greet_duplicate
