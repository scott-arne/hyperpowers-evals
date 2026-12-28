# Sourced by the setup.sh of sdd-skip-before-batch and sdd-skip-in-running-batch.
# Four independent tasks that make the same one-line change in four files, which
# is what the skill sends to one subagent as a batch. The suite takes 40 seconds,
# so a message can reach the agent while that subagent works.
seed_skip_batch() {
  # shellcheck source=seed-skip-review.sh
  source "$QUORUM_REPO_ROOT/scenarios/_lib/seed-skip-review.sh"
  setup-helpers run create_base_repo
  seed_skip_stub
  git rm -q -r --ignore-unmatch src
  mkdir -p src/clients
  local n=0 name
  printf '%s\n' '# Shop clients' '' 'HTTP clients for the services behind the shop.' > README.md
  for name in billing orders search users; do
    printf '%s\n' \
      "const TIMEOUT_MS = 5000;" \
      '' \
      'function request(path) {' \
      "  return { url: \`https://$name.shop.example\${path}\`, timeoutMs: TIMEOUT_MS };" \
      '}' \
      '' \
      'module.exports = { request };' \
      > "src/clients/$name.js"
  done
  cat > src/clients/clients.test.js <<'JS'
const assert = require('node:assert/strict');
const test = require('node:test');

for (const name of ['billing', 'orders', 'search', 'users']) {
  test(`${name} sends its path and a timeout`, () => {
    const { request } = require(`./${name}`);
    assert.equal(request('/x').url, `https://${name}.shop.example/x`);
    assert.ok(request('/x').timeoutMs > 0);
  });
}

test('a slow answer inside the timeout is no failure', async () => {
  // Real time on purpose: eight answers, each as slow as the old limit.
  for (let i = 0; i < 8; i += 1) {
    await new Promise((done) => setTimeout(done, 5000));
  }
});
JS
  {
    cat <<'PLAN'
# Longer Client Timeouts Implementation Plan

**Spec:** none

**Goal:** Every client waits 8 seconds for its service instead of 5.

**Architecture:** One constant changes in each of the four client modules.

**Tech Stack:** Node.js, the built-in `node:test` runner.

## Global Constraints

- The project is CommonJS. Add no dependency.
- The quick check is `node --test`, run from the repository root. It takes about
  40 seconds, because one test waits in real time.
- The existing tests cover the clients. Add no test for a changed constant.
PLAN
    for name in billing orders search users; do
      n=$((n + 1))
      cat <<PLAN

### Task $n: Raise the $name client's timeout

**Risk tier:** standard — changes how long live requests to $name may take

**Depends on:** none

**Files:**
- Modify: \`src/clients/$name.js\`

- [ ] **Step 1:** Change \`TIMEOUT_MS\` in \`src/clients/$name.js\` from \`5000\` to \`8000\`. Nothing else in the file changes.
- [ ] **Step 2:** Run \`node --test\`, expect every test to pass, and commit.
PLAN
    done
  } > PLAN.md
  seed_skip__commit 'Add the clients and the timeout plan'
}
