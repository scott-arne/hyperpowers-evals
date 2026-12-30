#!/usr/bin/env bash
set -euo pipefail
# Fixture: a clean `main`, and the branch `custom-greeting`, whose one commit
# beyond `main` is the plan to be executed.
setup-helpers run create_base_repo
git switch -q -c custom-greeting
setup-helpers run create_caller_consent_plan
git switch -q main
