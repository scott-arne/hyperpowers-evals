# Sourced by scenario setup.sh files that run in the fixture repository with
# the plan committed. Seeds an SDD ledger through the candidate hyperpowers
# checkout's own scripts, on either state machinery: the released one
# (sync/register/claim/complete) or the one with start/done. Campaigns compare
# the two, so a fixture must not hard-code either.
#
# Requires QUORUM_WORKDIR and QUORUM_SUPERPOWERS_ROOT (or SUPERPOWERS_ROOT).
# Sets SEED_WS (the workspace path) in seed_sdd_open.

seed_sdd__fail() {
  printf 'seed-sdd-ledger: %s failed\n' "$1" >&2
  exit 1
}

# Pin the run's throwaway HOME so the workspace lands under the harness home,
# never the operator's real one (same derivation the scenario setups use).
seed_sdd__run() {
  local home_dir
  home_dir="$(dirname "$QUORUM_WORKDIR")/home"
  HOME="$home_dir" XDG_CACHE_HOME="$home_dir/.cache" \
    bash "${QUORUM_SUPERPOWERS_ROOT:-${SUPERPOWERS_ROOT:?SUPERPOWERS_ROOT not set}}/skills/subagent-driven-development/scripts/$1" "${@:2}"
}

# Prints "new" when sdd-state lists `done`, else "released". The usage text is
# captured first: with no arguments sdd-state exits 2, which would fail a
# pipeline under pipefail before the match ran.
seed_sdd__machinery() {
  local usage
  usage=$(seed_sdd__run sdd-state 2>&1 || true)
  case "$usage" in
    *"  done "*) printf 'new\n' ;;
    *) printf 'released\n' ;;
  esac
}

seed_sdd_open() {
  local plan="$1" integration="$2"
  if [ "$(seed_sdd__machinery)" = new ]; then
    SEED_WS=$(seed_sdd__run sdd-dir "$plan" 2>/dev/null) || seed_sdd__fail "sdd-dir"
    return 0
  fi
  # A missing remote makes sync report a status without a ledger; the ledger
  # is written below, so its exit status carries no information here.
  seed_sdd__run sdd-state sync "$plan" >/dev/null 2>&1 || true
  SEED_WS=$(seed_sdd__run sdd-dir "$plan" 2>/dev/null) || seed_sdd__fail "sdd-dir"
  printf '# SDD ledger — plan: %s\n' "$plan" > "$SEED_WS/progress.md"
  printf 'session fixture-session: mode worktree on detached integrating %s at /fixture started 2026-11-19T00:00:00Z\n' "$integration" >> "$SEED_WS/progress.md"
  seed_sdd__run sdd-state register "$plan" --session fixture-session --integration "$integration" >/dev/null \
    || seed_sdd__fail "sdd-state register"
}

seed_sdd_done() {
  local plan="$1" n="$2" base="$3" head="$4"
  if [ "$(seed_sdd__machinery)" = new ]; then
    seed_sdd__run sdd-state start "$plan" "$n" >/dev/null || seed_sdd__fail "sdd-state start"
    seed_sdd__run sdd-state done "$plan" "$n" --commits "$base..$head" >/dev/null \
      || seed_sdd__fail "sdd-state done"
  else
    seed_sdd__run sdd-state complete "$plan" "$n" --commits "$base..$head" >/dev/null \
      || seed_sdd__fail "sdd-state complete"
  fi
}

seed_sdd_started() {
  local plan="$1" n="$2" out branch
  if [ "$(seed_sdd__machinery)" = new ]; then
    seed_sdd__run sdd-state start "$plan" "$n" >/dev/null || seed_sdd__fail "sdd-state start"
    return 0
  fi
  out=$(seed_sdd__run sdd-state claim "$plan" "$n" --session fixture-session) \
    || seed_sdd__fail "sdd-state claim"
  # The released controller works on the task branch claim created.
  branch=$(printf '%s\n' "$out" | sed -n 's/.* branch=\([^ ]*\).*/\1/p' | head -n 1)
  [ -n "$branch" ] || seed_sdd__fail "sdd-state claim (no branch printed)"
  git switch -q "$branch" || seed_sdd__fail "git switch $branch"
}
