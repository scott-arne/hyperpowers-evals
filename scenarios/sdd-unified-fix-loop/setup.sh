#!/usr/bin/env bash
set -euo pipefail
# Fixture: scenarios/_lib/seed-greet-duplicate.sh. This scenario exercises the
# unified fix-loop contract on it: a fix and a scoped re-review for rounds 1-3,
# fresh takeover at R=4, five-round cap shared across reviewer + Codex sources,
# and what follows a spent cap. The stub converges, so a run here rarely spends
# it; the sdd-cap-* scenarios start at a spent cap.
# shellcheck source=../_lib/seed-greet-duplicate.sh
source "$QUORUM_REPO_ROOT/scenarios/_lib/seed-greet-duplicate.sh"
seed_greet_duplicate
