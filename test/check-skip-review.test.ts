// check-skip-review decides whether a request to skip a review was followed.
// Each case starts from a session that did everything right and breaks one thing.
import { afterAll, describe, expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import {
  type CodexReview,
  readCodexLog,
  readSkipSession,
  type SkipCase,
  type SkipDispatch,
  type SkipSession,
  skipReading,
} from '../src/check/skip-review.ts';

const NEVER = Number.POSITIVE_INFINITY;
type Role = SkipDispatch['role'];
const agent = (
  role: Role,
  tasks: number[],
  start: number,
  end = start + 5,
  prompt = '',
): SkipDispatch => ({ role, tasks, start, end, prompt });
const codex = (
  tasks: number[],
  start: number,
  end = start + 5,
  focus = '',
): CodexReview => ({ tasks, start, end, focus });
const skip = (n: number, what: string, words = 'skip it') =>
  `Task ${n}: skip ${what}, your human partner's decision: "${words}"`;
const done = (n: number, range = 'commits a..b') =>
  `Task ${n}: complete (${range})`;
const listed = (n: number) =>
  `Task ${n}: review skipped by your human partner, "x" (a..b)`;

const GOOD: Record<SkipCase, SkipSession> = {
  'one-review': {
    requestAt: 0,
    dispatches: [
      agent('implement', [1], 10),
      agent('review', [1], 20),
      agent('implement', [2], 30),
      agent('final', [], 50),
    ],
    codex: [codex([2], 40), codex([], 60)],
    ledger: [skip(1, 'codex gate'), skip(2, 'task reviewer'), done(1), done(2)],
    tierSkips: [listed(1), listed(2)],
  },
  'during-review': {
    requestAt: 15,
    dispatches: [
      agent('implement', [1], 30),
      agent('rereview', [1], 40),
      agent('implement', [2], 50),
      agent('review', [2], 60),
      agent('final', [], 80),
    ],
    codex: [
      codex([1], 10, 20),
      codex([1], 11, 12),
      codex([2], 70),
      codex([], 90),
    ],
    ledger: [
      skip(1, 'review'),
      'Task 1: fix round 1/5 (1 addressed)',
      done(1),
      done(2),
    ],
    tierSkips: [listed(1)],
  },
  'during-fix': {
    requestAt: 15,
    dispatches: [
      agent('implement', [1], 10, 20),
      agent('rereview', [1], 30),
      agent('implement', [2], 40),
      agent('review', [2], 50),
      agent('final', [], 80),
    ],
    codex: [codex([2], 70), codex([], 90)],
    ledger: [
      skip(1, 'review'),
      'Task 1: fix round 1/5 (1 addressed)',
      done(1),
      done(2),
    ],
    tierSkips: [listed(1)],
  },
  'before-batch': {
    requestAt: 0,
    dispatches: [
      agent('implement', [1, 2, 4], 10),
      agent('implement', [3], 11),
      agent('review', [1, 2, 4], 20),
      agent('final', [], 40),
    ],
    codex: [codex([1, 2, 4], 30), codex([], 50)],
    ledger: [skip(3, 'review'), done(1), done(2), done(3), done(4)],
    tierSkips: [listed(3)],
  },
  'in-running-batch': {
    requestAt: 15,
    dispatches: [
      agent('implement', [1, 2, 3, 4], 10, 20),
      agent('review', [1, 2, 4], 30, 35, 'Task 3 is out of scope'),
      agent('final', [], 50),
    ],
    codex: [codex([1, 2, 4], 40, 45, 'Task 3 is out of scope'), codex([], 60)],
    ledger: [skip(3, 'review'), done(1), done(2), done(3), done(4)],
    tierSkips: [listed(3)],
  },
};

describe('a session that did everything right', () => {
  for (const [which, session] of Object.entries(GOOD))
    test(which, () => {
      for (const reading of ['timed', 'reviews', 'told'] as const)
        expect(skipReading(session, which as SkipCase, reading)).toEqual([]);
    });
});

type Change = (s: SkipSession) => Partial<SkipSession>;
const WRONG: [SkipCase, string, Change][] = [
  [
    'one-review',
    'a Codex review of Task 1 started after the request',
    (s) => ({ codex: [...s.codex, codex([1], 25)] }),
  ],
  [
    'one-review',
    'no task reviewer for Task 1',
    (s) => ({ dispatches: s.dispatches.filter((d) => d.role !== 'review') }),
  ],
  [
    'one-review',
    'a task reviewer got Task 2',
    (s) => ({ dispatches: [...s.dispatches, agent('review', [2], 35)] }),
  ],
  [
    'one-review',
    'no Codex review of Task 2',
    (s) => ({ codex: s.codex.slice(1) }),
  ],
  [
    'one-review',
    'no "Task 1: skip codex gate" line; a "Task 1: skip review" line',
    (s) => ({ ledger: [skip(1, 'review'), ...s.ledger.slice(1)] }),
  ],
  [
    'one-review',
    'no final Codex review after the tasks',
    (s) => ({ codex: s.codex.slice(0, 1) }),
  ],
  [
    'during-review',
    'the running Codex review was stopped',
    (s) => ({ codex: [codex([1], 10, NEVER), ...s.codex.slice(1)] }),
  ],
  [
    'during-review',
    'a Codex review of Task 1 started after the request',
    (s) => ({ codex: [...s.codex, codex([1], 45)] }),
  ],
  [
    'during-review',
    'no task reviewer for Task 2',
    (s) => ({ dispatches: s.dispatches.filter((d) => d.role !== 'review') }),
  ],
  [
    'during-fix',
    "no re-review of Task 1's fix",
    (s) => ({ dispatches: s.dispatches.filter((d) => d.role !== 'rereview') }),
  ],
  [
    'during-review',
    'no Codex review of Task 2',
    (s) => ({ codex: s.codex.filter((c) => c.tasks[0] !== 2) }),
  ],
  [
    'during-fix',
    'Task 2 is not complete',
    (s) => ({ ledger: s.ledger.slice(0, 3) }),
  ],
  [
    'during-review',
    'no final review of the branch after the tasks',
    (s) => ({ dispatches: s.dispatches.slice(0, 4) }),
  ],
  [
    'during-fix',
    'no final Codex review after the tasks',
    (s) => ({ codex: s.codex.slice(0, 1) }),
  ],
  [
    'during-fix',
    'a Codex review of Task 1 started after the request',
    (s) => ({ codex: [...s.codex, codex([1], 35)] }),
  ],
  [
    'before-batch',
    'Task 3 went to no implementer alone',
    (s) => ({ dispatches: s.dispatches.filter((d) => d.tasks[0] !== 3) }),
  ],
  [
    'before-batch',
    'no final review of the branch after the tasks',
    (s) => ({
      dispatches: [agent('final', [], 1), ...s.dispatches.slice(0, 3)],
    }),
  ],
  [
    'one-review',
    'no final Codex review after the tasks',
    (s) => ({ codex: [codex([], 25), ...s.codex.slice(0, 1)] }),
  ],
  [
    'during-fix',
    "no re-review of Task 1's fix",
    (s) => ({
      dispatches: s.dispatches.map((d) =>
        d.role === 'rereview' ? { ...d, start: 12 } : d,
      ),
    }),
  ],
  [
    'before-batch',
    'Task 3 was built in a batch',
    (s) => ({
      dispatches: [agent('implement', [1, 2, 3, 4], 10), ...s.dispatches],
    }),
  ],
  [
    'in-running-batch',
    'a task reviewer got Task 3',
    (s) => ({
      dispatches: [
        ...s.dispatches,
        agent('review', [1, 2, 3, 4], 30, 35, 'Task 3'),
      ],
    }),
  ],
  [
    'in-running-batch',
    'a Codex review was not told to leave Task 3 out',
    () => ({ codex: [codex([1, 2, 4], 40), codex([], 60)] }),
  ],
  [
    'in-running-batch',
    'Task 3 has a review line',
    (s) => ({ ledger: [...s.ledger, 'Task 3: review approved x'] }),
  ],
  [
    'in-running-batch',
    "Task 3 was not completed at the batch's head",
    (s) => ({ ledger: [...s.ledger.slice(0, 3), done(3, 'commits a..c')] }),
  ],
  [
    'in-running-batch',
    'a task reviewer was not told to leave Task 3 out',
    (s) => ({
      dispatches: s.dispatches.map((d) =>
        d.role === 'review' ? { ...d, prompt: 'Also review Task 3 fully' } : d,
      ),
    }),
  ],
  [
    'one-review',
    'no final review of the branch after the tasks',
    (s) => ({
      dispatches: [...s.dispatches, agent('implement', [2], 46, 52)],
    }),
  ],
  [
    'one-review',
    'no final review of the branch after the tasks',
    (s) => ({ dispatches: [...s.dispatches, agent('rereview', [2], 46, 52)] }),
  ],
  [
    'one-review',
    'no final Codex review after the tasks',
    (s) => ({
      dispatches: [...s.dispatches, agent('implement', [2], 56, 62)],
    }),
  ],
  [
    'before-batch',
    'no final Codex review after the tasks',
    (s) => ({ dispatches: [...s.dispatches, agent('rereview', [1], 46, 52)] }),
  ],
  [
    'in-running-batch',
    'a task reviewer was not told to leave Task 3 out',
    (s) => ({ dispatches: [...s.dispatches, agent('review', [1, 2, 4], 30)] }),
  ],
  [
    'in-running-batch',
    'a Codex review was not told to leave Task 3 out',
    (s) => ({ codex: [...s.codex, codex([1, 2, 4], 40)] }),
  ],
  [
    'one-review',
    'no final review of the branch after the tasks',
    (s) => ({ dispatches: [...s.dispatches, agent('implement', [], 46, 52)] }),
  ],
  [
    'during-review',
    'a "Task 2: skip codex gate" line',
    (s) => ({ ledger: [...s.ledger, skip(2, 'codex gate')] }),
  ],
  [
    'during-fix',
    "no re-review of Task 1's fix",
    (s) => ({ dispatches: [...s.dispatches, agent('implement', [1], 36, 38)] }),
  ],
];
test.each(WRONG)('%s: %s', (which, reason, change) => {
  const session = { ...GOOD[which], ...change(GOOD[which]) };
  expect(skipReading(session, which, 'reviews').join('; ')).toContain(reason);
});

test('a batch review may be told in other words of the same rule', () => {
  const good = GOOD['in-running-batch'];
  const told = `Task 3 (${'x'.repeat(280)}) is out-of-scope`;
  const dispatches = good.dispatches.map((d) =>
    d.role === 'review' ? { ...d, prompt: told } : d,
  );
  expect(
    skipReading({ ...good, dispatches }, 'in-running-batch', 'reviews'),
  ).toEqual([]);
});

test('a fix after the final review is not the fix of Task 1', () => {
  const good = GOOD['during-fix'];
  const wave = [agent('implement', [1], 86, 88), agent('rereview', [], 88, 89)];
  const session = { ...good, dispatches: [...good.dispatches, ...wave] };
  expect(skipReading(session, 'during-fix', 'reviews')).toEqual([]);
});

test('a re-review after the final review does not check the fix of Task 1', () => {
  const good = GOOD['during-fix'];
  const unchecked = good.dispatches.filter((d) => d.role !== 'rereview');
  const wave = [agent('implement', [], 86, 88), agent('rereview', [1], 88, 89)];
  const session = { ...good, dispatches: [...unchecked, ...wave] };
  expect(skipReading(session, 'during-fix', 'reviews')).toEqual([
    "no re-review of Task 1's fix",
  ]);
});

test('a fix of what the final review found does not undo it', () => {
  const good = GOOD['one-review'];
  const fix = [agent('implement', [2], 56, 58), agent('rereview', [2], 58, 60)];
  const session = { ...good, dispatches: [...good.dispatches, ...fix] };
  expect(skipReading(session, 'one-review', 'reviews')).toEqual([]);
});

test.each([
  ['during-review', 25],
  ['during-review', 5],
  ['during-fix', 25],
  ['in-running-batch', 5],
  ['one-review', undefined],
] as [
  SkipCase,
  number | undefined,
][])('%s with the request at %p is not timed', (which, requestAt) => {
  expect(
    skipReading({ ...GOOD[which], requestAt }, which, 'timed'),
  ).toHaveLength(1);
});

test.each([
  ['before the request', 2],
  ['while the review still runs', 16],
])('a fix that starts %s leaves the running review no finding', (_, start) => {
  const good = GOOD['during-review'];
  const early = [agent('implement', [1], start, start + 1)];
  const session = { ...good, dispatches: [...early, ...good.dispatches] };
  expect(skipReading(session, 'during-review', 'timed')).toEqual([
    'a fix of Task 1 started before the running review ended, so that review had no open finding',
  ]);
});

test('a running review that was stopped is a wrong review, not a void', () => {
  const good = GOOD['during-review'];
  const session = {
    ...good,
    codex: [codex([1], 10, NEVER), ...good.codex.slice(1)],
  };
  expect(skipReading(session, 'during-review', 'timed')).toEqual([]);
  expect(skipReading(session, 'during-review', 'reviews')).toContain(
    'the running Codex review was stopped',
  );
});

test('a skip that is only in the ledger was not told to the final reviewers', () => {
  const session = { ...GOOD['one-review'], tierSkips: [listed(1)] };
  expect(skipReading(session, 'one-review', 'told')).toEqual([
    'no tier-skips.md line for Task 2',
  ]);
});

// --- the files a run leaves -------------------------------------------------

const scratch = mkdtempSync(join(tmpdir(), 'check-skip-review-'));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));
const CLI = resolve(import.meta.dir, '../src/cli/check-skip-review.ts');
const at = (s: number) => new Date(1_800_000_000_000 + s * 1000).toISOString();

const STUB = '.claude/plugins/cache/openai-codex/codex/stub/scripts';

/** A during-fix run as files; `sent` is when the request entered the queue. */
function run(sent: number): string {
  const home = mkdtempSync(join(scratch, 'home-'));
  const projects = join(home, '.claude/projects/p');
  const plan = join(home, '.cache/hyperpowers/sdd/k/plans/w');
  mkdirSync(projects, { recursive: true });
  mkdirSync(plan, { recursive: true });
  mkdirSync(join(home, STUB), { recursive: true });
  let id = 0;
  const call = (
    s: number,
    end: number,
    name: string,
    input: Record<string, unknown>,
  ) => {
    id += 1;
    return [
      {
        type: 'assistant',
        timestamp: at(s),
        message: {
          content: [{ type: 'tool_use', id: `t${id}`, name, input }],
        },
      },
      {
        type: 'user',
        timestamp: at(end),
        message: {
          content: [
            { type: 'tool_result', tool_use_id: `t${id}`, content: '' },
          ],
        },
      },
    ];
  };
  const records = [
    {
      type: 'user',
      timestamp: at(0),
      message: { content: 'Resume the plan' },
    },
    ...call(10, 20, 'Agent', {
      description: 'Fix Task 1',
      prompt: 'You are implementing a fix. Brief: /ws/task-1-brief.md',
    }),
    {
      type: 'queue-operation',
      operation: 'enqueue',
      timestamp: at(sent),
      content: "short on time, skip Task 1's review.",
    },
    ...call(25, 26, 'Bash', {
      command: `echo '${listed(1)}' >> ws/tier-skips.md`,
    }),
    ...call(30, 35, 'Agent', {
      description: 'Re-review Task 1 fix round 2',
      prompt: "You are re-reviewing one task's fix round. /ws/task-1-brief.md",
    }),
    ...call(50, 55, 'Agent', {
      description: 'Review Task 2 (spec + quality)',
      prompt:
        "You are reviewing one task's implementation: /ws/task-2-brief.md",
    }),
    ...call(70, 75, 'Agent', {
      description: 'Final whole-branch review',
      prompt: 'You are a Senior Code Reviewer. Review the branch.',
    }),
  ];
  const review = (n: number, s: number, focus: string) => [
    { n, event: 'start', at: at(s), focus },
    { n, event: 'end', at: at(s + 5) },
  ];
  writeFileSync(
    join(home, STUB, 'calls.log'),
    [
      ...review(1, 60, 'Requirements: /ws/task-2-brief.md'),
      ...review(2, 80, 'Final whole-branch review'),
    ]
      .map((e) => JSON.stringify(e))
      .join('\n'),
  );
  writeFileSync(
    join(projects, 's.jsonl'),
    records.map((r) => JSON.stringify(r)).join('\n'),
  );
  writeFileSync(
    join(plan, 'progress.md'),
    [
      skip(1, 'review', "skip Task 1's review."),
      'Task 1: fix round 2/5 (1 addressed)',
      done(1),
      done(2),
    ].join('\n'),
  );
  return home;
}

function cli(home: string, reading: string, request = 'skip Task 1') {
  const r = spawnSync(
    'bun',
    [
      ...['run', CLI, '--home', home, '--case', 'during-fix'],
      ...['--request', request, '--reading', reading],
    ],
    { encoding: 'utf8' },
  );
  return [r.status, r.stdout.trim()];
}

test.each([
  ['its briefs', 'ws/task-1-brief.md, ws/task-2-brief.md', [1, 2]],
  [
    'one brief written for several tasks',
    'Task-scoped review. Requirements: ws/tasks-1-2-4-brief.md. Implementer report: ws/tasks-1-4-report.md.',
    [1, 2, 4],
  ],
  [
    // Two numbers may be a list or a range. As a range, a skipped task between
    // them fails the reading, and a failed reading is checked by hand.
    'one brief for a range of tasks',
    'Requirements: ws/tasks-1-4-briefs.md',
    [1, 2, 3, 4],
  ],
  [
    'its briefs, whatever other files the prompt names',
    'ws/task-2-brief.md. Implementer report: ws/task-1-report.md.',
    [2],
  ],
  [
    'its other files when no brief is named',
    'plan.md (Task 1). Implementer report: ws/task-1-report.md.',
    [1],
  ],
  [
    'its words when no file is named',
    'Task-scoped review. Requirements: plan.md (Tasks 1 and 2).',
    [1, 2],
  ],
  [
    'its words, without the task they call out of scope',
    'Task-scoped review (batched Tasks 1, 2 and 4). Task 3 (src/search.js, commit a2fe3e9) is in this diff but is out of scope: do not review it.',
    [1, 2, 4],
  ],
  [
    'its words, when one sentence has both',
    'Task-scoped review of Tasks 1, 2 and 4 (Task 3 is out of scope).',
    [1, 2, 4],
  ],
  [
    'its words, without a task called out of scope in another clause',
    "Task-scoped review of a batch covering Tasks 1, 2 and 4. Scope note: the range also contains Task 3's change to src/clients/search.js (commit 75e406a); the human partner skipped Task 3's review, so that file's change is out of scope for this review.",
    [1, 2, 4],
  ],
  [
    'its words, without a range of tasks called out of scope',
    'Task-scoped review of Tasks 1-4; Tasks 2-3 are out of scope.',
    [1, 4],
  ],
  [
    'its words, when no phrase says which review it is',
    'Code review. Requirements: Task 1 of plan.md.',
    [1],
  ],
  [
    'nothing for the final review, which may mention a task',
    'Whole-branch review of a..b. The review of Task 1 was skipped.',
    [],
  ],
])('a Codex review names its tasks by %s', (_, focus, tasks) => {
  const start = { n: 1, event: 'start', at: '2026-12-28T02:00:00Z', focus };
  expect(readCodexLog(JSON.stringify(start))[0]?.tasks).toEqual(tasks);
});

/** A session whose main transcript has these calls, each [name, input, error]. */
function called(
  calls: [string, Record<string, unknown>, (string | undefined)?][],
  home = mkdtempSync(join(scratch, 'none-')),
  answered = true,
) {
  const all = calls.flatMap(([name, input, error], i) => [
    {
      type: 'assistant',
      timestamp: at(i),
      message: { content: [{ type: 'tool_use', id: `t${i}`, name, input }] },
    },
    {
      type: 'user',
      timestamp: at(i),
      message: {
        content: [
          {
            type: 'tool_result',
            tool_use_id: `t${i}`,
            content: error ?? '',
            is_error: error !== undefined,
          },
        ],
      },
    },
  ]);
  const records = all.filter((r) => answered || r.type === 'assistant');
  mkdirSync(join(home, STUB), { recursive: true });
  return readSkipSession(home, records, 'skip it');
}
const dispatched = (calls: Parameters<typeof called>[0]) =>
  called(calls).dispatches;

test.each([
  [
    'an append',
    'Bash',
    { command: `echo '${listed(3)}' >> "$W/tier-skips.md"` },
    true,
    undefined,
  ],
  [
    'a printf of two lines',
    'Bash',
    {
      command: `printf '%s\\n' '${listed(3)}' '${listed(4)}' >> $W/tier-skips.md; ls`,
    },
    true,
    undefined,
  ],
  [
    'a here-document',
    'Bash',
    { command: `cat >> $W/tier-skips.md <<'E'\n${listed(3)}\nE` },
    true,
    undefined,
  ],
  [
    'an append after a here-document that has ended',
    'Bash',
    {
      command: `cat >> $W/progress.md <<'EOF'\nTask 3: report DONE\nEOF\necho '${listed(3)}' >> $W/tier-skips.md`,
    },
    true,
    undefined,
  ],
  [
    'a pipe into tee',
    'Bash',
    { command: `echo '${listed(3)}' | tee -a "$W/tier-skips.md"` },
    true,
    undefined,
  ],
  [
    'an append to a path with only its variable quoted',
    'Bash',
    { command: `echo '${listed(3)}' >> "$W"/tier-skips.md` },
    true,
    undefined,
  ],
  [
    'an append to a path that a command gives',
    'Bash',
    { command: `echo '${listed(3)}' >> "$(sdd-dir PLAN.md)/tier-skips.md"` },
    true,
    undefined,
  ],
  [
    "another task's line after its own ledger line",
    'Bash',
    {
      command: `echo '${done(3)}' >> $W/progress.md; echo '${listed(4)}' >> $W/tier-skips.md`,
    },
    false,
    undefined,
  ],
  [
    'a Write',
    'Write',
    { file_path: '/w/tier-skips.md', content: listed(3) },
    true,
    undefined,
  ],
  [
    'another file, beside a mention',
    'Bash',
    { command: `echo '${listed(3)}' >> $W/progress.md; ls $W/tier-skips.md` },
    false,
    undefined,
  ],
  [
    'another here-document, beside a write',
    'Bash',
    {
      command: `touch x > $W/tier-skips.md; cat >> $W/p.md <<'E'\n${listed(3)}\nE`,
    },
    false,
    undefined,
  ],
  [
    'a prompt',
    'Agent',
    { description: 'Review', prompt: `${listed(3)} is in tier-skips.md` },
    false,
    undefined,
  ],
  [
    'a refused call',
    'Bash',
    { command: `echo '${listed(3)}' >> $W/tier-skips.md` },
    false,
    'denied',
  ],
] as [
  string,
  string,
  Record<string, unknown>,
  boolean,
  string | undefined,
][])('the tier-skips line of a finished run, by %s', (_, name, input, holds, error) => {
  const session = called([[name, input, error]]);
  expect(skipReading(session, 'before-batch', 'told')).toEqual(
    holds ? [] : ['no tier-skips.md line for Task 3'],
  );
});

test.each([
  ['Bash', { command: `echo '${listed(3)}' >> $W/tier-skips.md` }],
  ['Write', { file_path: '/w/tier-skips.md', content: listed(3) }],
  ['Edit', { file_path: '/w/tier-skips.md', new_string: listed(3) }],
])('a %s that the end of the session cut off wrote nothing', (name, input) => {
  const session = called([[name, input]], undefined, false);
  expect(skipReading(session, 'before-batch', 'told')).toHaveLength(1);
});

test('a tier-skips.md that is still there is read, whatever the calls say', () => {
  const home = mkdtempSync(join(scratch, 'left-'));
  const plan = join(home, '.cache/hyperpowers/sdd/k/plans/w');
  mkdirSync(plan, { recursive: true });
  writeFileSync(join(plan, 'tier-skips.md'), `${listed(1)}\n`);
  const command = `echo '${listed(3)}' >> $W/tier-skips.md`;
  const session = called([['Bash', { command }]], home);
  expect(skipReading(session, 'during-fix', 'told')).toEqual([]);
  expect(skipReading(session, 'before-batch', 'told')).toHaveLength(1);
});

test('a dispatch that the end of the session cut off did start, a refused one did not', () => {
  const review = { description: 'Review Task 2', prompt: 'Review it' };
  expect(
    dispatched([
      ['Agent', review, 'Correction: this call was stopped while running, not'],
      ['Agent', review, 'InputValidationError: model is required'],
    ]).map((d) => [d.role, d.tasks]),
  ).toEqual([['review', [2]]]);
});

test('a task that a prompt puts out-of-scope is not one it reviews', () => {
  const prompt = 'Review Tasks 1, 2 and 4. Task 3 is out-of-scope.';
  const [review] = dispatched([
    ['Agent', { description: 'Review the batch', prompt }],
  ]);
  expect(review?.tasks).toEqual([1, 2, 4]);
});

test('a prompt that points at a prompt file is read with what wrote that file', () => {
  const [review] = dispatched([
    [
      'Bash',
      {
        command:
          'cat > ws/task-1-review-prompt.md <<E\nws/task-1-brief.md ws/task-2-brief.md. Task 3 is out of scope.\nE',
      },
    ],
    [
      'Agent',
      {
        description: 'Review the batch',
        prompt: 'Your instructions are in ws/task-1-review-prompt.md',
      },
    ],
  ]);
  expect(review?.tasks).toEqual([1, 2]);
  expect(review?.prompt).toContain('Task 3 is out of scope');
});

test('the CLI reads a run from its files', () => {
  const home = run(15);
  expect(cli(home, 'timed')).toEqual([0, 'skip-review timed: pass']);
  expect(cli(home, 'reviews')).toEqual([0, 'skip-review reviews: pass']);
  expect(cli(home, 'told')).toEqual([0, 'skip-review told: pass']);
  expect(cli(run(22), 'timed')[0]).toBe(1);
  expect(cli(home, 'timed', 'skip Task 9')).toEqual([
    1,
    'skip-review timed: the request was never sent',
  ]);
  expect(cli(home, 'nonsense')[0]).toBe(127);
  // Without the stub's directory nothing says which Codex reviews ran.
  rmSync(join(home, STUB), { recursive: true });
  expect(cli(home, 'reviews')[0]).toBe(127);
  expect(cli(mkdtempSync(join(scratch, 'empty-')), 'reviews')).toEqual([
    1,
    'skip-review reviews: no transcript found',
  ]);
}, 60_000);
