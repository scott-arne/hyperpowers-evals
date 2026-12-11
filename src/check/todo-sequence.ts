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

interface Word {
  text: string;
  /** True when any part of the word was quoted or backslash-escaped. */
  quoted: boolean;
}

const SEPARATORS = new Set([';', '&', '|', '(', ')']);

/**
 * Index just past the substitution whose opener is at ``i``.
 *
 * ``i`` is the index of the backtick or of the ``(`` in ``$(``.
 *
 * A substitution stays inside its word, so separators within it never split
 * the enclosing command.
 */
function substitutionEnd(s: string, i: number): number {
  if (s[i] === '`') {
    let j = i + 1;
    while (j < s.length && s[j] !== '`') j += s[j] === '\\' ? 2 : 1;
    return Math.min(j + 1, s.length);
  }
  let depth = 0;
  let j = i;
  for (; j < s.length; j++) {
    const c = s[j];
    if (c === '\\') j++;
    else if (c === "'") {
      j = s.indexOf("'", j + 1);
      if (j < 0) return s.length;
    } else if (c === '(') depth++;
    else if (c === ')' && --depth === 0) return j + 1;
  }
  return s.length;
}

/**
 * Split a shell command into its top-level simple commands as word lists.
 *
 * One left-to-right pass is enough because the caller only needs to know which
 * words sit in command position; it never has to evaluate them.
 */
function simpleCommands(command: string): Word[][] {
  const commands: Word[][] = [];
  let words: Word[] = [];
  let text = '';
  let quoted = false;
  let inWord = false;
  const heredocs: { delim: string; strip: boolean }[] = [];

  const endWord = () => {
    if (inWord) words.push({ text, quoted });
    text = '';
    quoted = false;
    inWord = false;
  };
  const endCommand = () => {
    endWord();
    if (words.length > 0) commands.push(words);
    words = [];
  };

  let i = 0;
  while (i < command.length) {
    const c = command[i] as string;
    if (c === '\\') {
      if (command[i + 1] === '\n') {
        i += 2;
        continue;
      }
      if (i + 1 < command.length) text += command[i + 1];
      quoted = true;
      inWord = true;
      i += 2;
    } else if (c === "'") {
      const end = command.indexOf("'", i + 1);
      const stop = end < 0 ? command.length : end;
      text += command.slice(i + 1, stop);
      quoted = true;
      inWord = true;
      i = stop + 1;
    } else if (c === '"') {
      quoted = true;
      inWord = true;
      i++;
      while (i < command.length && command[i] !== '"') {
        const d = command[i] as string;
        if (d === '\\') {
          const n = command[i + 1];
          if (n === '\n') {
            i += 2;
          } else if (n !== undefined && '$"\\`'.includes(n)) {
            text += n;
            i += 2;
          } else {
            text += d;
            i++;
          }
        } else if (d === '`' || (d === '$' && command[i + 1] === '(')) {
          const end = substitutionEnd(command, d === '`' ? i : i + 1);
          text += command.slice(i, end);
          i = end;
        } else {
          text += d;
          i++;
        }
      }
      i++;
    } else if (c === '`' || (c === '$' && command[i + 1] === '(')) {
      const end = substitutionEnd(command, c === '`' ? i : i + 1);
      text += command.slice(i, end);
      inWord = true;
      i = end;
    } else if (c === '#' && !inWord) {
      while (i < command.length && command[i] !== '\n') i++;
    } else if (c === '<' && command[i + 1] === '<' && command[i + 2] !== '<') {
      i += 2;
      const strip = command[i] === '-';
      if (strip) i++;
      while (command[i] === ' ' || command[i] === '\t') i++;
      let delim = '';
      while (i < command.length && !/[\s;&|()<>]/.test(command[i] as string)) {
        const d = command[i] as string;
        if (d === "'" || d === '"') {
          const end = command.indexOf(d, i + 1);
          const stop = end < 0 ? command.length : end;
          delim += command.slice(i + 1, stop);
          i = stop + 1;
        } else if (d === '\\') {
          delim += command[i + 1] ?? '';
          i += 2;
        } else {
          delim += d;
          i++;
        }
      }
      endWord();
      heredocs.push({ delim, strip });
    } else if (c === '\n') {
      endCommand();
      i++;
      // Heredoc bodies start on the line after the operator and are data.
      for (const h of heredocs.splice(0)) {
        while (i < command.length) {
          let eol = command.indexOf('\n', i);
          if (eol < 0) eol = command.length;
          const line = command.slice(i, eol);
          i = eol + 1;
          if ((h.strip ? line.replace(/^\t+/, '') : line) === h.delim) break;
        }
      }
    } else if (SEPARATORS.has(c)) {
      endCommand();
      i++;
    } else if (c === ' ' || c === '\t') {
      endWord();
      i++;
    } else {
      text += c;
      inWord = true;
      i++;
    }
  }
  endCommand();
  return commands;
}

const RESERVED_WORDS = new Set([
  'if',
  'then',
  'elif',
  'else',
  'do',
  'while',
  'until',
  '!',
  '{',
  'time',
]);

/** One ``sdd-state start`` or ``sdd-state done`` call read from a command. */
export interface SddStateCall {
  verb: 'start' | 'done';
  task: number;
}

/**
 * List the ``sdd-state start|done`` calls a Bash command makes, in order.
 *
 * The command is read syntactically, not executed: only a call in command
 * position counts, so text that merely mentions ``sdd-state`` (an ``echo``,
 * a heredoc body, a comment, a substitution) does not.
 *
 * :param command: The Bash command text.
 * :returns: The calls whose task number is numeric.
 */
export function sddStateCalls(command: string): SddStateCall[] {
  const calls: SddStateCall[] = [];
  for (const words of simpleCommands(command)) {
    let k = 0;
    while (k < words.length) {
      const w = words[k] as Word;
      if (w.quoted) break;
      if (RESERVED_WORDS.has(w.text) || /^[A-Za-z_][A-Za-z0-9_]*=/.test(w.text))
        k++;
      else break;
    }
    const shell = words[k];
    if (shell !== undefined && !shell.quoted && /^(bash|sh)$/.test(shell.text))
      k++;
    const script = words[k]?.text.split('/').pop();
    const verb = words[k + 1]?.text;
    const task = words[k + 3]?.text;
    if (
      script === 'sdd-state' &&
      (verb === 'start' || verb === 'done') &&
      words[k + 2] !== undefined &&
      task !== undefined &&
      /^\d+$/.test(task)
    ) {
      calls.push({ verb, task: Number(task) });
    }
  }
  return calls;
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
        for (const call of sddStateCalls(input.command)) {
          const resultLine = new RegExp(
            `status=${call.verb === 'start' ? 'started' : 'done'} task=${call.task}(?:\\s|$)`,
          );
          if (!resultLine.test(res.text)) continue;
          (call.verb === 'start' ? started : done).set(call.task, pos);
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
