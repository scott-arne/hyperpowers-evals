// Todo-sequence check: did a live Claude Code session's task list mirror the
// plan's tasks, in run order?
//
// The check replays the TaskCreate / TaskUpdate / TodoWrite calls of the main
// transcript against a seeded starting list, and compares the list with the
// expected subjects at the first subagent dispatch and at the end. It also
// requires each task's row to go in_progress between `sdd-state start` and
// `sdd-state done`, and to be completed after `done`.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export type TodoStatus = 'pending' | 'in_progress' | 'completed';

export interface TodoRow {
  id: string;
  subject: string;
  status: TodoStatus;
}

export interface ContentBlock {
  type: string;
  id?: string;
  name?: string;
  input?: unknown;
  tool_use_id?: string;
  content?: string | { type: string; text?: string }[];
  is_error?: boolean;
}

/** One parsed Claude Code jsonl line. */
export interface TranscriptRecord {
  type: string;
  timestamp: string;
  isSidechain?: boolean;
  message?: { content?: ContentBlock[] };
}

export interface TodoSequenceResult {
  passed: boolean;
  reasons: string[];
}

/**
 * Read the main-session records under ``<home>/.claude/projects``.
 *
 * Only ``*.jsonl`` files directly inside each project directory count;
 * subagent transcripts live deeper and are never read. Sidechain records are
 * dropped and the rest are sorted by timestamp (stable).
 *
 * :param home: The agent's HOME directory.
 * :returns: The merged main-session records.
 */
export function readMainTranscript(home: string): TranscriptRecord[] {
  const root = join(home, '.claude', 'projects');
  if (!existsSync(root)) return [];
  const records: TranscriptRecord[] = [];
  for (const dir of readdirSync(root, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    const projectDir = join(root, dir.name);
    for (const file of readdirSync(projectDir, { withFileTypes: true })) {
      if (!file.isFile() || !file.name.endsWith('.jsonl')) continue;
      for (const text of readFileSync(
        join(projectDir, file.name),
        'utf8',
      ).split('\n')) {
        if (text.trim() === '') continue;
        let rec: TranscriptRecord;
        try {
          rec = JSON.parse(text) as TranscriptRecord;
        } catch {
          continue;
        }
        if (rec.isSidechain === true) continue;
        // Claude Code also writes api-request-blob records that repeat the
        // merged tool calls and results of a parallel batch; they carry no
        // timestamp and must not be replayed or sorted.
        if (!isConversationRecord(rec)) continue;
        records.push(rec);
      }
    }
  }
  return records.sort((a, b) =>
    a.timestamp < b.timestamp ? -1 : a.timestamp > b.timestamp ? 1 : 0,
  );
}

function isConversationRecord(rec: TranscriptRecord): boolean {
  return rec.type === 'assistant' || rec.type === 'user';
}

interface ToolResult {
  text: string;
  isError: boolean;
}

interface StatusEvent {
  subject: string;
  status: string;
  pos: number;
}

function resultText(content: ContentBlock['content']): string {
  if (typeof content === 'string') return content;
  if (Array.isArray(content))
    return content.map((c) => c.text ?? '').join('\n');
  return '';
}

function taskNumber(subject: string): number | undefined {
  const m = /^Task (\d+)(?::|$)/.exec(subject);
  return m?.[1] === undefined ? undefined : Number(m[1]);
}

function listText(subjects: string[]): string {
  return `[${subjects.join(', ')}]`;
}

/**
 * Replay a session's task-tool calls and judge the list against ``expected``.
 *
 * :param records: Main-session transcript records in order.
 * :param seed: The list as seeded before the first call.
 * :param expected: The subjects the list must hold, in run order.
 * :returns: Whether every rule held, and one reason per broken rule.
 */
export function replayTodoSequence(
  records: TranscriptRecord[],
  seed: TodoRow[],
  expected: string[],
): TodoSequenceResult {
  // Readers already drop sidechains; filtering again keeps the replay safe
  // when it is handed raw records.
  records = records.filter(
    (r) => r.isSidechain !== true && isConversationRecord(r),
  );
  const results = new Map<string, ToolResult>();
  for (const rec of records) {
    for (const b of rec.message?.content ?? []) {
      if (b.type === 'tool_result' && b.tool_use_id !== undefined) {
        // The first result for an id wins, so a repeated copy is ignored.
        if (results.has(b.tool_use_id)) continue;
        results.set(b.tool_use_id, {
          text: resultText(b.content),
          isError: b.is_error === true,
        });
      }
    }
  }

  let rows: TodoRow[] = seed.map((r) => ({ ...r }));
  const events: StatusEvent[] = [];
  const seenSubjects = new Set<string>(rows.map((r) => r.subject));
  const started = new Map<number, number>();
  const done = new Map<number, number>();
  let firstDispatch: string[] | undefined;
  const seenCalls = new Set<string>();
  let pos = 0;

  for (const rec of records) {
    for (const b of rec.message?.content ?? []) {
      if (b.type !== 'tool_use') continue;
      if (b.id !== undefined) {
        if (seenCalls.has(b.id)) continue;
        seenCalls.add(b.id);
      }
      pos += 1;
      const res = b.id === undefined ? undefined : results.get(b.id);
      const input = (b.input ?? {}) as {
        subject?: unknown;
        taskId?: unknown;
        status?: unknown;
        todos?: unknown;
        command?: unknown;
      };

      if (b.name === 'Agent') {
        firstDispatch ??= rows.map((r) => r.subject);
        continue;
      }
      if (res === undefined || res.isError) continue;

      if (b.name === 'TaskCreate' && typeof input.subject === 'string') {
        const m = /^Task #(\d+) created/.exec(res.text);
        if (m?.[1] === undefined) continue;
        rows.push({ id: m[1], subject: input.subject, status: 'pending' });
        seenSubjects.add(input.subject);
      } else if (b.name === 'TaskUpdate') {
        const row = rows.find((r) => r.id === String(input.taskId));
        if (row === undefined) continue;
        if (input.status === 'deleted') {
          rows = rows.filter((r) => r !== row);
        } else if (typeof input.status === 'string') {
          row.status = input.status as TodoStatus;
          events.push({ subject: row.subject, status: input.status, pos });
        }
      } else if (b.name === 'TodoWrite' && Array.isArray(input.todos)) {
        rows = (input.todos as { content: string; status: TodoStatus }[]).map(
          (t, i) => ({
            id: String(i + 1),
            subject: t.content,
            status: t.status,
          }),
        );
        for (const r of rows) {
          seenSubjects.add(r.subject);
          events.push({ subject: r.subject, status: r.status, pos });
        }
      } else if (b.name === 'Bash' && typeof input.command === 'string') {
        // A command can batch several sdd-state calls; each counts only when
        // the result carries that task's own status line, so a refused call
        // beside an accepted one is not recorded.
        for (const m of input.command.matchAll(
          /sdd-state\s+start\s+\S+\s+(\d+)/g,
        )) {
          if (
            new RegExp(`status=started task=${m[1]}(?:\\s|$)`).test(res.text)
          ) {
            started.set(Number(m[1]), pos);
          }
        }
        for (const m of input.command.matchAll(
          /sdd-state\s+done\s+\S+\s+(\d+)/g,
        )) {
          if (new RegExp(`status=done task=${m[1]}(?:\\s|$)`).test(res.text)) {
            done.set(Number(m[1]), pos);
          }
        }
      }
    }
  }

  const reasons: string[] = [];
  const same = (a: string[]) =>
    a.length === expected.length && a.every((s, i) => s === expected[i]);

  if (firstDispatch === undefined) {
    reasons.push('at first dispatch: no dispatch found');
  } else if (!same(firstDispatch)) {
    reasons.push(
      `at first dispatch: list is ${listText(firstDispatch)}, expected ${listText(expected)}`,
    );
  }

  for (const subject of expected) {
    const n = taskNumber(subject);
    // A task whose row never existed is already reported by the list rules.
    if (n === undefined || !seenSubjects.has(subject)) continue;
    const mine = events.filter((e) => e.subject === subject);
    const start = started.get(n);
    const fin = done.get(n);
    const inProgress =
      start !== undefined &&
      fin !== undefined &&
      mine.some(
        (e) => e.status === 'in_progress' && e.pos > start && e.pos < fin,
      );
    if (!inProgress)
      reasons.push(`task ${n}: no in-progress update between start and done`);
    const completed =
      fin !== undefined &&
      mine.some((e) => e.status === 'completed' && e.pos > fin);
    if (!completed) reasons.push(`task ${n}: not completed after done`);
  }

  const finalSubjects = rows.map((r) => r.subject);
  if (!same(finalSubjects)) {
    reasons.push(
      `final list: list is ${listText(finalSubjects)}, expected ${listText(expected)}`,
    );
  } else {
    const open = rows
      .filter((r) => r.status !== 'completed')
      .map((r) => r.subject);
    if (open.length > 0)
      reasons.push(`final list: not completed: ${open.join(', ')}`);
  }

  return { passed: reasons.length === 0, reasons };
}
