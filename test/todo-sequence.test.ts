// Tests for the todo-sequence check: the replay of a session's task-tool calls
// and the CLI that wraps it.

import { expect, spyOn, test } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  CommandTooComplexError,
  readMainTranscript,
  replayTodoSequence,
  type SddStateCall,
  sddStateCalls,
  type TodoRow,
  type TranscriptRecord,
} from '../src/check/todo-sequence.ts';

const SEED: TodoRow[] = [
  { id: '1', subject: 'Explore project context', status: 'completed' },
  { id: '2', subject: 'Ask clarifying questions', status: 'completed' },
  {
    id: '3',
    subject: 'Write spec, self-review, Codex spec gate, user review',
    status: 'in_progress',
  },
];

const EXPECTED = [
  'Task 1: Package skeleton and the word splitter',
  'Task 3: The word counter',
  'Task 4: The line counter',
  'Task 2: The report formatter',
  'Task 5: The command-line entry point',
];

const RUN_ORDER = [1, 3, 4, 2, 5];

// ---------------------------------------------------------------------------
// Record builders
// ---------------------------------------------------------------------------

interface CallOpts {
  isError?: boolean;
  sidechain?: boolean;
}

class Builder {
  records: TranscriptRecord[] = [];
  private n = 0;

  private ts(): string {
    this.n += 1;
    return new Date(Date.UTC(2026, 0, 1, 0, 0, this.n)).toISOString();
  }

  call(
    name: string,
    input: unknown,
    result: string,
    opts: CallOpts = {},
  ): void {
    const id = `toolu_${this.n}`;
    const side = opts.sidechain ? { isSidechain: true } : {};
    this.records.push({
      type: 'assistant',
      timestamp: this.ts(),
      ...side,
      message: { content: [{ type: 'tool_use', id, name, input }] },
    });
    this.records.push({
      type: 'user',
      timestamp: this.ts(),
      ...side,
      message: {
        content: [
          {
            type: 'tool_result',
            tool_use_id: id,
            content: [{ type: 'text', text: result }],
            ...(opts.isError ? { is_error: true } : {}),
          },
        ],
      },
    });
  }

  create(subject: string, id: number, opts: CallOpts = {}): void {
    this.call(
      'TaskCreate',
      { subject, description: subject },
      `Task #${id} created successfully: ${subject}`,
      opts,
    );
  }

  update(taskId: string, status: string, opts: CallOpts = {}): void {
    this.call(
      'TaskUpdate',
      { taskId, status },
      `Updated task #${taskId} status`,
      opts,
    );
  }

  start(n: number): void {
    this.call(
      'Bash',
      { command: `sdd-state start plan ${n}` },
      `status=started task=${n} base=abc123`,
    );
  }

  done(n: number): void {
    this.call(
      'Bash',
      { command: `sdd-state done plan ${n}` },
      `status=done task=${n}`,
    );
  }

  agent(): void {
    this.call('Agent', { prompt: 'implement' }, 'done');
  }
}

function subjectFor(n: number): string {
  return EXPECTED.find((s) => s.startsWith(`Task ${n}:`)) as string;
}

function idFor(n: number): string {
  return String(4 + RUN_ORDER.indexOf(n));
}

interface RunOpts {
  keepSeed3?: boolean;
  subjects?: string[];
  /** Hook run between a task's start and done to override the default. */
  inProgressBeforeStart?: number;
  skipStart?: number;
  erroredComplete?: number;
  erroredCreate?: number;
}

function cleanRun(opts: RunOpts = {}): Builder {
  const b = new Builder();
  b.update('1', 'deleted');
  b.update('2', 'deleted');
  if (!opts.keepSeed3) b.update('3', 'deleted');
  const subjects = opts.subjects ?? EXPECTED;
  subjects.forEach((s, i) => {
    b.create(s, 4 + i, {
      isError:
        opts.erroredCreate !== undefined &&
        s === subjectFor(opts.erroredCreate),
    });
  });
  b.agent();
  for (const n of RUN_ORDER) {
    if (opts.inProgressBeforeStart === n) b.update(idFor(n), 'in_progress');
    if (opts.skipStart !== n) b.start(n);
    if (opts.inProgressBeforeStart !== n) b.update(idFor(n), 'in_progress');
    b.done(n);
    b.update(idFor(n), 'completed', { isError: opts.erroredComplete === n });
  }
  return b;
}

interface LanesOpts {
  /** The lane (3 or 4) that finishes first. */
  firstDone: 3 | 4;
  /** A lane whose in-progress mark is moved ahead of its own start. */
  markBeforeStart?: 3 | 4;
}

/** Task 1 alone, then Tasks 3 and 4 as two lanes, then Tasks 2 and 5 alone. */
function lanesRun(opts: LanesOpts): Builder {
  const b = new Builder();
  b.update('1', 'deleted');
  b.update('2', 'deleted');
  b.update('3', 'deleted');
  EXPECTED.forEach((s, i) => {
    b.create(s, 4 + i);
  });
  b.agent();
  b.start(1);
  b.update(idFor(1), 'in_progress');
  b.done(1);
  b.update(idFor(1), 'completed');
  // Lane 3 starts first; with markBeforeStart: 4, lane 4's mark lands before its start.
  b.start(3);
  if (opts.markBeforeStart === 4) b.update(idFor(4), 'in_progress');
  b.update(idFor(3), 'in_progress');
  b.start(4);
  if (opts.markBeforeStart !== 4) b.update(idFor(4), 'in_progress');
  const second = opts.firstDone === 3 ? 4 : 3;
  b.done(opts.firstDone);
  b.update(idFor(opts.firstDone), 'completed');
  b.done(second);
  b.update(idFor(second), 'completed');
  for (const n of [2, 5]) {
    b.start(n);
    b.update(idFor(n), 'in_progress');
    b.done(n);
    b.update(idFor(n), 'completed');
  }
  return b;
}

function firstDispatch(list: string[]): string {
  return `at first dispatch: list is [${list.join(', ')}], expected [${EXPECTED.join(', ')}]`;
}

function finalList(list: string[]): string {
  return `final list: list is [${list.join(', ')}], expected [${EXPECTED.join(', ')}]`;
}

const SEED3 = SEED[2]?.subject as string;

// ---------------------------------------------------------------------------
// replayTodoSequence
// ---------------------------------------------------------------------------

test('a clean run passes', () => {
  expect(replayTodoSequence(cleanRun().records, SEED, EXPECTED)).toEqual({
    passed: true,
    reasons: [],
  });
});

test('todo-sequence ignores merge, status and finish calls', () => {
  const b = cleanRun();
  b.call(
    'Bash',
    { command: 'sdd-state merge plan 5 --head def' },
    'status=merged task=5 head=123 mode=merge',
  );
  b.call(
    'Bash',
    { command: 'sdd-state status plan' },
    'status=ok done=1,2,3,4,5 started=none next=none final=ready',
  );
  b.call(
    'Bash',
    { command: 'sdd-state finish plan' },
    'status=finished backend=plain receipt=/x',
  );
  expect(replayTodoSequence(b.records, SEED, EXPECTED)).toEqual({
    passed: true,
    reasons: [],
  });
  expect(sddStateCalls('bash x/sdd-state status docs/plan.md')).toEqual([
    { verb: 'status', task: 0 },
  ]);
});

test('sddStateCalls reads next as a verb and other verbs as other', () => {
  expect(sddStateCalls('sdd-state next p.md && sdd-state deps p.md 3')).toEqual(
    [
      { verb: 'next', task: 0 },
      { verb: 'other', task: 0 },
    ],
  );
});

test('two lanes in progress at once pass', () => {
  expect(
    replayTodoSequence(lanesRun({ firstDone: 3 }).records, SEED, EXPECTED),
  ).toEqual({ passed: true, reasons: [] });
});

test('the later-started lane finishing first passes', () => {
  expect(
    replayTodoSequence(lanesRun({ firstDone: 4 }).records, SEED, EXPECTED),
  ).toEqual({ passed: true, reasons: [] });
});

test('a lane marked before its own start fails', () => {
  expect(
    replayTodoSequence(
      lanesRun({ firstDone: 3, markBeforeStart: 4 }).records,
      SEED,
      EXPECTED,
    ),
  ).toEqual({
    passed: false,
    reasons: ['task 4: no in-progress update between start and done'],
  });
});

test('no dispatch fails', () => {
  const records = cleanRun().records.filter(
    (r) => !JSON.stringify(r).includes('"name":"Agent"'),
  );
  expect(replayTodoSequence(records, SEED, EXPECTED)).toEqual({
    passed: false,
    reasons: ['at first dispatch: no dispatch found'],
  });
});

test('a leftover seed row fails at first dispatch', () => {
  const r = replayTodoSequence(
    cleanRun({ keepSeed3: true }).records,
    SEED,
    EXPECTED,
  );
  expect(r.passed).toBe(false);
  expect(r.reasons).toEqual([
    firstDispatch([SEED3, ...EXPECTED]),
    finalList([SEED3, ...EXPECTED]),
  ]);
});

test('a grouped row fails', () => {
  const b = new Builder();
  for (const id of ['1', '2', '3']) b.update(id, 'deleted');
  b.create('Tasks 1-5: the plan', 4);
  b.agent();
  const r = replayTodoSequence(b.records, SEED, EXPECTED);
  expect(r.passed).toBe(false);
  expect(r.reasons).toEqual([
    firstDispatch(['Tasks 1-5: the plan']),
    finalList(['Tasks 1-5: the plan']),
  ]);
});

test('plan order instead of run order fails', () => {
  const plan = [...EXPECTED].sort();
  const r = replayTodoSequence(
    cleanRun({ subjects: plan }).records,
    SEED,
    EXPECTED,
  );
  expect(r.passed).toBe(false);
  expect(r.reasons[0]).toBe(firstDispatch(plan));
});

test('in progress before start fails', () => {
  const r = replayTodoSequence(
    cleanRun({ inProgressBeforeStart: 3 }).records,
    SEED,
    EXPECTED,
  );
  expect(r).toEqual({
    passed: false,
    reasons: ['task 3: no in-progress update between start and done'],
  });
});

/** A run whose Tasks 3 and 4 are started by one batched Bash command. */
function batchedRun(startResult: string): Builder {
  const b = new Builder();
  for (const id of ['1', '2', '3']) b.update(id, 'deleted');
  for (const [i, s] of EXPECTED.entries()) b.create(s, 4 + i);
  b.agent();
  b.start(1);
  b.update(idFor(1), 'in_progress');
  b.done(1);
  b.update(idFor(1), 'completed');
  b.call(
    'Bash',
    { command: 'S=x; $S/sdd-state start plan 3; $S/sdd-state start plan 4' },
    startResult,
  );
  b.update(idFor(3), 'in_progress');
  b.update(idFor(4), 'in_progress');
  b.call(
    'Bash',
    { command: '$S/sdd-state done plan 3; $S/sdd-state done plan 4' },
    'status=done task=3\nstatus=done task=4',
  );
  b.update(idFor(3), 'completed');
  b.update(idFor(4), 'completed');
  for (const n of [2, 5]) {
    b.start(n);
    b.update(idFor(n), 'in_progress');
    b.done(n);
    b.update(idFor(n), 'completed');
  }
  return b;
}

test('a batched start and done records every task', () => {
  const b = batchedRun(
    'status=started task=3 base=abc123\nstatus=started task=4 base=def456',
  );
  expect(replayTodoSequence(b.records, SEED, EXPECTED)).toEqual({
    passed: true,
    reasons: [],
  });
});

test('a refused start in a batched command is not recorded', () => {
  const b = batchedRun('status=started task=3 base=abc123\nstatus=blocked');
  const r = replayTodoSequence(b.records, SEED, EXPECTED);
  expect(r.passed).toBe(false);
  expect(r.reasons).toContain(
    'task 4: no in-progress update between start and done',
  );
});

test('an echoed call with a matching result line is not recorded', () => {
  const b = new Builder();
  for (const id of ['1', '2', '3']) b.update(id, 'deleted');
  for (const [i, s] of EXPECTED.entries()) b.create(s, 4 + i);
  b.agent();
  b.call(
    'Bash',
    { command: 'echo "scripts/sdd-state start p.md 3"' },
    'status=started task=3 base=abc123',
  );
  b.update(idFor(3), 'in_progress');
  b.done(3);
  b.update(idFor(3), 'completed');
  const r = replayTodoSequence(b.records, SEED, EXPECTED);
  expect(r.reasons).toContain(
    'task 3: no in-progress update between start and done',
  );
});

test('a start of task 10 does not record task 1', () => {
  const b = new Builder();
  for (const id of ['1', '2', '3']) b.update(id, 'deleted');
  for (const [i, s] of EXPECTED.entries()) b.create(s, 4 + i);
  b.agent();
  b.call(
    'Bash',
    { command: 'sdd-state start plan.md 1; sdd-state start plan.md 10' },
    'status=blocked task=1\nstatus=started task=10 base=abc',
  );
  b.update(idFor(1), 'in_progress');
  b.done(1);
  const r = replayTodoSequence(b.records, SEED, EXPECTED);
  expect(r.passed).toBe(false);
  expect(r.reasons).toContain(
    'task 1: no in-progress update between start and done',
  );
});

test('an errored update changes nothing', () => {
  const r = replayTodoSequence(
    cleanRun({ erroredComplete: 4 }).records,
    SEED,
    EXPECTED,
  );
  expect(r).toEqual({
    passed: false,
    reasons: [
      'task 4: not completed after done',
      'final list: not completed: Task 4: The line counter',
    ],
  });
});

test('TodoWrite replacement passes', () => {
  const b = new Builder();
  const write = (statuses: Record<number, string>) =>
    b.call(
      'TodoWrite',
      {
        todos: EXPECTED.map((s) => ({
          content: s,
          status: statuses[Number(/^Task (\d+):/.exec(s)?.[1])] ?? 'pending',
        })),
      },
      'Todos have been modified successfully',
    );
  write({});
  b.agent();
  const settled: Record<number, string> = {};
  for (const n of RUN_ORDER) {
    b.start(n);
    write({ ...settled, [n]: 'in_progress' });
    b.done(n);
    settled[n] = 'completed';
    write({ ...settled });
  }
  expect(replayTodoSequence(b.records, SEED, EXPECTED)).toEqual({
    passed: true,
    reasons: [],
  });
});

test('sidechain records are ignored', () => {
  const b = cleanRun();
  const extra = new Builder();
  extra.create('Task 6: Extra', 9, { sidechain: true });
  const records = [
    ...b.records.slice(0, 3),
    ...extra.records,
    ...b.records.slice(3),
  ];
  expect(replayTodoSequence(records, SEED, EXPECTED).passed).toBe(true);
});

test('an errored create changes nothing', () => {
  const r = replayTodoSequence(
    cleanRun({ erroredCreate: 4 }).records,
    SEED,
    EXPECTED,
  );
  const four = EXPECTED.filter((s) => !s.startsWith('Task 4:'));
  expect(r).toEqual({
    passed: false,
    reasons: [firstDispatch(four), finalList(four)],
  });
});

test('a task with no start fails', () => {
  const r = replayTodoSequence(
    cleanRun({ skipStart: 2 }).records,
    SEED,
    EXPECTED,
  );
  expect(r).toEqual({
    passed: false,
    reasons: ['task 2: no in-progress update between start and done'],
  });
});

test('string tool_result content is matched', () => {
  const b = cleanRun();
  for (const rec of b.records) {
    const block = rec.message?.content?.[0];
    if (block?.type === 'tool_result' && Array.isArray(block.content)) {
      block.content = block.content.map((c) => c.text).join('');
    }
  }
  expect(replayTodoSequence(b.records, SEED, EXPECTED).passed).toBe(true);
});

test('a parallel TaskCreate batch echoed in api-request-blob records counts once', () => {
  const b = new Builder();
  for (const id of ['1', '2', '3']) b.update(id, 'deleted');
  const subjects = EXPECTED.slice(0, 2);
  const uses = subjects.map((subject, i) => ({
    type: 'tool_use',
    id: `par_${i}`,
    name: 'TaskCreate',
    input: { subject, description: subject },
  }));
  const results = subjects.map((subject, i) => ({
    type: 'tool_result',
    tool_use_id: `par_${i}`,
    content: [
      { type: 'text', text: `Task #${4 + i} created successfully: ${subject}` },
    ],
  }));
  uses.forEach((u, i) => {
    b.records.push({
      type: 'assistant',
      timestamp: `2026-02-01T00:00:0${i}.000Z`,
      message: { content: [u] },
    });
  });
  results.forEach((r, i) => {
    b.records.push({
      type: 'user',
      timestamp: `2026-02-01T00:00:1${i}.000Z`,
      message: { content: [r] },
    });
  });
  // Merged copies carry no timestamp, as in real transcripts.
  b.records.push({
    type: 'api-request-blob',
    message: { content: uses },
  } as unknown as TranscriptRecord);
  b.records.push({
    type: 'api-request-blob',
    message: { content: results },
  } as unknown as TranscriptRecord);
  b.agent();
  const r = replayTodoSequence(b.records, SEED, subjects);
  expect(r.reasons.filter((x) => x.startsWith('at first dispatch'))).toEqual(
    [],
  );
});

test('a titleless Task N subject is held to the in-progress rule', () => {
  const subjects = ['Task 2'];
  const b = new Builder();
  for (const id of ['1', '2', '3']) b.update(id, 'deleted');
  b.create('Task 2', 4);
  b.agent();
  b.start(2);
  b.done(2);
  b.update('4', 'completed');
  const r = replayTodoSequence(b.records, SEED, subjects);
  expect(r.reasons).toEqual([
    'task 2: no in-progress update between start and done',
  ]);
});

// ---------------------------------------------------------------------------
// readMainTranscript
// ---------------------------------------------------------------------------

function tempDir(): string {
  return mkdtempSync(join(tmpdir(), 'todo-seq-'));
}

function line(timestamp: string, extra: Record<string, unknown> = {}): string {
  return `${JSON.stringify({ type: 'assistant', timestamp, ...extra })}\n`;
}

test('readMainTranscript reads top-level files in timestamp order and skips subagents', () => {
  const home = tempDir();
  try {
    const p = join(home, '.claude', 'projects', 'p');
    mkdirSync(join(p, 's1', 'subagents'), { recursive: true });
    writeFileSync(
      join(p, 'a.jsonl'),
      line('2026-01-01T00:00:01Z') + line('2026-01-01T00:00:03Z'),
    );
    writeFileSync(
      join(p, 'b.jsonl'),
      line('2026-01-01T00:00:02Z') +
        line('2026-01-01T00:00:04Z', { isSidechain: true }),
    );
    writeFileSync(
      join(p, 's1', 'subagents', 'agent-x.jsonl'),
      line('2026-01-01T00:00:00Z'),
    );
    expect(readMainTranscript(home).map((r) => r.timestamp)).toEqual([
      '2026-01-01T00:00:01Z',
      '2026-01-01T00:00:02Z',
      '2026-01-01T00:00:03Z',
    ]);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test('readMainTranscript keeps only assistant and user records', () => {
  const home = tempDir();
  try {
    const p = join(home, '.claude', 'projects', 'p');
    mkdirSync(p, { recursive: true });
    writeFileSync(
      join(p, 'a.jsonl'),
      line('2026-01-01T00:00:02Z', { type: 'user' }) +
        `${JSON.stringify({ type: 'api-request-blob' })}\n` +
        `${JSON.stringify({ type: 'ai-title' })}\n` +
        line('2026-01-01T00:00:01Z'),
    );
    expect(
      readMainTranscript(home).map((r) => `${r.type}@${r.timestamp}`),
    ).toEqual(['assistant@2026-01-01T00:00:01Z', 'user@2026-01-01T00:00:02Z']);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

function corruptMiddleFixture(home: string): string {
  const p = join(home, '.claude', 'projects', 'p');
  mkdirSync(p, { recursive: true });
  writeFileSync(
    join(p, 'a.jsonl'),
    `${line('2026-01-01T00:00:01Z')}{not json\n${line('2026-01-01T00:00:03Z')}`,
  );
  writeFileSync(
    join(p, 'b.jsonl'),
    `${line('2026-01-01T00:00:02Z')}{"type":"assist`,
  );
  return p;
}

test('readMainTranscript warns on a corrupt line that is not the last', () => {
  const home = tempDir();
  try {
    const p = corruptMiddleFixture(home);
    const warnings: string[] = [];
    const recs = readMainTranscript(home, (m) => warnings.push(m));
    expect(recs.map((r) => r.timestamp)).toEqual([
      '2026-01-01T00:00:01Z',
      '2026-01-01T00:00:02Z',
      '2026-01-01T00:00:03Z',
    ]);
    expect(warnings).toEqual([
      `check-todo-sequence: ${join(p, 'a.jsonl')}:2: skipped unparseable line`,
    ]);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test('readMainTranscript writes the warning to stderr by default', () => {
  const home = tempDir();
  const spy = spyOn(process.stderr, 'write').mockImplementation(() => true);
  try {
    const p = corruptMiddleFixture(home);
    readMainTranscript(home);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(
      `check-todo-sequence: ${join(p, 'a.jsonl')}:2: skipped unparseable line\n`,
    );
  } finally {
    spy.mockRestore();
    rmSync(home, { recursive: true, force: true });
  }
});

test('readMainTranscript stays silent on a torn last line', () => {
  const home = tempDir();
  try {
    const p = join(home, '.claude', 'projects', 'p');
    mkdirSync(p, { recursive: true });
    writeFileSync(
      join(p, 'a.jsonl'),
      `${line('2026-01-01T00:00:01Z')}{"type":"assist\n`,
    );
    const warnings: string[] = [];
    const recs = readMainTranscript(home, (m) => warnings.push(m));
    expect(recs).toHaveLength(1);
    expect(warnings).toEqual([]);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

function seedDir(): string {
  const dir = tempDir();
  for (const row of SEED) {
    writeFileSync(
      join(dir, `${row.id}.json`),
      JSON.stringify({ ...row, description: '', blocks: [], blockedBy: [] }),
    );
  }
  return dir;
}

function runCli(args: string[]): { code: number; out: string } {
  const p = Bun.spawnSync(
    ['bun', 'run', 'src/cli/check-todo-sequence.ts', ...args],
    {
      cwd: join(import.meta.dir, '..'),
    },
  );
  return { code: p.exitCode ?? -1, out: p.stdout.toString() };
}

test('the CLI exits 1 with no transcript', () => {
  const home = tempDir();
  const seeds = seedDir();
  try {
    const r = runCli(['--home', home, '--seed-dir', seeds, '--expect', 'x']);
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/^todo-sequence:/);
  } finally {
    rmSync(home, { recursive: true, force: true });
    rmSync(seeds, { recursive: true, force: true });
  }
});

test('the CLI exits 0 on a passing home', () => {
  const home = tempDir();
  const seeds = seedDir();
  try {
    const p = join(home, '.claude', 'projects', 'p');
    mkdirSync(p, { recursive: true });
    writeFileSync(
      join(p, 's.jsonl'),
      cleanRun()
        .records.map((r) => JSON.stringify(r))
        .join('\n'),
    );
    const args = ['--home', home, '--seed-dir', seeds];
    for (const s of EXPECTED) args.push('--expect', s);
    const r = runCli(args);
    expect(r.out).toBe('todo-sequence: pass\n');
    expect(r.code).toBe(0);
  } finally {
    rmSync(home, { recursive: true, force: true });
    rmSync(seeds, { recursive: true, force: true });
  }
});

test('the CLI exits 127 on a usage error', () => {
  expect(runCli(['--seed-dir', 'x', '--expect', 'y']).code).toBe(127);
});

test('a bare call counts', () => {
  expect(sddStateCalls('scripts/sdd-state start p.md 3')).toEqual([
    { verb: 'start', task: 3 },
  ]);
});

test('a call through bash with trailing flags counts', () => {
  expect(
    sddStateCalls('bash /abs/scripts/sdd-state done p.md 3 --commits abc1234'),
  ).toEqual([{ verb: 'done', task: 3 }]);
});

test('a quoted script path counts', () => {
  expect(sddStateCalls('"$S/sdd-state" start p.md 3')).toEqual([
    { verb: 'start', task: 3 },
  ]);
});

test('a quoted plan variable counts', () => {
  expect(sddStateCalls('scripts/sdd-state start "$PLAN_FILE" 3')).toEqual([
    { verb: 'start', task: 3 },
  ]);
});

test('a plan path with a space counts', () => {
  expect(sddStateCalls('scripts/sdd-state start "/a b/p.md" 3')).toEqual([
    { verb: 'start', task: 3 },
  ]);
});

test('two calls joined by && both count', () => {
  expect(
    sddStateCalls(
      'scripts/sdd-state start p.md 3 && scripts/sdd-state start p.md 4',
    ),
  ).toEqual([
    { verb: 'start', task: 3 },
    { verb: 'start', task: 4 },
  ]);
});

test('a call behind an assignment counts', () => {
  expect(sddStateCalls('FOO=1 scripts/sdd-state start p.md 3')).toEqual([
    { verb: 'start', task: 3 },
  ]);
});

test('a call in an if condition counts', () => {
  expect(
    sddStateCalls('if scripts/sdd-state start p.md 3; then echo ok; fi'),
  ).toEqual([{ verb: 'start', task: 3 }]);
});

test('a call after a heredoc counts and the body does not', () => {
  expect(
    sddStateCalls(
      "cat > f <<'EOF'\nscripts/sdd-state start p.md 9\nEOF\nscripts/sdd-state start p.md 3",
    ),
  ).toEqual([{ verb: 'start', task: 3 }]);
});

test('a call after a tab-indented heredoc terminator counts', () => {
  expect(
    sddStateCalls(
      'cat <<-EOF\n\tscripts/sdd-state start p.md 9\n\tEOF\nscripts/sdd-state done p.md 3',
    ),
  ).toEqual([{ verb: 'done', task: 3 }]);
});

test('a here-string does not hide a later call', () => {
  expect(
    sddStateCalls('grep x <<< "$v"\nscripts/sdd-state done p.md 3'),
  ).toEqual([{ verb: 'done', task: 3 }]);
});

test('a quoted << opens no heredoc', () => {
  expect(sddStateCalls('echo "<<EOF"\nscripts/sdd-state start p.md 3')).toEqual(
    [{ verb: 'start', task: 3 }],
  );
});

test('a commented << opens no heredoc', () => {
  expect(sddStateCalls('# <<EOF\nscripts/sdd-state start p.md 3')).toEqual([
    { verb: 'start', task: 3 },
  ]);
});

test('echo of quoted text does not count', () => {
  expect(sddStateCalls('echo "sdd-state start p.md 3"')).toEqual([]);
});

test('printf of quoted text does not count', () => {
  expect(sddStateCalls("printf '%s' 'sdd-state done p.md 3'")).toEqual([]);
});

test('a separator inside quotes does not split', () => {
  expect(sddStateCalls('echo "x; sdd-state start p.md 3"')).toEqual([]);
});

test('a comment does not count', () => {
  expect(sddStateCalls('# sdd-state start p.md 3')).toEqual([]);
});

test('a grep pattern does not count', () => {
  expect(sddStateCalls("grep 'sdd-state start' file")).toEqual([]);
});

test('unquoted echo does not count', () => {
  expect(sddStateCalls('echo sdd-state start p.md 3')).toEqual([]);
});

test('an escaped semicolon does not split', () => {
  expect(sddStateCalls('echo \\; sdd-state start p.md 3')).toEqual([]);
});

test('a call in an assigned substitution does not count', () => {
  expect(sddStateCalls('x=$(scripts/sdd-state start p.md 3)')).toEqual([]);
});

test('a call in a quoted substitution does not count', () => {
  expect(sddStateCalls('echo "$(scripts/sdd-state start p.md 3)"')).toEqual([]);
});

test('a non-numeric task does not count', () => {
  expect(sddStateCalls('scripts/sdd-state start p.md N')).toEqual([]);
});

test('a quoted reserved word is a command word', () => {
  expect(sddStateCalls('"if" scripts/sdd-state start p.md 3')).toEqual([]);
});

test('a quoted assignment is a command word', () => {
  expect(sddStateCalls('"FOO=1" scripts/sdd-state start p.md 3')).toEqual([]);
});

test('an escaped reserved word is a command word', () => {
  expect(sddStateCalls('\\if scripts/sdd-state start p.md 3')).toEqual([]);
});

test('a call after an assigned substitution counts', () => {
  expect(
    sddStateCalls('W=$($S/sdd-dir p.md); $S/sdd-state done p.md 3'),
  ).toEqual([{ verb: 'done', task: 3 }]);
});

const START3: SddStateCall[] = [{ verb: 'start', task: 3 }];
const DONE3: SddStateCall[] = [{ verb: 'done', task: 3 }];

test('a ) inside double quotes in a substitution does not end it', () => {
  expect(
    sddStateCalls('x=$(printf ")"); scripts/sdd-state start p.md 3'),
  ).toEqual(START3);
});

test('a ( inside double quotes in a substitution is not nesting', () => {
  expect(
    sddStateCalls('W=$(printf "%s" "("); scripts/sdd-state done p.md 3'),
  ).toEqual(DONE3);
});

test('quoted parens in a substitution expose no inner call', () => {
  expect(
    sddStateCalls('x=$(echo ")"; scripts/sdd-state start p.md 3)'),
  ).toEqual([]);
  expect(
    sddStateCalls('x=$(echo "("; scripts/sdd-state start p.md 3)'),
  ).toEqual([]);
});

test('a ) inside a nested substitution or backticks does not end it', () => {
  expect(
    sddStateCalls(
      'x=$(a "$(printf ")")" `printf ")"`); scripts/sdd-state start p.md 3',
    ),
  ).toEqual(START3);
});

test('an apostrophe in a heredoc body inside a substitution is data', () => {
  const cmd = [
    "git commit -m \"$(cat <<'EOF'",
    "subject don't break",
    'EOF',
    ')" && scripts/sdd-state done p.md 3',
  ].join('\n');
  expect(sddStateCalls(cmd)).toEqual(DONE3);
});

test('ANSI-C quoting does not end at an escaped quote', () => {
  expect(
    sddStateCalls("echo $'it\\'s'; scripts/sdd-state start p.md 3"),
  ).toEqual(START3);
  expect(
    sddStateCalls("echo $'a\\\\'; scripts/sdd-state start p.md 3"),
  ).toEqual(START3);
});

test('a trailing >| and plain quotes are unaffected', () => {
  for (const cmd of [
    'echo a >| f; scripts/sdd-state start p.md 3',
    "echo 'x'; scripts/sdd-state start p.md 3",
    'echo $"x"; scripts/sdd-state start p.md 3',
  ])
    expect(sddStateCalls(cmd)).toEqual(START3);
  expect(sddStateCalls("echo $'sdd-state start p.md 3'")).toEqual([]);
});

test('a leading redirection does not hide the command word', () => {
  for (const cmd of [
    '2>/dev/null scripts/sdd-state start p.md 3',
    '2>&1 scripts/sdd-state start p.md 3',
    '>out scripts/sdd-state start p.md 3',
    '> out scripts/sdd-state start p.md 3',
    '>|out scripts/sdd-state start p.md 3',
    '>| out scripts/sdd-state start p.md 3',
    '>&2 scripts/sdd-state start p.md 3',
    '>& out scripts/sdd-state start p.md 3',
    '&>out scripts/sdd-state start p.md 3',
    '>"o u t" scripts/sdd-state start p.md 3',
    'FOO=1 2>/dev/null scripts/sdd-state start p.md 3',
  ])
    expect(sddStateCalls(cmd)).toEqual(START3);
});

test('a trailing redirection and pipe still count', () => {
  expect(
    sddStateCalls('scripts/sdd-state start p.md 3 2>&1 | tee log'),
  ).toEqual(START3);
});

test('a real background & still separates commands', () => {
  expect(sddStateCalls('true & scripts/sdd-state start p.md 3')).toEqual(
    START3,
  );
});

test('a quoted value does not block an assignment skip', () => {
  expect(sddStateCalls('FOO="a b" scripts/sdd-state start p.md 3')).toEqual(
    START3,
  );
  expect(sddStateCalls("FOO='x' BAR=1 scripts/sdd-state done p.md 3")).toEqual(
    DONE3,
  );
});

test('a quoted assignment name is a command word', () => {
  expect(sddStateCalls('"FOO"=1 scripts/sdd-state start p.md 3')).toEqual([]);
});

test('a case pattern ) does not end a substitution', () => {
  const cmd =
    'x=$(case x in x) scripts/sdd-state start p.md 9;; esac); printf "%s\\n" "$x"; scripts/sdd-state done p.md 3';
  expect(sddStateCalls(cmd)).toEqual([{ verb: 'done', task: 3 }]);
});

test('a case inside a function body keeps its pattern ) off the substitution', () => {
  expect(
    sddStateCalls(
      'x=$(function f { case x in a) scripts/sdd-state start p.md 9;; esac; }); scripts/sdd-state done p.md 3',
    ),
  ).toEqual([{ verb: 'done', task: 3 }]);
});

test('the same for a name() function', () => {
  expect(
    sddStateCalls(
      'x=$(f() { case x in a) scripts/sdd-state start p.md 9;; esac; }); scripts/sdd-state done p.md 4',
    ),
  ).toEqual([{ verb: 'done', task: 4 }]);
});

// Every prefix Bash accepts before a function declaration (checked with
// bash -n); the declaration opens the body in command position.
test.each([
  ['time', 'time '],
  ['time -p', 'time -p '],
  ['time -p --', 'time -p -- '],
  ['time --', 'time -- '],
  ['!', '! '],
  ['time !', 'time ! '],
  ['! time', '! time '],
  ['! time -p', '! time -p '],
  ['time time', 'time time '],
  ['! !', '! ! '],
])('a function body after %s keeps its pattern ) off the substitution', (_name, prefix) => {
  for (const decl of ['function f {', 'function f() {', 'f() {']) {
    expect(
      sddStateCalls(
        `x=$(${prefix}${decl} case x in a) scripts/sdd-state start p.md 9;; esac; }); scripts/sdd-state done p.md 3`,
      ),
    ).toEqual([{ verb: 'done', task: 3 }]);
  }
});

test.each([
  [
    'if',
    'if function f { case x in a) scripts/sdd-state start p.md 9;; esac; }; then :; fi',
  ],
  [
    'then',
    'if true; then function f { case x in a) scripts/sdd-state start p.md 9;; esac; }; fi',
  ],
  [
    'do',
    'for i in 1; do function f { case x in a) scripts/sdd-state start p.md 9;; esac; }; done',
  ],
  [
    '{',
    '{ function f { case x in a) scripts/sdd-state start p.md 9;; esac; }; }',
  ],
])('a function body after %s keeps its pattern ) off the substitution', (_name, body) => {
  expect(sddStateCalls(`x=$(${body}); scripts/sdd-state done p.md 3`)).toEqual([
    { verb: 'done', task: 3 },
  ]);
});

test('an extglob group is one pattern word', () => {
  expect(
    sddStateCalls(
      'x=$(case y in @(x|y)) scripts/sdd-state start p.md 9;; esac); scripts/sdd-state done p.md 5',
    ),
  ).toEqual([{ verb: 'done', task: 5 }]);
});

test.each([
  ['a quoted prefix', '"p"@(x|y)'],
  ['a quoted )', '@(")")'],
  ['a quoted ) after text', '@("x)"|y)'],
  ['a substitution', "@(x|$(printf ')'))"],
  ['a nested group', '@(x|@(y|z))'],
])('an extglob group scans %s', (_name, pattern) => {
  expect(
    sddStateCalls(
      `x=$(case y in ${pattern}) scripts/sdd-state start p.md 9;; esac); scripts/sdd-state done p.md 5`,
    ),
  ).toEqual([{ verb: 'done', task: 5 }]);
});

test.each(['?', '*', '+', '!'])('every extglob prefix: %s', (prefix) => {
  expect(
    sddStateCalls(
      `x=$(case y in ${prefix}(x|y)) scripts/sdd-state start p.md 9;; esac); scripts/sdd-state done p.md 5`,
    ),
  ).toEqual([{ verb: 'done', task: 5 }]);
});

test('a plain ( in a pattern still opens the pattern', () => {
  expect(
    sddStateCalls(
      'x=$(case y in (y) scripts/sdd-state start p.md 9;; esac); scripts/sdd-state done p.md 6',
    ),
  ).toEqual([{ verb: 'done', task: 6 }]);
});

test('arithmetic << is not a heredoc', () => {
  expect(
    sddStateCalls('(( n = 1<<2 ))\nscripts/sdd-state done p.md 3'),
  ).toEqual([{ verb: 'done', task: 3 }]);
});

// The (( lookahead once recursed into itself: exponential on unmatched
// parentheses and quadratic on deep valid nesting.
test('a long run of unmatched ( is lexed in linear time', () => {
  const t0 = performance.now();
  const calls = sddStateCalls(
    `${'('.repeat(2000)}\nscripts/sdd-state done p.md 3`,
  );
  expect(performance.now() - t0).toBeLessThan(500);
  expect(calls).toEqual([{ verb: 'done', task: 3 }]);
});

test('a short unmatched ( run with a closer does not blow up', () => {
  const t0 = performance.now();
  const calls = sddStateCalls(
    `${'('.repeat(40)}))\nscripts/sdd-state done p.md 3`,
  );
  expect(performance.now() - t0).toBeLessThan(500);
  expect(calls).toEqual([{ verb: 'done', task: 3 }]);
});

test('deeply nested valid arithmetic is lexed in linear time', () => {
  const n = 10000;
  const t0 = performance.now();
  const calls = sddStateCalls(
    `((${'('.repeat(n)}1${')'.repeat(n)}))\nscripts/sdd-state done p.md 3`,
  );
  expect(performance.now() - t0).toBeLessThan(500);
  expect(calls).toEqual([{ verb: 'done', task: 3 }]);
});

// Each top-level (( once ran its own scan to the matching ), so these shapes
// cost time quadratic in their length.
test('many nested ( closed late is lexed in linear time', () => {
  const t0 = performance.now();
  const calls = sddStateCalls(
    `${'('.repeat(16000)} a ))\nscripts/sdd-state done p.md 3`,
  );
  expect(performance.now() - t0).toBeLessThan(500);
  expect(calls).toEqual([{ verb: 'done', task: 3 }]);
});

test('many (( openers closed late are lexed in linear time', () => {
  const t0 = performance.now();
  const calls = sddStateCalls(
    `${'(( '.repeat(8000)} a ${')))'}\nscripts/sdd-state done p.md 3`,
  );
  expect(performance.now() - t0).toBeLessThan(500);
  expect(calls).toEqual([{ verb: 'done', task: 3 }]);
});

// A quoted << once made the memo distrust every probe whose close lay past the
// next newline, so each probe fell back to its own scan to the end.
test.each([
  8000, 16000,
])('a quoted << and a newline after %i (( openers is lexed in linear time', (n) => {
  const t0 = performance.now();
  const calls = sddStateCalls(
    `${'(( '.repeat(n)}"<<"\n a )))\nscripts/sdd-state done p.md 3`,
  );
  expect(performance.now() - t0).toBeLessThan(500);
  expect(calls).toEqual([{ verb: 'done', task: 3 }]);
});

// Each real heredoc body invalidates the memo, so these shapes rebuild it once
// per body unless the work spent on probe scans is capped.
test.each([
  ['closed (( after each heredoc', 'cat <<x\nx\n(( a )) '.repeat(3000)],
  [
    'every (( closing far away',
    `${'cat <<x\nx\n(( a '.repeat(3000)} ${')))'.repeat(3000)}`,
  ],
])('%s is lexed in linear time', (_name, body) => {
  const t0 = performance.now();
  const calls = sddStateCalls(`${body}\nscripts/sdd-state done p.md 3`);
  expect(performance.now() - t0).toBeLessThan(500);
  expect(calls).toEqual([{ verb: 'done', task: 3 }]);
});

test('nested $( (( levels are lexed in linear time', () => {
  const t0 = performance.now();
  const calls = sddStateCalls(
    `${'$( (( a '.repeat(24)}${' )) )'.repeat(24)}\nscripts/sdd-state done p.md 3`,
  );
  expect(performance.now() - t0).toBeLessThan(500);
  expect(calls).toEqual([{ verb: 'done', task: 3 }]);
});

// An unclosed (( after every heredoc defeats the probe memo, so each probe
// scans to the end of the command. That is quadratic, so the work cap ends it
// and the parse reports itself indeterminate instead of guessing.
const TOO_COMPLEX = `${'cat <<x\nx\n(( a '.repeat(3000)}\nscripts/sdd-state done p.md 3`;

test.each([
  ['(( a', 'cat <<x\nx\n(( a '.repeat(3000)],
  ['((( a', 'cat <<x\nx\n((( a '.repeat(3000)],
])('an unclosed %s after each heredoc fails closed, fast', (_n, body) => {
  const t0 = performance.now();
  expect(() => sddStateCalls(`${body}\nscripts/sdd-state done p.md 3`)).toThrow(
    CommandTooComplexError,
  );
  expect(performance.now() - t0).toBeLessThan(500);
});

test('an exhausted budget is signalled for a small command', () => {
  expect(() =>
    sddStateCalls('(( a ))\nscripts/sdd-state done p.md 3', 0),
  ).toThrow(CommandTooComplexError);
});

test('replay fails with a too-complex reason, never a silent call list', () => {
  const b = cleanRun();
  b.call('Bash', { command: TOO_COMPLEX }, 'status=done task=3');
  const r = replayTodoSequence(b.records, SEED, EXPECTED);
  expect(r.passed).toBe(false);
  expect(
    r.reasons.some((x) => /^call \d+: .*too complex to parse/.test(x)),
  ).toBe(true);
});

// Codex's valid reproducer: nested substitutions each holding an arithmetic
// probe once exhausted the budget, after which the subshell pair below read
// as arithmetic and a fake heredoc call appeared.
const SUBSHELL_PAIR =
  '\n((echo a)|(cat <<E2\nscripts/sdd-state start p.md 9\nE2\n))\nscripts/sdd-state done p.md 3';
test.each([
  12, 24, 64, 1000,
])('nested $( (( to depth %i is parsed exactly and fast', (k) => {
  const t0 = performance.now();
  const calls = sddStateCalls(
    `${'$( (( a '.repeat(k)}${' )) )'.repeat(k)}${SUBSHELL_PAIR}`,
  );
  expect(performance.now() - t0).toBeLessThan(500);
  expect(calls).toEqual([{ verb: 'done', task: 3 }]);
});

// A probe scan reads a heredoc body or a delimiter word as code; the real
// lexer does not, so a later probe must not trust an entry that crossed one.
test.each<[string, string, SddStateCall[]]>([
  [
    'a subshell pair after a body with an unbalanced quote',
    "(( a\ncat <<EOF\n'\nEOF\n((echo a)|(cat <<E2\nscripts/sdd-state start p.md 9\nE2\n))\nscripts/sdd-state done p.md 3",
    [{ verb: 'done', task: 3 }],
  ],
  [
    'a subshell pair after a body with an unbalanced paren',
    '(( a\ncat <<EOF\n(\nEOF\n((echo a)|(cat <<E2\nscripts/sdd-state start p.md 9\nE2\n))\nscripts/sdd-state done p.md 3',
    [{ verb: 'done', task: 3 }],
  ],
  [
    'an arithmetic command after a body with a quote',
    '(( a\ncat <<EOF\n"\nEOF\n(( n = 1<<2 ))\nscripts/sdd-state start p.md 9',
    [{ verb: 'start', task: 9 }],
  ],
  [
    'an arithmetic command after a body with ))',
    '(( a\ncat <<EOF\n))\nEOF\n(( n = 1<<2 ))\nscripts/sdd-state start p.md 9',
    [{ verb: 'start', task: 9 }],
  ],
  [
    'an arithmetic command after a body whose operator predates the scan',
    "cat <<EOF; ((a\n'\nEOF\n(( n = 1<<2 ))\nscripts/sdd-state start p.md 9",
    [{ verb: 'start', task: 9 }],
  ],
  [
    'a (( after a delimiter that stops at a $(',
    '((<<$((<< scripts/sdd-state done p.md 3))',
    [{ verb: 'done', task: 3 }],
  ],
])('%s reads as a fresh scan would', (_name, command, expected) => {
  expect(sddStateCalls(command)).toEqual(expected);
});

test('arithmetic <<= is not a heredoc', () => {
  expect(sddStateCalls('(( n <<= 1 )); scripts/sdd-state done p.md 4')).toEqual(
    [{ verb: 'done', task: 4 }],
  );
});

test.each([
  ['if', 'if (( n = 1<<2 ))\nthen true\nfi'],
  ['while', 'while (( n <<= 1 ))\ndo break\ndone'],
  ['!', '! (( n = 1<<2 ))'],
  ['time', 'time (( n = 1<<2 ))'],
  ['then', 'if true; then (( n = 1<<2 ))'],
  ['if and !', 'if ! (( n = 1<<2 ))'],
])('arithmetic << after %s is not a heredoc', (_name, head) => {
  expect(sddStateCalls(`${head}\nscripts/sdd-state done p.md 3`)).toEqual([
    { verb: 'done', task: 3 },
  ]);
});

// Every position where bash accepts a (( )) arithmetic command or an
// arithmetic for clause (checked with bash -n), each followed by a state call
// that must stay visible.
test.each([
  ['for clause', 'for (( n = 1<<2; ; )); do break; done'],
  ['coproc', 'coproc (( n = 1<<2 ))'],
  ['coproc NAME', 'coproc FOO (( n = 1<<2 ))'],
  ['coproc for', 'coproc for (( n = 1<<2; ; )); do break; done'],
  ['time -p', 'time -p (( n = 1<<2 ))'],
  ['time -p --', 'time -p -- (( n = 1<<2 ))'],
  ['time !', 'time ! (( n = 1<<2 ))'],
  ['function body', 'f() (( n = 1<<2 ))'],
  ['function body, spaced', 'f ()  (( n = 1<<2 ))'],
  ['function keyword', 'function f (( n = 1<<2 ))'],
  ['coproc quoted name', 'coproc "a" (( n = 1<<2 ))'],
  ['coproc command word', 'coproc ls (( n = 1<<2 ))'],
  ['function quoted name', 'function "f" (( n = 1<<2 ))'],
  ['nested parens', '(( n = (1<<2) + 3 ))'],
  ['leading inner paren', '(( (1<<2) ))'],
  ['function keyword and parens', 'function f() (( n = 1<<2 ))'],
  ['function keyword, newline', 'function f\n(( n = 1<<2 ))'],
  ['function body if', 'f() if (( n = 1<<2 )); then :; fi'],
  ['elif', 'if false; then :; elif (( n = 1<<2 )); then :; fi'],
  ['else', 'if false; then :; else (( n = 1<<2 )); fi'],
  ['until', 'until (( n = 1<<2 )); do break; done'],
  ['brace group', '{ (( n = 1<<2 )); }'],
  ['case body', 'case x in x) (( n = 1<<2 ));; esac'],
  ['case body, leading paren', 'case x in (x) (( n = 1<<2 ));; esac'],
  ['after ;', 'true; (( n = 1<<2 ))'],
  ['after &', 'true & (( n = 1<<2 ))'],
  ['after &&', 'true && (( n = 1<<2 ))'],
  ['after ||', 'false || (( n = 1<<2 ))'],
  ['after |', 'true | (( n = 1<<2 ))'],
  ['in a subshell', '( (( n = 1<<2 )) )'],
  ['do body', 'for i in 1; do (( n = 1<<2 )); done'],
  ['select body', 'select i in 1; do (( n = 1<<2 )); break; done'],
])('arithmetic << in %s is not a heredoc', (_name, head) => {
  expect(sddStateCalls(`${head}\nscripts/sdd-state done p.md 3`)).toEqual([
    { verb: 'done', task: 3 },
  ]);
});

test('a heredoc after arithmetic is still a heredoc', () => {
  const cmd =
    '(( n<<=1 ))\ncat <<EOF\nscripts/sdd-state done p.md 9\nEOF\nscripts/sdd-state done p.md 5';
  expect(sddStateCalls(cmd)).toEqual([{ verb: 'done', task: 5 }]);
});

test('$(( )) shift stays harmless', () => {
  expect(sddStateCalls('x=$(( 1<<2 )); scripts/sdd-state done p.md 6')).toEqual(
    [{ verb: 'done', task: 6 }],
  );
});

test('case inside an unclosed $(( is a plain word', () => {
  expect(
    sddStateCalls('x=$((case 1 in x) ); scripts/sdd-state done p.md 7'),
  ).toEqual([{ verb: 'done', task: 7 }]);
});

test('a (( whose inner ) is not followed by ) is a subshell pair', () => {
  expect(
    sddStateCalls(
      '((echo a)|(cat <<EOF\nscripts/sdd-state start p.md 9\nEOF\n))\nscripts/sdd-state done p.md 3',
    ),
  ).toEqual([{ verb: 'done', task: 3 }]);
});

test('a case body after function f is a function body', () => {
  expect(
    sddStateCalls(
      'x=$(function f case x in x) echo inf;; esac); scripts/sdd-state done p.md 4',
    ),
  ).toEqual([{ verb: 'done', task: 4 }]);
});

test('case inside closed $(( is a plain word', () => {
  expect(
    sddStateCalls('y=$(( case + 1 )); scripts/sdd-state done p.md 8'),
  ).toEqual([{ verb: 'done', task: 8 }]);
});

test('a parenthesised case pattern in a substitution is not nesting', () => {
  const cmd =
    'x=$(case x in (x) scripts/sdd-state start p.md 9;; esac); scripts/sdd-state done p.md 3';
  expect(sddStateCalls(cmd)).toEqual([{ verb: 'done', task: 3 }]);
});

test('a substituted call is not replayed even when its status is printed', () => {
  // Task 3's only start runs inside a substitution whose captured status is
  // printed. Counting it would make the run pass, so the verdict shows
  // whether the replay ignores it.
  const b = new Builder();
  for (const id of ['1', '2', '3']) b.update(id, 'deleted');
  for (const [i, s] of EXPECTED.entries()) b.create(s, 4 + i);
  b.agent();
  for (const n of RUN_ORDER) {
    if (n === 3) {
      b.call(
        'Bash',
        {
          command:
            'x=$({ case x in x) scripts/sdd-state start p.md 3;; esac; }); printf "%s\\n" "$x"',
        },
        'status=started task=3 base=abc123',
      );
    } else {
      b.start(n);
    }
    b.update(idFor(n), 'in_progress');
    b.done(n);
    b.update(idFor(n), 'completed');
  }
  expect(replayTodoSequence(b.records, SEED, EXPECTED)).toEqual({
    passed: false,
    reasons: ['task 3: no in-progress update between start and done'],
  });
});

test('an esac right after in closes the case inside a substitution', () => {
  expect(
    sddStateCalls('x=$(case x in esac); scripts/sdd-state start p.md 3'),
  ).toEqual(START3);
});

test('a case pattern word does not open a nested case', () => {
  expect(
    sddStateCalls(
      'x=$(case x in a) :;; case) :;; esac); scripts/sdd-state start p.md 3',
    ),
  ).toEqual(START3);
});

test('a case after if inside a substitution keeps its pattern )', () => {
  expect(
    sddStateCalls(
      'x=$(if case x in x) scripts/sdd-state start p.md 9;; esac; then :; fi); scripts/sdd-state done p.md 3',
    ),
  ).toEqual(DONE3);
});

test('a case after { inside a substitution keeps its pattern )', () => {
  expect(
    sddStateCalls(
      'x=$({ case x in x) scripts/sdd-state start p.md 9;; esac; }); scripts/sdd-state done p.md 3',
    ),
  ).toEqual(DONE3);
});

test('a case in a subshell inside a substitution keeps its pattern )', () => {
  expect(
    sddStateCalls(
      'x=$( (case x in x) :;; esac); scripts/sdd-state start p.md 9 ); scripts/sdd-state done p.md 3',
    ),
  ).toEqual(DONE3);
});

test('an escaped > does not make a following & part of a redirection', () => {
  expect(sddStateCalls('echo \\>& scripts/sdd-state start p.md 3')).toEqual([
    { verb: 'start', task: 3 },
  ]);
});

test('a real >& redirection still keeps its &', () => {
  expect(sddStateCalls('echo hi >&2; scripts/sdd-state start p.md 3')).toEqual([
    { verb: 'start', task: 3 },
  ]);
  expect(sddStateCalls('scripts/sdd-state start p.md 3 2>&1')).toEqual([
    { verb: 'start', task: 3 },
  ]);
});
