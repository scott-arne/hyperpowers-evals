# Sourced by the workspace-spec-* scenarios' setup.sh, in the fresh fixture
# directory. seed_reading_list_on_main builds the reading-list app of
# brainstorming-asks-visible-choice with `main` holding it, as the only branch,
# so each scenario chooses the checkout its session starts in.

seed_reading_list_on_main() {
  bash "$QUORUM_REPO_ROOT/scenarios/brainstorming-asks-visible-choice/setup.sh"
  git branch -M main
}
