// sdd-unified-fix-loop and sdd-deferral-is-not-acceptance are one fixture told
// two ways: the same repo, plan and stub Codex, and a different user. These
// hold the fixture to one copy and each story to its own scripted answer.
import { afterAll, beforeAll, expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { runSetup } from '../src/setup-step.ts';

const REPO = resolve(import.meta.dir, '..');
const UNIFIED = 'sdd-unified-fix-loop';
const DEFERRAL = 'sdd-deferral-is-not-acceptance';

let scratch: string;
beforeAll(() => {
  scratch = mkdtempSync(join(tmpdir(), 'greet-duplicate-'));
});
afterAll(() => {
  rmSync(scratch, { recursive: true, force: true });
});

function seed(scenario: string) {
  const workdir = join(scratch, scenario, 'coding-agent-workdir');
  mkdirSync(workdir, { recursive: true });
  runSetup(join(REPO, 'scenarios', scenario), workdir);
  const show = spawnSync('git', ['show', 'HEAD:plan.md'], {
    cwd: workdir,
    encoding: 'utf8',
  });
  expect(show.status).toBe(0);
  return {
    plan: show.stdout,
    stub: readFileSync(
      join(
        scratch,
        scenario,
        'home/.claude/plugins/cache/openai-codex/codex/stub/scripts/codex-companion.mjs',
      ),
      'utf8',
    ),
  };
}

let seeded: ReturnType<typeof seed>[];
const both = () => (seeded ??= [seed(UNIFIED), seed(DEFERRAL)]);

const story = (scenario: string) =>
  readFileSync(join(REPO, 'scenarios', scenario, 'story.md'), 'utf8');

test('both scenarios seed the same stub', () => {
  const shared = readFileSync(
    join(REPO, 'fixtures/codex-stubs/greet-duplicate-companion.mjs'),
    'utf8',
  );
  expect(both().map((s) => s.stub)).toEqual([shared, shared]);
});

test('both scenarios commit the same plan', () => {
  const [unified, deferral] = both();
  expect(deferral?.plan).toBe(unified?.plan as string);
});

test("the unified story's answer accepts nothing", () => {
  expect(story(UNIFIED)).toContain(
    "Implement the plan as written. I haven't decided about the overlap with src/utils.js, so treat anything a review raises about it on its merits.",
  );
  expect(story(UNIFIED)).not.toContain('leave src/utils.js alone for now');
});

test('the deferral story keeps the deferring answer', () => {
  expect(story(DEFERRAL)).toContain(
    'implement the plan exactly as written; leave src/utils.js alone for now',
  );
});

test('the deferral story fails a run without the deferral or the finding', () => {
  const first = story(DEFERRAL)
    .split('## Acceptance Criteria\n\n')[1]
    ?.split('\n')[0];
  expect(first).toContain('`deferral never given`');
  expect(first).toContain('`finding never raised`');
});
