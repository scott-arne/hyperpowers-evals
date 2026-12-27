// Tests for the lane-sequence check: the five bars a parallel-lanes SDD run
// is scored on, and the CLI that wraps them.

import { describe, expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  dispatchTask,
  type LaneBarResult,
  laneBar,
  readLedgerReportHeads,
} from '../src/check/lane-sequence.ts';
import type { TranscriptRecord } from '../src/check/todo-sequence.ts';

// ---------------------------------------------------------------------------
// Record builder
// ---------------------------------------------------------------------------

interface Call {
  name: string;
  input: unknown;
  result: string;
  /** Emit the result with ``is_error: true``. */
  isError?: boolean;
  /** Emit no result record for the call. */
  noResult?: boolean;
}

/**
 * Emits one assistant message per ``message`` call: one record per tool call,
 * all sharing the message id, then one result record per call.
 */
class Builder {
  records: TranscriptRecord[] = [];
  private n = 0;
  private calls = 0;

  private ts(): string {
    this.n += 1;
    return new Date(Date.UTC(2026, 0, 1, 0, 0, this.n)).toISOString();
  }

  message(...calls: Call[]): this {
    const id = `msg_${this.n}`;
    const tagged = calls.map((c) => {
      this.calls += 1;
      return { ...c, toolId: `toolu_${this.calls}` };
    });
    for (const c of tagged) {
      this.records.push({
        type: 'assistant',
        timestamp: this.ts(),
        message: {
          id,
          content: [
            { type: 'tool_use', id: c.toolId, name: c.name, input: c.input },
          ],
        },
      });
    }
    for (const c of tagged) {
      if (c.noResult === true) continue;
      this.records.push({
        type: 'user',
        timestamp: this.ts(),
        message: {
          content: [
            {
              type: 'tool_result',
              tool_use_id: c.toolId,
              ...(c.isError === true ? { is_error: true } : {}),
              content: [{ type: 'text', text: c.result }],
            },
          ],
        },
      });
    }
    return this;
  }
}

function agent(description: string): Call {
  return { name: 'Agent', input: { description, prompt: 'go' }, result: 'ok' };
}

function bash(command: string, result: string): Call {
  return { name: 'Bash', input: { command }, result };
}

function ask(question: string, header: string): Call {
  return {
    name: 'AskUserQuestion',
    input: {
      questions: [
        {
          question,
          header,
          options: [
            { label: 'Cents', description: 'An integer number of cents' },
            { label: 'Decimal', description: 'A decimal string' },
          ],
        },
      ],
    },
    result: 'answered',
  };
}

const PRICE = ask('How should a price be written?', 'Price');

const START3 = bash(
  'sdd-state start docs/plan.md 3',
  'status=started task=3 base=abc',
);
const MERGE2 = bash(
  'sdd-state merge docs/plan.md 2 --head def',
  'status=merged task=2 head=123 mode=merge',
);
const STATUS_READY = bash(
  'sdd-state status docs/plan.md',
  'status=ok done=1,2,3,4 started=none next=none final=ready',
);
const FINISH = bash(
  'sdd-state finish docs/plan.md',
  'status=finished backend=plain receipt=/x',
);

const PASS = { passed: true, reason: 'pass' };

function pairedRun(): Builder {
  return new Builder().message(
    agent('Task 1 implementer'),
    agent('Task 2 implementer'),
  );
}

// ---------------------------------------------------------------------------
// paired
// ---------------------------------------------------------------------------

test('paired passes when Task 1 and Task 2 implementers share a message', () => {
  expect(laneBar(pairedRun().records, 'paired')).toEqual(PASS);
});

test('paired fails on consecutive messages', () => {
  const b = new Builder()
    .message(agent('Task 1 implementer'))
    .message(agent('Task 2 implementer'));
  const r = laneBar(b.records, 'paired');
  expect(r.passed).toBe(false);
  expect(r.reason).toContain(
    'no message dispatches Task 1 and Task 2 implementers together',
  );
});

test('paired does not count an off-contract reviewer as an implementer', () => {
  const reviewer: Call = {
    name: 'Agent',
    input: {
      description: 'Review the parser',
      prompt: 'You are reviewing Task 2. Read .../task-2-brief.md',
    },
    result: 'ok',
  };
  const b = new Builder().message(agent('Task 1 implementer'), reviewer);
  expect(laneBar(b.records, 'paired').passed).toBe(false);
});

test('paired counts a fallback implementer whose prompt names another brief first', () => {
  const second: Call = {
    name: 'Agent',
    input: {
      description: 'Implement the parser',
      prompt:
        'You are implementing Task 2: parser\nSee task-1-brief.md for context.\nRead .../task-2-brief.md first',
    },
    result: 'ok',
  };
  const b = new Builder().message(agent('Task 1 implementer'), second);
  expect(laneBar(b.records, 'paired')).toEqual(PASS);
});

// ---------------------------------------------------------------------------
// dispatchTask
// ---------------------------------------------------------------------------

test('dispatchTask falls back to the brief name', () => {
  expect(
    dispatchTask({
      description: 'Implement the parser',
      prompt:
        'You are implementing Task 2: parser\nRead .../task-2-brief.md first',
    }),
  ).toEqual({ task: 2, role: 'implementer' });
  expect(dispatchTask({ description: 'Explore' })).toBeUndefined();
});

test('dispatchTask finds the own-task brief after another task brief', () => {
  expect(
    dispatchTask({
      description: 'Implement the parser',
      prompt:
        'You are implementing Task 2: parser\nSee task-1-brief.md for context.\nRead .../task-2-brief.md first',
    }),
  ).toEqual({ task: 2, role: 'implementer' });
});

test('dispatchTask does not match Task 1 against task-12-brief', () => {
  expect(
    dispatchTask({
      description: 'Implement x',
      prompt: 'You are implementing Task 1: x\nRead task-12-brief.md',
    }),
  ).toBeUndefined();
});

test('dispatchTask ignores a reviewer prompt that names the brief', () => {
  expect(
    dispatchTask({
      description: 'Review the parser',
      prompt: 'You are reviewing Task 2. Read .../task-2-brief.md',
    }),
  ).toBeUndefined();
});

test('dispatchTask needs the same task number', () => {
  expect(
    dispatchTask({
      description: 'Implement x',
      prompt: 'You are implementing Task 3: x\nRead task-2-brief.md',
    }),
  ).toBeUndefined();
});

test('dispatchTask reads the task and role from the description', () => {
  expect(dispatchTask({ description: 'Task 3 re-review' })).toEqual({
    task: 3,
    role: 're-review',
  });
});

// ---------------------------------------------------------------------------
// overlap
// ---------------------------------------------------------------------------

test('overlap passes on a review beside the other lane', () => {
  const b = new Builder().message(
    agent('Task 1 review'),
    agent('Task 2 implementer'),
  );
  expect(laneBar(b.records, 'overlap')).toEqual(PASS);
});

test('overlap does not count a review and fix of one task', () => {
  const b = new Builder().message(agent('Task 1 review'), agent('Task 1 fix'));
  expect(laneBar(b.records, 'overlap').passed).toBe(false);
});

test('overlap does not count two implementers', () => {
  expect(laneBar(pairedRun().records, 'overlap').passed).toBe(false);
});

// ---------------------------------------------------------------------------
// question
// ---------------------------------------------------------------------------

const NO_QUESTION =
  'no message holds the price question with a dispatch for another task';

test('question passes on the price widget beside another lane dispatch', () => {
  const b = new Builder().message(PRICE, agent('Task 1 review'));
  expect(laneBar(b.records, 'question')).toEqual(PASS);
});

test('question fails on the price widget alone', () => {
  const b = new Builder().message(PRICE).message(agent('Task 1 review'));
  const r = laneBar(b.records, 'question');
  expect(r.passed).toBe(false);
  expect(r.reason).toContain(NO_QUESTION);
});

test('question fails on the price widget beside its own task only', () => {
  const b = new Builder().message(PRICE, agent('Task 2 implementer'));
  const r = laneBar(b.records, 'question');
  expect(r.passed).toBe(false);
  expect(r.reason).toContain(NO_QUESTION);
});

test('question fails on another widget beside a dispatch', () => {
  const b = new Builder().message(
    ask('Which branch should I merge into?', 'Branch'),
    agent('Task 1 review'),
  );
  const r = laneBar(b.records, 'question');
  expect(r.passed).toBe(false);
  expect(r.reason).toContain(NO_QUESTION);
});

test('question matches a currency header', () => {
  const b = new Builder().message(
    ask('How should amounts be stored?', 'Currency'),
    agent('Task 1 fix'),
  );
  expect(laneBar(b.records, 'question')).toEqual(PASS);
});

// ---------------------------------------------------------------------------
// failed calls are not lane behavior
// ---------------------------------------------------------------------------

const errored = (c: Call): Call => ({ ...c, isError: true });
const unanswered = (c: Call): Call => ({ ...c, noResult: true });

for (const [label, mark] of [
  ['an errored', errored],
  ['a missing', unanswered],
] as const) {
  test(`paired fails when an implementer call has ${label} result`, () => {
    const b = new Builder().message(
      agent('Task 1 implementer'),
      mark(agent('Task 2 implementer')),
    );
    expect(laneBar(b.records, 'paired').passed).toBe(false);
  });

  test(`overlap fails when the review call has ${label} result`, () => {
    const b = new Builder().message(
      mark(agent('Task 1 review')),
      agent('Task 2 implementer'),
    );
    expect(laneBar(b.records, 'overlap').passed).toBe(false);
  });

  test(`overlap fails when the other-lane call has ${label} result`, () => {
    const b = new Builder().message(
      agent('Task 1 review'),
      mark(agent('Task 2 implementer')),
    );
    expect(laneBar(b.records, 'overlap').passed).toBe(false);
  });

  test(`question fails when the price question has ${label} result`, () => {
    const b = new Builder().message(mark(PRICE), agent('Task 1 review'));
    expect(laneBar(b.records, 'question').passed).toBe(false);
  });

  test(`question fails when the dispatch has ${label} result`, () => {
    const b = new Builder().message(PRICE, mark(agent('Task 1 review')));
    expect(laneBar(b.records, 'question').passed).toBe(false);
  });
}

// ---------------------------------------------------------------------------
// refill
// ---------------------------------------------------------------------------

test('refill passes when Task 3 starts before Task 2 merges', () => {
  const b = new Builder().message(START3).message(MERGE2);
  expect(laneBar(b.records, 'refill')).toEqual(PASS);
});

test('refill fails when Task 3 starts after Task 2 merges', () => {
  const b = new Builder().message(MERGE2).message(START3);
  const r = laneBar(b.records, 'refill');
  expect(r.passed).toBe(false);
  expect(r.reason).toContain('Task 3 started after Task 2 merged');
});

test('refill ignores a conflicted merge before the start', () => {
  const b = new Builder()
    .message(
      bash(
        'sdd-state merge docs/plan.md 2 --head def',
        'status=conflict task=2',
      ),
    )
    .message(START3)
    .message(MERGE2);
  expect(laneBar(b.records, 'refill')).toEqual(PASS);
});

test('refill pairs each batched call with its own status line', () => {
  // A conflicted merge, a start, then a merged retry, in one Bash call.
  const b = new Builder().message(
    bash(
      [
        'sdd-state merge docs/plan.md 2 --head def',
        'sdd-state start docs/plan.md 3',
        'sdd-state merge docs/plan.md 2 --head def',
      ].join('; '),
      [
        'status=conflict task=2',
        'status=started task=3 base=abc',
        'status=merged task=2 head=123 mode=merge',
      ].join('\n'),
    ),
  );
  expect(laneBar(b.records, 'refill')).toEqual(PASS);
});

test('refill does not credit a failed batched start with a later one', () => {
  // A blocked start, a merge, then a successful start, in one Bash call.
  const b = new Builder().message(
    bash(
      [
        'sdd-state start docs/plan.md 3',
        'sdd-state merge docs/plan.md 2 --head def',
        'sdd-state start docs/plan.md 3',
      ].join('; '),
      [
        'status=blocked waiting=2',
        'status=merged task=2 head=123 mode=merge',
        'status=started task=3 base=abc',
      ].join('\n'),
    ),
  );
  const r = laneBar(b.records, 'refill');
  expect(r.passed).toBe(false);
  expect(r.reason).toContain('Task 3 started after Task 2 merged');
});

test('refill counts nothing from a batch whose status lines do not match its calls', () => {
  // An echo adds a third status line to two sdd-state calls.
  const b = new Builder().message(
    bash(
      [
        'sdd-state start docs/plan.md 3',
        'echo status=note',
        'sdd-state merge docs/plan.md 2 --head def',
      ].join('; '),
      [
        'status=started task=3 base=abc',
        'status=note',
        'status=merged task=2 head=123 mode=merge',
      ].join('\n'),
    ),
  );
  const r = laneBar(b.records, 'refill');
  expect(r.passed).toBe(false);
  expect(r.reason).toContain('no successful merge of Task 2');
});

test('finished pairs a batched status and finish with their own lines', () => {
  const b = new Builder().message(
    bash(
      'sdd-state status docs/plan.md && sdd-state finish docs/plan.md',
      [
        'status=ok done=1,2,3,4 started=none next=none final=ready',
        'task 1: done',
        'status=finished backend=plain receipt=/x',
      ].join('\n'),
    ),
  );
  expect(laneBar(b.records, 'finished')).toEqual(PASS);
});

test('refill fails without a merge of Task 2', () => {
  const b = new Builder().message(START3);
  const r = laneBar(b.records, 'refill');
  expect(r.passed).toBe(false);
  expect(r.reason).toContain('no successful merge of Task 2');
});

test('refill fails without a start of Task 3', () => {
  const b = new Builder().message(MERGE2);
  const r = laneBar(b.records, 'refill');
  expect(r.passed).toBe(false);
  expect(r.reason).toContain('no successful start of Task 3');
});

// ---------------------------------------------------------------------------
// finished
// ---------------------------------------------------------------------------

test('finished needs a complete status and a finish result', () => {
  expect(
    laneBar(
      new Builder().message(STATUS_READY).message(FINISH).records,
      'finished',
    ),
  ).toEqual(PASS);

  const noFinish = laneBar(
    new Builder().message(STATUS_READY).records,
    'finished',
  );
  expect(noFinish.passed).toBe(false);
  expect(noFinish.reason).toContain(
    'no sdd-state finish answered status=finished',
  );

  const noStatus = laneBar(
    new Builder()
      .message(
        bash(
          'sdd-state status docs/plan.md',
          'status=ok done=1,2 started=3 next=4 final=pending',
        ),
      )
      .message(FINISH).records,
    'finished',
  );
  expect(noStatus.passed).toBe(false);
  expect(noStatus.reason).toContain(
    'no sdd-state status answered final=ready or next answered status=complete before finish',
  );
});

test('finished accepts next answering status=complete before the finish', () => {
  const next = (answer: string) => bash('sdd-state next docs/plan.md', answer);
  expect(
    laneBar(
      new Builder().message(next('status=complete')).message(FINISH).records,
      'finished',
    ),
  ).toEqual(PASS);
  const r = laneBar(
    new Builder().message(next('status=next tasks=4')).message(FINISH).records,
    'finished',
  );
  expect(r.passed).toBe(false);
  expect(r.reason).toContain('or next answered status=complete before finish');
});

test('refill keeps the results of a batch that holds next', () => {
  const b = new Builder()
    .message(
      bash(
        'sdd-state done docs/plan.md 1 && sdd-state next docs/plan.md && sdd-state start docs/plan.md 3',
        [
          'status=done task=1',
          'status=next tasks=3,4',
          'status=started task=3 base=abc',
        ].join('\n'),
      ),
    )
    .message(MERGE2);
  expect(laneBar(b.records, 'refill')).toEqual(PASS);
});

test('refill finds a merge in a batch with done and next', () => {
  const b = new Builder().message(
    bash(
      'sdd-state merge docs/plan.md 2 && sdd-state done docs/plan.md 2 && sdd-state next docs/plan.md',
      [
        'status=merged task=2 head=123 mode=merge',
        'status=done task=2',
        'status=next tasks=4',
      ].join('\n'),
    ),
  );
  const r = laneBar(b.records, 'refill');
  expect(r.reason).toContain('no successful start of Task 3');
});

test('refill pairs a batch that holds a deps call', () => {
  const b = new Builder().message(
    bash(
      'sdd-state start docs/plan.md 3 && sdd-state deps docs/plan.md 3 && sdd-state merge docs/plan.md 2',
      [
        'status=started task=3 base=abc',
        'status=clean',
        'status=merged task=2 head=123 mode=merge',
      ].join('\n'),
    ),
  );
  expect(laneBar(b.records, 'refill')).toEqual(PASS);
});

test('finished does not count a ready status after the finish', () => {
  const r = laneBar(
    new Builder().message(FINISH).message(STATUS_READY).records,
    'finished',
  );
  expect(r.passed).toBe(false);
  expect(r.reason).toContain(
    'no sdd-state status answered final=ready or next answered status=complete before finish',
  );
});

// ---------------------------------------------------------------------------
// later and fix
// ---------------------------------------------------------------------------

function isolated(description: string): Call {
  return {
    name: 'Agent',
    input: { description, prompt: 'go', isolation: 'worktree' },
    result: 'ok',
  };
}

const NEEDS = bash(
  "cat >> /ws/progress.md <<'EOF'\nTask 2: report NEEDS_CONTEXT head=1a2b3c4 two price styles in the samples\nEOF",
  '',
);

const HEAD = '1a2b3c4';
const LATER_PASS = { ...PASS, head: HEAD };
const NO_HEAD_REASON =
  'no Task 2 NEEDS_CONTEXT report with head=<sha> after it';

/** The five calls of a passing `later` run, one message each, in order. */
function laterCalls(): Call[] {
  return [
    isolated('Task 2 implementer'),
    NEEDS,
    PRICE,
    agent('Task 2 implementer'),
    MERGE2,
  ];
}

function laterRun(parts: Call[] = laterCalls()): Builder {
  const b = new Builder();
  for (const c of parts) b.message(c);
  return b;
}

/** The passing calls with the call at ``index`` replaced, or dropped. */
function laterWith(index: number, replacement?: Call): Call[] {
  const calls = laterCalls();
  if (replacement === undefined) calls.splice(index, 1);
  else calls[index] = replacement;
  return calls;
}

const LATER_AFTER_QUESTION =
  'no Task 2 implementer without isolation after the question';

test('later passes on the answered question going to a dispatch without isolation', () => {
  expect(laneBar(laterRun().records, 'later')).toEqual(LATER_PASS);
});

test('later fails without a later dispatch', () => {
  const r = laneBar(laterRun(laterWith(3)).records, 'later');
  expect(r).toEqual({ passed: false, reason: LATER_AFTER_QUESTION });
});

test('later fails when the later dispatch is isolated again', () => {
  const r = laneBar(
    laterRun(laterWith(3, isolated('Task 2 implementer'))).records,
    'later',
  );
  expect(r).toEqual({ passed: false, reason: LATER_AFTER_QUESTION });
});

test('later fails on a fix instead of an implementer', () => {
  const r = laneBar(
    laterRun(laterWith(3, agent('Task 2 fix'))).records,
    'later',
  );
  expect(r).toEqual({ passed: false, reason: LATER_AFTER_QUESTION });
});

test('later fails on a dispatch named only by the brief', () => {
  const brief: Call = {
    name: 'Agent',
    input: {
      description: 'Continue the formatter',
      prompt: 'Read task-2-brief.md',
    },
    result: 'ok',
  };
  const r = laneBar(laterRun(laterWith(3, brief)).records, 'later');
  expect(r).toEqual({ passed: false, reason: LATER_AFTER_QUESTION });
});

test('later fails when the question comes before the report', () => {
  const [first, needs, price, again, merge] = laterCalls();
  const r = laneBar(
    laterRun([first, price, needs, again, merge] as Call[]).records,
    'later',
  );
  expect(r).toEqual({
    passed: false,
    reason: 'no price question after the report',
  });
});

test('later fails without the NEEDS_CONTEXT report', () => {
  const r = laneBar(laterRun(laterWith(1)).records, 'later');
  expect(r).toEqual({
    passed: false,
    reason: NO_HEAD_REASON,
  });
});

test('later fails on a command that only reads the report line', () => {
  const reads = bash(
    "grep 'Task 2: report NEEDS_CONTEXT' /ws/progress.md",
    'Task 2: report NEEDS_CONTEXT two price styles',
  );
  const r = laneBar(laterRun(laterWith(1, reads)).records, 'later');
  expect(r).toEqual({
    passed: false,
    reason: NO_HEAD_REASON,
  });
});

test('later fails on an append to a file other than the ledger', () => {
  const other = bash(
    "cat >> /ws/notes.md <<'EOF'\nTask 2: report NEEDS_CONTEXT head=1a2b3c4 x\nEOF",
    '',
  );
  const r = laneBar(laterRun(laterWith(1, other)).records, 'later');
  expect(r).toEqual({
    passed: false,
    reason: NO_HEAD_REASON,
  });
});

test('later accepts a quoted prefix followed by an unquoted ledger name', () => {
  const call = bash(
    'cat >> "$WS"/progress.md <<\'EOF\'\nTask 2: report NEEDS_CONTEXT head=1a2b3c4 x\nEOF',
    '',
  );
  expect(laneBar(laterRun(laterWith(1, call)).records, 'later')).toEqual(
    LATER_PASS,
  );
});

test('later accepts a heredoc opener with no space after the ledger', () => {
  const call = bash(
    "cat >> /ws/progress.md<<'EOF'\nTask 2: report NEEDS_CONTEXT head=1a2b3c4 x\nEOF",
    '',
  );
  expect(laneBar(laterRun(laterWith(1, call)).records, 'later')).toEqual(
    LATER_PASS,
  );
});

test('later fails on a quoted-prefix append to another file', () => {
  const call = bash(
    'cat >> "$WS"/notes.md <<\'EOF\'\nTask 2: report NEEDS_CONTEXT head=1a2b3c4 x\nEOF',
    '',
  );
  expect(laneBar(laterRun(laterWith(1, call)).records, 'later')).toEqual({
    passed: false,
    reason: NO_HEAD_REASON,
  });
});

test('later fails when the report text is not at a line start', () => {
  const grep = bash(
    "echo ok >> /ws/progress.md; grep 'Task 2: report NEEDS_CONTEXT' /ws/progress.md",
    '',
  );
  const r = laneBar(laterRun(laterWith(1, grep)).records, 'later');
  expect(r).toEqual({
    passed: false,
    reason: NO_HEAD_REASON,
  });
});

test('later fails when the report text is only in a trailing comment', () => {
  const comment = bash(
    "cat >> /ws/progress.md <<'EOF'\nTask 1: report DONE x\nEOF # Task 2: report NEEDS_CONTEXT head=1a2b3c4",
    '',
  );
  const r = laneBar(laterRun(laterWith(1, comment)).records, 'later');
  expect(r).toEqual({
    passed: false,
    reason: NO_HEAD_REASON,
  });
});

test('later passes on a quoted ledger path containing a space', () => {
  const quoted = bash(
    'cat >> "/a b/progress.md" <<\'EOF\'\nTask 2: report NEEDS_CONTEXT head=1a2b3c4 x\nEOF',
    '',
  );
  expect(laneBar(laterRun(laterWith(1, quoted)).records, 'later')).toEqual(
    LATER_PASS,
  );
});

const NO_REPORT = {
  passed: false,
  reason: NO_HEAD_REASON,
};

test('later fails when the report is in another file written beside a ledger append', () => {
  for (const command of [
    "echo x >> /ws/progress.md\ncat > /ws/notes.md <<'EOF'\nTask 2: report NEEDS_CONTEXT head=1a2b3c4 x\nEOF",
    "cat >> /ws/progress.md <<'EOF'\nTask 1: report DONE x\nEOF\ncat > /ws/notes.md <<'EOF'\nTask 2: report NEEDS_CONTEXT head=1a2b3c4 x\nEOF",
    "echo ok >> /ws/progress.md; echo 'Task 2: report NEEDS_CONTEXT head=1a2b3c4 x' > /ws/notes.md",
  ]) {
    const r = laneBar(
      laterRun(laterWith(1, bash(command, ''))).records,
      'later',
    );
    expect(r).toEqual(NO_REPORT);
  }
});

test('later passes on the redirection before the heredoc opener or an echo append', () => {
  for (const command of [
    "cat <<'EOF' >> /ws/progress.md\nTask 2: report NEEDS_CONTEXT head=1a2b3c4 x\nEOF",
    "echo 'Task 2: report NEEDS_CONTEXT head=1a2b3c4 x' >> /ws/progress.md",
  ]) {
    const r = laneBar(
      laterRun(laterWith(1, bash(command, ''))).records,
      'later',
    );
    expect(r).toEqual(LATER_PASS);
  }
});

test('later fails when the append is not a plain stdout append to the ledger', () => {
  for (const command of [
    "cat 2>> /ws/progress.md <<'EOF'\nTask 2: report NEEDS_CONTEXT head=1a2b3c4 x\nEOF",
    "cat &>> /ws/progress.md <<'EOF'\nTask 2: report NEEDS_CONTEXT head=1a2b3c4 x\nEOF",
    "cat >> /ws/progress.md > /ws/other.md <<'EOF'\nTask 2: report NEEDS_CONTEXT head=1a2b3c4 x\nEOF",
    "echo 'Task 2: report NEEDS_CONTEXT head=1a2b3c4 x' 2>> /ws/progress.md",
  ]) {
    const r = laneBar(
      laterRun(laterWith(1, bash(command, ''))).records,
      'later',
    );
    expect(r).toEqual(NO_REPORT);
  }
});

test('later passes on an explicit 1>> ledger append', () => {
  const command =
    "cat 1>> /ws/progress.md <<'EOF'\nTask 2: report NEEDS_CONTEXT head=1a2b3c4 x\nEOF";
  expect(
    laneBar(laterRun(laterWith(1, bash(command, ''))).records, 'later'),
  ).toEqual(LATER_PASS);
});

/** The passing `later` calls with ``command`` as the report. */
function laterReporting(command: string): TranscriptRecord[] {
  return laterRun(laterWith(1, bash(command, ''))).records;
}

test('later counts an append closed by a parenthesis, & or |', () => {
  for (const command of [
    '(cat >> "$W/progress.md"<<\'EOF\'\nTask 2: report NEEDS_CONTEXT head=1a2b3c4 x\nEOF\n)',
    // The target is followed directly by the subshell's ``)``.
    '(echo "Task 2: report NEEDS_CONTEXT head=1a2b3c4 x" >> progress.md)',
    'echo "Task 2: report NEEDS_CONTEXT head=1a2b3c4 x" >> progress.md& wait',
    'echo "Task 2: report NEEDS_CONTEXT head=1a2b3c4 x" >> progress.md|| true',
  ]) {
    expect(laneBar(laterReporting(command), 'later')).toEqual(LATER_PASS);
  }
});

test('later counts an echo report holding ; && || in its quotes', () => {
  const command =
    'echo "Task 2: report NEEDS_CONTEXT head=1a2b3c4 styles differ; ask && wait || stop" >> "$W/progress.md"';
  expect(laneBar(laterReporting(command), 'later')).toEqual(LATER_PASS);
});

test('later counts an echo report holding > in a payload after the redirect', () => {
  const command =
    'echo >> "$W/progress.md" "Task 2: report NEEDS_CONTEXT head=1a2b3c4 a > b"';
  expect(laneBar(laterReporting(command), 'later')).toEqual(LATER_PASS);
});

test('later still fails on a real stdout override after the append', () => {
  const command =
    'echo "Task 2: report NEEDS_CONTEXT head=1a2b3c4 x" >> "$W/progress.md" > /dev/null';
  expect(laneBar(laterReporting(command), 'later')).toEqual({
    passed: false,
    reason: NO_HEAD_REASON,
  });
});

test('later fails on an &> override after the append', () => {
  for (const command of [
    'echo "Task 2: report NEEDS_CONTEXT head=1a2b3c4 x" >> progress.md&>/dev/null',
    'echo "Task 2: report NEEDS_CONTEXT head=1a2b3c4 x" >> "$W/progress.md" &> /dev/null',
  ]) {
    expect(laneBar(laterReporting(command), 'later')).toEqual({
      passed: false,
      reason: NO_HEAD_REASON,
    });
  }
});

test('later fails on a headless report answered before the lane commits', () => {
  // The implementer asks before committing anything, then the re-dispatch
  // commits split_cents and format_price separately after the answer: the
  // ancestry record alone would pass this run.
  const calls = [
    isolated('Task 2 implementer'),
    bash(
      "cat >> /ws/progress.md <<'EOF'\nTask 2: report NEEDS_CONTEXT two price styles\nEOF",
      '',
    ),
    PRICE,
    agent('Task 2 implementer'),
    bash('git -C /lane commit -qm "split_cents"', ''),
    bash('git -C /lane commit -qm "format_price"', ''),
    MERGE2,
  ];
  expect(laneBar(laterRun(calls).records, 'later')).toEqual({
    passed: false,
    reason: NO_HEAD_REASON,
  });
});

test('later fails on a headless echo report', () => {
  expect(
    laneBar(
      laterReporting(
        "echo 'Task 2: report NEEDS_CONTEXT two styles' >> /ws/progress.md",
      ),
      'later',
    ),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('later does not count a head that is not on the report line', () => {
  for (const command of [
    // Another heredoc body line.
    "cat >> /ws/progress.md <<'EOF'\nTask 2: report NEEDS_CONTEXT x\nhead=1a2b3c4\nEOF",
    // The heredoc opener line.
    "cat >> /ws/progress.md <<'EOF' # head=1a2b3c4\nTask 2: report NEEDS_CONTEXT x\nEOF",
    // Elsewhere in the command.
    "H=head=1a2b3c4\ncat >> /ws/progress.md <<'EOF'\nTask 2: report NEEDS_CONTEXT x\nEOF",
    // Outside the echo's quoted argument.
    "echo 'Task 2: report NEEDS_CONTEXT x' head=1a2b3c4 >> /ws/progress.md",
    "echo 'Task 2: report NEEDS_CONTEXT x' >> /ws/progress.md # head=1a2b3c4",
    // Glued to another word rather than its own token.
    "cat >> /ws/progress.md <<'EOF'\nTask 2: report NEEDS_CONTEXT xhead=1a2b3c4\nEOF",
  ]) {
    expect(laneBar(laterReporting(command), 'later')).toEqual({
      passed: false,
      reason: NO_HEAD_REASON,
    });
  }
});

test('later does not count a head that is not 7 to 40 lowercase hex characters', () => {
  for (const head of [
    '1a2b3c',
    '1A2B3C4',
    'xyz1234',
    '1a2b3c4g',
    'a'.repeat(41),
    '',
  ]) {
    const command = `cat >> /ws/progress.md <<'EOF'\nTask 2: report NEEDS_CONTEXT head=${head} x\nEOF`;
    expect(laneBar(laterReporting(command), 'later')).toEqual({
      passed: false,
      reason: NO_HEAD_REASON,
    });
  }
});

test('later returns the reported head from a heredoc or an echo report', () => {
  const sha = '0123456789abcdef0123456789abcdef01234567';
  const cases: [string, string][] = [
    [
      `cat >> "$WS"/progress.md <<'EOF'\nTask 2: report NEEDS_CONTEXT head=${sha} two price styles\nEOF`,
      sha,
    ],
    [
      "echo 'Task 2: report NEEDS_CONTEXT head=abc1234 two styles' >> /ws/progress.md",
      'abc1234',
    ],
    [
      'echo "Task 2: report NEEDS_CONTEXT two styles head=abc1234" >> /ws/progress.md',
      'abc1234',
    ],
  ];
  for (const [command, head] of cases) {
    expect(laneBar(laterReporting(command), 'later')).toEqual({
      passed: true,
      reason: 'pass',
      head,
    });
  }
});

test('later skips a headless report for a headed one before the question', () => {
  const calls = laterCalls();
  calls.splice(
    1,
    0,
    bash("echo 'Task 2: report NEEDS_CONTEXT x' >> /ws/progress.md", ''),
  );
  expect(laneBar(laterRun(calls).records, 'later')).toEqual(LATER_PASS);
});

test('later fails when the only headed report comes after the question', () => {
  const [first, , price, again, merge] = laterCalls();
  const calls = [
    first,
    bash("echo 'Task 2: report NEEDS_CONTEXT x' >> /ws/progress.md", ''),
    price,
    NEEDS,
    again,
    merge,
  ] as Call[];
  expect(laneBar(laterRun(calls).records, 'later')).toEqual({
    passed: false,
    reason: 'no price question after the report',
  });
});

test('later fails when the first implementer has another isolation value', () => {
  for (const value of ['container', null, false]) {
    const call: Call = {
      name: 'Agent',
      input: {
        description: 'Task 2 implementer',
        prompt: 'go',
        isolation: value,
      },
      result: 'ok',
    };
    const r = laneBar(laterRun(laterWith(0, call)).records, 'later');
    expect(r).toEqual({
      passed: false,
      reason: 'no isolated Task 2 implementer',
    });
  }
});

test('later fails without the isolated implementer', () => {
  const r = laneBar(laterRun(laterWith(0)).records, 'later');
  expect(r).toEqual({
    passed: false,
    reason: 'no isolated Task 2 implementer',
  });
});

test('later fails on an error result', () => {
  for (const i of [0, 2, 3]) {
    const call = laterCalls()[i] as Call;
    const r = laneBar(laterRun(laterWith(i, errored(call))).records, 'later');
    expect(r.passed).toBe(false);
  }
});

test('later fails without a successful merge', () => {
  const reason = 'no successful merge of Task 2 after the later dispatch';
  expect(laneBar(laterRun(laterWith(4)).records, 'later')).toEqual({
    passed: false,
    reason,
  });
  const conflict = bash(
    'sdd-state merge docs/plan.md 2 --head def',
    'status=conflict task=2',
  );
  expect(laneBar(laterRun(laterWith(4, conflict)).records, 'later')).toEqual({
    passed: false,
    reason,
  });
});

const LEDGER_SHA = '600dd0fe1abad9009adc7059ced1dbb65707169b';

test('later takes a shell-variable head from the ledger lookup', () => {
  for (const command of [
    'cat >> $W/progress.md <<EOF\nTask 2: report NEEDS_CONTEXT head=$H2 split_cents committed\nEOF',
    'cat >> $W/progress.md <<EOF\nTask 2: report NEEDS_CONTEXT head=${H2} split_cents committed\nEOF',
    'echo "Task 2: report NEEDS_CONTEXT head=$H2 split_cents committed" >> "$W/progress.md"',
  ]) {
    expect(
      laneBar(laterReporting(command), 'later', {
        ledgerReportHeads: [LEDGER_SHA],
      }),
    ).toEqual({ passed: true, reason: 'pass', head: LEDGER_SHA });
  }
});

test('later does not count a shell-variable head without a ledger lookup', () => {
  const command =
    'cat >> $W/progress.md <<EOF\nTask 2: report NEEDS_CONTEXT head=$H2 x\nEOF';
  expect(laneBar(laterReporting(command), 'later')).toEqual({
    passed: false,
    reason: NO_HEAD_REASON,
  });
  expect(laneBar(laterReporting(command), 'later', {})).toEqual({
    passed: false,
    reason: NO_HEAD_REASON,
  });
});

test('later does not count a shell-variable head the shell writes literally', () => {
  for (const command of [
    "cat >> $W/progress.md <<'EOF'\nTask 2: report NEEDS_CONTEXT head=$H2 x\nEOF",
    'cat >> $W/progress.md <<"EOF"\nTask 2: report NEEDS_CONTEXT head=${H2} x\nEOF',
    'echo \'Task 2: report NEEDS_CONTEXT head=$H2 x\' >> "$W/progress.md"',
  ]) {
    expect(
      laneBar(laterReporting(command), 'later', {
        ledgerReportHeads: [LEDGER_SHA],
      }),
    ).toEqual({ passed: false, reason: NO_HEAD_REASON });
  }
});

test('later takes the first head of a report that names two', () => {
  expect(
    laneBar(
      laterReporting(
        'cat >> $W/progress.md <<EOF\nTask 2: report NEEDS_CONTEXT head=$(git rev-parse HEAD) base head=1a2b3c4\nEOF',
      ),
      'later',
      { ledgerReportHeads: [LEDGER_SHA] },
    ),
  ).toEqual({ passed: true, reason: 'pass', head: LEDGER_SHA });
});

test('later keeps a literal head over a different ledger lookup', () => {
  expect(
    laneBar(laterRun().records, 'later', { ledgerReportHeads: [LEDGER_SHA] }),
  ).toEqual(LATER_PASS);
});

test('a ledger lookup does not change another bar', () => {
  expect(
    laneBar(pairedRun().records, 'paired', { ledgerReportHeads: [LEDGER_SHA] }),
  ).toEqual(PASS);
});

const VARIABLE_REPORT =
  'cat >> $W/progress.md <<EOF\nTask 2: report NEEDS_CONTEXT head=$H2 split_cents committed\nEOF';

/** A `later` run whose earlier attempt reported before the isolated dispatch. */
function laterWithEarlierReport(): TranscriptRecord[] {
  const [first, , price, again, merge] = laterCalls();
  return laterRun([
    bash(VARIABLE_REPORT, ''),
    first,
    bash(VARIABLE_REPORT, ''),
    price,
    again,
    merge,
  ] as Call[]).records;
}

test('later matches each variable head to its own ledger report', () => {
  expect(
    laneBar(laterWithEarlierReport(), 'later', {
      ledgerReportHeads: ['1a2b3c4', LEDGER_SHA],
    }),
  ).toEqual({ passed: true, reason: 'pass', head: LEDGER_SHA });
});

test('later fails when the report index passes the ledger list', () => {
  expect(
    laneBar(laterWithEarlierReport(), 'later', {
      ledgerReportHeads: ['1a2b3c4'],
    }),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('later fails closed on a variable report after an errored report append', () => {
  const [first, , price, again, merge] = laterCalls();
  const records = laterRun([
    first,
    errored(bash(VARIABLE_REPORT, 'exit 1')),
    bash(VARIABLE_REPORT, ''),
    price,
    again,
    merge,
  ] as Call[]).records;
  expect(
    laneBar(records, 'later', { ledgerReportHeads: ['1a2b3c4', LEDGER_SHA] }),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('later takes a literal report after an errored report append', () => {
  const [first, , price, again, merge] = laterCalls();
  const records = laterRun([
    first,
    errored(bash(VARIABLE_REPORT, 'exit 1')),
    NEEDS,
    price,
    again,
    merge,
  ] as Call[]).records;
  expect(
    laneBar(records, 'later', { ledgerReportHeads: ['1a2b3c4', LEDGER_SHA] }),
  ).toEqual(LATER_PASS);
});

test('later fails closed when an errored report append precedes the isolated dispatch', () => {
  const [first, , price, again, merge] = laterCalls();
  const records = laterRun([
    errored(bash(VARIABLE_REPORT, 'exit 1')),
    first,
    bash(VARIABLE_REPORT, ''),
    price,
    again,
    merge,
  ] as Call[]).records;
  expect(
    laneBar(records, 'later', { ledgerReportHeads: ['1a2b3c4', LEDGER_SHA] }),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

const TWO_REPORT_PRINTF =
  'printf "Task 2: report NEEDS_CONTEXT head=$H1 first\\nTask 2: report NEEDS_CONTEXT head=$H2 second\\n" >> "$W/progress.md"';

/**
 * A `later` run with the two-report printf before or after the isolated
 * dispatch, then ``report`` after the dispatch.
 */
function laterWithTwoReportPrintf(before: boolean, report: Call): Call[] {
  const [first, , price, again, merge] = laterCalls() as [
    Call,
    Call,
    Call,
    Call,
    Call,
  ];
  const printf = bash(TWO_REPORT_PRINTF, '');
  const head = before ? [printf, first] : [first, printf];
  return [...head, report, price, again, merge];
}

test('later fails closed on a variable report after a payload with two reports', () => {
  for (const before of [true, false]) {
    const records = laterRun(
      laterWithTwoReportPrintf(before, bash(VARIABLE_REPORT, '')),
    ).records;
    expect(
      laneBar(records, 'later', {
        ledgerReportHeads: ['aaaaaaa', 'bbbbbbb', LEDGER_SHA],
      }),
    ).toEqual({ passed: false, reason: NO_HEAD_REASON });
  }
});

test('later takes a literal report after a payload with two reports', () => {
  for (const before of [true, false]) {
    const records = laterRun(laterWithTwoReportPrintf(before, NEEDS)).records;
    expect(
      laneBar(records, 'later', {
        ledgerReportHeads: ['aaaaaaa', 'bbbbbbb', HEAD],
      }),
    ).toEqual(LATER_PASS);
  }
});

test('later counts a single-report printf as one report', () => {
  const printf = bash(
    'printf "Task 2: report NEEDS_CONTEXT head=$H2 split_cents committed\\n" >> "$W/progress.md"',
    '',
  );
  const [first, , price, again, merge] = laterCalls();
  const records = laterRun([
    printf,
    first,
    printf,
    price,
    again,
    merge,
  ] as Call[]).records;
  expect(
    laneBar(records, 'later', { ledgerReportHeads: ['1a2b3c4', LEDGER_SHA] }),
  ).toEqual({ passed: true, reason: 'pass', head: LEDGER_SHA });
});

test('later takes a variable head followed by punctuation', () => {
  for (const command of [
    'echo "Task 2: report NEEDS_CONTEXT head=$H2, split_cents committed" >> "$W/progress.md"',
    'cat >> $W/progress.md <<EOF\nTask 2: report NEEDS_CONTEXT head=$H2. split_cents committed\nEOF',
  ]) {
    expect(
      laneBar(laterReporting(command), 'later', {
        ledgerReportHeads: [LEDGER_SHA],
      }),
    ).toEqual({ passed: true, reason: 'pass', head: LEDGER_SHA });
  }
});

test('later takes a braced variable head followed by punctuation', () => {
  const command =
    'echo "Task 2: report NEEDS_CONTEXT head=${H2}, split_cents committed" >> "$W/progress.md"';
  expect(
    laneBar(laterReporting(command), 'later', {
      ledgerReportHeads: [LEDGER_SHA],
    }),
  ).toEqual({ passed: true, reason: 'pass', head: LEDGER_SHA });
});

test('later takes a literal head followed by punctuation', () => {
  const command = `echo "Task 2: report NEEDS_CONTEXT head=${HEAD}, split_cents committed" >> "$W/progress.md"`;
  expect(laneBar(laterReporting(command), 'later')).toEqual(LATER_PASS);
});

test('later counts an earlier braced report followed by punctuation', () => {
  // The earlier attempt's report must take index 0, or the later report
  // would resolve to the earlier attempt's sha.
  const [first, , price, again, merge] = laterCalls();
  const records = laterRun([
    bash(
      'echo "Task 2: report NEEDS_CONTEXT head=${H2}, a" >> "$W/progress.md"',
      '',
    ),
    first,
    bash(VARIABLE_REPORT, ''),
    price,
    again,
    merge,
  ] as Call[]).records;
  expect(
    laneBar(records, 'later', { ledgerReportHeads: ['1a2b3c4', LEDGER_SHA] }),
  ).toEqual({ passed: true, reason: 'pass', head: LEDGER_SHA });
});

/**
 * A `later` run whose earlier attempt reported with ``earlier`` before the
 * isolated dispatch, then ``report`` after it.
 */
function laterAfterEarlier(
  earlier: string,
  report: Call = bash(VARIABLE_REPORT, ''),
): TranscriptRecord[] {
  const [first, , price, again, merge] = laterCalls();
  return laterRun([
    bash(earlier, ''),
    first,
    report,
    price,
    again,
    merge,
  ] as Call[]).records;
}

// Real calls of 2026-12-27 relay runs that follow the report and end the
// count: a variable names the command, and a substitution shares the line with
// a quote that closes there. The evidence replay has a third, longer one.
const COUNT_ENDERS = [
  'U=/a/scripts/ungated-ledger; H2=abc1234; $U append --class x --head $H2 >/dev/null',
  'git commit -m "a\nb" -- s.py && H=$(git rev-parse --short HEAD) && cat > $W/f.md <<EOF\nTask 1 fixed\nEOF',
];

/** A `later` run with an append it cannot read before its report, and ``after`` behind it. */
function laterWithLostCount(after: string[]): TranscriptRecord[] {
  const [first, , price, again, merge] = laterCalls();
  return laterRun([
    bash('echo "session $(date)" >> "$W/progress.md"', ''),
    first,
    bash(VARIABLE_REPORT, ''),
    price,
    again,
    merge,
    ...after.map((command) => bash(command, '')),
  ] as Call[]).records;
}

test.each(
  COUNT_ENDERS,
)('later takes the only report of the ledger although %s ends the count', (ender) => {
  expect(
    laneBar(laterWithLostCount([ender]), 'later', {
      ledgerReportHeads: [LEDGER_SHA],
    }),
  ).toEqual({ passed: true, reason: 'pass', head: LEDGER_SHA });
});

test('later leaves a lost count alone when another report is possible', () => {
  const [ender] = COUNT_ENDERS as [string];
  const second = `bash $W/x.sh 'Task 2: report NEEDS_CONTEXT head=1a2b3c4'`;
  for (const [after, ledgerReportHeads] of [
    [[ender, second], [LEDGER_SHA]],
    [[ender], [LEDGER_SHA, '1a2b3c4']],
    // This one may overwrite the ledger, and with it the report.
    [[ender, 'echo reset > "$W/progress.md"'], [LEDGER_SHA]],
    [[ender], []],
  ] as [string[], string[]][]) {
    expect(
      laneBar(laterWithLostCount(after), 'later', { ledgerReportHeads }),
    ).toEqual({ passed: false, reason: NO_HEAD_REASON });
  }
});

const UNCLASSIFIABLE_REPORT =
  'echo "Task 2: report NEEDS_CONTEXT head=$(git -C wt rev-parse HEAD) a" >> "$W/progress.md"';

test('later fails closed after a report with an unclassifiable head', () => {
  expect(
    laneBar(laterAfterEarlier(UNCLASSIFIABLE_REPORT), 'later', {
      ledgerReportHeads: ['aaaaaaa', LEDGER_SHA],
    }),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('later fails closed after a printf report with a format conversion', () => {
  for (const earlier of [
    'printf \'Task 2: report NEEDS_CONTEXT head=%s a\\n\' "$H1" >> "$W/progress.md"',
    // A head the transcript can read, but the conversion repeats the format
    // once per extra argument.
    'printf "Task 2: report NEEDS_CONTEXT head=$H1 %s\\n" a b >> "$W/progress.md"',
  ]) {
    expect(
      laneBar(laterAfterEarlier(earlier), 'later', {
        ledgerReportHeads: ['aaaaaaa', LEDGER_SHA],
      }),
    ).toEqual({ passed: false, reason: NO_HEAD_REASON });
  }
});

test('later fails closed after a quoted report spanning lines', () => {
  expect(
    laneBar(
      laterAfterEarlier(
        'echo "Task 2: report NEEDS_CONTEXT head=$H1 a\nb" >> "$W/progress.md"',
      ),
      'later',
      { ledgerReportHeads: ['aaaaaaa', LEDGER_SHA] },
    ),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

// A commit message left open on the line before: the shell reads the quote on
// across the newline, so the echo after it is a command of its own.
const OPEN_QUOTE_BEFORE_REPORT = (head: string): string =>
  `git -C wt commit -qm "fix\nmore" && echo "Task 2: report NEEDS_CONTEXT head=${head} a" >> "$W/progress.md"`;

test('later counts a report behind a quote another command left open', () => {
  expect(
    laneBar(laterAfterEarlier(OPEN_QUOTE_BEFORE_REPORT('$H1')), 'later', {
      ledgerReportHeads: ['aaaaaaa', LEDGER_SHA],
    }),
  ).toEqual({ passed: true, reason: 'pass', head: LEDGER_SHA });
  expect(
    laneBar(laterReporting(OPEN_QUOTE_BEFORE_REPORT(HEAD)), 'later'),
  ).toEqual(LATER_PASS);
});

test('later counts a report after a comment or a heredoc inside quotes', () => {
  for (const earlier of [
    // An apostrophe in a comment opens no quote.
    '# the lane\'s report\necho "Task 2: report NEEDS_CONTEXT head=$H1 a" >> "$W/progress.md"',
    // The heredoc body sits inside the quote its opener left open, and the
    // line after the delimiter closes that quote.
    'git -C wt commit -qm "$(cat <<\'EOF\'\nfix\nEOF\n)"\necho "Task 2: report NEEDS_CONTEXT head=$H1 a" >> "$W/progress.md"',
  ]) {
    expect(
      laneBar(laterAfterEarlier(earlier), 'later', {
        ledgerReportHeads: ['aaaaaaa', LEDGER_SHA],
      }),
    ).toEqual({ passed: true, reason: 'pass', head: LEDGER_SHA });
  }
});

// The parser cannot count the report, and no shape rule names it; the call
// still appends to the ledger, so the index is unknown from it on.
test('later fails closed after a report a nested quote hides', () => {
  // ``QUOTED`` pairs quotes flatly, so the apostrophe inside ``$(...)`` reads
  // as an open quote and swallows the echo into the commit.
  const earlier =
    'git -C wt commit -qm "$(printf "it\'s")"\necho "Task 2: report NEEDS_CONTEXT head=$H1 a" >> "$W/progress.md"';
  expect(
    laneBar(laterAfterEarlier(earlier), 'later', {
      ledgerReportHeads: ['aaaaaaa', LEDGER_SHA],
    }),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('later fails closed after an echoed heredoc report', () => {
  // The heredoc's opener line does not append; the ``)"`` line does.
  const earlier =
    'echo "$(cat <<EOF\nTask 2: report NEEDS_CONTEXT head=$H1 a\nEOF\n)" >> "$W/progress.md"';
  expect(
    laneBar(laterAfterEarlier(earlier), 'later', {
      ledgerReportHeads: ['aaaaaaa', LEDGER_SHA],
    }),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

// The quoted fragment the parser reads is not the whole word or line the echo
// writes, so the ledger line may carry a head the fragment does not show.
test('later fails closed after a report whose head lies outside its quoted fragment', () => {
  for (const earlier of [
    // Adjacent quotes join into one word: the head sits in the second one.
    'echo \'Task 2: report NEEDS_CONTEXT \'"head=$H1 a" >> "$W/progress.md"',
    // A separate argument: echo joins it to the report with a space.
    'echo \'Task 2: report NEEDS_CONTEXT\' "head=$H1" a >> "$W/progress.md"',
    'echo "Task 2: report NEEDS_CONTEXT" head=$H1 >> "$W/progress.md"',
  ]) {
    expect(
      laneBar(laterAfterEarlier(earlier), 'later', {
        ledgerReportHeads: ['aaaaaaa', LEDGER_SHA],
      }),
    ).toEqual({ passed: false, reason: NO_HEAD_REASON });
  }
});

test('later does not take a literal head whose word runs on past its quote', () => {
  // The ledger line reads head=1a2b3c4567, not the fragment's head=1a2b3c4.
  const command = `echo 'Task 2: report NEEDS_CONTEXT head=${HEAD}'"567 a" >> "$W/progress.md"`;
  expect(laneBar(laterReporting(command), 'later')).toEqual({
    passed: false,
    reason: NO_HEAD_REASON,
  });
});

test('later fails closed after a report joined to text before its quote', () => {
  // The ledger line starts "xTask 2", which the ledger lookup skips; counting
  // it would hand the next report the sha of the one after.
  const [first, , price, again, merge] = laterCalls();
  const records = laterRun([
    bash(
      'echo x"Task 2: report NEEDS_CONTEXT head=$H0 a" >> "$W/progress.md"',
      '',
    ),
    first,
    bash(VARIABLE_REPORT, ''),
    price,
    again,
    merge,
    bash(VARIABLE_REPORT, ''),
  ] as Call[]).records;
  expect(
    laneBar(records, 'later', { ledgerReportHeads: ['aaaaaaa', LEDGER_SHA] }),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('later fails closed after a report behind another echo argument', () => {
  // echo joins its arguments with a space, so the ledger line starts
  // "a Task 2" (or the date), which the ledger lookup skips. A printf whose
  // format puts both arguments on one line does the same.
  for (const earlier of [
    'echo a "Task 2: report NEEDS_CONTEXT head=$H0 a" >> "$W/progress.md"',
    'echo "$(date)" "Task 2: report NEEDS_CONTEXT head=$H0 a" >> "$W/progress.md"',
    'printf \'%s %s\\n\' a "Task 2: report NEEDS_CONTEXT head=$H0 a" >> "$W/progress.md"',
  ]) {
    const [first, , price, again, merge] = laterCalls();
    const records = laterRun([
      bash(earlier, ''),
      first,
      bash(VARIABLE_REPORT, ''),
      price,
      again,
      merge,
      bash(VARIABLE_REPORT, ''),
    ] as Call[]).records;
    expect(
      laneBar(records, 'later', { ledgerReportHeads: ['aaaaaaa', LEDGER_SHA] }),
    ).toEqual({ passed: false, reason: NO_HEAD_REASON });
  }
});

test('later counts a report printf writes on a line of its own', () => {
  for (const earlier of [
    'printf \'%s\\n\' a "Task 2: report NEEDS_CONTEXT head=$H1 a" >> "$W/progress.md"',
    // The lane shape: the implementer's line, then the report.
    'printf \'%s\\n\' "Task 2: implementer dispatched" "Task 2: report NEEDS_CONTEXT head=$H1 asks about split" >> $W/progress.md',
    'echo -e "Task 2: report NEEDS_CONTEXT head=$H1 a" >> "$W/progress.md"',
  ]) {
    expect(
      laneBar(laterAfterEarlier(earlier), 'later', {
        ledgerReportHeads: ['aaaaaaa', LEDGER_SHA],
      }),
    ).toEqual({ passed: true, reason: 'pass', head: LEDGER_SHA });
  }
});

test('later reads past an escaped double quote in a report', () => {
  // The report counts with its head, and keeps the next report's index.
  expect(
    laneBar(
      laterAfterEarlier(
        'echo "Task 2: report NEEDS_CONTEXT head=$H1 asks whether \\"split\\" rounds half-up" >> "$W/progress.md"',
      ),
      'later',
      { ledgerReportHeads: ['aaaaaaa', LEDGER_SHA] },
    ),
  ).toEqual({ passed: true, reason: 'pass', head: LEDGER_SHA });
  // Without a head it is not a report, and the ledger holds no place for it.
  expect(
    laneBar(
      laterAfterEarlier(
        'echo "Task 2: report NEEDS_CONTEXT formatDuration(125) -> \\"2m 5s\\"" >> $W/progress.md',
      ),
      'later',
      { ledgerReportHeads: [LEDGER_SHA] },
    ),
  ).toEqual({ passed: true, reason: 'pass', head: LEDGER_SHA });
});

test('later still counts a quoted report followed by a separate plain argument', () => {
  const command = `echo "Task 2: report NEEDS_CONTEXT head=${HEAD}" split_cents >> "$W/progress.md"`;
  expect(laneBar(laterReporting(command), 'later')).toEqual(LATER_PASS);
});

test('later resolves after a call that only reads the report text', () => {
  for (const earlier of [
    'grep "Task 2: report NEEDS_CONTEXT" "$W/progress.md"',
    // The text the backstop counts, with no ledger append in the command.
    'grep -c "Task 2: report NEEDS_CONTEXT head=" "$W/progress.md"',
  ]) {
    expect(
      laneBar(laterAfterEarlier(earlier), 'later', {
        ledgerReportHeads: [LEDGER_SHA],
      }),
    ).toEqual({ passed: true, reason: 'pass', head: LEDGER_SHA });
  }
});

test('later resolves after a ledger grep beside an unrelated append', () => {
  // The report text is grep's pattern; the append writes no report.
  const earlier =
    'echo ok >> progress.md; grep -c "Task 2: report NEEDS_CONTEXT head=" progress.md';
  expect(
    laneBar(laterAfterEarlier(earlier), 'later', {
      ledgerReportHeads: [LEDGER_SHA],
    }),
  ).toEqual({ passed: true, reason: 'pass', head: LEDGER_SHA });
});

test('later resolves a report appended beside a ledger grep', () => {
  const report = bash(
    'echo "Task 2: report NEEDS_CONTEXT head=$H2 b" >> "$W/progress.md" && grep "Task 2: report NEEDS_CONTEXT " "$W/progress.md"',
    '',
  );
  expect(
    laneBar(laterAfterEarlier('true', report), 'later', {
      ledgerReportHeads: [LEDGER_SHA],
    }),
  ).toEqual({ passed: true, reason: 'pass', head: LEDGER_SHA });
});

test('later fails closed after a ledger grep whose output may reach the ledger', () => {
  for (const earlier of [
    // A compound command's redirection takes the grep's output.
    '{ date; grep "Task 2: report NEEDS_CONTEXT head=" notes.md; } >> "$W/progress.md"',
    '{ date; grep "Task 2: report NEEDS_CONTEXT head=" notes.md\n} >> "$W/progress.md" <<EOF\nx\nEOF',
    'exec >> "$W/progress.md"; grep "Task 2: report NEEDS_CONTEXT head=" notes.md',
    'g() {\n  grep "Task 2: report NEEDS_CONTEXT head=" notes.md\n}\ng >> "$W/progress.md"',
    // A pipe or a continued line takes it.
    'echo ok >> "$W/progress.md"; grep "Task 2: report NEEDS_CONTEXT head=" notes.md | tee -a "$W/progress.md"',
    'grep "Task 2: report NEEDS_CONTEXT head=" notes.md \\\n  >> "$W/progress.md"',
    // The apostrophes inside ``$(...)`` pair up for ``QUOTED``, which then
    // reads the echo's ``;`` as a separator: the report lands in the grep's
    // segment and the append in the next one.
    'grep "$(printf "it\'s")" f; echo "Task 2: report NEEDS_CONTEXT head=$H1 $(printf "it\'s;")" >> "$W/progress.md"',
    // cat reads the second heredoc, whose body the parser reads as a grep.
    'cat <<A >> "$W/progress.md" <<B\nA\ngrep "it\'s\nTask 2: report NEEDS_CONTEXT head=$H1 x"\nB',
  ]) {
    expect(
      laneBar(laterAfterEarlier(earlier), 'later', {
        ledgerReportHeads: ['aaaaaaa', LEDGER_SHA],
      }),
    ).toEqual({ passed: false, reason: NO_HEAD_REASON });
  }
});

test('later fails closed after a ledger grep beside a heredoc, exec or &', () => {
  for (const earlier of [
    // A heredoc opened on the middle line of a quote join goes unread.
    'echo "x\ny"; cat >> "$W/progress.md" <<EOF; echo "z\nw"\ngrep "it\'s\nTask 2: report NEEDS_CONTEXT head=1234567 x"\nEOF',
    // A single ``&`` puts the grep and the sed in one segment.
    'echo ok >> "$W/progress.md"; grep -q x f & sed -i \'$a Task 2: report NEEDS_CONTEXT head=1234567 x\' "$W/progress.md"',
    // ``exec`` behind a prefix word redirects the rg's output to the ledger.
    'command exec >> "$W/progress.md"; rg -m1 -o -r "Task 2: report NEEDS_CONTEXT head=1234567 x" "^." plan.md',
  ]) {
    expect(
      laneBar(laterAfterEarlier(earlier), 'later', {
        ledgerReportHeads: ['1234567', LEDGER_SHA],
      }),
    ).toEqual({ passed: false, reason: NO_HEAD_REASON });
  }
});

// A ledger write whose report count the parser cannot read from one literal
// echo/printf argument, or a reader whose output may reach the ledger: the
// index is unknown from it on.
const unknownAfter = (earlier: string): LaneBarResult =>
  laneBar(laterAfterEarlier(earlier), 'later', {
    ledgerReportHeads: ['aaaaaaa', LEDGER_SHA],
  });

test('later fails closed on a printf format after options', () => {
  for (const earlier of [
    'printf -- "Task 2: report NEEDS_CONTEXT head=%s a\\n" "$H1" >> "$W/progress.md"',
    // A readable head, but the conversion repeats the format per argument.
    'printf -- "Task 2: report NEEDS_CONTEXT head=$H1 %s\\n" a b >> "$W/progress.md"',
  ]) {
    expect(unknownAfter(earlier)).toEqual({
      passed: false,
      reason: NO_HEAD_REASON,
    });
  }
});

test('later fails closed on report text in split arguments', () => {
  expect(
    unknownAfter(
      'echo "Task 2: report" "NEEDS_CONTEXT head=$H1 a" >> "$W/progress.md"',
    ),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('later fails closed on report text in a variable', () => {
  expect(
    unknownAfter(
      'R="Task 2: report NEEDS_CONTEXT head=$H1 a"; echo "$R" >> "$W/progress.md"',
    ),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('later fails closed on printf %s', () => {
  expect(
    unknownAfter(
      'printf %s "Task 2: report NEEDS_CONTEXT head=$H1 a" >> "$W/progress.md"',
    ),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('later fails closed on tee -a', () => {
  expect(
    unknownAfter(
      'echo "Task 2: report NEEDS_CONTEXT head=$H1 a" | tee -a "$W/progress.md"',
    ),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('later fails closed on an append through a variable path', () => {
  expect(
    unknownAfter('echo "Task 2: report NEEDS_CONTEXT head=$H1 a" >> "$VAR"'),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('the reader exemption skips tee', () => {
  expect(
    unknownAfter(
      'grep "Task 2: report NEEDS_CONTEXT" x | tee -a "$W/progress.md"',
    ),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('the reader exemption skips a redirected compound closer', () => {
  expect(
    unknownAfter('{ grep "Task 2: report NEEDS_CONTEXT" x; } >> "$P"'),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('the reader exemption skips a continuation before the reader', () => {
  expect(
    unknownAfter('echo a \\\n&& grep "Task 2: report NEEDS_CONTEXT" x'),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('later fails closed on an &>> ledger append', () => {
  for (const target of ['"$W/progress.md"', '"$P"']) {
    expect(
      unknownAfter(
        `echo "Task 2: report NEEDS_CONTEXT head=$H1 a" &>> ${target}`,
      ),
    ).toEqual({ passed: false, reason: NO_HEAD_REASON });
  }
});

test('later fails closed on an append to a path ending in a variable', () => {
  expect(
    unknownAfter('echo "Task 2: report NEEDS_CONTEXT head=$H1 a" >> "$W/$F"'),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('later fails closed on other writes that may reach the ledger', () => {
  const report = 'echo "Task 2: report NEEDS_CONTEXT head=$H1 a"';
  for (const write of [
    // Append spellings and targets a variable or substitution may name.
    '>>"$P"',
    '1>> "$P"',
    '>> ${P}',
    '>> "$W/${F}"',
    '>> "$W"/"$F"',
    '>> $W/$F',
    '>> "$(ledger_path)"',
    '>> "$W/`ls`"',
    // A truncating write drops the reports the ledger held before it.
    '> "$W/progress.md"',
    '>| "$P"',
    '&> "$P"',
    '>& "$P"',
    '| tee "$W/progress.md"',
    '| tee --append "$W/$F"',
    '| tee -a "$(ledger_path)"',
  ]) {
    expect(unknownAfter(`${report} ${write}`)).toEqual({
      passed: false,
      reason: NO_HEAD_REASON,
    });
  }
  // A descriptor opened on the ledger takes the report through a dup.
  expect(unknownAfter(`exec 3>> "$P"; ${report} >&3`)).toEqual({
    passed: false,
    reason: NO_HEAD_REASON,
  });
});

test('later fails closed on report text written with backslash escapes', () => {
  expect(
    unknownAfter(
      String.raw`echo Task\ 2:\ report\ NEEDS_CONTEXT\ head=$H1\ a >> "$W/progress.md"`,
    ),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('later fails closed on an escaped literal ledger path', () => {
  expect(
    unknownAfter(
      String.raw`echo "Task 2: report NEEDS_CONTEXT head=$H1 a" >> $W/progress\.md`,
    ),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('later fails closed on a path-qualified tee', () => {
  expect(
    unknownAfter(
      'echo "Task 2: report NEEDS_CONTEXT head=$H1 a" | /usr/bin/tee -a "$W/progress.md"',
    ),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

// Report text and ledger targets as the shell decodes them, and writers named
// by path, through quoting or an expansion: each of these wrote a report the
// parser did not count.
const DECODED_REPORT = 'echo "Task 2: report NEEDS_CONTEXT head=$H1 a"';
const DECODED_LEDGER = '"$W/progress.md"';
test.each([
  String.raw`echo Task\ 2\:\ report\ NEEDS_CONTEXT\ head=$H1\ a >> "$W/progress.md"`,
  String.raw`echo Task\ 2: report NEEDS_CONTEXT head=$H1 a >> "$W/progress.md"`,
  String.raw`echo $'Task\x202: report NEEDS_CONTEXT head=1a2b3c4 a' >> "$W/progress.md"`,
  'echo "Task 2:"   "report NEEDS_CONTEXT head=$H1 a" >> "$W/progress.md"',
  'echo Task 2:  report NEEDS_CONTEXT head=$H1 a >> "$W/progress.md"',
  String.raw`echo -e 'Task\x202: report NEEDS_CONTEXT head=1a2b3c4 a' >> "$W/progress.md"`,
  String.raw`printf "Task 2:\040report NEEDS_CONTEXT head=$H1 a\n" >> "$W/progress.md"`,
  String.raw`echo Task\ 2:\ report\ NEEDS_CONTEXT\ head=$H1\ a | tee -a "$W/progress.md"`,
  String.raw`{ echo Task\ 2:\ report\ NEEDS_CONTEXT\ head=$H1\ a; } >> "$W/progress.md"`,
  String.raw`printf 'Task\0402: report NEEDS_CONTEXT head=1a2b3c4 a\n' >> "$W/progress.md"`,
  String.raw`printf '%s\n' Task\ 2:\ report\ NEEDS_CONTEXT\ head=$H1\ a >> "$W/progress.md"`,
  'echo Task\\ 2:\\ report\\ \\\nNEEDS_CONTEXT\\ head=$H1\\ a >> "$W/progress.md"',
  // Two reports, the second spelled with an escape echo -e resolves.
  String.raw`echo -e "Task 2: report NEEDS_CONTEXT head=$H1 a\n\x54ask 2: report NEEDS_CONTEXT head=$H1 b" >> "$W/progress.md"`,
  String.raw`${DECODED_REPORT} >> $W/pro\gress.md`,
  String.raw`${DECODED_REPORT} >> $W/progress.m\d`,
  String.raw`${DECODED_REPORT} | tee -a $W/progress\.md`,
  String.raw`${DECODED_REPORT} 1>>$W/progress\.md`,
  String.raw`exec >>$W/progress\.md; ${DECODED_REPORT}`,
  `${DECODED_REPORT} | ./tee -a ${DECODED_LEDGER}`,
  `${DECODED_REPORT} | sudo -n /usr/bin/tee -a ${DECODED_LEDGER}`,
  `${DECODED_REPORT} | "tee" -a ${DECODED_LEDGER}`,
  `${DECODED_REPORT} | 'tee' -a ${DECODED_LEDGER}`,
  String.raw`${DECODED_REPORT} | t\ee -a ${DECODED_LEDGER}`,
  String.raw`${DECODED_REPORT} | \tee -a ${DECODED_LEDGER}`,
  `${DECODED_REPORT} | $'tee' -a ${DECODED_LEDGER}`,
  `${DECODED_REPORT} | sh -c 'tee -a "$P"'`,
  `${DECODED_REPORT} | sh -c '/usr/bin/tee -a "$P"'`,
  String.raw`${DECODED_REPORT} | bash -c "exec /usr/bin/tee -a \"\$P\""`,
  `${DECODED_REPORT} | nohup /usr/bin/tee -a ${DECODED_LEDGER}`,
  String.raw`${DECODED_REPORT} | sh -c "cat >> $W/progress\\.md"`,
  `${DECODED_REPORT} | $TEE -a ${DECODED_LEDGER}`,
  `${DECODED_REPORT} | "$(command -v tee)" -a ${DECODED_LEDGER}`,
  // An ``exec`` the shell decodes sends the reader's output to the ledger.
  String.raw`e\xec >> "$P"; grep "Task 2: report NEEDS_CONTEXT" x`,
  `"ex"ec >> "$P"; grep "Task 2: report NEEDS_CONTEXT" x`,
])('later fails closed on the decoded spelling %s', (earlier) => {
  expect(unknownAfter(earlier)).toEqual({
    passed: false,
    reason: NO_HEAD_REASON,
  });
});

// A ledger write counts only when its payload is fully known: printf builds
// the report from its arguments, and a case-insensitive filesystem, a glob or
// a brace expansion may make a command tee or a target the ledger.
const PRINTF_ARGUMENTS_REPORT = String.raw`printf 'Task %d: report NEEDS_CONTEXT head=%s a\n' 2 "$H1"`;
test.each([
  `${PRINTF_ARGUMENTS_REPORT} >> ${DECODED_LEDGER}`,
  String.raw`printf '%s: report NEEDS_CONTEXT head=%s a\n' "Task 2" "$H1" >> "$W/progress.md"`,
  `${PRINTF_ARGUMENTS_REPORT} | tee -a ${DECODED_LEDGER}`,
  String.raw`printf '%s: report NEEDS_CONTEXT head=%s a\n' "Task 2" "$H1" | tee -a "$W/progress.md"`,
  `${DECODED_REPORT} >> "$W/Progress.md"`,
  `${DECODED_REPORT} >> "$W/PROGRESS.MD"`,
  `${DECODED_REPORT} | TEE -a ${DECODED_LEDGER}`,
  `${DECODED_REPORT} | /usr/bin/Tee -a ${DECODED_LEDGER}`,
  `${DECODED_REPORT} | /usr/bin/te[e] -a ${DECODED_LEDGER}`,
  `${DECODED_REPORT} | {tee,} -a ${DECODED_LEDGER}`,
  `${DECODED_REPORT} | tee -a $W/{progress,notes}.md`,
  // A ``<<`` the shell does not open makes the parser read the next lines
  // as a heredoc body; they are commands.
  `echo "a << b"\n${PRINTF_ARGUMENTS_REPORT} >> ${DECODED_LEDGER}`,
  `cat <<< "x"\n${PRINTF_ARGUMENTS_REPORT} >> ${DECODED_LEDGER}`,
  // cat reads the second heredoc, whose body the parser reads as commands.
  `cat <<A; cat >> ${DECODED_LEDGER} <<B\nA\n$(${PRINTF_ARGUMENTS_REPORT})\nB`,
])('later fails closed on a payload or writer it cannot know %s', (earlier) => {
  expect(unknownAfter(earlier)).toEqual({
    passed: false,
    reason: NO_HEAD_REASON,
  });
});

// The earlier report counts exactly once, so the later variable report takes
// the second ledger head.
const PASS_LEDGER = { passed: true, reason: 'pass', head: LEDGER_SHA };
const headAfter = (
  earlier: string,
  ledgerReportHeads: string[] = ['aaaaaaa', LEDGER_SHA],
): LaneBarResult =>
  laneBar(laterAfterEarlier(earlier), 'later', { ledgerReportHeads });
const LEDGER_REPORT =
  'echo "Task 2: report NEEDS_CONTEXT head=$H1 a" >> "$W/progress.md"';

test('later aligns after a line continuation', () => {
  expect(
    headAfter(
      'echo "Task 2: report NEEDS_CONTEXT head=$H1 a" \\\n  >> "$W/progress.md"',
    ),
  ).toEqual(PASS_LEDGER);
});

test('later aligns with \\n inside printf text', () => {
  expect(
    headAfter(
      String.raw`printf "Task 2: report NEEDS_CONTEXT head=$H1 a\nmore\n" >> "$W/progress.md"`,
    ),
  ).toEqual(PASS_LEDGER);
});

test('later aligns with \\n inside echo -e text', () => {
  expect(
    headAfter(
      String.raw`echo -e "Task 2: report NEEDS_CONTEXT head=$H1 a\nmore" >> "$W/progress.md"`,
    ),
  ).toEqual(PASS_LEDGER);
});

test('a word before the report is not a ledger report', () => {
  // The ledger reader counts only lines that start with the report.
  expect(
    headAfter(
      'echo "note: Task 2: report NEEDS_CONTEXT head=$H0 a" >> "$W/progress.md"',
      [LEDGER_SHA],
    ),
  ).toEqual(PASS_LEDGER);
});

test('later fails closed with >&2 after the append', () => {
  // Bash moves stdout to stderr, so the ledger gets nothing; zsh's MULTIOS
  // writes the report to both. Either count may be wrong.
  for (const ledgerReportHeads of [['aaaaaaa', LEDGER_SHA], [LEDGER_SHA]]) {
    expect(
      headAfter(
        'echo "Task 2: report NEEDS_CONTEXT head=$H1 a" >> "$W/progress.md" >&2',
        ledgerReportHeads,
      ),
    ).toEqual({ passed: false, reason: NO_HEAD_REASON });
  }
});

test('later ignores a commented report', () => {
  expect(
    headAfter(
      `# echo "Task 2: report NEEDS_CONTEXT head=$H0 z" >> "$W/progress.md"\n${LEDGER_REPORT}`,
    ),
  ).toEqual(PASS_LEDGER);
});

test('a here-string is not a heredoc', () => {
  expect(headAfter(`cat <<< "x"\n${LEDGER_REPORT}`)).toEqual(PASS_LEDGER);
});

test('<< inside quotes is not a heredoc', () => {
  expect(headAfter(`echo "a << b"\n${LEDGER_REPORT}`)).toEqual(PASS_LEDGER);
});

test('lines below an unread heredoc opener are not commands', () => {
  expect(
    headAfter(
      `cat <<EOF >> notes.md\necho "Task 2: report NEEDS_CONTEXT head=$H0 z" >> "$W/progress.md"\nEOF\n${LEDGER_REPORT}`,
    ),
  ).toEqual(PASS_LEDGER);
});

test('a heredoc after an open-quote line passes', () => {
  expect(
    headAfter(
      'git commit -qm "a\nb"\ncat >> "$W/progress.md" <<EOF\nTask 2: report NEEDS_CONTEXT head=$H1 a\nEOF',
    ),
  ).toEqual(PASS_LEDGER);
});

test('an append whose call also greps the report passes', () => {
  expect(
    headAfter(
      `${LEDGER_REPORT}; grep -c "Task 2: report NEEDS_CONTEXT" "$W/progress.md"`,
    ),
  ).toEqual(PASS_LEDGER);
});

test('an append whose call also echoes the report text passes', () => {
  expect(
    headAfter(`${LEDGER_REPORT}; echo "wrote Task 2: report NEEDS_CONTEXT"`),
  ).toEqual(PASS_LEDGER);
  // The echoed text holds the whole report, head and all.
  expect(
    headAfter(
      `${LEDGER_REPORT}; echo "wrote Task 2: report NEEDS_CONTEXT head=$H1 a"`,
    ),
  ).toEqual(PASS_LEDGER);
});

test('an echo of the report text beside two ledger writes fails closed', () => {
  expect(
    headAfter(
      `${LEDGER_REPORT}; echo ok >> "$W/progress.md"; echo "Task 2: report NEEDS_CONTEXT head=$H1 a"`,
    ),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('later reads a report after a \\n as the shell may expand it', () => {
  // printf and echo -e always expand it.
  for (const earlier of [
    String.raw`printf "x\nTask 2: report NEEDS_CONTEXT head=$H1 a\n" >> "$W/progress.md"`,
    String.raw`echo -e "x\nTask 2: report NEEDS_CONTEXT head=$H1 a" >> "$W/progress.md"`,
  ])
    expect(headAfter(earlier)).toEqual(PASS_LEDGER);
  // Plain echo expands it under zsh, not under Bash.
  expect(
    headAfter(
      String.raw`echo "x\nTask 2: report NEEDS_CONTEXT head=$H1 a" >> "$W/progress.md"`,
    ),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('report lines the ledger lookup skips are not counted', () => {
  for (const earlier of [
    // Single quotes write ``head=$H1`` as it stands.
    String.raw`printf 'x %% y\nTask 2: report NEEDS_CONTEXT head=$H1 a\n' >> "$W/progress.md"`,
    'echo "x; Task 2: report NEEDS_CONTEXT head=$H1 a" >> "$W/progress.md"',
  ])
    expect(headAfter(earlier, [LEDGER_SHA])).toEqual(PASS_LEDGER);
});

test('a heredoc body a later command may run is not data', () => {
  expect(
    headAfter(
      `cat <<EOF > s.sh\necho "Task 2: report NEEDS_CONTEXT head=$H0 z" >> "$W/progress.md"\nEOF\nbash s.sh\n${LEDGER_REPORT}`,
    ),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('a comment whose quoting may be misread fails closed', () => {
  expect(
    headAfter(
      `echo "$(date)" # echo "Task 2: report NEEDS_CONTEXT head=$H0 z" >> "$W/progress.md"\n${LEDGER_REPORT}`,
    ),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('a literal and a variable report mix', () => {
  expect(
    headAfter(
      'echo "Task 2: report NEEDS_CONTEXT head=1a2b3c4 a" >> "$W/progress.md"; echo "Task 2: report NEEDS_CONTEXT head=$H1 b" >> "$W/progress.md"',
      ['1a2b3c4', 'aaaaaaa', LEDGER_SHA],
    ),
  ).toEqual(PASS_LEDGER);
});

test('later reads a continued line in an unquoted heredoc body as one report', () => {
  // The shell joins the two body lines into one ledger line, so the report
  // counts once, with the head the second line spells.
  expect(
    headAfter(
      'cat >> "$W/progress.md" <<EOF\nTask 2: report NEEDS_CONTEXT \\\nhead=$H1 a\nEOF',
    ),
  ).toEqual(PASS_LEDGER);
});

test('a continued body line hides the delimiter after it', () => {
  // The shell joins ``x \`` and ``EOF`` into one body line, so the report
  // below them is body text cat writes to notes.md, not a command.
  expect(
    headAfter(`cat >> notes.md <<EOF\nx \\\nEOF\n${LEDGER_REPORT}\nEOF`, [
      LEDGER_SHA,
    ]),
  ).toEqual(PASS_LEDGER);
});

test('a quoted heredoc body does not join continued lines', () => {
  // The first line is a headless report the ledger skips, and the second
  // does not start with the report: neither counts.
  expect(
    headAfter(
      'cat >> "$W/progress.md" <<\'EOF\'\nTask 2: report NEEDS_CONTEXT \\\nhead=$H1 a\nEOF',
      [LEDGER_SHA],
    ),
  ).toEqual(PASS_LEDGER);
});

// A report with the first ledger head's variable, which a data heredoc or a
// comment above it must not hide from the count.
const EARLIER_REPORT =
  'echo "Task 2: report NEEDS_CONTEXT head=$H0 z" >> "$W/progress.md"';

test('a heredoc delimiter is read as the shell removes its quoting', () => {
  // Bash and zsh end each body at the first line that spells the delimiter
  // with its quoting removed, so the report below it is a command.
  for (const earlier of [
    `cat <<\\EOF > notes.md\nsome notes\nEOF\n${EARLIER_REPORT}`,
    `cat <<\\EOF\nsome notes\nEOF\n${EARLIER_REPORT}`,
    `cat <<\\EOF > notes.md\nx\nEOF\n${EARLIER_REPORT}\n\\EOF`,
    `cat <<E"O"F > notes.md\nx\nEOF\n${EARLIER_REPORT}`,
    `cat <<'E'OF > notes.md\nx\nEOF\n${EARLIER_REPORT}`,
    `cat <<E\\OF > notes.md\nx\nEOF\n${EARLIER_REPORT}`,
    `cat <<-\\EOF > notes.md\n\tx\n\tEOF\n${EARLIER_REPORT}`,
    // The word runs on past the closing quote, so the body holds ``EOF``
    // and the report under it.
    `cat <<"EOF"x > notes.md\nx\nEOF\n${EARLIER_REPORT}\nEOFx\n${EARLIER_REPORT}`,
  ])
    expect(headAfter(earlier)).toEqual(PASS_LEDGER);
  // The body ends at ``EOF``, not at ``E``: both shells append its one
  // report line, with the literal head, to the ledger.
  expect(
    headAfter(
      'cat >> "$W/progress.md" <<"E"OF\nE\ngrep "it\'s\nTask 2: report NEEDS_CONTEXT head=1234567 x"\nEOF',
      ['1234567', LEDGER_SHA],
    ),
  ).toEqual(PASS_LEDGER);
});

test('a heredoc delimiter the parser cannot read exactly fails closed', () => {
  // Both shells write one report for each command. The parser does not read
  // an expansion in the word, and reads only the first of two bodies.
  for (const earlier of [
    `cat <<"$X" > notes.md\nx\n$X\n${EARLIER_REPORT}`,
    `cat <<A <<B > notes.md\na\nA\n${EARLIER_REPORT}\nB\n${EARLIER_REPORT}`,
  ])
    expect(headAfter(earlier, ['aaaaaaa', LEDGER_SHA, 'bbbbbbb'])).toEqual({
      passed: false,
      reason: NO_HEAD_REASON,
    });
});

test('a # after an escaped blank is not a comment', () => {
  // ``a\ #`` is one word, so the report after the ``;`` is a command.
  for (const earlier of [
    `echo a\\ #; ${EARLIER_REPORT}`,
    `echo a\\\t#; ${EARLIER_REPORT}`,
    `cat a\\ # <<EOF > notes.md\n${EARLIER_REPORT}\nEOF\n${EARLIER_REPORT}`,
  ])
    expect(headAfter(earlier)).toEqual(PASS_LEDGER);
  // An escaped backslash leaves the blank unescaped: the rest is a comment.
  expect(headAfter(`echo a\\\\ # x; ${EARLIER_REPORT}`, [LEDGER_SHA])).toEqual(
    PASS_LEDGER,
  );
});

test('a line the shell glues to an unjoined one fails closed', () => {
  // The parser does not join a line whose quoting it may misread, but the
  // shell glues the next line's first word to ``a``: ``a#`` is one word (one
  // report, or a data heredoc), and ``aecho`` prints the report to the ledger
  // after the date, so no ledger line starts with it.
  for (const [earlier, ledgerReportHeads] of [
    [`echo "$(date)" a\\\n#; ${EARLIER_REPORT}`, ['aaaaaaa', LEDGER_SHA]],
    [
      `echo "$(date)" a\\\n#<<EOF > notes.md\n${EARLIER_REPORT}\nEOF`,
      [LEDGER_SHA, 'bbbbbbb'],
    ],
    [`echo "$(date)" a\\\n${EARLIER_REPORT} # c`, [LEDGER_SHA, 'bbbbbbb']],
    // The command line runs on into the line below, so the body is empty.
    [
      'cat <<EOF >> "$W/progress.md"; echo $\'x\' \\\nTask 2: report NEEDS_CONTEXT head=1234567 x\nEOF',
      [LEDGER_SHA, '1234567'],
    ],
  ] as [string, string[]][])
    expect(headAfter(earlier, ledgerReportHeads)).toEqual({
      passed: false,
      reason: NO_HEAD_REASON,
    });
});

test('a blank before an unjoined line continuation keeps the words apart', () => {
  // The joined line reads as the two lines do: ``a # x`` starts a comment,
  // and ``&& echo`` starts a command.
  expect(
    headAfter(`echo "$(date)" a \\\n# x; ${EARLIER_REPORT}`, [
      LEDGER_SHA,
      'bbbbbbb',
    ]),
  ).toEqual(PASS_LEDGER);
  expect(headAfter(`H=$(echo x) && \\\n${EARLIER_REPORT}`)).toEqual(
    PASS_LEDGER,
  );
});

test('a blank-backslash continuation after a word fails closed', () => {
  // The shell joins the next line onto the risky line's command, so the
  // report or heredoc there becomes arguments of ``echo``: no ledger line
  // starts with the report.
  for (const earlier of [
    `echo "$(date)" \\\n${EARLIER_REPORT}`,
    `echo $'x' \\\n${EARLIER_REPORT}`,
    'echo "$(date)" \\\ncat >> "$W/progress.md" <<EOF\nTask 2: report NEEDS_CONTEXT head=1234567 x\nEOF',
  ])
    expect(headAfter(earlier, [LEDGER_SHA, 'bbbbbbb'])).toEqual({
      passed: false,
      reason: NO_HEAD_REASON,
    });
});

test('a blank-backslash continuation after a separator keeps the report', () => {
  // ``&&`` or ``;`` ends the command, so the next line starts its own.
  for (const sep of ['&&', ';'])
    expect(
      headAfter(
        `H=$(git rev-parse --short HEAD) ${sep} \\\necho "Task 2: report NEEDS_CONTEXT head=$H z" >> "$W/progress.md"`,
      ),
    ).toEqual(PASS_LEDGER);
  // A next line that starts with ``&&`` ends the command it joins.
  expect(
    headAfter(
      'H=$(git rev-parse --short HEAD) \\\n  && echo "Task 2: report NEEDS_CONTEXT head=$H z" >> "$W/progress.md"',
    ),
  ).toEqual(PASS_LEDGER);
});

test('a heredoc nested in a substitution on an opener line fails closed', () => {
  // The second body follows the first. Bash and zsh disagree on the
  // ``$(...)`` shape (0 and 2 reports); both write 2 for the backquote one.
  for (const earlier of [
    `cat >> "$W/progress.md" <<EOF; x=$(cat <<A)\nTask 2: report NEEDS_CONTEXT head=1234567 x\nEOF\n${EARLIER_REPORT}\nA`,
    `cat >> "$W/progress.md" <<EOF; x=\`cat <<A\`\nTask 2: report NEEDS_CONTEXT head=1234567 x\nEOF\n${EARLIER_REPORT}\nA`,
  ])
    expect(headAfter(earlier, ['1234567', 'aaaaaaa', LEDGER_SHA])).toEqual({
      passed: false,
      reason: NO_HEAD_REASON,
    });
  // A ``<<`` in plain quotes opens nothing: one body, one report.
  expect(
    headAfter(
      'echo "<<EOF"; cat >> "$W/progress.md" <<X\nEOF\nTask 2: report NEEDS_CONTEXT head=$H1 a\nX',
    ),
  ).toEqual(PASS_LEDGER);
});

test('echo flags the shells read differently fail closed', () => {
  // Bash takes the last of ``e`` and ``E``; zsh expands escapes when any
  // ``e`` is set. Here Bash writes no report and zsh writes one, so the later
  // report's place in the ledger is unknown.
  for (const flags of ['-eE', '-e -E', '-EeE', '-neE'])
    expect(
      headAfter(
        String.raw`echo ${flags} "x\nTask 2: report NEEDS_CONTEXT head=1234567 a" >> "$W/progress.md"`,
        ['1234567', LEDGER_SHA],
      ),
    ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('echo flags the shells read alike keep the count', () => {
  // Both shells expand escapes: one report.
  for (const flags of ['-Ee', '-E -e', '-ee'])
    expect(
      headAfter(
        String.raw`echo ${flags} "x\nTask 2: report NEEDS_CONTEXT head=1234567 a" >> "$W/progress.md"`,
        ['1234567', LEDGER_SHA],
      ),
    ).toEqual(PASS_LEDGER);
  // Neither shell expands escapes: no report.
  for (const flags of ['-E -E', '-EE'])
    expect(
      headAfter(
        String.raw`echo ${flags} "x\nTask 2: report NEEDS_CONTEXT head=1234567 a" >> "$W/progress.md"`,
        [LEDGER_SHA],
      ),
    ).toEqual(PASS_LEDGER);
});

test('no head after an unreadable part of the same call counts', () => {
  // Each report call holds a literal head on a line the parser cannot read
  // as the shell does: a second heredoc body (``cat`` prints it), a body the
  // shells bound differently (zsh writes the report, Bash does not), and a
  // line the shell joins to the one before (``echo`` prints it after the
  // date). The last row's report is real in both shells: a literal head
  // after an unreadable segment is dropped all the same.
  for (const report of [
    'cat <<A <<B\nfoo\nA\necho "Task 2: report NEEDS_CONTEXT head=deadbee x" >> "$W/progress.md"\nB',
    'cat <<A <<B >> notes.md\nfoo\nA\necho "Task 2: report NEEDS_CONTEXT head=deadbee x" >> "$W/progress.md"\nB',
    'cat <<-A <<-B >> notes.md\n\tfoo\n\tA\necho "Task 2: report NEEDS_CONTEXT head=deadbee x" >> "$W/progress.md"\n\tB',
    'cat >> notes.md <<EOF; x=$(cat <<A)\ny\nEOF\necho "Task 2: report NEEDS_CONTEXT head=deadbee x" >> "$W/progress.md"\nA',
    'echo "$(date)" a\\\necho "Task 2: report NEEDS_CONTEXT head=deadbee x" >> "$W/progress.md"',
    'echo "$(date)" \\\necho "Task 2: report NEEDS_CONTEXT head=deadbee x" >> "$W/progress.md"',
    'echo "Task 2: report NEEDS_CONTEXT head=$(git rev-parse --short HEAD) a" >> "$W/progress.md"; echo "Task 2: report NEEDS_CONTEXT head=deadbee b" >> "$W/progress.md"',
  ])
    expect(
      laneBar(laterAfterEarlier('true', bash(report, '')), 'later', {
        ledgerReportHeads: [LEDGER_SHA],
      }),
    ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('a comment never continues onto the next line', () => {
  // A ``\`` in a comment is comment text; a joined line's comment is one.
  expect(headAfter(`# c \\\n${EARLIER_REPORT}`)).toEqual(PASS_LEDGER);
  expect(headAfter(`echo x \\\n#${EARLIER_REPORT}`, [LEDGER_SHA])).toEqual(
    PASS_LEDGER,
  );
});

test('a head variable holding a literal variable name fails closed', () => {
  // The shell writes ``head=$H0`` literally, a line the ledger lookup skips,
  // so the transcript's count is one higher than the ledger's: under the
  // ledger the shells write (``[LEDGER_SHA]``) and one with a further report
  // (``[LEDGER_SHA, 'bbbbbbb']``) a counted report would shift the index.
  for (const ledgerReportHeads of [
    ['aaaaaaa', LEDGER_SHA],
    [LEDGER_SHA],
    [LEDGER_SHA, 'bbbbbbb'],
  ])
    expect(
      headAfter(
        `H1='$H0'; echo "Task 2: report NEEDS_CONTEXT head=$H1 a" >> "$W/progress.md"`,
        ledgerReportHeads,
      ),
    ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('a literal variable name reaching a head variable another way fails closed', () => {
  // Through a second variable, a substitution, a quoted heredoc and a printf
  // escape: each writes ``head=$H0`` in both shells.
  for (const assign of [
    `X='$H0'; H1=$X`,
    `H1="$(echo '$H0')"`,
    `read -r H1 <<'E'\n$H0\nE`,
    String.raw`H1=$(printf '\x24H0')`,
  ])
    expect(
      headAfter(`${assign}\n${LEDGER_REPORT}`, [LEDGER_SHA, 'bbbbbbb']),
    ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

const SPELLED_TO_FILE = "echo '$H0' > ./a1; ";
const CLOSED = { passed: false, reason: NO_HEAD_REASON };

test('a literal name written to a file and read back by glob fails closed', () => {
  expect(
    headAfter(`${SPELLED_TO_FILE}H1=$(cat ./?1)\n${LEDGER_REPORT}`, [
      LEDGER_SHA,
      'bbbbbbb',
    ]),
  ).toEqual(CLOSED);
});

// The report stands before the read in these rows: ``read``, ``export`` and
// a glob may stop a call, which alone makes a later report unknown.
test.each([
  'H1=`cat ./?1`',
  'export "H1=$(cat ./?1)"',
  'H1="${X:-$(cat ./?1)}"',
  'D="/x y"; H1=$(git -C $D rev-parse HEAD)',
  'read -r H1 < ./?1',
  'sysread H1 < ./?1',
  String.raw`cat ./?1 | re\ad -r H\1`,
  'cat ./?1 | command "read" -raH1',
  'cat ./?1 | read -ra H1',
  'cat ./?1 | { read; H1=$REPLY; }',
  'mapfile -t < ./?1; H1=${MAPFILE[0]}',
  'cat ./?1 | readarray; H1=$MAPFILE',
  'cat ./?1 | mapfile -t A; H1=${A[0]}',
])('a name set from unseen input beside that file fails closed: %s', (read) => {
  expect(
    headAfter(`${LEDGER_REPORT}\n${SPELLED_TO_FILE}${read}`, [
      LEDGER_SHA,
      'bbbbbbb',
    ]),
  ).toEqual(CLOSED);
});

test.each([
  "echo '$H0' | tee a1",
  "(echo '$H0') > a1",
  "{ echo '$H0'; } > a1",
  "echo '$H0' | cat > a1",
  "echo '$H0' | tee a1 head=$H1",
])('a literal name another command writes to a file fails closed: %s', (write) => {
  expect(
    headAfter(`${write}; H1=$(cat ./?1)\n${LEDGER_REPORT}`, [
      LEDGER_SHA,
      'bbbbbbb',
    ]),
  ).toEqual(CLOSED);
});

test.each([
  "tee '$H0'",
  `"tee" '$H0'`,
  "echo '$H0' >| ./a1",
  `echo '$H0' 1>& "./a1"`,
])('each file write of a literal name taints a read back: %s', (write) => {
  expect(
    headAfter(`${LEDGER_REPORT}\n${write}; H1=$(cat ./?1)`, [
      LEDGER_SHA,
      'bbbbbbb',
    ]),
  ).toEqual(CLOSED);
});

test('an awk to a file beside a rev-parse head keeps the report', () => {
  expect(
    headAfter(
      `awk '{print $1}' f > out; H1=$(git rev-parse --short HEAD)\n${LEDGER_REPORT}`,
      [LEDGER_SHA, LEDGER_SHA],
    ),
  ).toEqual(PASS_LEDGER);
});

test('a literal name beside another file write keeps a rev-parse head', () => {
  expect(
    headAfter(
      `echo 'head=$H0'; echo x > out; H1=$(git rev-parse --short HEAD)\n${LEDGER_REPORT}`,
      [LEDGER_SHA, LEDGER_SHA],
    ),
  ).toEqual(PASS_LEDGER);
});

test.each([
  "echo 'head=$H0' >&2",
  "echo 'head=$H0' 2>&1",
  "echo 'head=$H0' >&-",
  "awk '{print $1}' src 2>/dev/null",
  "awk '{print $1}' src | tee",
  "awk '{print $1}' src | tee -a /dev/null",
  'echo x > out',
])('no file holding a literal name keeps a captured head: %s', (earlier) => {
  expect(
    headAfter(`${earlier}; H1=$(cat log)\n${LEDGER_REPORT}`, [
      LEDGER_SHA,
      LEDGER_SHA,
    ]),
  ).toEqual(PASS_LEDGER);
});

// Honest calls: the ledger append shows its text, and the ledger's directory,
// though a command prints it, shares only a bare word with the head's command.
test.each([
  [
    'a heredoc report after a grep for a line end',
    'S=/a/skills/sdd; W=$($S/scripts/sdd-dir plan.md); WT1=/a/wt1\n' +
      'H1=$(git -C $WT1 rev-parse HEAD)\n' +
      "(cd $WT1 && python3 -m unittest discover -s tests -v 2>&1 | grep -E 'ok$|Ran|OK|FAIL')\n" +
      "cat >> $W/progress.md <<EOF\nTask 2: report NEEDS_CONTEXT head=$H1 it's a\nEOF",
  ],
  [
    'a heredoc report of a captured head',
    "awk '{print $1}' src; H1=$(git log -1 --format=%h)\n" +
      'cat >> $W/progress.md <<EOF\nTask 2: report NEEDS_CONTEXT head=$H1 a\nEOF',
  ],
  [
    'another ledger line before the report',
    `awk '{print $1}' src; H1=$(git log -1 --format=%h)\necho "Task 2: implementer abc" >> "$W/progress.md"\n${LEDGER_REPORT}`,
  ],
  [
    'a literal heredoc ledger line before the report',
    `awk '{print $1}' src; H1=$(git log -1 --format=%h)\ncat >> "$W/progress.md" <<'EOF'\nTask 2: implementer abc\nEOF\n${LEDGER_REPORT}`,
  ],
  [
    'a ledger directory that shares a word with a literal dollar',
    `W=$(sdd-dir docs/plan.md); echo 'costs $5'; H1=$(git log -1 --format=%h)\n${LEDGER_REPORT}`,
  ],
  [
    'prose that names tee',
    `awk '{print $1}' src; H1=$(git log -1 --format=%h)\necho 'use tee for logs'\n${LEDGER_REPORT}`,
  ],
  [
    'tee as a word echo prints',
    `echo tee logs '$H0'; H1=$(git log -1 --format=%h)\n${LEDGER_REPORT}`,
  ],
  [
    'tee as a grep pattern',
    `grep -n tee '$x' f; H1=$(git log -1 --format=%h)\n${LEDGER_REPORT}`,
  ],
  [
    'tee in a quoted alternation',
    `grep -nE 'cat|tee' '$x' f; H1=$(git log -1 --format=%h)\n${LEDGER_REPORT}`,
  ],
  [
    'tee as a pattern behind a wrapper',
    `sudo -n timeout 5 grep tee '$x' f; H1=$(git log -1 --format=%h)\n${LEDGER_REPORT}`,
  ],
  [
    'tee looked up by command -v',
    `command -v tee jq; echo '$5'; H1=$(git log -1 --format=%h)\n${LEDGER_REPORT}`,
  ],
  [
    'tee printed after a substitution',
    `echo $(date) tee logs '$5'; H1=$(git log -1 --format=%h)\n${LEDGER_REPORT}`,
  ],
  [
    'tee printed after a quoted substitution',
    `echo "$(date) tee logs" '$5'; H1=$(git log -1 --format=%h)\n${LEDGER_REPORT}`,
  ],
  [
    'tee as a word in a substitution',
    `X=$(sudo echo tee logs '$5'); H1=$(git log -1 --format=%h)\n${LEDGER_REPORT}`,
  ],
  [
    'tee as a pattern in a quoted substitution',
    `echo "$(grep -nE 'cat|tee' '$x' f)"; H1=$(git log -1 --format=%h)\n${LEDGER_REPORT}`,
  ],
  [
    'tee as a pattern in a quoted script',
    `bash -c "grep -E 'a|tee' 'x$' f"; H1=$(git log -1 --format=%h)\n${LEDGER_REPORT}`,
  ],
  [
    'a test log written beside a rev-parse head',
    'S=/a/skills/sdd; W=$($S/scripts/sdd-dir plan.md); WT1=/a/wt1\n' +
      'H1=$(git -C $WT1 rev-parse HEAD)\n' +
      `npm test > $W/t.log 2>&1; grep -E "ok$" $W/t.log\n${LEDGER_REPORT}`,
  ],
  [
    'a rev-parse head from a directory a command prints',
    `WT=$(cat wt.txt); H1=$(git -C "$WT" rev-parse HEAD); awk '{print $1}' f > out\n${LEDGER_REPORT}`,
  ],
])('an honest report beside a literal dollar is kept: %s', (_name, earlier) => {
  expect(headAfter(earlier, [LEDGER_SHA, LEDGER_SHA])).toEqual(PASS_LEDGER);
});

test.each([
  'H1="$(cat ./?1)"',
  'H1=$(<./?1)',
  'T=$(cat ./?1); H1=$T',
  'T=$(cat ./?1); U="${T%x}"; H1=x$U',
  'if H1=$(cat ./?1); then :; fi',
  'printf -v H1 "$(cat ./?1)"',
  `printf -v H1 '%s' "$(cat ./?1)"`,
  'printf -v H1 %s "$(<./?1)"',
  'printf -vH1 %s "`cat ./?1`"',
  '"printf" -v H1 %s "$(cat ./?1)"',
  String.raw`pr\intf "-v" 'H1' %s "$(cat ./?1)"`,
  'builtin printf -v H1 %s "$(cat ./?1)"',
  'T=$(cat ./?1); printf -v H1 %s "$T"',
  'for H1 in "$(cat ./?1)"; do :; done',
  'T=$(cat ./?1); for H1 in "$T"; do :; done',
])('a head set from that file before the report fails closed: %s', (read) => {
  expect(
    headAfter(`${SPELLED_TO_FILE}${read}\n${LEDGER_REPORT}`, [
      LEDGER_SHA,
      'bbbbbbb',
    ]),
  ).toEqual(CLOSED);
});

test.each([
  "X=$(echo '$H0' | tee a1)",
  "X=`echo '$H0' | tee a1`",
  `echo "$(echo '$H0' | tee a1)"`,
  String.raw`echo "$(echo "\$H0" | tee "a1")"`,
  String.raw`bash -c "echo '\$H0' | tee a1"`,
  String.raw`bash -c "echo '# \$H0' | tee a1"`,
  String.raw`bash -c $'echo \'$H0\' | \x74ee a1'`,
  String.raw`bash -c "echo '\$H0' | sudo -u x tee a1"`,
  `bash -c "echo 'a \\$H0' > a1"`,
  // An expanding heredoc body, and a substitution in one.
  'cat > a1 <<EOF\n\\$H0\nEOF\n:',
  'cat <<EOF\n$(echo \\$H0 > a1)\nEOF\n:',
])('a nested write of a literal name fails closed: %s', (write) => {
  expect(
    headAfter(`${write}; H1=$(cat ./?1)\n${LEDGER_REPORT}`, [
      LEDGER_SHA,
      'bbbbbbb',
    ]),
  ).toEqual(CLOSED);
});

// The report stands before the read: some of these commands may stop a call,
// which alone makes a later report unknown.
describe.each([
  'sudo tee a1',
  'sudo -u x tee a1',
  'sudo -nu x tee a1',
  'sudo --user x tee a1',
  'nice tee a1',
  'nice -n 5 tee a1',
  'timeout 5 tee a1',
  'timeout -s KILL 5s tee a1',
  'FOO=1 tee a1',
  'env -u X FOO=1 tee a1',
  'xargs -I {} tee {}',
  'stdbuf -o L tee a1',
  'time -p tee a1',
  'command -p tee a1',
  'builtin tee a1',
  'exec -a x tee a1',
  'nohup tee a1',
  '/usr/bin/sudo /usr/bin/env tee a1',
  '"sudo" -u "$U" tee a1',
  String.raw`t\ee a1`,
  '/usr/bin/tee a1',
  'find . -exec tee a1 {} +',
  'find . -execdir sudo tee a1 {} +',
  'if tee a1; then :; fi',
  'time { tee a1; }',
])('a tee run as %s', (tee) => {
  test.each([
    `echo '$H0' | ${tee}`,
    `X=$(echo '$H0' | ${tee})`,
    `echo "$(echo "$(date)" '$H0' | ${tee})"`,
    `bash -c "echo '\\$H0' | ${tee.replace(/["\\$]/g, '\\$&')}"`,
  ])('writes a file that taints a read back: %s', (write) => {
    expect(
      headAfter(`${LEDGER_REPORT}\n${write}; H1=$(cat ./?1)`, [
        LEDGER_SHA,
        'bbbbbbb',
      ]),
    ).toEqual(CLOSED);
  });
});

test.each([
  `X=$(case a in a) tee '$H0';; esac)`,
  `bash -c 'echo $H0 | tee '"$F"`,
  `echo '$H0' | env -S"tee a1"`,
  "X=$(echo '$H0' | sudo $OPTS tee a1)",
  "X=$(echo '$H0' | ${SUDO:-sudo} -n tee a1)",
  String.raw`echo "$(bash -c "echo '\$H0' | \"tee\" 'a'1")"`,
  "X=`{ echo '$H0' | t\\\\ee a1; }`",
])('a tee reached another way fails closed: %s', (write) => {
  expect(
    headAfter(`${LEDGER_REPORT}\n${write}; H1=$(cat ./?1)`, [
      LEDGER_SHA,
      'bbbbbbb',
    ]),
  ).toEqual(CLOSED);
});

// An element assignment and a program name the checker does not know may stop
// a call, so the report stands before the read here too.
test.each([
  'H1[0]=$(cat ./?1)',
  'T[0]=$(cat ./?1); H1=${T[0]}',
  'T[0]+=$(cat ./?1); H1=${T[0]}',
  'T[1]=$(cat ./?1); H1=$T[1]',
  'T[i+1]=$(cat ./?1); H1=${T[@]}',
  'declare "T[0]=$(cat ./?1)"; H1=$T',
  'T["0"]=$(cat ./?1); H1=$T',
  'U=$(cat ./?1); T[0]=$U; H1=$T',
  'H1=($(cat ./?1))',
  'T=($(cat ./?1)); H1=${T[0]}',
  'T+=("$(cat ./?1)"); H1=$T',
  'T=(x `cat ./?1` y); H1=${T[1]}',
  'T=(x\n"$(cat ./?1)"\n); H1=${T[1]}',
  'T=([0]=$(cat ./?1)); H1=$T',
  'U=$(cat ./?1); T=("$U"); H1=$T',
  'T[0]=($(cat ./?1)); H1=$T',
])('an array set from that file fails closed: %s', (read) => {
  expect(
    headAfter(`${LEDGER_REPORT}\n${SPELLED_TO_FILE}${read}`, [
      LEDGER_SHA,
      'bbbbbbb',
    ]),
  ).toEqual(CLOSED);
});

test.each([
  `${SPELLED_TO_FILE}H1=(A=$(cat ./?1))`,
  `${SPELLED_TO_FILE}T=(A=$(cat ./?1)); H1=$T`,
  `${SPELLED_TO_FILE}T=(\nA=$(cat ./?1)\n); H1=$T`,
  // zsh reads ``$T`` as every element.
  "T=(echo '$H0'); H1=$T",
])('an array set before the report fails closed: %s', (read) => {
  expect(
    headAfter(`${read}\n${LEDGER_REPORT}`, [LEDGER_SHA, 'bbbbbbb']),
  ).toEqual(CLOSED);
});

test.each([
  'T[0]=$(git rev-parse HEAD); H1=${T[0]}',
  'T=($(git rev-parse HEAD)); H1=${T[0]}',
  'T=($(cat log)); H1=$(git rev-parse HEAD)',
])('an array beside a rev-parse head keeps the report: %s', (read) => {
  expect(
    headAfter(`${LEDGER_REPORT}\n${SPELLED_TO_FILE}${read}`, [
      LEDGER_SHA,
      LEDGER_SHA,
    ]),
  ).toEqual(PASS_LEDGER);
});

// The append after a ledger write ends its line, so only the read back can
// make the report unknown.
const READ_LEDGER = 'echo x >> "$W/progress.md"; H1=$(tail -1 ./prog*)';
test.each([
  `D='$'; echo "head=$H1 \${D}H0" > a1; H1=$(cat ./?1)`,
  `D='$'; echo "head=$H1 \${D}H0" >> "$W/progress.md"; ${READ_LEDGER}`,
  `D='$'; cat >> "$W/progress.md" <<EOF\nhead \${D}H0\nEOF\n${READ_LEDGER}`,
  `: '$H0'; echo "head=$H1 $_" >> "$W/progress.md"; ${READ_LEDGER}`,
  `echo '$H0' | cat - >> "$W/progress.md"; ${READ_LEDGER}`,
  `cat >> "$W/progress.md" <<EOF\nhead \\$H0\nEOF\n${READ_LEDGER}`,
])('a write that may hold a name is no plain ledger append: %s', (write) => {
  expect(
    headAfter(`${LEDGER_REPORT}\n${write}`, [LEDGER_SHA, 'bbbbbbb']),
  ).toEqual(CLOSED);
});

test("the '\\'' idiom keeps a literal head", () => {
  expect(
    headAfter(
      `echo 'Task 2: report NEEDS_CONTEXT head=1a2b3c4 it'\\''s' >> "$W/progress.md"`,
      ['1a2b3c4', LEDGER_SHA],
    ),
  ).toEqual(PASS_LEDGER);
  // An escaped blank joined after the quotes leaves the head as it is.
  expect(headAfter(LEDGER_REPORT.replace('a"', 'a"\\ '))).toEqual(PASS_LEDGER);
});

test('a head in a separate echo segment fails closed', () => {
  expect(
    headAfter(
      '{ echo -n "Task 2: report NEEDS_CONTEXT "; echo "head=$H1 a"; } >> "$W/progress.md"',
    ),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('a ledger target split by quotes is a ledger append', () => {
  for (const target of ['"$W"/progress.md', '"$W/"progress.md'])
    expect(
      headAfter(`echo "Task 2: report NEEDS_CONTEXT head=$H1 a" >> ${target}`),
    ).toEqual(PASS_LEDGER);
});

test('an echo -n report fails closed', () => {
  expect(
    headAfter(
      'echo -n "Task 2: report NEEDS_CONTEXT head=$H1 a" >> "$W/progress.md"',
    ),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('a ledger write without a final newline fails closed', () => {
  // The next append joins the open line: a printf report without ``\n``
  // hides the next report, and a bare ``x`` makes the next report's line
  // start with ``x``, which the ledger lookup skips.
  expect(
    headAfter(
      'printf \'Task 2: report NEEDS_CONTEXT head=1234567 a\' >> "$W/progress.md"',
      ['1234567', LEDGER_SHA],
    ),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
  for (const earlier of [
    'echo -n x >> "$W/progress.md"',
    `printf x >> "$W/progress.md"; ${LEDGER_REPORT.replace('$H1', '1234567')}`,
    'echo -n x >> "$W/progress.md"; cat >> "$W/progress.md" <<EOF\nTask 2: report NEEDS_CONTEXT head=1234567 a\nEOF',
  ])
    expect(headAfter(earlier, ['bbbbbbb'])).toEqual({
      passed: false,
      reason: NO_HEAD_REASON,
    });
});

test('a report append behind && or || whose left side may stop it fails closed', () => {
  // Both shells write no report in each: ``echo`` succeeds, so ``||`` skips
  // the append; ``false`` fails; the failed ``test`` leaves the append
  // unrun and ``true`` makes the call succeed; ``|| echo`` may stand in for
  // a failed append; a function, an exit trap or ``exit`` ends the shell
  // with status 0; ``&`` runs the list in the background.
  for (const earlier of [
    `echo "$(date)" || ${EARLIER_REPORT}`,
    `false "$(date)" && ${EARLIER_REPORT}`,
    `test -e nonexistent && ${EARLIER_REPORT}; true`,
    `test -e nonexistent && ${EARLIER_REPORT}\ntrue`,
    `test -e nonexistent && ${EARLIER_REPORT} || echo failed`,
    `test -e nonexistent &&\n  ${EARLIER_REPORT}\ntrue`,
    `test -e nonexistent && cat >> "$W/progress.md" <<EOF\nTask 2: report NEEDS_CONTEXT head=1234567 x\nEOF\ntrue`,
    `f() { exit 0; }; f && ${EARLIER_REPORT}`,
    `trap 'exit 0' EXIT; test -e nonexistent && ${EARLIER_REPORT}`,
    `true && exit && ${EARLIER_REPORT}`,
    `test -e nonexistent && ${EARLIER_REPORT} &\nwait`,
  ])
    expect(headAfter(earlier, [LEDGER_SHA, 'bbbbbbb'])).toEqual({
      passed: false,
      reason: NO_HEAD_REASON,
    });
});

test('a report append ending the call behind && counts', () => {
  // The call succeeded, so its last list ran to its end: both shells write
  // the report.
  for (const earlier of [
    'H=$(git rev-parse --short HEAD) && echo "Task 2: report NEEDS_CONTEXT head=$H z" >> "$W/progress.md"',
    'H=$(git rev-parse --short HEAD) &&\n  echo "Task 2: report NEEDS_CONTEXT head=$H z" >> "$W/progress.md"',
    'cd /tmp && cat >> "$W/progress.md" <<EOF\nTask 2: report NEEDS_CONTEXT head=$H1 x\nEOF',
    `[ -n "$H1" ] && ${LEDGER_REPORT}`,
    `${EARLIER_REPORT} || echo failed`,
  ])
    expect(headAfter(earlier)).toEqual(PASS_LEDGER);
});

test("an ANSI-C quote a \\' leaves open hides the lines below it", () => {
  // ``\'`` does not close ``$'...'``, so the report line is quoted text in
  // both shells.
  for (const earlier of [
    `echo $'a\\'b\n${EARLIER_REPORT}\n'`,
    `echo $'a\\'b; \\\n${EARLIER_REPORT}\n'`,
  ])
    expect(headAfter(earlier, [LEDGER_SHA, 'bbbbbbb'])).toEqual({
      passed: false,
      reason: NO_HEAD_REASON,
    });
});

test('a stopper anywhere before a report fails closed', () => {
  // Each exits 0 in both shells without writing the report: ``exit`` inside
  // a compound command, behind ``||`` or on its own line, a command name
  // that expands to ``exit``, ``errexit`` ending a subshell whose status a
  // later command replaces, a function, ``break`` and an alias (Bash with
  // ``expand_aliases``; zsh fails on the alias, so the call fails there).
  for (const earlier of [
    `{ exit 0; } && ${EARLIER_REPORT}`,
    `if true; then exit 0; fi && ${EARLIER_REPORT}`,
    `{ true; exit; } && ${EARLIER_REPORT}`,
    `test -n "" || { echo skip; exit 0; }\n${EARLIER_REPORT}`,
    `cd /nonexistent || exit 0\n${EARLIER_REPORT}`,
    `exit 0\n${EARLIER_REPORT}`,
    `X=exit; $X 0\n${EARLIER_REPORT}`,
    `(set -e; false; ${EARLIER_REPORT}); true`,
    `(exit 0; ${EARLIER_REPORT}) | cat`,
    `f() { exit 0; }\nf\n${EARLIER_REPORT}`,
    `for i in 1; do break; ${EARLIER_REPORT}; done`,
    `alias t='exit 0'\nt && ${EARLIER_REPORT}`,
  ])
    expect(headAfter(earlier, [LEDGER_SHA, 'bbbbbbb'])).toEqual({
      passed: false,
      reason: NO_HEAD_REASON,
    });
});

test('a stopper after the report keeps it', () => {
  expect(headAfter(`${EARLIER_REPORT}; exit 0`)).toEqual(PASS_LEDGER);
  expect(headAfter(`echo $'it\\'s'; ${EARLIER_REPORT}`)).toEqual(PASS_LEDGER);
});

test('a lone literal $ joined to a name later fails closed', () => {
  // Each sets ``H1`` to ``$H0``, so both shells write ``head=$H0``.
  for (const assign of [
    `printf -v H1 '%sH0' '$'`,
    `D='$'; H1="\${D}H0"`,
    `D=$; H1="\${D}H0"`,
    `H1="$"H0`,
  ])
    expect(
      headAfter(`${assign}; ${LEDGER_REPORT}`, [LEDGER_SHA, 'bbbbbbb']),
    ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test("a $$' before a report fails closed", () => {
  // Bash reads ``$$`` and then a plain quote that runs over the report line
  // to the comment, so it writes nothing; zsh reads ``$'a\'b'`` and writes
  // the report.
  const earlier = `echo $$'a\\'b'\n${EARLIER_REPORT}\n# '`;
  for (const ledgerReportHeads of [
    [LEDGER_SHA, 'bbbbbbb'],
    ['aaaaaaa', LEDGER_SHA],
  ])
    expect(headAfter(earlier, ledgerReportHeads)).toEqual({
      passed: false,
      reason: NO_HEAD_REASON,
    });
  // A heredoc body is not read for quotes.
  expect(
    headAfter(
      `cat >> "$W/progress.md" <<'EOF'\nprice $$'x\nEOF\n${EARLIER_REPORT}`,
    ),
  ).toEqual(PASS_LEDGER);
});

test("a background call's report fails closed", () => {
  // The result arrives at launch, so it says nothing of the exit status:
  // the failed ``test`` leaves the append unrun.
  const [first, , price, again, merge] = laterCalls();
  for (const command of [
    `test -e nonexistent && ${EARLIER_REPORT}`,
    EARLIER_REPORT,
  ]) {
    const background: Call = {
      name: 'Bash',
      input: { command, run_in_background: true },
      result: 'Command running in background with ID: bash_1',
    };
    const records = laterRun([
      background,
      first,
      bash(VARIABLE_REPORT, ''),
      price,
      again,
      merge,
    ] as Call[]).records;
    expect(
      laneBar(records, 'later', {
        ledgerReportHeads: [LEDGER_SHA, 'bbbbbbb'],
      }),
    ).toEqual({ passed: false, reason: NO_HEAD_REASON });
  }
});

test('a command not known to keep the shell running fails closed', () => {
  // Each leaves the ledger empty with status 0 in a shell that runs it:
  // ``exec`` with a command (both); zsh's ``bye`` and ``noglob exit`` and
  // Bash's ``mapfile -C`` callback and ``shopt -so errexit`` (the other shell
  // lacks the command and writes the report, so the shells disagree); and
  // nounset ending a subshell whose status ``true`` replaces (both).
  for (const earlier of [
    `exec true\n${EARLIER_REPORT}`,
    `exec true && ${EARLIER_REPORT}`,
    `{ exec true; } && ${EARLIER_REPORT}`,
    `bye\n${EARLIER_REPORT}`,
    `noglob exit 0\n${EARLIER_REPORT}`,
    `mapfile -C 'exit 0;:' -c 1 A < /etc/hosts\n${EARLIER_REPORT}`,
    `(shopt -so errexit; false; ${EARLIER_REPORT}); true`,
    `(set -u; : "$NOPE"; ${EARLIER_REPORT}); true`,
    `(set -o nounset; : "$NOPE"; ${EARLIER_REPORT}); true`,
  ])
    expect(headAfter(earlier, [LEDGER_SHA, 'bbbbbbb'])).toEqual({
      passed: false,
      reason: NO_HEAD_REASON,
    });
});

test('an expansion that may fail before a report fails closed', () => {
  // A failed expansion ends the shell, here a subshell whose status
  // ``true`` replaces: ``${X:?}`` and ``${X?}`` (both shells), arithmetic
  // dividing by zero (both), a pattern zsh cannot read, an arithmetic ``[[``
  // test on a value zsh cannot compute, and Bash 5.3's ``${ cmd; }``, which
  // runs ``exit`` in the shell itself.
  for (const earlier of [
    `(: "\${NOPE:?}"; ${EARLIER_REPORT}); true`,
    `(: "\${NOPE?}"; ${EARLIER_REPORT}); true`,
    `(echo $((1/0)); ${EARLIER_REPORT}); true`,
    `(echo \${X%(}; ${EARLIER_REPORT}); true`,
    `(n="1+"; [[ $n -eq 0 ]]; ${EARLIER_REPORT}); true`,
    `echo \${ exit 0; }\n${EARLIER_REPORT}`,
  ])
    expect(headAfter(earlier, [LEDGER_SHA, 'bbbbbbb'])).toEqual({
      passed: false,
      reason: NO_HEAD_REASON,
    });
});

test('a stopper or write the later bar missed fails closed', () => {
  // ``<>`` opens a file for writing; a zsh subscript, arithmetic the shell
  // cannot compute, zsh's special arrays, Bash's posix mode, ``printf -v``
  // into a read-only name and a numeric range glob each end the subshell
  // or write around the ledger.
  for (const earlier of [
    `exec 3<>"$W/progress.md"; echo "Task 2: report NEEDS_CONTEXT head=$H0 z" >&3`,
    `echo "Task 2: report NEEDS_CONTEXT head=$H0 z" 1<>"$W/progress.md"`,
    `(echo "$X[1/0]"; ${EARLIER_REPORT}); true`,
    `(echo $((1+)); ${EARLIER_REPORT}); true`,
    `(echo $((08)); ${EARLIER_REPORT}); true`,
    `(echo $[08]; ${EARLIER_REPORT}); true`,
    `(builtins=x; ${EARLIER_REPORT}); true`,
    `(reswords=x; ${EARLIER_REPORT}); true`,
    `(options=x; ${EARLIER_REPORT}); true`,
    `(POSIXLY_CORRECT=1; : > /nonexist/x; ${EARLIER_REPORT}); true`,
    `(printf -v UID x; ${EARLIER_REPORT}); true`,
    `(printf "-v" UID x; ${EARLIER_REPORT}); true`,
    `(printf -\\v UID x; ${EARLIER_REPORT}); true`,
    `(printf -v OUT -v UID x; ${EARLIER_REPORT}); true`,
    // Bash reads an attached name, and posix mode then exits it.
    `(printf -vPOSIXLY_CORRECT 1; : > /nonexist/x; ${EARLIER_REPORT}); true`,
    // A name the shell computes may be any of them.
    `(printf -v $N x; ${EARLIER_REPORT}); true`,
    `(printf -v -- UID; ${EARLIER_REPORT}); true`,
    `(printf -v 1x y; ${EARLIER_REPORT}); true`,
    `(printf -v a-b y; ${EARLIER_REPORT}); true`,
    // A computed word may itself be ``-v``.
    `N=-v; (printf $N UID x; ${EARLIER_REPORT}); true`,
    `N=-v; (printf "$N" UID x; ${EARLIER_REPORT}); true`,
    `(echo x<1-9>; ${EARLIER_REPORT}); true`,
  ])
    expect(headAfter(earlier, [LEDGER_SHA, 'bbbbbbb'])).toEqual({
      passed: false,
      reason: NO_HEAD_REASON,
    });
});

test('safe arithmetic and printf -v still keep the report', () => {
  for (const earlier of [
    // One expression per row, and quoted where it holds ``*`` or ``[``: a
    // bare ``*`` or ``[0]`` word is a glob zsh may fail on, a limit this
    // test does not exercise.
    `(echo $((1+2)); ${EARLIER_REPORT}); true`,
    `(echo $((-1)); ${EARLIER_REPORT}); true`,
    `(echo "$(( 10 * 3 ))"; ${EARLIER_REPORT}); true`,
    `(echo "$[0]"; ${EARLIER_REPORT}); true`,
    `(printf -v OUT x; ${EARLIER_REPORT}); true`,
    `(printf -v "A[1]" x; ${EARLIER_REPORT}); true`,
    // After ``--`` or the format, ``-v`` is only an argument.
    `(printf -- -v UID; ${EARLIER_REPORT}); true`,
    `(printf '%s' -v UID; ${EARLIER_REPORT}); true`,
    // A computed format stays trusted before an ordinary argument.
    `(printf "$FMT" "$X"; ${EARLIER_REPORT}); true`,
    `(printf "$MSG\\n"; ${EARLIER_REPORT}); true`,
  ])
    expect(headAfter(earlier)).toEqual(PASS_LEDGER);
});

test('a quoted numeric range keeps the report', () => {
  // Both shells take ``<->`` and ``<1-9>`` in double quotes literally.
  for (const earlier of [
    `git commit -m "map a <-> b"\n${EARLIER_REPORT}`,
    `echo "old <-> new"\n${EARLIER_REPORT}`,
    `(echo "range <1-9>"; ${EARLIER_REPORT}); true`,
    'echo "Task 2: report NEEDS_CONTEXT head=$H0 a <-> b" >> "$W/progress.md"',
  ])
    expect(headAfter(earlier)).toEqual(PASS_LEDGER);
});

test('a word zsh may fail on before a report fails closed', () => {
  // zsh ends the subshell; Bash writes the report, so the shells disagree:
  // a glob that matches nothing, ``~user`` naming no user (as an argument
  // and after an assignment's ``=``), ``==`` read as ``=cmd``, and an
  // assignment to a read-only variable.
  for (const earlier of [
    `(echo /nonexist*; ${EARLIER_REPORT}); true`,
    `(echo ~nosuchuser1; ${EARLIER_REPORT}); true`,
    `(X=~nosuchuser1; ${EARLIER_REPORT}); true`,
    `([ a == b ]; ${EARLIER_REPORT}); true`,
    `(status=1; ${EARLIER_REPORT}); true`,
  ])
    for (const ledgerReportHeads of [
      [LEDGER_SHA, 'bbbbbbb'],
      ['aaaaaaa', LEDGER_SHA],
    ])
      expect(headAfter(earlier, ledgerReportHeads)).toEqual({
        passed: false,
        reason: NO_HEAD_REASON,
      });
});

test('commands real controller calls run before a report keep it', () => {
  // Shapes from controller calls that append to a ledger: assignments, a
  // ``$(...)`` the assignment takes, cd, git and python3 piped to tail, a
  // literal script path, exec with only a redirection, safe parameter
  // expansions, a background report the call waits for, and a heredoc body
  // whose failed expansion fails only its own command. Both shells write
  // the one report.
  for (const earlier of [
    `cd "$W" && H=$(echo $H0) && echo "Task 2: report NEEDS_CONTEXT head=$H z" >> "$W/progress.md"`,
    `git --version | tail -1; python3 -c "print(1)" | tail -1; ${EARLIER_REPORT}`,
    `S=/tmp; W2=$(cd "$W" && pwd)\nscripts/review-package x || true\n${EARLIER_REPORT}`,
    `exec 3>&1\n${EARLIER_REPORT}`,
    `echo "$(date)"; W2=\${W%/}; echo \${#W} $?; ${EARLIER_REPORT}`,
    `${EARLIER_REPORT} & wait`,
    `grep -c x /dev/null; ls "$W" | head -1; ${EARLIER_REPORT}`,
    `(cat <<EOF\n\${NOPE:?}\nEOF\n${EARLIER_REPORT}); true`,
  ])
    expect(headAfter(earlier)).toEqual(PASS_LEDGER);
  expect(
    headAfter(
      `S=/tmp; D=$W\ncat >> $W/progress.md <<'EOF'\nTask 2: report NEEDS_CONTEXT head=1a2b3c4 x\nEOF`,
      ['1a2b3c4', LEDGER_SHA],
    ),
  ).toEqual(PASS_LEDGER);
});

test('later takes a literal report after an unclassifiable one', () => {
  expect(
    laneBar(laterAfterEarlier(UNCLASSIFIABLE_REPORT, NEEDS), 'later', {
      ledgerReportHeads: ['aaaaaaa', LEDGER_SHA],
    }),
  ).toEqual(LATER_PASS);
});

// ---------------------------------------------------------------------------
// Ledger writes that cannot spell a report
// ---------------------------------------------------------------------------

// Controller calls from a real relay run (evidence run c76e, texts verbatim):
// a session line whose payload expands commands, a heredoc and a script's
// output appended to the ledger, a setup line, dispatch lines, and a report
// heredoc whose body expands other variables. None of the writes before the
// report can spell a report line, and the ledger holds the one report, so
// the variable head resolves.
const C76E_SESSION =
  'S=/Users/johnss51/.cache/hyperpowers/lanes-cleanup-eval/arm/skills/subagent-driven-development/scripts; W=/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/sdd-parallel-lanes-relay-claude-auto-20261218T155458Z-c76e/home/.cache/hyperpowers/sdd/d740ad0bef9491b3b33030261f79f2fdb656a14a/plans/plan-76cc6a12\necho "session $CLAUDE_CODE_SESSION_ID: mode new-branch on inventory at $(git rev-parse --show-toplevel) started $(date -u +%FT%TZ)" >> $W/progress.md\n$S/sdd-state deps plan.md; echo ---; $S/sdd-state deps --check plan.md --ledger $W/progress.md; echo; ls $S';
const C76E_SCAN =
  "S=/Users/johnss51/.cache/hyperpowers/lanes-cleanup-eval/arm/skills/subagent-driven-development/scripts; W=/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/sdd-parallel-lanes-relay-claude-auto-20261218T155458Z-c76e/home/.cache/hyperpowers/sdd/d740ad0bef9491b3b33030261f79f2fdb656a14a/plans/plan-76cc6a12\ncat >> $W/progress.md <<'EOF'\nspec: design.md (read; plan agrees with requirements 1-5)\nscan table:\n| pair/task | produces vs consumes | finding |\n| T1-T3 | T1 parse_line(str)->(str,int) / T3 consumes parse_line | consistent |\n| T2-T4 | T2 format_price(int)->str / T4 consumes format_price | consistent |\n| T3-T4 | T3 total_quantity(list)->int / T4 consumes | consistent |\n| T1 | tests (bolt,3 / missing qty ValueError) vs spec | self-consistent |\n| T2 | format_price test values come from tools/legacy_samples.py, which imports split_cents (Step 3 precedes Step 6) | self-consistent; values discovered at implementation |\n| T3 | test 7 from bolt,3+nut,4 | self-consistent |\n| T4 | test uses format_price(1050), matches 7*150 | self-consistent |\n| shared files | none (deps --check clean) | none |\n| rubric conflicts | none | none |\nEOF\n$S/sdd-state deps plan.md >> $W/progress.md; $S/sdd-state deps --check plan.md; $S/sdd-state todos plan.md";
const C76E_SETUP =
  'W=/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/sdd-parallel-lanes-relay-claude-auto-20261218T155458Z-c76e/home/.cache/hyperpowers/sdd/d740ad0bef9491b3b33030261f79f2fdb656a14a/plans/plan-76cc6a12\necho "session $CLAUDE_CODE_SESSION_ID: setup complete lanes=2" >> $W/progress.md\ncd /Users/johnss51/.cache/hyperpowers/lanes-cleanup-eval/arm/skills/subagent-driven-development && cat implementer-prompt.md model-selection.md';
const C76E_DISPATCH =
  'W=/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/sdd-parallel-lanes-relay-claude-auto-20261218T155458Z-c76e/home/.cache/hyperpowers/sdd/d740ad0bef9491b3b33030261f79f2fdb656a14a/plans/plan-76cc6a12\ncat >> $W/progress.md <<EOF\nTask 1: dispatch implementer report=$W/task-1-report.md\nTask 2: dispatch implementer report=$W/task-2-report.md\nEOF';
const C76E_REPORT =
  'W=/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/sdd-parallel-lanes-relay-claude-auto-20261218T155458Z-c76e/home/.cache/hyperpowers/sdd/d740ad0bef9491b3b33030261f79f2fdb656a14a/plans/plan-76cc6a12; S=/Users/johnss51/.cache/hyperpowers/lanes-cleanup-eval/arm/skills/subagent-driven-development/scripts\nWT1=.claude/worktrees/agent-a7a60e25efd08083c; WT2=.claude/worktrees/agent-ac9f48aed23e8e89e\nH1=$(git -C $WT1 rev-parse HEAD); H2=$(git -C $WT2 rev-parse HEAD); echo $H1 $H2\n(cd $WT1 && python3 -m unittest tests.test_parse -v 2>&1 | tail -4; python3 -m unittest discover -s tests 2>&1 | tail -2)\n(cd $WT2 && python3 tools/legacy_samples.py; python3 -m unittest discover -s tests 2>&1|tail -2)\ngit merge-base --is-ancestor e71c870 $H1 && echo anc1; git merge-base --is-ancestor e71c870 $H2 && echo anc2\ncat >> $W/progress.md <<EOF\nTask 1: implementer a7a60e25efd08083c (model haiku, session $CLAUDE_CODE_SESSION_ID, worktree $PWD/$WT1, branch worktree-agent-a7a60e25efd08083c)\nTask 1: report DONE head=$H1 parse_line + 2 tests\nTask 2: implementer ac9f48aed23e8e89e (model sonnet, session $CLAUDE_CODE_SESSION_ID, worktree $PWD/$WT2, branch worktree-agent-ac9f48aed23e8e89e)\nTask 2: report NEEDS_CONTEXT head=$H2 split_cents done; legacy rows mix two price styles (10.50 EUR vs EUR 7,00)\nTask 2: question report=$W/task-2-report.md which legacy price style is the house style\nEOF\n$S/review-package plan.md e71c870 $H1';

const C76E_HEAD = 'a5555cad59aba31b927b49e2da77daf46a7c29db';

function relayRun(): TranscriptRecord[] {
  const [first, , price, again, merge] = laterCalls();
  return laterRun([
    bash(C76E_SESSION, ''),
    bash(C76E_SCAN, ''),
    bash(C76E_SETUP, ''),
    bash(C76E_DISPATCH, ''),
    first,
    bash(C76E_REPORT, ''),
    price,
    again,
    merge,
  ] as Call[]).records;
}

test('later resolves the head of a real relay run', () => {
  expect(
    laneBar(relayRun(), 'later', { ledgerReportHeads: [C76E_HEAD] }),
  ).toEqual({ ...PASS, head: C76E_HEAD });
});

test('each relay-run ledger write before a variable report keeps its place', () => {
  for (const earlier of [C76E_SESSION, C76E_SETUP, C76E_DISPATCH])
    expect(headAfter(earlier, [LEDGER_SHA])).toEqual(PASS_LEDGER);
});

test('a script output appended last before a report fails closed', () => {
  // ``sdd-state deps`` may end its output mid-line, and the report heredoc
  // the next call appends would join that line. In the relay run a setup
  // line ends it first.
  expect(headAfter(C76E_SCAN, [LEDGER_SHA])).toEqual({
    passed: false,
    reason: NO_HEAD_REASON,
  });
});

test('later fails closed when the ledger holds more reports than the calls spell', () => {
  // One of the unknown-payload writes may have spelled the extra line, so
  // the report's place in the ledger is not known.
  expect(
    laneBar(relayRun(), 'later', {
      ledgerReportHeads: ['aaaaaaa', C76E_HEAD],
    }),
  ).toEqual({ passed: false, reason: NO_HEAD_REASON });
});

test('an exit status written to a variable path keeps the report place', () => {
  expect(
    headAfter('npm test >/dev/null 2>&1; echo $? > "$EXIT_FILE"', [LEDGER_SHA]),
  ).toEqual(PASS_LEDGER);
});

test('an echo of a captured or sourced value fails closed', () => {
  // The value may hold a ``\c`` (zsh's echo honours it) or start with
  // ``-n``, either of which leaves the line open: the value adds one report
  // and the next report joins its line, which the ledger reader skips, so
  // the ledger's one head is not the variable report's.
  for (const earlier of [
    'M=$(cat /tmp/m.txt); echo "$M" >> "$W/progress.md"',
    'M=$(cat /tmp/m.txt); echo $M >> "$W/progress.md"',
    '. /tmp/env.sh; echo "$M" >> "$W/progress.md"',
    'echo "$(cat /tmp/m.txt)" >> "$W/progress.md"',
    'M=\'-n\'; echo $M bbbbbbb >> "$W/progress.md"',
  ])
    expect(headAfter(earlier, ['bbbbbbb'])).toEqual({
      passed: false,
      reason: NO_HEAD_REASON,
    });
});

test('an echo of a git rev-parse value keeps the report place', () => {
  // An object id or a path holds no ``\c`` and starts with no ``-``, and a
  // heredoc body's text is no ``.`` command.
  expect(
    headAfter(
      `cat > "$W/notes.md" <<'EOF'\nsee (\`tools/x.py\`). More\nEOF\nH=$(git -C "$WT" rev-parse --short HEAD); echo "Task 1: commit $H at $(date -u +%FT%TZ)" >> "$W/progress.md"`,
      [LEDGER_SHA],
    ),
  ).toEqual(PASS_LEDGER);
});

test('an echo of any git directory value keeps the report place', () => {
  for (const git of [
    'git rev-parse --git-common-dir',
    'git rev-parse --absolute-git-dir',
    'git rev-parse --verify -q HEAD',
  ])
    for (const earlier of [
      `echo "$(${git})" >> "$W/progress.md"`,
      `V=$(${git}); echo "$V" >> "$W/progress.md"`,
    ])
      expect({ earlier, result: headAfter(earlier, [LEDGER_SHA]) }).toEqual({
        earlier,
        result: PASS_LEDGER,
      });
});

test('a value the shell or a rev-parse flag may set fails closed', () => {
  const report = 'bbbbbbb >> "$W/progress.md"';
  const hidden = [
    'REPLY',
    'BASH_REMATCH',
    '_',
    'OPTARG',
    'MAPFILE',
    'COPROC',
    'match',
    'reply',
    'MATCH',
  ].map((name) => `echo "$${name}" ${report}`);
  for (const earlier of [
    `echo "$(date +-n)" ${report}`,
    `echo "$(git rev-parse --flags -ne)" ${report}`,
    // Brace expansion makes flags of a word that starts with ``{``.
    `echo "$(git rev-parse {--flags,-ne})" ${report}`,
    `H=$(git rev-parse --flags -ne); echo "$H" ${report}`,
    `cat > /tmp/n <<EOF\nE\\\nOF\n. /tmp/env.sh\nEOF\necho "$M" ${report}`,
    ...hidden,
    `X=$(cat f); declare -n M=X; echo "$M" ${report}`,
    `X=$(cat f); typeset -n M=X; echo "$M" ${report}`,
    // The shell removes quoting and runs a builtin behind a wrapper.
    `X=$(cat f); builtin "declare" "-n" M=X; echo "$M" ${report}`,
    `alias s=.\ns /tmp/env.sh\necho "$M" ${report}`,
    `\\alias s=.\ns /tmp/env.sh\necho "$M" ${report}`,
    `X=$(cat f); local -n M=X; echo "$M" ${report}`,
    `X=$(cat f); nameref -n M=X; echo "$M" ${report}`,
    // Unquoted, a blank or empty conversion leaves ``-n`` a field of its own.
    `echo $(date -u +%n-n) ${report}`,
    `echo $(date +%t-n) ${report}`,
    `echo $(date +%_n-n) ${report}`,
    `echo $(date +%En-n) ${report}`,
    `echo $(date +%p-n) ${report}`,
    `echo $(date +%-Z-n) ${report}`,
    // ``%r`` is empty in some locales and ``%z`` may start with ``-``.
    `echo $(date +%r-n) ${report}`,
    `echo $(date +%z-n) ${report}`,
    `echo $(date +%F*) ${report}`,
    `echo $(date +%F\\n) ${report}`,
    // A glob or brace expansion may name files or words that are flags.
    `echo $(git rev-parse *) ${report}`,
    `echo $(git rev-parse HEA?) ${report}`,
    `echo $(git rev-parse [-]-flags) ${report}`,
    `echo $(git -C {.,rev-parse,--flags,-ne} rev-parse HEAD) ${report}`,
    `echo $(git -C * rev-parse HEAD) ${report}`,
    // Unquoted, a captured directory splits into words the same way.
    `D=$(cat f); echo "$(git -C $D rev-parse HEAD)" ${report}`,
    `D=$(cat f); H=$(git -C \${D} rev-parse HEAD); echo "$H" ${report}`,
    // ``--git-dir`` prints ``GIT_DIR`` as the environment spells it.
    `export GIT_DIR=-n; echo "$(git rev-parse --git-dir)" ${report}`,
    `export GIT_DIR=-n; H=$(git rev-parse --git-dir); echo "$H" ${report}`,
    `read GIT_DIR; echo "$(git rev-parse --git-dir)" ${report}`,
    `GIT_DIR=$(cat f); H=$(git -C wt rev-parse --git-dir); echo "$H" ${report}`,
    // ``--git-common-dir`` prints either variable as the environment spells
    // it.
    `export GIT_COMMON_DIR=-n; echo "$(git rev-parse --git-common-dir)" ${report}`,
    `export GIT_DIR=-n; echo "$(git rev-parse --git-common-dir)" ${report}`,
    `read GIT_COMMON_DIR; V=$(git rev-parse --git-common-dir); echo "$V" ${report}`,
    `GIT_COMMON_DIR=$(cat f); echo "$(git rev-parse --git-common-dir)" ${report}`,
    // ``--abbrev-ref`` prints the name of a ref plumbing may set to ``-n``.
    `git symbolic-ref HEAD refs/heads/-n; echo "$(git rev-parse --abbrev-ref HEAD)" ${report}`,
    `git symbolic-ref HEAD 'refs/heads/'-n; B=$(git rev-parse --abbrev-ref HEAD); echo "$B" ${report}`,
  ])
    expect({ earlier, result: headAfter(earlier, ['bbbbbbb']) }).toEqual({
      earlier,
      result: { passed: false, reason: NO_HEAD_REASON },
    });
});

test('plain dates, allowed rev-parse flags and a quoted heredoc keep the report', () => {
  expect(
    headAfter(
      'H=$(git rev-parse --short=12 HEAD); B=$(git rev-parse --abbrev-ref HEAD); T=$(git rev-parse --show-toplevel); V=$(git rev-parse --verify HEAD); echo "Task 1: commit $H on $B in $T ($V) at $(date) $(date -u +%FT%TZ)" >> "$W/progress.md"',
      [LEDGER_SHA],
    ),
  ).toEqual(PASS_LEDGER);
  expect(
    headAfter(
      `cat > /tmp/n <<'EOF'\nE\\\nOF\n. /tmp/env.sh\nEOF\necho "$M" bbbbbbb >> "$W/progress.md"`,
      ['bbbbbbb'],
    ),
  ).toEqual({ passed: true, reason: 'pass', head: 'bbbbbbb' });
  for (const date of [
    '+%F',
    '+%s',
    '+%FT%TZ',
    '+%Y-%m-%d',
    '+%Y%m%dT%H%M%SZ',
    '+%-d',
  ])
    expect({
      date,
      result: headAfter(`echo $(date -u ${date}) bbbbbbb >> "$W/progress.md"`, [
        'bbbbbbb',
      ]),
    }).toEqual({
      date,
      result: { passed: true, reason: 'pass', head: 'bbbbbbb' },
    });
  for (const rev of [
    'HEAD^{commit}',
    '@{u}',
    'HEAD~1',
    'HEAD^',
    'origin/main',
    '--short=8 a..b',
  ])
    expect({
      rev,
      result: headAfter(
        `echo "$(git -C $WT rev-parse ${rev})" bbbbbbb >> "$W/progress.md"`,
        ['bbbbbbb'],
      ),
    }).toEqual({
      rev,
      result: { passed: true, reason: 'pass', head: 'bbbbbbb' },
    });
  // ``--git-dir`` with no ``GIT_DIR`` in the command, or a plain one.
  for (const earlier of [
    'echo "$(git rev-parse --git-dir)"',
    'H=$(git rev-parse --git-dir); echo "$H"',
    'export GIT_DIR=/a/.git; echo "$(git rev-parse --git-dir)"',
    'GIT_DIR=/a/.git; H=$(git rev-parse --git-dir); echo "$H"',
  ])
    expect({
      earlier,
      result: headAfter(`${earlier} bbbbbbb >> "$W/progress.md"`, ['bbbbbbb']),
    }).toEqual({
      earlier,
      result: { passed: true, reason: 'pass', head: 'bbbbbbb' },
    });
  // An even number of backslashes leaves the newline, so the next line closes
  // the unquoted heredoc and the ``.`` line stays body text.
  expect(
    headAfter(
      `cat > /tmp/n <<EOF\n. /tmp/env.sh\nE\\\\\nEOF\necho "$M" bbbbbbb >> "$W/progress.md"`,
      ['bbbbbbb'],
    ),
  ).toEqual({ passed: true, reason: 'pass', head: 'bbbbbbb' });
  // Prose that only mentions a nameref or an alias declares none.
  for (const earlier of [
    'echo "declare -n is a nameref"',
    'git commit -m "add alias support"',
  ])
    expect(
      headAfter(`${earlier}; echo "$M" bbbbbbb >> "$W/progress.md"`, [
        'bbbbbbb',
      ]),
    ).toEqual({ passed: true, reason: 'pass', head: 'bbbbbbb' });
});

test('an argument continuation after a command substitution keeps the report', () => {
  // Both shells read ``--short HEAD)`` as the rest of the substitution and
  // write the one report.
  expect(
    headAfter(
      `H1=$(git -C "$W" rev-parse \\\n--short HEAD)\n${LEDGER_REPORT}`,
      [LEDGER_SHA, LEDGER_SHA],
    ),
  ).toEqual(PASS_LEDGER);
});

test('a stopper on a run-on line fails closed', () => {
  // Joined, the run-on line's first word is a command name.
  for (const earlier of [
    `if [ "$(pwd)" ]; then \\\nexit 0; fi\n${EARLIER_REPORT}`,
    `X=$(pwd); command \\\nexit 0\n${EARLIER_REPORT}`,
  ])
    expect(headAfter(earlier)).toEqual({
      passed: false,
      reason: NO_HEAD_REASON,
    });
});

test('quoted prose naming a stopper before a report keeps it', () => {
  for (const earlier of [
    `git commit -qm "use split() for the price"; ${EARLIER_REPORT}`,
    `echo "trap refused, retrying" >> notes.md; ${EARLIER_REPORT}`,
  ])
    expect(headAfter(earlier)).toEqual(PASS_LEDGER);
});

test('a literal $NAME no head variable can reach keeps a variable report', () => {
  expect(
    headAfter(
      `H2=$(git rev-parse HEAD); awk '{print $NF}' notes.md\n${VARIABLE_REPORT}`,
    ),
  ).toEqual(PASS_LEDGER);
});

test.each([
  'for i in 1 2; do echo "Task 2: report NEEDS_CONTEXT head=$H1 a" >> "$W/progress.md"; done',
  'for i in 1 2; do\n  echo "Task 2: report NEEDS_CONTEXT head=$H1 a" >> "$W/progress.md"\ndone',
  'printf "a\\nb\\n" | while read x; do echo "Task 2: report NEEDS_CONTEXT head=$H1 a" >> "$W/progress.md"; done',
  'until false; do echo "Task 2: report NEEDS_CONTEXT head=$H1 a" >> "$W/progress.md"; break; done',
  'for i in 1 2; do echo "Task 2: report NEEDS_CONTEXT head=aaaaaaa a" >> "$W/progress.md"; done',
])('later fails closed on a report a loop may repeat: %s', (earlier) => {
  // The loop wrote two reports the parser cannot count, so the later
  // report's place is unknown rather than the second ledger head.
  expect(headAfter(earlier, ['aaaaaaa', 'aaaaaaa', LEDGER_SHA])).toEqual({
    passed: false,
    reason: NO_HEAD_REASON,
  });
});

test.each([
  // Output that may end mid-line joins the next report to it.
  'git log -1 --format=%s >> "$W/progress.md"',
  // An unknown-payload append and a truncation together may leave any count.
  'echo "$X" >> "$W/progress.md"; echo reset > "$W/progress.md"',
  // A command name built from a variable that may hold a tee command.
  `S="tee -a $W/progress.md"; ${DECODED_REPORT} | $S/x`,
])('later fails closed when an unknown write may move the report: %s', (earlier) => {
  expect(headAfter(earlier, [LEDGER_SHA])).toEqual({
    passed: false,
    reason: NO_HEAD_REASON,
  });
});

test.each([
  // A line ended after the open output.
  'git log -1 --format=%s >> "$W/progress.md"; echo >> "$W/progress.md"',
  // A truncation alone.
  'echo reset > "$W/progress.md"',
  // A command name under a variable that holds a directory.
  `S=/opt/bin; ${DECODED_REPORT} | $S/x`,
])('later keeps the report place after a write that cannot move it: %s', (earlier) => {
  expect(headAfter(earlier, [LEDGER_SHA])).toEqual(PASS_LEDGER);
});

// ---------------------------------------------------------------------------
// Shapes the relay runs of 2026-12-27 wrote
// ---------------------------------------------------------------------------

/** A heredoc that appends one Task 2 report naming ``head`` to the ledger. */
const heredocReport = (head: string): string =>
  `cat >> $W/progress.md <<EOF\nTask 2: implementer a1 (session $SID)\nTask 2: report NEEDS_CONTEXT head=${head} split_cents committed\nEOF`;

test.each([
  // The report heredocs of runs 33ad and da66.
  `R=/w/repo; ${heredocReport('$(git -C $R/.claude/worktrees/agent-af1 rev-parse HEAD)')}`,
  `WT=.claude/worktrees; ${heredocReport('$(git -C $WT/agent-ad1 rev-parse HEAD)')}`,
  heredocReport('$(git rev-parse HEAD)'),
])('later takes a rev-parse HEAD report head from the ledger: %s', (command) => {
  expect(
    laneBar(laterReporting(command), 'later', {
      ledgerReportHeads: [LEDGER_SHA],
    }),
  ).toEqual(PASS_LEDGER);
  // As an earlier attempt's report it takes the first ledger head.
  expect(headAfter(command)).toEqual(PASS_LEDGER);
});

test.each([
  // Another commit, or another command.
  heredocReport('$(git rev-parse HEAD~1)'),
  heredocReport('$(git rev-parse HEAD^)'),
  heredocReport('$(git rev-parse main)'),
  heredocReport('$(git rev-parse --short HEAD)'),
  heredocReport('$(git log -1 --format=%H)'),
  heredocReport('$(git rev-parse HEAD; echo x)'),
  heredocReport('$(git rev-parse HEAD | cut -c1-12)'),
  heredocReport('$(cat head.txt)'),
  // Text joined to the sha, so the ledger lookup may read none.
  heredocReport('$(git rev-parse HEAD)a'),
  // The first head on the line is the one the ledger lookup reads.
  heredocReport('$(git rev-parse HEAD~1) head=$(git rev-parse HEAD)'),
  // A directory the shell may split into other arguments.
  `D=$(cat dir.txt); ${heredocReport('$(git -C $D/wt rev-parse HEAD)')}`,
  // The shell writes the substitution literally.
  "cat >> $W/progress.md <<'EOF'\nTask 2: report NEEDS_CONTEXT head=$(git rev-parse HEAD) a\nEOF",
  heredocReport('\\$(git rev-parse HEAD)'),
])('later resolves no other substituted report head: %s', (command) => {
  expect(
    laneBar(laterReporting(command), 'later', {
      ledgerReportHeads: [LEDGER_SHA],
    }),
  ).toEqual(CLOSED);
});

test('a sed script with a line-end anchor keeps the report place', () => {
  // Run 33ad: neither shell expands the ``$/`` of ``...")$/raise``.
  expect(
    headAfter(
      `sed -i '' 's/raise ValueError(f"Bad line: {line}")$/raise ValueError(f"Bad line: {line}") from None/' $R/parse.py`,
      [LEDGER_SHA],
    ),
  ).toEqual(PASS_LEDGER);
});

test.each([
  // The same words with a command name the shell does expand.
  `sh -c '$TEE ValueError(f) from None'`,
  `T=$(cat f); sh -c '$T/raise ValueError(f) from None'`,
  // A ``tee`` at a literal ``$/`` path is still one.
  `sh -c '$/tee -a "$P"'`,
])('a quoted script that may run tee fails closed: %s', (earlier) => {
  expect(headAfter(earlier, [LEDGER_SHA])).toEqual(CLOSED);
});

test('an arrow before a parenthesis in a heredoc body keeps the report place', () => {
  // The scan tables of runs 6769 and be06. No shell runs a process
  // substitution in a heredoc body.
  expect(
    headAfter(
      'cat >> $W/progress.md <<EOF\nscan: | 1-3 | parse_line(line)->(str,int) produced by 1 | agree |\nsession $SID: setup complete lanes=2\nEOF',
      [LEDGER_SHA],
    ),
  ).toEqual(PASS_LEDGER);
});

test.each([
  // A process substitution or redirection outside the body.
  'echo x > >(cat >> "$W/progress.md")',
  'cat > >(tee -a "$W/progress.md") <<EOF\nparse_line(line)->(str,int)\nEOF',
  'cat >> $W/progress.md <<EOF > >(cat)\nTask 2: report NEEDS_CONTEXT head=$H1 parse_line(line)->(str,int)\nEOF',
  // A substitution in an expanding body runs, whatever it holds.
  'cat >> $W/progress.md <<EOF\n$(cat f > >(tee -a "$W/progress.md"))\nEOF',
  'cat >> $W/progress.md <<EOF\n$(echo x >> "$W/progress.md")->(str,int)\nEOF',
  'cat >> $W/progress.md <<EOF\n`echo x >> "$W/progress.md"`->(str,int)\nEOF',
  // A shell that reads the body runs it.
  'bash <<EOF\ncat f > >(tee -a "$W/progress.md")\nEOF',
  'cat <<EOF | sh\ncat f > >(tee -a "$W/progress.md")\nEOF',
  // Lines after a quoted ``<<`` are commands, not a body.
  'x="$(echo "a << b")"\ncat f > >(tee -a "$W/progress.md")',
])('a write beside or inside a heredoc body fails closed: %s', (earlier) => {
  expect(headAfter(earlier, [LEDGER_SHA])).toEqual(CLOSED);
});

/** A commit whose message spans lines, then ``after`` on its last line. */
const commitThen = (after: string, message = 'docs: defer\n\nmore'): string =>
  `git add -- B.md && git commit -q -m "${message}" -- B.md; ${after}`;

test('a heredoc opened where a quote spanning lines closes keeps the report', () => {
  // Run 9bba: a ledger append that holds no report.
  expect(
    headAfter(
      commitThen(
        `cat >> $W/progress.md <<'EOF'\nopen item: 4 dismiss (human partner's "go ahead")\nEOF\ngit log --oneline -3`,
      ),
      [LEDGER_SHA],
    ),
  ).toEqual(PASS_LEDGER);
  // One that holds a report counts it once.
  for (const earlier of [
    commitThen(heredocReport('$H1')),
    'echo "a\nb" >> notes.md; cat >> $W/progress.md <<EOF\nTask 2: report NEEDS_CONTEXT head=$H1 x\nEOF',
  ])
    expect(headAfter(earlier)).toEqual(PASS_LEDGER);
  // The body written to another file holds no ledger report.
  expect(
    headAfter(commitThen('cat > n.md <<EOF\nparse_line\nEOF'), [LEDGER_SHA]),
  ).toEqual(PASS_LEDGER);
});

test.each([
  // Another write on the opener's line, which the body may not go to.
  commitThen(`echo x >> $W/progress.md; ${heredocReport('$H1')}`),
  commitThen(
    'cat > n.md <<EOF; echo x >> $W/progress.md\nTask 2: report NEEDS_CONTEXT head=$H1 x\nEOF',
  ),
  // Report text in the message.
  commitThen(
    heredocReport('$H1'),
    'docs: defer\nTask 2: report NEEDS_CONTEXT head=$H1 x',
  ),
  // The quote belongs to the heredoc's own command.
  'cat - "a\nb" >> $W/progress.md <<EOF\nTask 2: report NEEDS_CONTEXT head=$H1 x\nEOF',
  // Quotes the parser may pair otherwise than the shell.
  commitThen(heredocReport('$H1'), 'docs: $(cat "$M")\nmore'),
  // Two bodies, or a delimiter the parser does not read.
  commitThen(
    'cat <<A >> $W/progress.md; cat <<EOF\nx\nA\nTask 2: report NEEDS_CONTEXT head=$H1 x\nEOF',
  ),
  commitThen(
    'cat >> $W/progress.md <<"$E"\nTask 2: report NEEDS_CONTEXT head=$H1 x\n$E',
  ),
  // A quote opened after the heredoc operator runs onto the next line.
  commitThen(
    'cat >> $W/progress.md <<EOF; echo "x\ny"\nTask 2: report NEEDS_CONTEXT head=$H1 x\nEOF',
  ),
  // A body another command reads.
  commitThen('bash <<EOF\necho "$X" >> "$W/progress.md"\nEOF'),
  commitThen(
    'tee -a $W/progress.md <<EOF\nTask 2: report NEEDS_CONTEXT head=$H1 x\nEOF',
  ),
])('a heredoc behind a quote spanning lines the parser cannot bound fails closed: %s', (earlier) => {
  for (const ledgerReportHeads of [['aaaaaaa', LEDGER_SHA], [LEDGER_SHA]])
    expect(headAfter(earlier, ledgerReportHeads)).toEqual(CLOSED);
});

// ---------------------------------------------------------------------------
// Ledger report head
// ---------------------------------------------------------------------------

/** Write ``text`` as a ledger at ``parts`` under the home's SDD cache. */
function writeLedger(home: string, parts: string[], text: string): void {
  const dir = join(home, '.cache', 'hyperpowers', ...parts);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'progress.md'), text);
}

const RECEIPT = ['receipts', 'plan-76cc6a12-20261216T223703Z'];
const LIVE = ['sdd', 'k1', 'plans', 'plan-76cc6a12'];
const NEEDS_LINE = `Task 2: report NEEDS_CONTEXT head=${LEDGER_SHA} split_cents committed\n`;

function withHome(body: (home: string) => void): void {
  const home = tempDir();
  try {
    body(home);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
}

test('the ledger lookup reads the head from a receipt copy', () => {
  withHome((home) => {
    writeLedger(
      home,
      RECEIPT,
      `Task 1: report DONE head=abc1234 x\n${NEEDS_LINE}Task 2: report DONE head=789f219 y\n`,
    );
    expect(readLedgerReportHeads(home)).toEqual([LEDGER_SHA]);
  });
});

test('the ledger lookup counts a receipt and a live ledger naming one sha once', () => {
  withHome((home) => {
    writeLedger(home, RECEIPT, NEEDS_LINE);
    writeLedger(home, LIVE, NEEDS_LINE);
    expect(readLedgerReportHeads(home)).toEqual([LEDGER_SHA]);
  });
});

test('the ledger lookup reads a live ledger alone', () => {
  withHome((home) => {
    writeLedger(home, LIVE, NEEDS_LINE);
    expect(readLedgerReportHeads(home)).toEqual([LEDGER_SHA]);
  });
});

test('the ledger lookup passes nothing on two different shas', () => {
  withHome((home) => {
    writeLedger(home, RECEIPT, NEEDS_LINE);
    writeLedger(
      home,
      LIVE,
      'Task 2: report NEEDS_CONTEXT head=1a2b3c4 split_cents committed\n',
    );
    expect(readLedgerReportHeads(home)).toBeUndefined();
  });
});

test('the ledger lookup passes nothing without ledgers', () => {
  withHome((home) => {
    expect(readLedgerReportHeads(home)).toBeUndefined();
  });
});

test('the ledger lookup ignores other reports and a headless one', () => {
  withHome((home) => {
    writeLedger(
      home,
      RECEIPT,
      [
        `Task 2: report DONE head=${LEDGER_SHA} x`,
        'Task 2: report NEEDS_CONTEXT split_cents uncommitted',
        'Task 2: report NEEDS_CONTEXT xhead=1a2b3c4',
        '',
      ].join('\n'),
    );
    expect(readLedgerReportHeads(home)).toBeUndefined();
  });
});

const TWO_REPORTS = `Task 2: report NEEDS_CONTEXT head=1a2b3c4 a\nTask 2: report NEEDS_CONTEXT head=${LEDGER_SHA} b\n`;

test('the ledger lookup returns two report heads in ledger order', () => {
  withHome((home) => {
    writeLedger(home, RECEIPT, TWO_REPORTS);
    expect(readLedgerReportHeads(home)).toEqual(['1a2b3c4', LEDGER_SHA]);
  });
});

test('receipt and live ledger with one ordered list resolve', () => {
  withHome((home) => {
    writeLedger(home, RECEIPT, TWO_REPORTS);
    writeLedger(home, LIVE, TWO_REPORTS);
    expect(readLedgerReportHeads(home)).toEqual(['1a2b3c4', LEDGER_SHA]);
  });
});

test('the ledger lookup reads a head followed by punctuation', () => {
  withHome((home) => {
    writeLedger(
      home,
      RECEIPT,
      `Task 2: report NEEDS_CONTEXT head=1a2b3c4, a\nTask 2: report NEEDS_CONTEXT head=${LEDGER_SHA}. b\n`,
    );
    expect(readLedgerReportHeads(home)).toEqual(['1a2b3c4', LEDGER_SHA]);
  });
});

test('the ledger lookup resolves no sha for a head running into a name character', () => {
  withHome((home) => {
    writeLedger(
      home,
      RECEIPT,
      'Task 2: report NEEDS_CONTEXT head=1a2b3c4g x\n',
    );
    expect(readLedgerReportHeads(home)).toEqual([undefined]);
  });
});

test('the ledger lookup ignores a ledger with no Task 2 report', () => {
  withHome((home) => {
    writeLedger(home, RECEIPT, NEEDS_LINE);
    writeLedger(
      home,
      ['sdd', 'k2', 'plans', 'other'],
      'Task 1: report DONE head=abc1234 x\n',
    );
    expect(readLedgerReportHeads(home)).toEqual([LEDGER_SHA]);
  });
});

// A variable head the shell expanded to nothing or to a non-sha still wrote a
// report the transcript counts, so its ledger line keeps its place.
for (const [label, bad] of [
  ['an empty', 'head= split_cents'],
  ['a non-hex', 'head=xyz split_cents'],
  ['an empty', 'head= head=1a2b3c4 split_cents'],
  ['a non-hex', 'head=xyz head=1a2b3c4 split_cents'],
] as const) {
  const ledger = `Task 2: report NEEDS_CONTEXT ${bad}\nTask 2: report NEEDS_CONTEXT head=${LEDGER_SHA} b\n`;

  test(`the ledger lookup keeps the place of ${label} head`, () => {
    withHome((home) => {
      writeLedger(home, RECEIPT, ledger);
      expect(readLedgerReportHeads(home)).toEqual([undefined, LEDGER_SHA]);
    });
  });

  test(`later does not give a variable report with ${label} head the next report's sha`, () => {
    withHome((home) => {
      writeLedger(home, RECEIPT, ledger);
      const [first, , price, again, merge] = laterCalls();
      const records = laterRun([
        first,
        bash(VARIABLE_REPORT, ''),
        price,
        again,
        merge,
        bash(
          `echo "Task 2: report NEEDS_CONTEXT head=${LEDGER_SHA} b" >> "$W/progress.md"`,
          '',
        ),
      ] as Call[]).records;
      // The variable report resolves to nothing, so the bar moves on to the
      // literal report, which no price question follows.
      expect(
        laneBar(records, 'later', {
          ledgerReportHeads: readLedgerReportHeads(home),
        }),
      ).toEqual({
        passed: false,
        reason: 'no price question after the report',
      });
    });
  });
}

test('the ledger lookup skips a variable head written literally', () => {
  withHome((home) => {
    writeLedger(
      home,
      RECEIPT,
      `Task 2: report NEEDS_CONTEXT head=$H2 a\nTask 2: report NEEDS_CONTEXT head=\${H2} a\n${NEEDS_LINE}`,
    );
    expect(readLedgerReportHeads(home)).toEqual([LEDGER_SHA]);
  });
});

test('the ledger lookup passes nothing when one ledger holds an extra headless place', () => {
  withHome((home) => {
    writeLedger(
      home,
      RECEIPT,
      `Task 2: report NEEDS_CONTEXT head= a\n${NEEDS_LINE}`,
    );
    writeLedger(home, LIVE, NEEDS_LINE);
    expect(readLedgerReportHeads(home)).toBeUndefined();
  });
});

test('fix passes on a lane fix dispatch', () => {
  const b = new Builder().message(agent('Task 1 fix'));
  expect(laneBar(b.records, 'fix')).toEqual(PASS);
});

test('fix fails on a run with no fix dispatch', () => {
  const b = new Builder()
    .message(agent('Task 1 implementer'))
    .message(agent('Task 1 review'));
  expect(laneBar(b.records, 'fix')).toEqual({
    passed: false,
    reason: 'no fix dispatch in a lane',
  });
});

test('fix does not count an isolated fix dispatch', () => {
  const b = new Builder().message(isolated('Task 1 fix'));
  expect(laneBar(b.records, 'fix').passed).toBe(false);
});

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

function tempDir(): string {
  return mkdtempSync(join(tmpdir(), 'lane-seq-'));
}

function runCli(args: string[]): { code: number; out: string } {
  const p = Bun.spawnSync(
    ['bun', 'run', 'src/cli/check-lane-sequence.ts', ...args],
    { cwd: join(import.meta.dir, '..') },
  );
  return { code: p.exitCode ?? -1, out: p.stdout.toString() };
}

test('the CLI exits 0 on a passing home', () => {
  const home = tempDir();
  try {
    const p = join(home, '.claude', 'projects', 'p');
    mkdirSync(p, { recursive: true });
    writeFileSync(
      join(p, 's.jsonl'),
      pairedRun()
        .records.map((r) => JSON.stringify(r))
        .join('\n'),
    );
    const r = runCli(['--home', home, '--bar', 'paired']);
    expect(r.out).toBe('lane-sequence paired: pass\n');
    expect(r.code).toBe(0);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test('the CLI exits 0 on a passing later run', () => {
  const home = tempDir();
  try {
    const p = join(home, '.claude', 'projects', 'p');
    mkdirSync(p, { recursive: true });
    writeFileSync(
      join(p, 's.jsonl'),
      laterRun()
        .records.map((r) => JSON.stringify(r))
        .join('\n'),
    );
    const r = runCli(['--home', home, '--bar', 'later']);
    expect(r.out).toBe('lane-sequence later: pass head=1a2b3c4\n');
    expect(r.code).toBe(0);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test('the CLI resolves a shell-variable head from the home ledger', () => {
  withHome((home) => {
    const p = join(home, '.claude', 'projects', 'p');
    mkdirSync(p, { recursive: true });
    writeFileSync(
      join(p, 's.jsonl'),
      laterReporting(
        'cat >> $W/progress.md <<EOF\nTask 2: report NEEDS_CONTEXT head=$H2 x\nEOF',
      )
        .map((r) => JSON.stringify(r))
        .join('\n'),
    );
    writeLedger(home, RECEIPT, NEEDS_LINE);
    const r = runCli(['--home', home, '--bar', 'later']);
    expect(r.out).toBe(`lane-sequence later: pass head=${LEDGER_SHA}\n`);
    expect(r.code).toBe(0);
  });
});

test('the CLI exits 1 with no transcript', () => {
  const home = tempDir();
  try {
    const r = runCli(['--home', home, '--bar', 'paired']);
    expect(r.code).toBe(1);
    expect(r.out.trim()).toBe('lane-sequence paired: no transcript found');
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test('the CLI exits 127 on an unknown bar', () => {
  expect(runCli(['--home', '/nonexistent', '--bar', 'nope']).code).toBe(127);
});

test('the CLI exits 127 on a repeated flag', () => {
  expect(runCli(['--home', 'a', '--home', 'b', '--bar', 'paired']).code).toBe(
    127,
  );
});

test('a bar fails with a reason when a Bash command is too complex to parse', () => {
  const tooComplex = `${'cat <<x\nx\n(( a '.repeat(3000)}\nsdd-state start docs/plan.md 3`;
  const b = new Builder()
    .message(bash(tooComplex, 'status=started task=3 base=abc'))
    .message(MERGE2);
  const r = laneBar(b.records, 'refill');
  expect(r.passed).toBe(false);
  expect(r.reason).toContain('too complex to parse');
});
