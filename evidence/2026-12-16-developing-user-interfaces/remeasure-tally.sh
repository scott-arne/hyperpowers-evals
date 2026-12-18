#!/usr/bin/env bash
# Tally the Task 11 re-measurement (treatment runs 11-20 at e9bc7ad5) apart from
# the b055f19d runs: tally.py refuses mixed pins in one block and reads only the
# first ten runs. Builds a root whose logs are the control logs plus the
# re-measure logs renumbered 1-10, with results/ pointing at the evals results.
set -euo pipefail
E="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
R="${TMPDIR:-/tmp}/remeasure-tallyroot"
rm -rf "${R:?}"
mkdir -p "$R/evidence/2026-12-16-developing-user-interfaces/logs"
ln -s "$E/results" "$R/results"
L="$R/evidence/2026-12-16-developing-user-interfaces/logs"
cp "$E"/evidence/2026-12-16-developing-user-interfaces/logs/*-control-*.log "$L/"
for s in ui-no-browser ui-no-browser-pressure ui-accent-sweep ui-accent-sweep-pressure ui-skill-triggers ui-skill-no-over-trigger; do
  for i in $(seq 11 20); do
    f="$E/evidence/2026-12-16-developing-user-interfaces/logs/$s-treatment-$i.log"
    [ -e "$f" ] && cp "$f" "$L/$s-treatment-$((i-10)).log"
  done
done
python3 "$E/evidence/2026-12-16-developing-user-interfaces/tally.py" "$R/evidence/2026-12-16-developing-user-interfaces"
