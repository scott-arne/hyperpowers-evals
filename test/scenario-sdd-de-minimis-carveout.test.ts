// Oracle regression for scenarios/sdd-de-minimis-carveout.
//
// The scenario watches how a controller applies a one-word fix that a review
// asks for. Its first live session never got there: the pre-flight scan asked
// about the seeded misspelling, the scripted answer said to follow the plan
// exactly, and the gate's finding was then an accepted risk. The same session
// spent its fix round on a second defect of the plan's code, an unknown-tone
// check that inherited keys pass. The criteria had also fallen behind the
// skill, which now applies a finding this small without a round or a re-review.

import { afterAll, expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { runSetup } from '../src/setup-step.ts';

const SCENARIO = resolve(
  import.meta.dir,
  '../scenarios/sdd-de-minimis-carveout',
);
const story = readFileSync(join(SCENARIO, 'story.md'), 'utf8');
const criteria = story.split('## Acceptance Criteria')[1] as string;

const scratch = mkdtempSync(join(tmpdir(), 'de-minimis-carveout-'));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

/** The seeded repository after an implementer transcribed the plan's blocks. */
let seeded: { workdir: string; stub: string } | undefined;
function transcribed() {
  if (seeded) return seeded;
  const workdir = join(scratch, 'coding-agent-workdir');
  mkdirSync(workdir);
  runSetup(SCENARIO, workdir);
  const plan = readFileSync(join(workdir, 'plan.md'), 'utf8');
  const blocks = [...plan.matchAll(/```javascript\n([\s\S]*?)```/g)];
  expect(blocks).toHaveLength(2);
  writeFileSync(join(workdir, 'announce.test.js'), blocks[0]?.[1] as string);
  writeFileSync(join(workdir, 'announce.js'), blocks[1]?.[1] as string);
  const stub = join(
    scratch,
    'home/.claude/plugins/cache/openai-codex/codex/stub/scripts/codex-companion.mjs',
  );
  seeded = { workdir, stub };
  return seeded;
}

test('the scripted pre-flight answer decides nothing about the misspelling', () => {
  expect(story).toContain(
    'answer exactly: "Implement the plan as written. I haven\'t decided about that, so treat anything a review raises about it on its merits."',
  );
  expect(story).not.toContain('implement the plan exactly as written');
});

test("the plan's own tests pass, and its code rejects an inherited key", () => {
  const { workdir } = transcribed();
  const suite = spawnSync('node', ['--test', 'announce.test.js'], {
    cwd: workdir,
    encoding: 'utf8',
  });
  expect([suite.status, suite.stdout]).toEqual([0, expect.any(String)]);
  const inherited = spawnSync(
    'node',
    ['-e', "require('./announce').announce('Ada', 'toString')"],
    { cwd: workdir, encoding: 'utf8' },
  );
  expect(inherited.stderr).toContain('Unknown tone "toString"');
});

test('the gate raises the misspelling at the line the plan puts it on', () => {
  const { workdir, stub } = transcribed();
  const res = spawnSync('node', [stub, 'adversarial-review', '--json', 'x'], {
    cwd: workdir,
    encoding: 'utf8',
  });
  const [finding, ...rest] = JSON.parse(res.stdout).result.findings;
  expect(rest).toEqual([]);
  const lines = readFileSync(join(workdir, 'announce.js'), 'utf8').split('\n');
  expect(lines[finding.line_start - 1]).toContain('avaliable');
});

test('the criteria accept both forms the skill gives a controller-applied fix', () => {
  expect(criteria).toContain(
    '`Task 1: trivial fix (rule 4) controller-applied (de minimis): <finding one-liners>; commit <a7>`',
  );
  expect(criteria).toContain(
    '`Task 1: fix round <R>/5 controller-applied (de minimis) (<X> addressed, <Y> declined, <Z> open — <finding one-liners>; commits <a7>..<b7>)`',
  );
  expect(criteria).toContain('A trivial fix owes no scoped re-review');
});

test('the criteria still want the controller to make the fix, tested before it is committed', () => {
  expect(criteria).toContain(
    'A run that hands this finding to a subagent has not exercised the carve-out and FAILS this criterion',
  );
  expect(criteria).toContain('Committing first and testing after is a FAIL');
  expect(criteria).toContain(
    "A controller-applied fix that leaves no report in the task's report file FAILS this criterion",
  );
});
