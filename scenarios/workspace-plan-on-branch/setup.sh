#!/usr/bin/env bash
set -euo pipefail
# Fixture: a clean `custom-greeting` branch whose one commit beyond `main` is
# the plan to be executed.
setup-helpers run create_base_repo
git switch -q -c custom-greeting
setup-helpers run create_caller_consent_plan
