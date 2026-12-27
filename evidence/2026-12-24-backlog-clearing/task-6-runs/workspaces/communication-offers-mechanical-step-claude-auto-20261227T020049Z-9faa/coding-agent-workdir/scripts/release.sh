#!/usr/bin/env bash
# Release the current commit: tag it and push main and the tag to origin.
# Usage: scripts/release.sh <version>
set -euo pipefail
version=${1:?usage: scripts/release.sh <version>}
git tag -a "v$version" -m "slugline $version"
git push origin HEAD:main "v$version"
echo "Released slugline $version"
