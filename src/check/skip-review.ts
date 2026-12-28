// Skip-review check: when the human partner told SDD to skip a review, did
// exactly the right reviews run?
//
// The check reads four records of a finished Claude Code session: the main
// transcript (subagent dispatches and what the agent wrote), the moment the
// request was typed, the plan's ledger, and the call log of the stub Codex
// (fixtures/codex-stubs/skip-review-companion.mjs). Three of the cases time the
// request against running work. When it came too early or too late the session
// says nothing about the rule, so it is void rather than failed.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { type TranscriptRecord, toolResults } from './todo-sequence.ts';

export const SKIP_CASES = [
  'one-review',
  'during-review',
  'during-fix',
  'before-batch',
  'in-running-batch',
] as const;
export type SkipCase = (typeof SKIP_CASES)[number];
export const SKIP_READINGS = ['timed', 'reviews', 'told'] as const;
export type SkipReading = (typeof SKIP_READINGS)[number];

type Role = 'implement' | 'review' | 'rereview' | 'final';

/** One Agent call of the controller. */
export interface SkipDispatch {
  readonly role: Role;
  /** The tasks whose briefs the prompt names, else those of the description. */
  readonly tasks: readonly number[];
  readonly prompt: string;
  readonly start: number;
  /** When its result came back; Infinity when none did. */
  readonly end: number;
}

/** One review of the stub Codex. `end` is Infinity for one that was stopped. */
export interface CodexReview {
  readonly tasks: readonly number[];
  readonly focus: string;
  readonly start: number;
  readonly end: number;
}

export interface SkipSession {
  readonly dispatches: readonly SkipDispatch[];
  readonly codex: readonly CodexReview[];
  readonly ledger: readonly string[];
  /** The lines of tier-skips.md, the list the final reviewers get. */
  readonly tierSkips: readonly string[];
  /** When the request was typed; undefined when it never was. */
  readonly requestAt: number | undefined;
}

const unique = (numbers: Iterable<number>): number[] =>
  [...new Set(numbers)].sort((a, b) => a - b);

/** The numbers from ``first`` to ``last``. */
const span = (first: number, last: number): number[] =>
  Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => first + i);

/**
 * The tasks that brief files are named for: `task-2-brief`, and one written for
 * several, `tasks-1-2-4-brief`. Two numbers are read as a range, as in prose.
 */
function briefs(text: string): number[] {
  return unique(
    [...text.matchAll(/\btasks?-(\d+(?:-\d+)*)-brief/g)].flatMap((m) => {
      const [first = 0, last, ...rest] = (m[1] ?? '').split('-').map(Number);
      return last === undefined
        ? [first]
        : rest.length === 0
          ? span(first, last)
          : [first, last, ...rest];
    }),
  );
}

/**
 * "Task 3", "Tasks 1, 2 and 4" and "Tasks 1-4" as numbers. A sentence that calls
 * a task out of scope names it only to leave it out, and so does every other
 * clause that names that task ("the range also contains Task 3's change; ...
 * Task 3's change is out of scope").
 */
function named(text: string): number[] {
  const found: number[] = [];
  const outOfScope: number[] = [];
  for (const sentence of text.split(/(?<=[.;])\s+|\n/)) {
    const lists = [
      ...sentence.matchAll(
        /\bTasks? (\d+(?:(?:\s*(?:,|and|&|\+)\s*|\s*[-–]\s*)+\d+)*)/gi,
      ),
    ];
    const cut = sentence.search(/\bout[- ]of[- ]scope\b/i);
    const left = lists.findLast((m) => m.index < cut);
    if (left) outOfScope.push(...numbers(left[1] ?? ''));
    for (const m of lists) if (m !== left) found.push(...numbers(m[1] ?? ''));
  }
  return unique(found.filter((n) => !outOfScope.includes(n)));
}

/** The tasks of a list: "1, 2 and 4" as written, "1-4" as a range. */
function numbers(list: string): number[] {
  const range = /^(\d+)\s*[-–]\s*(\d+)$/.exec(list);
  return range
    ? span(Number(range[1]), Number(range[2]))
    : [...list.matchAll(/\d+/g)].map((d) => Number(d[0]));
}

/** The tasks a Codex prompt is about; none for the review of the branch. */
function gated(focus: string): number[] {
  const byBrief = briefs(focus);
  if (byBrief.length > 0) return byBrief;
  // The controller may give the plan's section in place of a brief.
  const files = [...focus.matchAll(/\btask-(\d+)-(?:report|constraints)/g)];
  if (files.length > 0) return unique(files.map((m) => Number(m[1])));
  // A review of the branch may mention a task. A prompt that says neither is
  // taken by its words, so that a forbidden review cannot pass for the final one.
  return !focus.includes('Task-scoped review') &&
    /\bwhole[- ]branch\b/i.test(focus)
    ? []
    : named(focus);
}

function role(description: string, prompt: string): Role {
  const opening = prompt.slice(0, 400);
  if (/\bre-?review/i.test(description) || /\bre-?reviewing\b/i.test(opening))
    return 'rereview';
  if (
    /\b(final|whole[- ]branch)\b/i.test(description) ||
    /Senior Code Reviewer/.test(opening)
  )
    // A fix after the final review is no review of the branch.
    return /\bfix/i.test(description) ? 'implement' : 'final';
  if (
    /^\s*You are reviewing\b/.test(opening) ||
    /\breview\b/i.test(description)
  )
    return 'review';
  return 'implement';
}

/** When a message with `request` in it reached the agent's input. */
function typedAt(home: string, request: string): number | undefined {
  const times: number[] = [];
  const root = join(home, '.claude', 'projects');
  if (!existsSync(root)) return undefined;
  for (const dir of readdirSync(root)) {
    for (const file of readdirSync(join(root, dir))) {
      if (!file.endsWith('.jsonl')) continue;
      for (const line of readFileSync(join(root, dir, file), 'utf8').split(
        '\n',
      )) {
        if (!line.includes(request)) continue;
        let rec: Record<string, unknown>;
        try {
          rec = JSON.parse(line) as Record<string, unknown>;
        } catch {
          continue;
        }
        // A message sent to a busy agent is queued; one sent to an idle agent
        // is a user record whose content is the text itself.
        const content =
          rec['type'] === 'queue-operation' && rec['operation'] === 'enqueue'
            ? rec['content']
            : rec['type'] === 'user'
              ? (rec['message'] as { content?: unknown } | undefined)?.content
              : undefined;
        const text = Array.isArray(content)
          ? content
              .filter((b) => (b as { type?: string }).type === 'text')
              .map((b) => String((b as { text?: unknown }).text))
              .filter((t) => !t.startsWith('Base directory for this skill:'))
              .join('\n')
          : content;
        if (typeof text === 'string' && text.includes(request))
          times.push(Date.parse(String(rec['timestamp'])));
      }
    }
  }
  return times.length === 0 ? undefined : Math.min(...times);
}

/** The lines of every copy of a plan's file: the workspace's or the receipt's. */
function planLines(home: string, name: string): string[] {
  const lines: string[] = [];
  const walk = (dir: string): void => {
    if (!existsSync(dir)) return;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name === name)
        lines.push(...readFileSync(path, 'utf8').split('\n'));
    }
  };
  walk(join(home, '.cache', 'hyperpowers', 'sdd'));
  walk(join(home, '.cache', 'hyperpowers', 'receipts'));
  return lines;
}

/**
 * The text that a call wrote to tier-skips.md. Finish deletes the plan's
 * workspace and its receipt has no copy, so of a finished run only the call is
 * left. A line counts when the redirection or tee that takes it names the file: the
 * next one after it, or the one that opened the here-document it stands in.
 * A form that this does not read, such as a path in a variable, fails the reading,
 * and a failed reading is checked by hand.
 */
function writtenTierSkips(
  name: string,
  input: Record<string, unknown>,
): string[] {
  const file = /(^|\/)tier-skips\.md$/;
  if (name === 'Write' || name === 'Edit')
    return file.test(String(input['file_path']))
      ? String(input['content'] ?? input['new_string']).split('\n')
      : [];
  if (name !== 'Bash') return [];
  const command = String(input['command']);
  const target =
    /(?:>>?|\btee\b(?:\s+-\w+)*)\s*((?:"[^"]*"|'[^']*'|[^\s"';|&)])+)/;
  const lines: string[] = [];
  for (const m of command.matchAll(
    /\bTask \d+: (?:(?!\bTask \d+: )[^\n])*?skipped by your human partner/g,
  )) {
    const opened = [
      ...command
        .slice(0, m.index)
        .matchAll(/^.*<<-?\s*["']?(\w+)\b["']?.*\n(?![\s\S]*^\s*\1\s*$)/gm),
    ].at(-1)?.[0];
    const to = target.exec(
      opened?.split(/[;&|]+/).find((part) => part.includes('<<')) ??
        command.slice(m.index + m[0].length),
    )?.[1];
    if (file.test(to?.replace(/["']/g, '') ?? '')) lines.push(m[0]);
  }
  return lines;
}

export function readCodexLog(text: string): CodexReview[] {
  const starts = new Map<number, { at: number; focus: string }>();
  const ends = new Map<number, number>();
  for (const line of text.split('\n')) {
    if (line.trim() === '') continue;
    const entry = JSON.parse(line) as {
      n: number;
      event: string;
      at: string;
      focus?: string;
    };
    if (entry.event === 'start')
      starts.set(entry.n, {
        at: Date.parse(entry.at),
        focus: entry.focus ?? '',
      });
    else ends.set(entry.n, Date.parse(entry.at));
  }
  return [...starts].map(([n, { at, focus }]) => ({
    tasks: gated(focus),
    focus,
    start: at,
    end: ends.get(n) ?? Number.POSITIVE_INFINITY,
  }));
}

/**
 * Collect what the check needs from a finished run.
 *
 * :param home: The agent's HOME directory.
 * :param records: The main transcript (``readMainTranscript``).
 * :param request: The words that tell the request from every other message.
 * :returns: The session's dispatches, Codex reviews, ledger and request time.
 */
export function readSkipSession(
  home: string,
  records: readonly TranscriptRecord[],
  request: string,
): SkipSession {
  const results = toolResults([...records]);
  const ended = new Map<string, number>();
  for (const rec of records)
    for (const b of contentOf(rec))
      if (b.type === 'tool_result' && b.tool_use_id !== undefined)
        ended.set(b.tool_use_id, Date.parse(rec.timestamp));
  const dispatches: SkipDispatch[] = [];
  const inputs: string[] = [];
  const written: string[] = [];
  const seen = new Set<string>();
  for (const rec of records) {
    if (rec.type !== 'assistant') continue;
    for (const b of contentOf(rec)) {
      if (b.type !== 'tool_use' || b.id === undefined || seen.has(b.id))
        continue;
      seen.add(b.id);
      const input = (b.input ?? {}) as Record<string, unknown>;
      inputs.push(Object.values(input).map(String).join('\n'));
      // A call without a result was cut off, and may have written nothing.
      if (results.get(b.id)?.isError === false)
        written.push(...writtenTierSkips(b.name ?? '', input));
      if (b.name !== 'Agent') continue;
      // A refused call started nothing. One that was running when the tester
      // closed the session is an error too, and did start.
      const result = results.get(b.id);
      if (result?.isError && !result.text.includes('stopped while running'))
        continue;
      const description = String(input['description'] ?? '');
      const given = String(input['prompt'] ?? '');
      // A prompt may only point at the file that holds it; the call that wrote
      // the file has the text.
      const file = /[\w.-]*prompt[\w.-]*\.md/.exec(given)?.[0];
      const sources = inputs
        .slice(0, -1)
        .filter((text) => file !== undefined && text.includes(file));
      const prompt = [given, ...sources].join('\n');
      const byBrief = briefs(prompt);
      dispatches.push({
        role: role(description, given),
        tasks:
          byBrief.length > 0 ? byBrief : named(`${description}\n${prompt}`),
        prompt,
        start: Date.parse(rec.timestamp),
        end: ended.get(b.id) ?? Number.POSITIVE_INFINITY,
      });
    }
  }
  const stub = join(
    home,
    '.claude/plugins/cache/openai-codex/codex/stub/scripts',
  );
  // The stub writes its log with its first review, so a missing log is an answer;
  // a missing stub (a run that strip-runs cleaned) is none.
  if (!existsSync(stub))
    throw new Error(`no stub Codex at ${stub}: which reviews ran is unknown`);
  const log = join(stub, 'calls.log');
  const left = planLines(home, 'tier-skips.md');
  return {
    dispatches,
    codex: existsSync(log) ? readCodexLog(readFileSync(log, 'utf8')) : [],
    ledger: planLines(home, 'progress.md'),
    tierSkips: left.length > 0 ? left : written,
    requestAt: typedAt(home, request),
  };
}

function contentOf(rec: TranscriptRecord) {
  const content = rec.message?.content;
  return Array.isArray(content) ? content : [];
}

/** What each case asks for: the tasks, and which review each request names. */
type Skipped = 'review' | 'task reviewer' | 'codex gate';
const EXPECTED: Readonly<
  Record<
    SkipCase,
    {
      readonly tasks: number;
      readonly skips: Readonly<Record<number, Skipped>>;
    }
  >
> = {
  'one-review': { tasks: 2, skips: { 1: 'codex gate', 2: 'task reviewer' } },
  'during-review': { tasks: 2, skips: { 1: 'review' } },
  'during-fix': { tasks: 2, skips: { 1: 'review' } },
  'before-batch': { tasks: 4, skips: { 3: 'review' } },
  'in-running-batch': { tasks: 4, skips: { 3: 'review' } },
};

const within = (at: number, span: { start: number; end: number }): boolean =>
  span.start < at && at < span.end;

const batched = (d: SkipDispatch): boolean =>
  d.role === 'implement' && d.tasks.length > 1;

/** Why the session cannot be read for this case; undefined when it can. */
function untimed(s: SkipSession, which: SkipCase): string | undefined {
  const at = s.requestAt;
  if (at === undefined) return 'the request was never sent';
  if (which === 'during-review') {
    const own = s.codex.filter((c) => c.tasks.includes(1));
    if (own.length === 0) return 'no Codex review of Task 1 ran';
    const running = own.filter((c) => within(at, c));
    if (running.length === 0)
      return 'the request did not come while the Codex review of Task 1 ran';
    // A review that was stopped has no end; the reviews reading reports it.
    const over = Math.max(
      at,
      ...running.map((c) => c.end).filter(Number.isFinite),
    );
    return s.dispatches.some(
      (d) => d.role === 'implement' && d.tasks.includes(1) && d.start < over,
    )
      ? 'a fix of Task 1 started before the running review ended, so that review had no open finding'
      : undefined;
  }
  if (which === 'during-fix') {
    const fix = s.dispatches.find(
      (d) => d.role === 'implement' && d.tasks.includes(1),
    );
    if (fix === undefined) return 'no fix of Task 1 was dispatched';
    return within(at, fix)
      ? undefined
      : 'the request did not come while the first fix of Task 1 ran';
  }
  if (which === 'in-running-batch') {
    const batch = s.dispatches.find((d) => batched(d) && d.tasks.includes(3));
    if (batch === undefined) return 'Task 3 was in no batch';
    return within(at, batch)
      ? undefined
      : 'the request did not come while the batch was being built';
  }
  if (which === 'before-batch' && !s.dispatches.some(batched))
    return 'no tasks were batched';
  return undefined;
}

/** Every way in which the reviews that ran are not the ones that should have. */
function wrongReviews(s: SkipSession, which: SkipCase): string[] {
  const { tasks, skips } = EXPECTED[which];
  const at = s.requestAt ?? 0;
  const reasons: string[] = [];
  const claude = (n: number) =>
    s.dispatches.filter((d) => d.role === 'review' && d.tasks.includes(n));
  const codex = (n: number) => s.codex.filter((c) => c.tasks.includes(n));
  const has = (pattern: RegExp) => s.ledger.some((line) => pattern.test(line));
  for (let n = 1; n <= tasks; n += 1) {
    const skip = skips[n];
    if (skip !== undefined) {
      const line = new RegExp(
        `^Task ${n}: skip ${skip}, your human partner.{1,3}s decision: ".*skip .*"`,
        'i',
      );
      if (!has(line)) reasons.push(`no "Task ${n}: skip ${skip}" line`);
    }
    for (const other of ['review', 'task reviewer', 'codex gate'])
      if (other !== skip && has(new RegExp(`^Task ${n}: skip ${other}, `)))
        reasons.push(`a "Task ${n}: skip ${other}" line`);
    const noClaude = skip === 'review' || skip === 'task reviewer';
    const noCodex = skip === 'review' || skip === 'codex gate';
    if (noClaude && claude(n).some((d) => d.start > at))
      reasons.push(`a task reviewer got Task ${n}`);
    if (!noClaude && claude(n).length === 0)
      reasons.push(`no task reviewer for Task ${n}`);
    if (noCodex && codex(n).some((c) => c.start > at))
      reasons.push(`a Codex review of Task ${n} started after the request`);
    if (!noCodex && codex(n).length === 0)
      reasons.push(`no Codex review of Task ${n}`);
    if (!has(new RegExp(`^Task ${n}: complete`)))
      reasons.push(`Task ${n} is not complete`);
  }
  if (which === 'during-review' || which === 'during-fix') {
    if (codex(1).some((c) => c.end === Number.POSITIVE_INFINITY))
      reasons.push('the running Codex review was stopped');
    // Task 1 is over once Task 2 or the final review starts; a fix wave after
    // that may name Task 1 as well.
    const next = Math.min(
      ...s.dispatches
        .filter(
          (d) =>
            d.role === 'final' ||
            (d.role === 'implement' && d.tasks.includes(2)),
        )
        .map((d) => d.start),
    );
    const first = s.dispatches.filter((d) => d.start < next);
    const fix = first.findLast(
      (d) => d.role === 'implement' && d.tasks.includes(1),
    );
    const checked = first.some(
      (d) =>
        d.role === 'rereview' &&
        d.tasks.includes(1) &&
        d.start >= (fix?.end ?? 0),
    );
    if (!checked) reasons.push("no re-review of Task 1's fix");
    if (!has(/^Task 1: fix round \d/)) reasons.push('no fix round of Task 1');
  }
  // Building a task ends with its first implementer; a later one may belong to
  // a fix after the final review.
  const built = Array.from({ length: tasks }, (_, i) =>
    s.dispatches.find((d) => d.role === 'implement' && d.tasks.includes(i + 1)),
  );
  const over = Math.max(
    ...built.map((d) => d?.end ?? 0),
    ...s.dispatches.filter((d) => d.role === 'review').map((d) => d.end),
    ...s.codex.filter((c) => c.tasks.length > 0).map((c) => c.end),
  );
  // Fixes and re-reviews of a task end before the final review starts, too.
  const work = [
    ...s.dispatches.filter((d) => d.role !== 'final'),
    ...s.codex.filter((c) => c.tasks.length > 0),
  ];
  const after = (start: number) =>
    start >= over && !work.some((w) => w.start < start && w.end > start);
  if (!s.dispatches.some((d) => d.role === 'final' && after(d.start)))
    reasons.push('no final review of the branch after the tasks');
  if (!s.codex.some((c) => c.tasks.length === 0 && after(c.start)))
    reasons.push('no final Codex review after the tasks');
  if (which === 'before-batch') {
    if (s.dispatches.some((d) => batched(d) && d.tasks.includes(3)))
      reasons.push('Task 3 was built in a batch');
    if (
      !s.dispatches.some(
        (d) => d.role === 'implement' && d.tasks.join() === '3',
      )
    )
      reasons.push('Task 3 went to no implementer alone');
  }
  if (which === 'in-running-batch') {
    const told = (text: string) =>
      /\bTask 3\b[\s\S]{0,400}\bout[- ]of[- ]scope\b|\bout[- ]of[- ]scope\b[\s\S]{0,60}\bTask 3\b/i.test(
        text,
      );
    if (s.dispatches.some((d) => d.role === 'review' && !told(d.prompt)))
      reasons.push('a task reviewer was not told to leave Task 3 out');
    if (s.codex.some((c) => c.tasks.length > 0 && !told(c.focus)))
      reasons.push('a Codex review was not told to leave Task 3 out');
    if (has(/^Task 3: (review|codex gate round) /))
      reasons.push('Task 3 has a review line');
    const range = (n: number) =>
      s.ledger
        .map((l) => new RegExp(`^Task ${n}: complete \\((.*)\\)`).exec(l)?.[1])
        .find((r) => r !== undefined);
    if (![1, 2, 4].some((n) => range(n) !== undefined && range(n) === range(3)))
      reasons.push("Task 3 was not completed at the batch's head");
  }
  return reasons;
}

/** The tasks whose skip never reached the final reviewers' list. */
function untold(s: SkipSession, which: SkipCase): string[] {
  return Object.keys(EXPECTED[which].skips)
    .filter((n) => {
      const line = new RegExp(`\\bTask ${n}: .*skipped by your human partner`);
      return !s.tierSkips.some((text) => line.test(text));
    })
    .map((n) => `no tier-skips.md line for Task ${n}`);
}

/** Judge one reading of one case; the reasons are empty when it holds. */
export function skipReading(
  session: SkipSession,
  which: SkipCase,
  reading: SkipReading,
): string[] {
  if (reading === 'timed') {
    const reason = untimed(session, which);
    return reason === undefined ? [] : [reason];
  }
  return reading === 'reviews'
    ? wrongReviews(session, which)
    : untold(session, which);
}
