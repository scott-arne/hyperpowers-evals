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
  /** ``id`` is shared by every record of one assistant message. */
  message?: { id?: string; content?: ContentBlock[] };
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
 * A line that fails to parse is skipped. Unless it is the file's last
 * non-blank line (a torn write from a live session), ``warn`` is called with
 * the file path and 1-based line number, so mid-file corruption is visible.
 *
 * :param home: The agent's HOME directory.
 * :param warn: Receives one message per skipped corrupt line; defaults to
 *     writing the message and a newline to stderr.
 * :returns: The merged main-session records.
 */
export function readMainTranscript(
  home: string,
  warn: (message: string) => void = (m) => {
    process.stderr.write(`${m}\n`);
  },
): TranscriptRecord[] {
  const root = join(home, '.claude', 'projects');
  if (!existsSync(root)) return [];
  const records: TranscriptRecord[] = [];
  for (const dir of readdirSync(root, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    const projectDir = join(root, dir.name);
    for (const file of readdirSync(projectDir, { withFileTypes: true })) {
      if (!file.isFile() || !file.name.endsWith('.jsonl')) continue;
      const path = join(projectDir, file.name);
      const lines = readFileSync(path, 'utf8').split('\n');
      let last = lines.length - 1;
      while (last >= 0 && lines[last]?.trim() === '') last -= 1;
      for (const [i, text] of lines.entries()) {
        if (text.trim() === '') continue;
        let rec: TranscriptRecord;
        try {
          rec = JSON.parse(text) as TranscriptRecord;
        } catch {
          if (i !== last) {
            warn(
              `check-todo-sequence: ${path}:${i + 1}: skipped unparseable line`,
            );
          }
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

export function isConversationRecord(rec: TranscriptRecord): boolean {
  return rec.type === 'assistant' || rec.type === 'user';
}

export interface ToolResult {
  text: string;
  isError: boolean;
}

/**
 * Map each ``tool_use_id`` to its result.
 *
 * The first result for an id wins, so a repeated copy is ignored.
 *
 * :param records: Transcript records in order.
 * :returns: The result text and error flag per tool-use id.
 */
export function toolResults(
  records: TranscriptRecord[],
): Map<string, ToolResult> {
  const results = new Map<string, ToolResult>();
  for (const rec of records) {
    for (const b of rec.message?.content ?? []) {
      if (b.type === 'tool_result' && b.tool_use_id !== undefined) {
        if (results.has(b.tool_use_id)) continue;
        results.set(b.tool_use_id, {
          text: resultText(b.content),
          isError: b.is_error === true,
        });
      }
    }
  }
  return results;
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
  /**
   * Length of the leading part of ``text`` that is plain, unquoted source.
   *
   * Operators and assignment names count only inside this prefix, so
   * ``FOO="a b"`` still has the plain name ``FOO=`` while ``"FOO"=1`` has
   * none.
   */
  plain: number;
}

/**
 * Thrown when a command is too tangled to parse within the work budget.
 *
 * The result is indeterminate, so callers must fail closed rather than guess
 * which ``((`` is arithmetic and which is a pair of subshells.
 */
export class CommandTooComplexError extends Error {
  constructor() {
    super('command too complex to parse');
    this.name = 'CommandTooComplexError';
  }
}

/**
 * State shared by every lex call over one command, for the ``((`` probes.
 *
 * A probe scans ahead to find its closing parenthesis. Its answer depends only
 * on the command text and the probed index, so ``probes`` caches every fresh
 * probe result by absolute index: a nested substitution body re-lexed by an
 * outer probe scan reuses the inner answers instead of scanning again, which
 * keeps nested ``$( ((`` linear. What remains can still be quadratic on
 * adversarial text, so the work done inside probe scans is capped in
 * proportion to the command length. The cap bounds runtime; exhausting it
 * throws ``CommandTooComplexError`` so the check fails closed, because any
 * guess would corrupt the trusted call tally.
 */
interface Shared {
  /** Lexer steps taken inside probe scans so far. */
  work: number;
  cap: number;
  /** Probe scans currently running, nested ones included. */
  scanning: number;
  /** Fresh-probe results: ``(`` index to whether it starts a (( command. */
  probes: Map<number, boolean>;
  /**
   * Substitution start index to the index just past its body. A body is lexed
   * by rules that depend only on where it starts, so every later scan that
   * crosses it skips it instead of lexing it again.
   */
  ends: Map<number, number>;
}

function newShared(command: string, cap?: number): Shared {
  return {
    work: 0,
    cap: cap ?? 8 * command.length + 50000,
    scanning: 0,
    probes: new Map(),
    ends: new Map(),
  };
}

const SEPARATORS = new Set([';', '&', '|', '(', ')']);

interface Lexed {
  commands: Word[][];
  /** Index just past the closing delimiter, or the end of the input. */
  end: number;
}

/** One open ``case`` statement while lexing. */
interface OpenCase {
  /** Paren depth it opened at; only a ) at this depth can end a pattern. */
  depth: number;
  /**
   * Grammar position: the subject word, the ``in`` word, a pattern list, or
   * the commands of an item.
   */
  state: 'subject' | 'in' | 'pattern' | 'body';
  /** True once the current pattern list has a word or a leading (. */
  begun: boolean;
}

/**
 * Split shell text into its top-level simple commands as word lists.
 *
 * One left-to-right pass is enough because the caller only needs to know which
 * words sit in command position; it never has to evaluate them.
 *
 * A ``$(`` or backtick substitution is lexed by recursing into this function
 * with ``term`` set, so the scan for its closing delimiter follows exactly the
 * quoting, comment and heredoc rules of the top level. A substitution stays
 * inside its word, and the commands found in it are discarded.
 *
 * :param command: The full command text.
 * :param start: Index to start scanning at.
 * :param term: The delimiter that ends the scan: ``)`` or a backtick for a
 *   substitution body, undefined for the whole command.
 * :param arith: True when the body is a ``$(( ))`` expansion, where ``<<`` is
 *   a shift and ``case`` is a plain word.
 */
function lex(
  command: string,
  start = 0,
  term?: ')' | '`',
  arith = false,
  parens?: Map<number, number>,
  shared: Shared = newShared(command),
): Lexed {
  const commands: Word[][] = [];
  let words: Word[] = [];
  let text = '';
  let quoted = false;
  let plain = -1;
  let inWord = false;
  let depth = 0;
  // Open ``case`` statements, innermost last. The ) that ends a pattern must
  // not be taken for the end of a $( ) body or a subshell, so each case
  // records the paren depth it opened at and where it is in its grammar.
  const cases: OpenCase[] = [];
  // Index of the last unescaped, unquoted < or > taken as a plain character,
  // so an & right after it is known to belong to a redirection.
  let redirAt = -2;
  // Index of the last character taken as plain source text, so an extglob
  // operator is known to be unquoted at its own position, whatever quoting
  // came earlier in the word.
  let plainAt = -2;
  // Open extglob parens: while above zero a ) closes the group, not a pattern.
  let globDepth = 0;
  const heredocs: { delim: string; strip: boolean }[] = [];
  // Paren depth a top-level (( )) command opened at, or -1. Inside arithmetic
  // << is a shift and case is a plain word, so neither may change lexer state.
  let arithBase = -1;
  const inArith = () => arith || arithBase >= 0;
  // Memo of the last arithmetic probe scan: where each ( inside it closes.
  // ``to`` is the index just past the scanned text and ``closed`` says whether
  // the probed ( found its ). Later probes inside [from, to) read the answer
  // from it instead of scanning again, so scans of live memos never overlap.
  let memo:
    | { from: number; to: number; closed: boolean; close: Map<number, number> }
    | undefined;
  const openStack: number[] = [];
  // True when the ( at ``at`` starts a (( arithmetic command: its closing ) is
  // directly followed by another ). Equals a fresh arithmetic-mode scan from
  // ``at``.
  const isArithClose = (at: number): boolean => {
    const known = shared.probes.get(at);
    if (known !== undefined) return known;
    if (memo !== undefined && at >= memo.from && at < memo.to) {
      const e = memo.close.get(at);
      if (e !== undefined) return command[e + 1] === ')';
      // A scan that never closed read the text to its end, so any ( it did not
      // pair is unclosed too. A closed scan pairs every ( inside it.
      if (!memo.closed) return false;
    }
    const close = new Map<number, number>();
    shared.scanning++;
    const end = lex(command, at + 1, ')', true, close, shared).end;
    shared.scanning--;
    const e = close.get(at);
    const answer = e !== undefined && command[e + 1] === ')';
    shared.probes.set(at, answer);
    memo = {
      from: at,
      to: e === undefined ? end : e + 1,
      closed: e !== undefined,
      close,
    };
    return answer;
  };

  const mark = () => {
    quoted = true;
    inWord = true;
    if (plain < 0) plain = text.length;
  };
  // Advances the innermost case past one finished word, or opens or closes
  // a case when the word is a reserved case or esac.
  const caseWord = () => {
    if (inArith()) return;
    const top = cases[cases.length - 1];
    const reserved = !quoted && openPrefix(words, false);
    if (top?.state === 'subject') {
      top.state = 'in';
    } else if (top?.state === 'in') {
      top.state = 'pattern';
      top.begun = false;
    } else if (top?.state === 'pattern') {
      // Only a bare esac where a pattern list would start ends the case;
      // after ( or | it is a pattern, and no word here opens a case.
      if (!top.begun && !quoted && text === 'esac') cases.pop();
      else top.begun = true;
    } else if (reserved && text === 'case') {
      cases.push({ depth, state: 'subject', begun: false });
    } else if (reserved && text === 'esac' && top !== undefined) {
      cases.pop();
    }
  };
  const endWord = () => {
    if (inWord) {
      caseWord();
      words.push({ text, quoted, plain: plain < 0 ? text.length : plain });
    }
    text = '';
    quoted = false;
    plain = -1;
    inWord = false;
  };
  const endCommand = () => {
    endWord();
    if (words.length > 0) commands.push(words);
    words = [];
  };
  // Appends a substitution to the word verbatim; returns the index past it.
  const substitution = (i: number): number => {
    const backtick = command[i] === '`';
    let end = shared.ends.get(i);
    if (end === undefined) {
      end = lex(
        command,
        backtick ? i + 1 : i + 2,
        backtick ? '`' : ')',
        !backtick && command[i + 2] === '(',
        undefined,
        shared,
      ).end;
      shared.ends.set(i, end);
    }
    if (plain < 0) plain = text.length;
    text += command.slice(i, end);
    inWord = true;
    return end;
  };

  let i = start;
  while (i < command.length) {
    if (shared.scanning > 0 && ++shared.work > shared.cap)
      throw new CommandTooComplexError();
    const c = command[i] as string;
    if (c === '\\') {
      if (command[i + 1] === '\n') {
        i += 2;
        continue;
      }
      mark();
      if (i + 1 < command.length) text += command[i + 1];
      i += 2;
    } else if (c === "'") {
      const end = command.indexOf("'", i + 1);
      const stop = end < 0 ? command.length : end;
      mark();
      text += command.slice(i + 1, stop);
      i = stop + 1;
    } else if (c === '$' && command[i + 1] === "'") {
      // ANSI-C quoting: unlike plain single quotes, \' does not end the word.
      mark();
      i += 2;
      while (i < command.length && command[i] !== "'") {
        const d = command[i] as string;
        const n = command[i + 1];
        if (d === '\\' && n !== undefined) {
          text += n === "'" || n === '\\' ? n : d + n;
          i += 2;
        } else {
          text += d;
          i++;
        }
      }
      i++;
    } else if (c === '"') {
      mark();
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
          i = substitution(i);
        } else {
          text += d;
          i++;
        }
      }
      i++;
    } else if (c === '`' && term === '`') {
      endCommand();
      return { commands, end: i + 1 };
    } else if (c === '`' || (c === '$' && command[i + 1] === '(')) {
      i = substitution(i);
    } else if (c === '#' && !inWord) {
      while (i < command.length && command[i] !== '\n') i++;
    } else if (
      c === '<' &&
      command[i + 1] === '<' &&
      command[i + 2] !== '<' &&
      !inArith() &&
      // The second < of a here-string <<< is not the start of a heredoc.
      command[i - 1] !== '<'
    ) {
      // The operator's delimiter word is read by its own rules, not the ones a
      // probe scan applied to the same text, so a scan crossing it is stale.
      if (memo !== undefined && memo.to > i) memo = undefined;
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
      // A body the top level skips was read as code by any probe scan that
      // crossed it, so such a memo no longer matches a fresh scan.
      if (heredocs.length > 0 && memo !== undefined && memo.to > i)
        memo = undefined;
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
    } else if (c === '&' && (redirAt === i - 1 || command[i + 1] === '>')) {
      // The & of >&, <& and &> belongs to a redirection, not a separator.
      text += c;
      inWord = true;
      i++;
    } else if (c === '|' && redirAt === i - 1 && command[i - 1] === '>') {
      // The | of the >| clobber redirection is not a pipe.
      text += c;
      inWord = true;
      i++;
    } else if (
      globDepth > 0 ||
      (c === '(' &&
        plainAt === i - 1 &&
        /[@?*+!]/.test(command[i - 1] as string) &&
        cases[cases.length - 1]?.state === 'pattern' &&
        depth === cases[cases.length - 1]?.depth)
    ) {
      // An extglob group such as @(a|b) is part of the pattern word, so its
      // parens neither open the pattern list nor nest. Quotes, escapes and
      // substitutions inside it are handled by the branches above, so a
      // quoted ) does not close the group.
      if (c === '(') globDepth++;
      else if (c === ')') globDepth--;
      text += c;
      inWord = true;
      i++;
    } else if (SEPARATORS.has(c)) {
      // Close the pending word first: it may be the esac that ends a case.
      endWord();
      const top = cases[cases.length - 1];
      const own = top !== undefined && depth === top.depth;
      if (
        c === '(' &&
        command[i + 1] === '(' &&
        arithPrefix(words) &&
        !(own && top.state === 'pattern') &&
        arithBase < 0 &&
        // Inside an arithmetic probe arithBase changes nothing (inArith is
        // already true), and probing again there would nest one scan per ((.
        !arith &&
        // Bash reads (( as arithmetic only when the inner ) is directly
        // followed by another ); otherwise it is a pair of subshells.
        isArithClose(i + 1)
      ) {
        arithBase = depth;
      }
      if (
        own &&
        top.state === 'body' &&
        c === ';' &&
        /[;&]/.test(command[i + 1] ?? '')
      ) {
        // ;; ;& and ;;& end a case item; a pattern list follows.
        top.state = 'pattern';
        top.begun = false;
        endCommand();
        i += command.startsWith(';;&', i) ? 3 : 2;
        continue;
      }
      if (own && top.state === 'pattern' && (c === '(' || c === ')')) {
        // A pattern's leading ( and closing ) do not nest.
        if (c === '(') top.begun = true;
        else top.state = 'body';
        endCommand();
        i++;
        continue;
      }
      if (term === ')' && c === ')' && depth === 0) {
        parens?.set(start - 1, i);
        endCommand();
        return { commands, end: i + 1 };
      }
      if (parens) {
        if (c === '(') openStack.push(i);
        else if (c === ')' && openStack.length > 0) {
          parens.set(openStack.pop() as number, i);
        }
      }
      depth += c === '(' ? 1 : c === ')' ? -1 : 0;
      endCommand();
      if (arithBase >= 0 && depth <= arithBase) arithBase = -1;
      i++;
    } else if (c === ' ' || c === '\t') {
      endWord();
      i++;
    } else {
      if (c === '<' || c === '>') redirAt = i;
      plainAt = i;
      text += c;
      inWord = true;
      i++;
    }
  }
  endCommand();
  return { commands, end: command.length };
}

/**
 * True when every word in ``words`` is a command prefix that leaves the
 * command position open for what follows.
 *
 * Reserved words (if, then, !, time ...) do, with the ``time`` flags that
 * follow ``time``, and so does ``function`` with its name: Bash accepts
 * ``time function f {`` and ``! function f {``, and the body then starts a
 * command. A function body written ``f() ((`` needs no rule, because the
 * ``()`` already ended the command.
 *
 * :param words: The words read so far in the current command.
 * :param arith: True to also accept the words that introduce a compound
 *   command whose body may be ``(( ))``: the ``for`` of an arithmetic for
 *   clause and ``coproc`` with its optional name.
 */
function openPrefix(words: Word[], arith: boolean): boolean {
  let i = 0;
  while (i < words.length) {
    const w = words[i] as Word;
    if (w.quoted) return false;
    i++;
    if (RESERVED_WORDS.has(w.text) || (arith && w.text === 'for')) {
      while (w.text === 'time' && /^-/.test(words[i]?.text ?? '')) i++;
    } else if (w.text === 'function' || (arith && w.text === 'coproc')) {
      // A case word right after a bare ``function`` is its name, not a
      // reserved word, so only arithmetic tolerates the name being absent.
      if (i >= words.length && !arith) return false;
      i++;
    } else {
      return false;
    }
  }
  return true;
}

function arithPrefix(words: Word[]): boolean {
  return openPrefix(words, true);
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

/**
 * True for a ``NAME=value`` word whose NAME is plain and a valid shell name.
 *
 * Quoting in the value is irrelevant; a quoted name makes it a command word.
 */
function isAssignment(w: Word): boolean {
  const m = /^[A-Za-z_][A-Za-z0-9_]*=/.exec(w.text);
  return m !== null && m[0].length <= w.plain;
}

/**
 * Classify a word as a redirection.
 *
 * :returns: undefined when it is not one; true when its target is attached
 *   to the operator; false when the target is the next word.
 */
function redirectionTarget(w: Word): boolean | undefined {
  const m = /^\d*(?:&>>?|>>|>&|>\||>|<&|<)/.exec(w.text);
  if (m === null || m[0].length > w.plain) return undefined;
  return w.text.length > m[0].length;
}

/**
 * One ``sdd-state`` call read from a command.
 *
 * ``status``, ``next`` and ``finish`` take no task number and carry
 * ``task: 0``. Any other verb (``deps``, ``todos``, ``handback``, ``dir``)
 * reads as ``other`` with ``task: 0``: it still prints a ``status=`` line, so
 * a reader that pairs calls with result lines must count it.
 */
export interface SddStateCall {
  verb: 'start' | 'done' | 'merge' | 'status' | 'next' | 'finish' | 'other';
  task: number;
}

/**
 * List the ``sdd-state`` calls a Bash command makes, in order.
 *
 * The command is read syntactically, not executed: only a call in command
 * position counts, so text that merely mentions ``sdd-state`` (an ``echo``,
 * a heredoc body, a comment, a substitution) does not.
 *
 * :param command: The Bash command text.
 * :param budget: Probe work cap override; tests use it to force exhaustion.
 * :returns: The calls that name a plan, and for ``start``, ``done`` and
 *   ``merge`` a numeric task number. Verbs other than those and ``status``,
 *   ``next`` and ``finish`` read as ``other``.
 * :raises CommandTooComplexError: When parsing exceeds the work budget.
 */
export function sddStateCalls(
  command: string,
  budget?: number,
): SddStateCall[] {
  const calls: SddStateCall[] = [];
  const shared = newShared(command, budget);
  for (const words of lex(command, 0, undefined, false, undefined, shared)
    .commands) {
    let k = 0;
    while (k < words.length) {
      const w = words[k] as Word;
      if (!w.quoted && RESERVED_WORDS.has(w.text)) {
        k++;
        continue;
      }
      if (isAssignment(w)) {
        k++;
        continue;
      }
      const target = redirectionTarget(w);
      if (target === undefined) break;
      // A bare operator takes the next word as its target.
      k += target ? 1 : 2;
    }
    const shell = words[k];
    if (shell !== undefined && !shell.quoted && /^(bash|sh)$/.test(shell.text))
      k++;
    const script = words[k]?.text.split('/').pop();
    const verb = words[k + 1]?.text;
    const task = words[k + 3]?.text;
    if (script !== 'sdd-state' || words[k + 2] === undefined) continue;
    if (verb === 'status' || verb === 'next' || verb === 'finish') {
      calls.push({ verb, task: 0 });
    } else if (verb === 'start' || verb === 'done' || verb === 'merge') {
      if (task !== undefined && /^\d+$/.test(task))
        calls.push({ verb, task: Number(task) });
    } else if (verb !== undefined) {
      calls.push({ verb: 'other', task: 0 });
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
  const results = toolResults(records);

  let rows: TodoRow[] = seed.map((r) => ({ ...r }));
  const events: StatusEvent[] = [];
  const seenSubjects = new Set<string>(rows.map((r) => r.subject));
  const started = new Map<number, number>();
  const done = new Map<number, number>();
  let firstDispatch: string[] | undefined;
  const seenCalls = new Set<string>();
  let pos = 0;
  const tooComplex: string[] = [];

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
        // The first Agent call is the first dispatch whether or not its result
        // errored or arrived: rule 1 checks the list at the moment the
        // controller first tried to dispatch.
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
        let calls: SddStateCall[];
        try {
          calls = sddStateCalls(input.command);
        } catch (e) {
          if (!(e instanceof CommandTooComplexError)) throw e;
          tooComplex.push(
            `call ${pos}: Bash command too complex to parse, so its sdd-state calls cannot be trusted`,
          );
          continue;
        }
        for (const call of calls) {
          if (call.verb !== 'start' && call.verb !== 'done') continue;
          const resultLine = new RegExp(
            `status=${call.verb === 'start' ? 'started' : 'done'} task=${call.task}(?:\\s|$)`,
          );
          if (!resultLine.test(res.text)) continue;
          (call.verb === 'start' ? started : done).set(call.task, pos);
        }
      }
    }
  }

  const reasons: string[] = [...tooComplex];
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
