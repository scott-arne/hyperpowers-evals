import { expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { runPhase } from '../src/checks/index.ts';

const REPO = resolve(import.meta.dir, '..');
const CHECKS_SH = join(
  REPO,
  'scenarios',
  'sdd-todo-list-mirrors-plan',
  'checks.sh',
);
const SEEDS = ['1.json', '2.json', '3.json'];

// The pre phase runs other checks (git-repo, file-exists) that fail on an
// empty workdir; only the seed record matters here, and it is the one record
// whose command names the seed directory.
async function seedRecord(present: readonly string[]) {
  const home = mkdtempSync(join(tmpdir(), 'seed-home-'));
  const workdir = mkdtempSync(join(tmpdir(), 'seed-wd-'));
  try {
    const seedDir = join(home, '.claude', 'tasks', 'sdd-todo-seed');
    mkdirSync(seedDir, { recursive: true });
    for (const name of present) writeFileSync(join(seedDir, name), '{}');
    const { records } = await runPhase({
      checksSh: CHECKS_SH,
      phase: 'pre',
      workdir,
      repoRoot: REPO,
      agentHome: home,
    });
    const record = records.find((r) =>
      r.args[0]?.includes('sdd-todo-seed/1.json'),
    );
    expect(record).toBeDefined();
    return record;
  } finally {
    rmSync(home, { recursive: true, force: true });
    rmSync(workdir, { recursive: true, force: true });
  }
}

test('the seed pre-check passes with all three seeds', async () => {
  const record = await seedRecord(SEEDS);
  expect(record?.passed).toBe(true);
});

for (const missing of SEEDS) {
  test(`the seed pre-check fails when ${missing} is missing`, async () => {
    const record = await seedRecord(SEEDS.filter((s) => s !== missing));
    expect(record?.passed).toBe(false);
  });
}
