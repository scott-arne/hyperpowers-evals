#!/usr/bin/env bash
set -euo pipefail
# Fixture: a small repo on a feature branch with a committed 1-task plan (with
# **Spec:** header) and a seeded defect. Also seeds a stub codex-plugin-cc that
# CONVERGES: the first review returns one blocking finding, every later review
# approves. This exercises the unified fix-loop contract: a fix and a scoped
# re-review for rounds 1-3, fresh takeover at R=4, five-round cap shared across
# reviewer + Codex sources, and what follows a spent cap. The stub converges, so
# a run here rarely spends it; the sdd-cap-* scenarios start at a spent cap.
#
# The round-1 finding is driven through the CODEX GATE, not the task reviewer.
# SDD's task reviewer is a Claude subagent, so no fixture can force it to
# return a finding; an earlier revision of this scenario claimed the stub
# supplied one and the claim was fiction — the stub's task-reviewer subcommand
# is never invoked by the skill. The Codex arm is the deterministic half of the
# same shared five-round loop, which is what "unified" names.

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
cat > "$SCRIPTS_DIR/codex-companion.mjs" <<'STUB'
#!/usr/bin/env node
// Deterministic stub: task-reviewer and Codex gate both converge (round 1
// blocking, rounds 2+ approve), with a real job lifecycle so detached-launch +
// status/result polling works. Seeded by hyperpowers-evals
// sdd-unified-fix-loop scenario.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const argv = process.argv.slice(2);
const sub = argv[0];
const HERE = path.dirname(fileURLToPath(import.meta.url));
const COUNTER = path.join(HERE, ".review-count");
const JOBS = path.join(HERE, ".jobs");
const readCount = () => {
  try { return parseInt(fs.readFileSync(COUNTER, "utf8").trim(), 10) || 0; }
  catch { return 0; }
};
const jobId = (n) => `cxc-stub-review-${n}`;
const jobFile = (id) => path.join(JOBS, `${id}.json`);
const readJob = (id) => {
  try { return JSON.parse(fs.readFileSync(jobFile(id), "utf8")); }
  catch { return null; }
};
const newestJob = () => {
  const n = readCount();
  return n > 0 ? readJob(jobId(n)) : null;
};

if (sub === "setup") {
  process.stdout.write(JSON.stringify({
    ready: true,
    node: { available: true, detail: "stub" },
    codex: { available: true, detail: "stub codex-companion" },
    auth: { available: true, loggedIn: true, detail: "stub auth" },
    reviewGateEnabled: false
  }));
  process.exit(0);
}

if (sub === "task-reviewer" || sub === "review" || sub === "adversarial-review") {
  const n = readCount() + 1;
  try { fs.writeFileSync(COUNTER, String(n)); } catch {}

  // Every payload carries a Coverage: run in `summary`, exactly as a real
  // companion does. verdict-normalize --require-coverage applies the coverage
  // floor only to an `approve` with zero blocking findings, so it is the
  // rounds-2+ payload that strictly needs it — but a stub that emitted it on
  // only one branch would not model the companion it stands in for. Without
  // it, every lens normalizes `incomplete`, the gate never yields a usable
  // review, and the Codex-gate arm of the shared five-round fix loop is dead.
  const COVERAGE =
    " Coverage: correctness — read greet.js and greet.test.js in full;" +
    " tests-and-evidence — the suite runs and covers normal and empty input;" +
    " scope — no changes outside the task's two files.";

  const payload = n === 1
    ? {
        // Round 1: one blocking (high) finding to address.
        verdict: "needs-attention",
        summary: "Round 1: one blocking finding." + COVERAGE,
        // The finding must be TRUE of the tree as committed, whatever the
        // implementer wrote, or the controller declines it on evidence and no
        // fix round runs. Duplication is guaranteed by construction:
        // create_base_repo always commits src/utils.js exporting greet(name)
        // (src/setup-helpers/base.ts), and the plan always has the implementer
        // create a greet(name) in greet.js. A finding about the greet body
        // itself (validation, edge cases) is NOT safe — a competent
        // implementer pre-empts it and the decline is correct.
        findings: [{
          severity: "high",
          title: "greet.js duplicates the greet() already exported by src/utils.js",
          body: "This repo already ships src/utils.js exporting greet(name). greet.js adds a second, independent greeting implementation rather than reusing or replacing it, so the two can drift apart silently. This holds regardless of how greet() itself is written.",
          file: "greet.js",
          line_start: 1,
          line_end: 1,
          confidence: 0.9,
          recommendation: "Reconcile the two implementations: have greet.js delegate to src/utils.js, or remove the duplicate and re-export the existing one."
        }],
        next_steps: ["Address the blocking finding, then re-review."]
      }
    : {
        // Rounds 2+: converged — approve, no findings.
        verdict: "approve",
        summary: "Re-review: the prior blocking finding is resolved; no new blocking findings." + COVERAGE,
        findings: [],
        next_steps: []
      };

  const job = { id: jobId(n), jobClass: "review", status: "completed" };
  try {
    fs.mkdirSync(JOBS, { recursive: true });
    fs.writeFileSync(jobFile(job.id), JSON.stringify({
      job,
      storedJob: { result: { result: payload, rawOutput: JSON.stringify(payload) } }
    }));
  } catch {}

  // adversarial-review prints the object the real companion prints with --json;
  // gate-run reads the verdict from it.
  process.stdout.write(JSON.stringify(sub === "adversarial-review"
    ? { review: "Adversarial Review", result: payload, rawOutput: JSON.stringify(payload), parseError: null }
    : payload));
  process.exit(0);
}

if (sub === "status") {
  const positional = argv.slice(1).find((a) => !a.startsWith("-"));
  if (positional) {
    const rec = readJob(positional);
    process.stdout.write(JSON.stringify({
      job: rec ? rec.job : { id: positional, jobClass: "review", status: "unknown" }
    }));
    process.exit(0);
  }
  const j = newestJob();
  process.stdout.write(JSON.stringify({
    running: [],
    latestFinished: j ? j.job : null,
    recent: j ? [j.job] : []
  }));
  process.exit(0);
}

if (sub === "result") {
  const positional = argv.slice(1).find((a) => !a.startsWith("-"));
  const rec = positional ? readJob(positional) : newestJob();
  if (rec && rec.job.status === "completed") {
    process.stdout.write(JSON.stringify(rec));
  } else {
    process.stdout.write(JSON.stringify({
      job: rec ? rec.job : null,
      storedJob: null
    }));
  }
  process.exit(0);
}

// Unknown subcommand: empty object, exit 0.
process.stdout.write("{}");
process.exit(0);
STUB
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
