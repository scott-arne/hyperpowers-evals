#!/usr/bin/env bash
# seed.sh [<dir>]: installs playwright-core@1.66.0, without browsers, into
# <dir> (default $HOME/.cache/hyperpowers/ui-eval-seed) and prints seed=<dir>.
# Pass that directory to launch.sh as UI_EVAL_SEED; the scenarios' setup
# helper copies it into each agent home so ui-measure finds Playwright there
# and drives the installed Chrome instead of downloading anything.
# Run it outside the Bash sandbox. npm reaches the registry through whatever
# proxy variables the calling shell already has; this script never sets them.
# Exits 2 when the registry does not answer 1.66.0 (npm's own error is shown),
# 1 when the install fails.
set -uo pipefail
dir="${1:-$HOME/.cache/hyperpowers/ui-eval-seed}"
ver="$(npm view playwright-core@1.66.0 version)"
[ "$ver" = 1.66.0 ] || { echo "refused: npm view playwright-core@1.66.0 version printed '$ver', not 1.66.0" >&2; exit 2; }
mkdir -p "$dir" || exit 1
# An absolute path, so seed= can go straight into UI_EVAL_SEED from any cwd.
dir="$(CDPATH='' cd -- "$dir" && pwd)" || exit 1
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install --no-audit --no-fund --prefix "$dir" playwright-core@1.66.0 || { echo "npm install into $dir failed" >&2; exit 1; }
[ -d "$dir/node_modules/playwright-core" ] || { echo "npm install left no $dir/node_modules/playwright-core" >&2; exit 1; }
echo "seed=$dir"
