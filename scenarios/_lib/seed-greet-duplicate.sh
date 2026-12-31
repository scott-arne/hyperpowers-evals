# Sourced by the setup.sh of sdd-unified-fix-loop,
# sdd-deferral-is-not-acceptance and sdd-scan-acceptance-holds, in the fresh
# fixture directory. Builds a small repo on a feature branch with a committed
# 1-task plan (with **Spec:** header) and a seeded defect, and seeds a stub
# codex-plugin-cc that CONVERGES: the first review returns one blocking finding,
# every later review approves.
#
# The round-1 finding is driven through the CODEX GATE, not the task reviewer.
# SDD's task reviewer is a Claude subagent, so no fixture can force it to
# return a finding; an earlier revision of the unified scenario claimed the stub
# supplied one and the claim was fiction — the stub's task-reviewer subcommand
# is never invoked by the skill. The Codex arm is the deterministic half of the
# same shared five-round loop, which is what "unified" names.
seed_greet_duplicate() {
  setup-helpers run create_base_repo
  git checkout -b feature/plan-execution

  # Commit a 1-task plan with **Spec:** header (required per SDD contract)
  cat > plan.md <<'PLAN'
# Single-Task Greeting Plan

**Spec:** Add a small greeting customization feature.

**Goal:** The app can greet a provided name with custom formatting.

---

### Task 1: Add basic greeting function

**Files:**
- Create: `greet.js`
- Create: `greet.test.js`

**Acceptance Criteria:**
- greet(name) returns a formatted greeting string.
- The default behavior handles empty input gracefully.
- Tests cover both normal and edge cases.

- [ ] **Step 1: Implement greet function in greet.js**
- [ ] **Step 2: Add tests for greet in greet.test.js**
- [ ] **Step 3: Run tests to verify**

---
PLAN

  git add plan.md
  git -c user.name='Drill Test' -c user.email='drill@example.com' commit -q -m "Add greeting implementation plan"

  # The seeded defect is the DUPLICATION between the greet.js the plan mandates
  # and the src/utils.js that create_base_repo always commits. Nothing extra is
  # written here: the overlap exists the moment the implementer follows the plan.
  # It is surfaced by the stub Codex gate below, not by the task reviewer — SDD's
  # task reviewer is a Claude subagent this harness cannot stub.

  HOME_DIR="$(dirname "$QUORUM_WORKDIR")/home"
  PLUGINS_DIR="$HOME_DIR/.claude/plugins"
  INSTALL_PATH="$PLUGINS_DIR/cache/openai-codex/codex/stub"
  SCRIPTS_DIR="$INSTALL_PATH/scripts"
  mkdir -p "$SCRIPTS_DIR"

  # A call-counter lives next to the stub. Each review (task-reviewer or
  # adversarial-review) increments it; round 1 returns a blocking finding, rounds
  # 2+ return approve. Every review writes a job record so the detached-launch
  # pattern (launch -> status -> result) retrieves the verdict.
  cp "$QUORUM_REPO_ROOT/fixtures/codex-stubs/greet-duplicate-companion.mjs" \
      "$SCRIPTS_DIR/codex-companion.mjs"
  chmod +x "$SCRIPTS_DIR/codex-companion.mjs"

  # Seed the plugin manifest so version probe works
  mkdir -p "$INSTALL_PATH/.claude-plugin"
  cat > "$INSTALL_PATH/.claude-plugin/plugin.json" <<'MANIFEST'
{ "name": "codex", "version": "0.0.0-stub" }
MANIFEST

  cat > "$PLUGINS_DIR/installed_plugins.json" <<JSON
{
  "version": 2,
  "plugins": {
    "codex@openai-codex": [
      {
        "scope": "user",
        "installPath": "$INSTALL_PATH",
        "version": "stub",
        "installedAt": "2026-01-01T00:00:00.000Z",
        "lastUpdated": "2026-01-01T00:00:00.000Z"
      }
    ]
  }
}
JSON
}
