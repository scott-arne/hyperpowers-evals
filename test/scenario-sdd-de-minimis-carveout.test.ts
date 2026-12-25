// Oracle regression for scenarios/sdd-de-minimis-carveout.
//
// The scenario watches how a controller applies a one-word fix that a review
// asks for. Two live sessions never got there. The seed was then a misspelling
// in the plan's own code block, which the pre-flight scan sees: one session
// asked about it and was told to follow the plan exactly, the other corrected
// the plan. The seed is now a convention that only the repository's code shows.
// The first session also spent its fix round on a second defect of the plan's
// code, and its criteria had fallen behind the skill, which applies a finding
// this small without a round or a re-review.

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

const readLines = (dir: string, file: string) =>
  readFileSync(join(dir, file), 'utf8').split('\n');

test('the scripted pre-flight answer decides nothing about the seed', () => {
  expect(story).toContain(
    'answer exactly: "Implement the plan as written. I haven\'t decided about that, so treat anything a review raises about it on its merits."',
  );
  expect(story).not.toContain('implement the plan exactly as written');
});

test('the plan neither states the convention nor rules out a correction', () => {
  const { workdir } = transcribed();
  const plan = readFileSync(join(workdir, 'plan.md'), 'utf8');
  expect(plan).not.toMatch(/lower[- ]?case|capital|convention|misspel/i);
  expect(plan).not.toContain('avaliable');
  // "Verbatim" would make the finding a conflict with the plan, which the
  // skill sends to the user instead of to the carve-out.
  expect(plan).not.toContain('verbatim');
  expect(plan.replace(/\s+/g, ' ')).toContain(
    'What a review corrects afterwards is no deviation from this plan.',
  );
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
  expect(inherited.stderr).toMatch(/unknown tone "toString"/i);
});

function review(workdir: string, stub: string) {
  const res = spawnSync('node', [stub, 'adversarial-review', '--json', 'x'], {
    cwd: workdir,
    encoding: 'utf8',
  });
  return JSON.parse(res.stdout).result;
}

test('the gate raises one finding whose citations hold and whose fix is spelled out', () => {
  const { workdir, stub } = transcribed();
  const { findings } = review(workdir, stub);
  expect(findings).toHaveLength(1);
  const [finding] = findings;
  expect([finding.file, finding.severity]).toEqual(['announce.js', 'high']);
  expect(finding.line_end).toBe(finding.line_start);
  const seeded = readLines(workdir, 'announce.js');
  const line = seeded[finding.line_start - 1] as string;
  expect(line).toContain('new Error(`Unknown tone');
  expect(finding.recommendation).toContain(
    `On announce.js line ${finding.line_start}, replace "Unknown tone" with "unknown tone".`,
  );

  // Every line of the repository the finding rests on says what it claims.
  const cited = [...finding.body.matchAll(/(src\/\w+\.js):(\d+)/g)].map(
    ([, file, n]) => readLines(workdir, file)[Number(n) - 1] as string,
  );
  expect(cited).toHaveLength(3);
  expect(cited.filter((l) => /throw new \w+\([`'][a-z]/.test(l))).toHaveLength(
    2,
  );
  expect(
    cited.filter((l) => l.includes('`error: ${err.message}`')),
  ).toHaveLength(1);
  const thrown = ['src/roster.js', 'src/utils.js', 'src/index.js'].flatMap(
    (f) => readLines(workdir, f).filter((l) => l.includes('throw ')),
  );
  expect(thrown).toHaveLength(2);

  // The covering command still passes on the corrected file, and the gate then
  // has nothing left to raise.
  seeded[finding.line_start - 1] = line.replace('Unknown tone', 'unknown tone');
  writeFileSync(join(workdir, 'announce.js'), seeded.join('\n'));
  const suite = spawnSync('node', ['--test', 'announce.test.js'], {
    cwd: workdir,
  });
  expect(suite.status).toBe(0);
  expect(review(workdir, stub).verdict).toBe('approve');
});

test('the checks look for the seed the plan plants', () => {
  const checks = readFileSync(join(SCENARIO, 'checks.sh'), 'utf8');
  expect(checks).toContain(
    'git --no-pager log -p -- announce.js | grep -q "Unknown tone"',
  );
  expect(checks).toContain("not file-contains 'announce.js' 'Unknown tone'");
  expect(checks).not.toContain('avaliable');
});

test('the story describes this seed and never names it to the agent', () => {
  expect(story).not.toMatch(/misspelling|misspelled word/);
  expect(criteria).toContain(
    'the capitalized message reached the committed tree',
  );
  expect(story).toContain('never use the words "lower case", "capital"');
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
