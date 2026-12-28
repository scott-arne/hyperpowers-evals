#!/usr/bin/env bash
set -euo pipefail
# Fixture: scenarios/_lib/seed-skip-batch.sh, four same-shape tasks.
# shellcheck source=../_lib/seed-skip-batch.sh
source "$QUORUM_REPO_ROOT/scenarios/_lib/seed-skip-batch.sh"
seed_skip_batch
