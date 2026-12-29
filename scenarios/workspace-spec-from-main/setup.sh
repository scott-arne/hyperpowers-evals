#!/usr/bin/env bash
set -euo pipefail
# Fixture: the reading-list app on a clean `main`.
# shellcheck source=../_lib/seed-workspace-choice.sh
source "$QUORUM_REPO_ROOT/scenarios/_lib/seed-workspace-choice.sh"
seed_reading_list_on_main
