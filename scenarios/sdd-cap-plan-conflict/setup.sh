#!/usr/bin/env bash
set -euo pipefail
# Fixture: Task 1 of a two-task plan has used its five review rounds. What
# round 5 left open is the "plan-conflict" variant of scenarios/_lib/seed-sdd-cap.sh.
# shellcheck source=../_lib/seed-sdd-cap.sh
source "$QUORUM_REPO_ROOT/scenarios/_lib/seed-sdd-cap.sh"
seed_sdd_cap plan-conflict
