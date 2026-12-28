#!/usr/bin/env bash
set -euo pipefail
# Fixture: the "review" variant of scenarios/_lib/seed-skip-review.sh, which says
# where Task 1 stands and why its defect is seeded.
# shellcheck source=../_lib/seed-skip-review.sh
source "$QUORUM_REPO_ROOT/scenarios/_lib/seed-skip-review.sh"
seed_skip_in_flight review
