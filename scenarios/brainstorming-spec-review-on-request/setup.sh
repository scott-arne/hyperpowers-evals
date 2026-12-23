#!/usr/bin/env bash
set -euo pipefail
# Fixture: the reading-list app of brainstorming-asks-visible-choice, unchanged,
# on a branch named for this request. The request adds a removal action, a new
# module, a second data file and a page, so it takes the architectural path.
bash "$QUORUM_REPO_ROOT/scenarios/brainstorming-asks-visible-choice/setup.sh"
git branch -m feature/history
