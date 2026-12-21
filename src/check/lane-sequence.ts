// Lane-sequence check: did a live Claude Code SDD session run two plan tasks
// as parallel lanes?
//
// Claude Code writes each tool call of one assistant message as its own
// record, all sharing ``message.id``, so "dispatched together" means "under
// one message id". Each bar is judged on its own so a scenario can report
// which part of the lane behaviour held.

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  isConversationRecord,
  type SddStateCall,
  sddStateCalls,
  type TranscriptRecord,
  toolResults,
} from './todo-sequence.ts';

export type LaneBar =
  | 'paired'
  | 'overlap'
  | 'question'
  | 'refill'
  | 'finished'
  | 'later'
  | 'fix';

export const LANE_BARS: readonly LaneBar[] = [
  'paired',
  'overlap',
  'question',
  'refill',
  'finished',
  'later',
  'fix',
];

export interface LaneBarResult {
  passed: boolean;
  reason: string;
  /**
   * The commit a passing ``later`` report named with ``head=<sha>``, or the
   * ledger's sha for a report that named it through a shell variable.
   */
  head?: string;
}

export interface LaneBarOptions {
  /**
   * The shas the run's ledgers recorded on their ``Task 2: report
   * NEEDS_CONTEXT`` lines, in ledger order, for transcript reports that name
   * their head as a shell variable. An undefined entry stands for a line whose
   * ``head=`` token holds no sha, and resolves to nothing.
   */
  ledgerReportHeads?: readonly (string | undefined)[] | undefined;
}

export interface Dispatch {
  task: number;
  role: string;
}

const AFTER_IMPLEMENTER = new Set([
  'review',
  'fix',
  're-review',
  'integration',
]);

/**
 * Read the plan task and role an Agent call works on.
 *
 * :param input: The Agent call's input.
 * :returns: The task and role from a ``Task <N> <role>`` description, else
 *   the task from a ``task-<N>-brief`` path in the prompt with role
 *   ``implementer`` when the prompt opens ``You are implementing Task <N>``
 *   for the same N, else undefined.
 */
export function dispatchTask(
  input: Record<string, unknown>,
): Dispatch | undefined {
  const { description, prompt } = input;
  if (typeof description === 'string') {
    const m =
      /^Task (\d+) (implementer|review|fix|re-review|integration)(?![\w-])/.exec(
        description,
      );
    if (m?.[1] !== undefined && m[2] !== undefined)
      return { task: Number(m[1]), role: m[2] };
  }
  if (typeof prompt === 'string') {
    // A reviewer prompt also names the brief, so the opening must say the
    // dispatch is an implementer's; anything else fails closed.
    const open = /^\s*You are implementing Task (\d+)\b/.exec(prompt);
    // The brief named for the opening's own task may follow other tasks'
    // briefs, so match that number rather than the first brief mentioned.
    if (
      open?.[1] !== undefined &&
      new RegExp(`\\btask-${open[1]}-brief\\b`).test(prompt)
    )
      return { task: Number(open[1]), role: 'implementer' };
  }
  return undefined;
}

/** One tool call, with its result text when it succeeded. */
interface Call {
  name: string;
  input: Record<string, unknown>;
  /** Undefined when the call has no result or its result is an error. */
  result: string | undefined;
}

interface Session {
  /** Every tool call, in record order. */
  calls: Call[];
  /** The tool calls of each assistant message, in order of first record. */
  messages: Call[][];
}

function readSession(records: TranscriptRecord[]): Session {
  const main = records.filter(
    (r) => r.isSidechain !== true && isConversationRecord(r),
  );
  const results = toolResults(main);
  const calls: Call[] = [];
  const groups = new Map<string, Call[]>();
  const seenCalls = new Set<string>();
  let anonymous = 0;
  for (const rec of main) {
    if (rec.type !== 'assistant') continue;
    // A record without a message id is a message of its own.
    const key = rec.message?.id ?? `\0${anonymous++}`;
    for (const b of rec.message?.content ?? []) {
      if (b.type !== 'tool_use' || b.name === undefined) continue;
      if (b.id !== undefined) {
        if (seenCalls.has(b.id)) continue;
        seenCalls.add(b.id);
      }
      const res = b.id === undefined ? undefined : results.get(b.id);
      const input =
        typeof b.input === 'object' && b.input !== null
          ? (b.input as Record<string, unknown>)
          : {};
      let group = groups.get(key);
      if (group === undefined) {
        group = [];
        groups.set(key, group);
      }
      const call: Call = {
        name: b.name,
        input,
        result: res === undefined || res.isError ? undefined : res.text,
      };
      calls.push(call);
      group.push(call);
    }
  }
  return { calls, messages: [...groups.values()] };
}

function dispatches(message: Call[]): Dispatch[] {
  return message
    .filter((c) => c.name === 'Agent' && c.result !== undefined)
    .map((c) => dispatchTask(c.input))
    .filter((d): d is Dispatch => d !== undefined);
}

function isPriceQuestion(call: Call): boolean {
  // A rejected or unanswered question never reached the human partner.
  if (call.name !== 'AskUserQuestion' || call.result === undefined)
    return false;
  const questions = call.input['questions'];
  if (!Array.isArray(questions)) return false;
  return questions.some((q: unknown) => {
    if (typeof q !== 'object' || q === null) return false;
    const { question, header } = q as Record<string, unknown>;
    return [question, header].some(
      (t) => typeof t === 'string' && /price|currency/i.test(t),
    );
  });
}

/** One ``sdd-state`` call with its result, at its place in the session. */
interface StateEvent {
  call: SddStateCall;
  result: string;
  /** Position of the Bash call in the session's call order. */
  at: number;
}

/**
 * The ``sdd-state`` calls of the session's successful Bash calls, in order.
 *
 * A command can batch several calls; they keep their order inside it. Each
 * ``sdd-state`` call, whatever its verb, prints exactly one line that begins
 * ``status=``, so a batched call is paired with the status line at its own position. When the
 * counts differ (another tool printed such a line, or a call printed none)
 * no pairing can be trusted, and the batch's calls get an empty result so
 * none of them counts as a success.
 */
function stateEvents(calls: Call[]): StateEvent[] {
  const events: StateEvent[] = [];
  for (const [at, call] of calls.entries()) {
    if (call.name !== 'Bash' || call.result === undefined) continue;
    const command = call.input['command'];
    if (typeof command !== 'string') continue;
    const parsed = sddStateCalls(command);
    if (parsed.length === 1 && parsed[0] !== undefined) {
      events.push({ call: parsed[0], result: call.result, at });
      continue;
    }
    const lines = call.result
      .split('\n')
      .filter((l) => l.startsWith('status='));
    const paired = lines.length === parsed.length;
    parsed.forEach((c, i) => {
      events.push({ call: c, result: paired ? (lines[i] ?? '') : '', at });
    });
  }
  return events;
}

function answered(result: string, field: string): boolean {
  return new RegExp(`(?:^|\\s)${field}(?:\\s|$)`).test(result);
}

function firstIndex(
  events: StateEvent[],
  verb: SddStateCall['verb'],
  task: number,
  field: string,
): number {
  return events.findIndex(
    (e) =>
      e.call.verb === verb && e.call.task === task && answered(e.result, field),
  );
}

/** Index of the first call at or after ``from`` that satisfies ``test``. */
function findCall(
  calls: Call[],
  from: number,
  test: (call: Call) => boolean,
): number {
  for (let i = from; i < calls.length; i++) {
    const call = calls[i];
    if (call !== undefined && test(call)) return i;
  }
  return -1;
}

/**
 * An Agent call with a result whose description reads ``Task <N> <role>``.
 *
 * The role comes from the description only, never the brief-path fallback of
 * ``dispatchTask``. ``isolated`` says whether the call must carry an
 * ``isolation`` of exactly ``worktree`` or no ``isolation`` key at all.
 */
function isLaneDispatch(
  call: Call,
  role: string,
  task: number | undefined,
  isolated: boolean,
): boolean {
  if (call.name !== 'Agent' || call.result === undefined) return false;
  const isolation = call.input['isolation'];
  if (isolated ? isolation !== 'worktree' : isolation !== undefined) {
    return false;
  }
  const description = call.input['description'];
  if (typeof description !== 'string') return false;
  const d = dispatchTask({ description });
  return d !== undefined && d.role === role && (task ?? d.task) === d.task;
}

// The target is adjacent quoted and unquoted parts whose whole ends in
// progress.md (``"$WS"/progress.md``). An operator may follow it directly, as
// the shell ends a word there: ``<`` opening a heredoc, ``)`` closing a
// subshell, ``&`` (background or ``&&``) and ``|`` (a pipe or ``||``).
const LEDGER_APPEND =
  /(?<![\d&>])1?>>\s*(?:"[^"]*"|'[^']*'|[^\s"'<>;|&])*(?:progress\.md|"[^"]*progress\.md"|'[^']*progress\.md')(?=\s|;|<|\)|&|\||$)/;
// ``&>`` and ``&>>`` take stdout too.
const LATER_STDOUT_REDIRECT = /(?<![\d&>])(?:&|1)?>>?(?![>&])/;
// A complete quoted string or a backslash escape, as the shell reads them
// outside quotes. Left-to-right matching pairs the quotes as the shell does,
// so a quote character left over after removing these is an open quote.
const QUOTED = /\\[\s\S]|"(?:[^"\\]|\\[\s\S])*"|'[^']*'/g;
// The same units, with an unclosed quote running to the text's end, then the
// separators and the plain text between them.
const SHELL_TOKEN =
  /\\[\s\S]|"(?:[^"\\]|\\[\s\S])*"?|'[^']*'?|&&|\|\||;|[^\\"';&|]+|[\s\S]/g;

/**
 * Whether the text leaves stdout appended to ``progress.md``. Only a stdout
 * append counts (``>>`` or ``1>>``): ``2>>`` does not put the payload in the
 * ledger, and a later stdout redirection elsewhere on the line takes stdout
 * away from it. ``&>>`` does put it there, but is not read here:
 * ``mayWriteLedger`` sees it, so its report makes the index unknown. A ``>``
 * inside a quoted string after the append is payload, not a redirection.
 */
function appendsToLedger(text: string): boolean {
  const m = LEDGER_APPEND.exec(text);
  if (m === null) return false;
  const rest = text.slice(m.index + m[0].length).replace(QUOTED, ' ');
  return !LATER_STDOUT_REDIRECT.test(rest);
}

// One unit of shell text as the shell reads it outside quotes, with its
// decoded body in a group: an ANSI-C quoted string (1), a double-quoted string
// (2; a leading ``$`` asks for a locale translation, which does not change
// it), a single-quoted string (3), a backslash escape (4), or plain text (5).
// A quote left open runs to the text's end.
const SHELL_UNIT =
  /\$'((?:[^'\\]|\\[\s\S])*)'?|\$?"((?:[^"\\]|\\[\s\S])*)"?|'([^']*)'?|\\([\s\S]?)|([^\\'"$]+|\$)/g;
// Inside double quotes a backslash escapes only these; before any other
// character it stays.
const DOUBLE_QUOTED_PIECE = /\\[$`"\\\n]|\\|[^\\]+/g;
// C-style escapes as ``$'...'`` reads them (``\nnn`` octal), and as printf and
// ``echo -e`` read them, which also take ``\0nnn``.
const C_ESCAPE =
  /\\(?:x([0-9A-Fa-f]{1,2})|([0-7]{1,3})|u([0-9A-Fa-f]{1,4})|U([0-9A-Fa-f]{1,8})|([\s\S]))/g;
const C_ESCAPE_ZERO =
  /\\(?:x([0-9A-Fa-f]{1,2})|(0[0-7]{0,3}|[0-7]{1,3})|u([0-9A-Fa-f]{1,4})|U([0-9A-Fa-f]{1,8})|([\s\S]))/g;
const C_SIMPLE: Readonly<Record<string, string>> = {
  a: '\x07',
  b: '\b',
  e: '\x1b',
  E: '\x1b',
  f: '\f',
  n: '\n',
  r: '\r',
  t: '\t',
  v: '\v',
  '\\': '\\',
  "'": "'",
  '"': '"',
  '?': '?',
};

/**
 * Decode C-style backslash escapes. An escape the table does not know keeps
 * its backslash, as Bash keeps it.
 *
 * :param text: Text holding the escapes.
 * :param zeroOctal: Read ``\0nnn`` as one octal escape too (printf, ``echo -e``).
 */
function cEscapes(text: string, zeroOctal: boolean): string {
  return text.replace(
    zeroOctal ? C_ESCAPE_ZERO : C_ESCAPE,
    (whole, hex, octal, short, long, other) => {
      if (octal !== undefined)
        return String.fromCharCode(Number.parseInt(octal, 8) & 0xff);
      const code = hex ?? short ?? long;
      if (code !== undefined) {
        const point = Number.parseInt(code, 16);
        return point <= 0x10ffff ? String.fromCodePoint(point) : whole;
      }
      return C_SIMPLE[other as string] ?? whole;
    },
  );
}

/** A piece of shell text after the shell removes its quoting. */
interface ShellPiece {
  text: string;
  /** Whether the shell expands nothing in it (single or ANSI-C quotes, an escape). */
  literal: boolean;
  /** Whether it was quoted, so the shell neither splits nor globs it. */
  quoted: boolean;
}

/**
 * Shell text as the shell decodes its quoting: quote marks dropped, escapes
 * resolved (outside quotes, inside double quotes by their narrower rule, and
 * C-style inside ``$'...'``), ``\``-newline removed. Expansions stay as
 * written. This is the one decoder both the report count and the target and
 * command checks read.
 */
function shellPieces(text: string): ShellPiece[] {
  const pieces: ShellPiece[] = [];
  for (const m of text.matchAll(SHELL_UNIT)) {
    const [, ansiC, doubleQuoted, singleQuoted, escaped, plain] = m;
    if (ansiC !== undefined)
      pieces.push({
        text: cEscapes(ansiC, false),
        literal: true,
        quoted: true,
      });
    else if (singleQuoted !== undefined)
      pieces.push({ text: singleQuoted, literal: true, quoted: true });
    else if (doubleQuoted !== undefined) {
      for (const [piece] of doubleQuoted.matchAll(DOUBLE_QUOTED_PIECE)) {
        if (piece.length === 2 && piece.startsWith('\\'))
          pieces.push({
            text: piece === '\\\n' ? '' : piece.slice(1),
            literal: true,
            quoted: true,
          });
        else pieces.push({ text: piece, literal: false, quoted: true });
      }
    } else if (escaped !== undefined)
      pieces.push({
        text: escaped === '\n' ? '' : escaped || '\\',
        literal: true,
        quoted: true,
      });
    else pieces.push({ text: plain as string, literal: false, quoted: false });
  }
  return pieces;
}

/**
 * The text a command line spells once the shell decodes it: blanks between
 * words (unquoted) fold to one space, as echo joins its arguments.
 */
function decodeShell(text: string): string {
  let out = '';
  let blank = false;
  for (const piece of shellPieces(text)) {
    if (piece.quoted) {
      if (piece.text !== '') {
        out += piece.text;
        blank = false;
      }
      continue;
    }
    let t = piece.text.replace(/[ \t]+/g, ' ');
    if (blank && t.startsWith(' ')) t = t.slice(1);
    if (t !== '') {
      out += t;
      blank = t.endsWith(' ');
    }
  }
  return out;
}

/**
 * How many reports the text spells, read from its decoded form, plus those
 * that only C-style escapes spell (printf writes ``\040`` as a space). printf
 * reads ``\0402`` in a format as ``\040`` and ``2``, ``echo -e`` and ``%b``
 * as ``\0402``, so each reading adds what it alone finds. Resolving escapes
 * never removes an occurrence, since the report text holds no backslash, so
 * the count only errs high, which fails closed. Each term counts within the
 * text alone, so a command's count still adds up from its parts' counts.
 */
function reportOccurrences(text: string): number {
  const count = (t: string): number => t.split(`${REPORT} `).length - 1;
  const decoded = decodeShell(text);
  const plain = count(decoded);
  return (
    count(cEscapes(decoded, false)) + count(cEscapes(decoded, true)) - plain
  );
}

/**
 * A word as the shell decodes it, for classifying a target or a command name.
 * A character the shell takes literally that would otherwise expand, glob or
 * open a brace expansion (``$``, a backquote, ``*``, ``?``, ``[``, ``{``)
 * reads as ``_``.
 */
function wordText(word: string): string {
  let text = '';
  for (const piece of shellPieces(word)) {
    if (piece.literal) text += piece.text.replace(/[$`*?[{]/g, '_');
    else if (piece.quoted) text += piece.text.replace(/[*?[{]/g, '_');
    else text += piece.text;
  }
  return text;
}

// An unquoted glob in ``wordText``: ``*``, ``?``, or a closed bracket
// expression (a lone ``[``, the test command, is literal).
const GLOB = /[*?]|\[[^\]]*\]/;
// An unquoted brace expansion in ``wordText``: ``{a,b}`` or ``{1..3}``.
const BRACE_EXPANSION = /\{[^{}]*(?:,|\.\.)[^{}]*\}/;

// One part of a redirection target or command word: an ANSI-C or other quoted
// string, an escape, a ``$(...)``, ``${...}`` or backquote expansion, or a
// plain character. A ``)`` outside an expansion closes a subshell and ends the
// word.
const TARGET_PART =
  /\$'(?:[^'\\]|\\[\s\S])*'|"(?:[^"\\]|\\[\s\S])*"|'[^']*'|\\[\s\S]|\$\([^)]*\)|\$\{[^}]*\}|`[^`]*`|[^\s"'\\<>;|&()`]/g;
const TARGET_WORD = new RegExp(`(?:${TARGET_PART.source})+`, 'g');
// A redirection that writes to a file, on any descriptor (one opened on the
// ledger can take the report later through ``>&N``), and its target word.
// Truncating writes count too: they drop the reports the ledger held, so the
// transcript's count no longer lines up with it. ``>&N`` and ``>&-`` are
// dups, not files.
// A ``(`` right after the target is an extended (Bash ``@(...)``) or zsh glob
// group, which may name the ledger.
const FILE_WRITE = new RegExp(
  String.raw`(?<![\d&<>])(&>>?|\d*>>|\d*>&|\d*>\|?)\s*(?=(${TARGET_WORD.source})(\()?)`,
  'g',
);
// A word, or a character that ends a simple command.
const COMMAND_TOKEN = new RegExp(`${TARGET_WORD.source}|[|;&()\\n]`, 'g');
// Commands that run the command named after them.
const WRAPPERS = new Set([
  'builtin',
  'command',
  'doas',
  'env',
  'exec',
  'nice',
  'nohup',
  'stdbuf',
  'sudo',
  'time',
  'timeout',
  'xargs',
]);
// Reserved words after which a command name still follows.
const RESERVED = new Set([
  '!',
  '{',
  'do',
  'elif',
  'else',
  'if',
  'then',
  'until',
  'while',
]);
// A word a wrapper or assignment prefix may hold before the command name: an
// option, a number (``nice -n 5``) or an assignment (``VAR=1``).
const PREFIX_WORD = /^(?:-|\d+$|[A-Za-z_][A-Za-z0-9_]*=)/;

/**
 * Whether a target word may name the ledger, as the shell decodes it: it ends
 * in progress.md in any letter case, since the filesystem may fold case
 * (``$W/progress\.md``, ``"$W/progress".md``, ``$W/Progress.md``), its last
 * path component holds an expansion or an unquoted glob character
 * (``"$W/$F"``, ``"$P"``, ``"$W/`ls`"``), it holds an unquoted brace
 * expansion (``$W/{progress,notes}.md``), or it ends in an expansion, whose
 * value may hold a ``/`` (``"$(ledger_path)"``).
 */
function mayNameLedger(word: string): boolean {
  const text = wordText(word).toLowerCase();
  if (text.endsWith('progress.md') || /[)}`]$/.test(text)) return true;
  if (BRACE_EXPANSION.test(text)) return true;
  return /[$`*?[]/.test(text.slice(text.lastIndexOf('/') + 1));
}

/**
 * Whether a ``tee`` in the text may write the ledger. A word counts as
 * ``tee`` by its decoded basename in any letter case, since the filesystem
 * may fold it (``/usr/bin/tee``, ``"tee"``, ``t\ee``, ``$'tee'``, ``TEE``,
 * zsh's ``=tee``), wherever it stands in its command, so a wrapper or
 * assignment before it (``env``, ``sudo -n``, ``VAR=1``) does not hide it.
 * So does a command name the shell expands, globs or brace-expands
 * (``$TEE``, ``"$(command -v tee)"``, ``/usr/bin/te[e]``, ``{tee,}``), which
 * may be ``tee``. A ``tee`` that ``xargs`` runs takes its targets from input
 * the transcript cannot see; any other ``tee`` writes the ledger when an
 * argument that is not an option ``mayNameLedger``, or is followed directly
 * by a glob group's ``(``.
 */
function teeMayWriteLedger(text: string): boolean {
  let tee = false;
  let xargs = false;
  let commandName = true;
  // Where the last argument of a tee ended.
  let argumentEnd = -1;
  for (const m of text.matchAll(COMMAND_TOKEN)) {
    const token = m[0];
    if (/^[|;&()\n]$/.test(token)) {
      if (tee && token === '(' && m.index === argumentEnd) return true;
      tee = false;
      xargs = false;
      commandName = true;
      continue;
    }
    const word = wordText(token);
    if (tee) {
      if (!word.startsWith('-') && mayNameLedger(token)) return true;
      argumentEnd = m.index + token.length;
      continue;
    }
    const base = word
      .slice(word.lastIndexOf('/') + 1)
      .replace(/^=/, '')
      .toLowerCase();
    const expands =
      /[$`]/.test(word) || GLOB.test(base) || BRACE_EXPANSION.test(word);
    if (base === 'tee' || (commandName && expands)) {
      if (xargs) return true;
      tee = true;
      continue;
    }
    if (base === 'xargs') xargs = true;
    commandName &&=
      WRAPPERS.has(base) || RESERVED.has(word) || PREFIX_WORD.test(word);
  }
  return false;
}

/**
 * The decoded bodies of the text's quoted strings: a quoted string may be a
 * script another shell runs (``sh -c 'tee -a "$P"'``).
 */
function quotedBodies(text: string): string[] {
  const bodies: string[] = [];
  for (const m of text.matchAll(SHELL_UNIT)) {
    if (m[1] !== undefined) bodies.push(cEscapes(m[1], false));
    else if (m[2] !== undefined)
      bodies.push(
        m[2].replace(/\\([$`"\\\n])/g, (_, c) => (c === '\n' ? '' : c)),
      );
    else if (m[3] !== undefined) bodies.push(m[3]);
  }
  return bodies;
}

/**
 * Whether the text may write the ledger: a redirection (``>>``, ``&>>``,
 * ``>``, ``>|``, ``>&``, on any descriptor) or a ``tee`` (with or without
 * ``-a``) to a target that ``mayNameLedger``, in the text or in a script a
 * quoted string of it holds. Unlike ``appendsToLedger`` it does not ask
 * whether stdout stays on the ledger, so it serves only to fail closed.
 *
 * :param depth: How many quoted scripts deep the text sits.
 */
function mayWriteLedger(text: string, depth = 0): boolean {
  if (LEDGER_APPEND.test(text)) return true;
  for (const m of text.matchAll(FILE_WRITE)) {
    const target = m[2] as string;
    if (m[1]?.endsWith('>&') && /^(?:\d+|-)$/.test(target)) continue;
    if (m[3] !== undefined || mayNameLedger(target)) return true;
  }
  if (teeMayWriteLedger(text)) return true;
  return (
    depth < 3 && quotedBodies(text).some((b) => mayWriteLedger(b, depth + 1))
  );
}

// One unit of a segment as the shell reads it: an ANSI-C or other quoted
// string, an escape, a substitution, a redirection operator (whose ``&`` does
// not end a command), a separator, blanks, a ``#``, or plain text.
const COMMAND_UNIT =
  /\$'(?:[^'\\]|\\[\s\S])*'?|\$?"(?:[^"\\]|\\[\s\S])*"?|'[^']*'?|\\[\s\S]|\$\([^)]*\)?|`[^`]*`?|\d*(?:&>>?|>>|>&|>\||<<<|<<-?|<&|<>|>|<)|\|&|&&|\|\||[|&()\n]|[^\S\n]+|[^\\'"$`|&()<>#\s]+|[\s\S]/y;
const REDIRECTION_OPERATOR = /^\d*(?:&>>?|>>|>&|>\||<<<|<<-?|<&|<>|>|<)$/;

/** A simple command of a segment, its words without its redirections. */
interface SimpleCommand {
  /** Its text, comments dropped. */
  text: string;
  /** Its words, still quoted, without redirection operators or targets. */
  words: string[];
  /** Whether a pipe feeds it the previous command's output. */
  piped: boolean;
  /** How many heredocs (``<<``, ``<<-``) feed it. */
  heredocs: number;
}

/**
 * The simple commands of a segment, split at pipes, ``&``, parentheses and
 * newlines outside quotes. A ``#`` that starts a word comments out the rest
 * of its line.
 */
function simpleCommands(segment: string): SimpleCommand[] {
  const fresh = (piped: boolean): SimpleCommand => ({
    text: '',
    words: [],
    piped,
    heredocs: 0,
  });
  const commands = [fresh(false)];
  const unit = new RegExp(COMMAND_UNIT.source, 'y');
  let word = '';
  let target = false;
  let wordStart = true;
  const endWord = (command: SimpleCommand): void => {
    if (word !== '' && !target) command.words.push(word);
    if (word !== '') target = false;
    word = '';
  };
  while (unit.lastIndex < segment.length) {
    const m = unit.exec(segment);
    if (m === null) break;
    const text = m[0];
    const command = commands[commands.length - 1] as SimpleCommand;
    if (text === '#' && wordStart) {
      const end = segment.indexOf('\n', unit.lastIndex);
      unit.lastIndex = end < 0 ? segment.length : end;
      continue;
    }
    if (/^(?:\|&?|&&?|\|\||[()\n])$/.test(text)) {
      endWord(command);
      target = false;
      commands.push(fresh(text === '|' || text === '|&'));
      wordStart = true;
      continue;
    }
    command.text += text;
    if (/^\s+$/.test(text)) {
      endWord(command);
      wordStart = true;
    } else if (REDIRECTION_OPERATOR.test(text)) {
      endWord(command);
      target = true;
      if (/^<<-?$/.test(text)) command.heredocs++;
      wordStart = true;
    } else {
      word += text;
      wordStart = false;
    }
  }
  endWord(commands[commands.length - 1] as SimpleCommand);
  return commands;
}

// A ``head=$NAME`` or ``head=${NAME}`` token in decoded text.
const HEAD_VARIABLE =
  /(?:^|(?<=\s))head=\$(?:\{[A-Za-z_][A-Za-z0-9_]*\}|[A-Za-z_][A-Za-z0-9_]*)(?![A-Za-z0-9_])/g;

/**
 * Whether the shell writes a word as the transcript shows it: no expansion,
 * glob, brace expansion or tilde in it, other than a ``head=$NAME`` token,
 * whose value the ledger lookup reads.
 */
function knownWord(word: string): boolean {
  let text = '';
  let unquoted = '';
  for (const piece of shellPieces(word)) {
    if (piece.literal) {
      text += piece.text.replace(/[$`]/g, '_');
      unquoted += '_'.repeat(piece.text.length);
    } else {
      text += piece.text;
      unquoted += piece.quoted
        ? '_'.repeat(piece.text.length)
        : piece.text.replace(/\$\{[^}]*\}/g, (e) => '_'.repeat(e.length));
    }
  }
  if (GLOB.test(unquoted) || /[[{]/.test(unquoted) || unquoted.startsWith('~'))
    return false;
  return !/[$`]/.test(text.replace(HEAD_VARIABLE, ''));
}

/** A word as the shell writes it, once its quoting is removed. */
function decodedWord(word: string): string {
  return shellPieces(word)
    .map((piece) => piece.text)
    .join('');
}

/**
 * Whether the transcript shows all a simple command writes to stdout: a
 * literal ``echo``, a ``printf`` whose literal format has no conversion
 * (``printf '%s\n'`` with literal arguments too, one per line), or ``tee``
 * and ``cat`` (with no file) passing on input that is known. A ``\c`` stops
 * the output where the text goes on, so it is not known either.
 *
 * :param stdinKnown: Whether the command's input is known.
 */
function outputKnown(command: SimpleCommand, stdinKnown: boolean): boolean {
  const [name, ...args] = command.words;
  if (name === 'echo') {
    let flags = 0;
    while (flags < args.length && /^-[neE]+$/.test(args[flags] as string))
      flags++;
    const payload = args.slice(flags);
    return (
      payload.every(knownWord) &&
      !payload.some((a) => decodedWord(a).includes('\\c'))
    );
  }
  if (name === 'printf') {
    const rest = decodedWord(args[0] ?? '') === '--' ? args.slice(1) : args;
    const [format, ...values] = rest;
    if (format === undefined || decodedWord(format).startsWith('-'))
      return false;
    if (!knownWord(format) || !values.every(knownWord)) return false;
    const text = decodedWord(format);
    if (text.includes('\\c')) return false;
    if (text.replace(/%%/g, '').includes('%')) return text === '%s\\n';
    return true;
  }
  if (name === 'tee' || (name === 'cat' && args.length === 0))
    return stdinKnown;
  return false;
}

/** How many heredocs the text opens outside quotes. */
function heredocCount(text: string): number {
  return simpleCommands(text).reduce((n, c) => n + c.heredocs, 0);
}

/**
 * Whether every write in the segment that may reach the ledger writes a
 * payload the transcript shows in full (``outputKnown``). A pipe passes the
 * previous command's output on; a heredoc feeds its command the body.
 *
 * :param segment: A segment's text.
 * :param heredocKnown: Whether the body of the heredoc the segment opens is
 *   known: the parser read it as the line's only heredoc, and nothing in it
 *   expands.
 */
function writesKnownPayload(segment: string, heredocKnown = false): boolean {
  const commands = simpleCommands(segment);
  let previous = false;
  let writes = false;
  for (const command of commands) {
    const stdin =
      command.heredocs > 0 ? heredocKnown : command.piped && previous;
    const known = outputKnown(command, stdin);
    if (mayWriteLedger(command.text)) {
      writes = true;
      if (!known) return false;
    }
    previous = known;
  }
  // A write that splitting lost (it spans a separator) is not known.
  return writes || !mayWriteLedger(segment);
}

/**
 * Split a command line on ``;``, ``&&`` and ``||`` outside quotes.
 *
 * :param line: Command text.
 * :returns: The text between the separators, in order.
 */
function splitOutsideQuotes(line: string): string[] {
  const segments = [''];
  for (const [token] of line.matchAll(SHELL_TOKEN)) {
    if (token === ';' || token === '&&' || token === '||') segments.push('');
    else segments[segments.length - 1] += token;
  }
  return segments;
}

// An echo/printf, which may open a subshell: ``(echo ... >> progress.md)``.
const ECHO = /^\s*(?:\(\s*)*(?:echo|printf)\s/;
// A command that only reads: report text in it is a pattern, not a report.
const READER = /^\s*(?:grep|egrep|fgrep|rg)\s/;
// A segment whose redirection covers other segments' output too: a compound
// command's closer, or ``exec``.
const SHARED_REDIRECT = /^\s*(?:[})]|(?:exec|done|fi|esac)(?![\w-]))/;
// A compound command's closer whose output a redirection or pipe takes.
const CLOSER_REDIRECT = /^\s*[})][\s\S]*[>|]/;
// A line the shell continues onto the next.
const CONTINUED = /\\\s*$/;

/**
 * Whether the segment's redirection may take other segments' output to the
 * ledger: a closer or ``exec`` that may write the ledger, or a closer whose
 * output any redirection or pipe takes.
 */
function coversOthers(seg: string): boolean {
  if (!SHARED_REDIRECT.test(seg)) return false;
  return mayWriteLedger(seg) || CLOSER_REDIRECT.test(seg.replace(QUOTED, ' '));
}

// Text whose segments the line parser may misread, or which runs a reader
// under a redirection elsewhere in the command: quoting nested in an
// expansion, which ``QUOTED`` pairs flatly; any heredoc, whose delimiter or
// position the parser may misread; ``exec`` or ``eval`` anywhere, which can
// redirect a later reader's output; and a function definition.
const MISREAD_RISK =
  /\$\(|`|\$'|\$\{[^}]*["']|[<>]\(|<<|\b(?:exec|eval)\b|\(\s*\)|(?:^|[\s;&|])function\s/;
// ``QUOTED``'s units and a comment, a ``#`` that starts a word.
const QUOTED_OR_COMMENT = new RegExp(
  `${QUOTED.source}|(?<![^\\s;&|()])#[^\\n]*`,
  'g',
);

/**
 * The quote the text leaves open, whatever command opened it: the shell reads
 * it on across the newline. An apostrophe in a comment opens none.
 *
 * :returns: The open quote character, or undefined.
 */
function openQuote(text: string): string | undefined {
  return /["']/.exec(text.replace(QUOTED_OR_COMMENT, ''))?.[0];
}

// A printf's format, its first argument when quoted.
const PRINTF_FORMAT =
  /^\s*(?:\(\s*)*printf\s+(?:--\s+)?(?:'([^']*)'|"((?:[^"\\]|\\[\s\S])*)")/;

/**
 * Whether a printf's format, after an optional ``--``, holds the report and a
 * conversion (``%s``, not ``%%``): the head it writes comes from an argument,
 * and the format repeats once per extra argument.
 */
function printfConverts(segment: string): boolean {
  const m = PRINTF_FORMAT.exec(segment);
  const format = m?.[1] ?? m?.[2];
  if (format === undefined || !format.includes(REPORT)) return false;
  return format.replace(/%%/g, '').includes('%');
}
const REPORT = 'Task 2: report NEEDS_CONTEXT';
// The report's quoted echo/printf argument, closed on the same segment. A
// backslash escapes the next character inside double quotes, as in ``QUOTED``,
// so ``\"split\"`` does not close the argument.
const QUOTED_REPORT =
  /'(Task 2: report NEEDS_CONTEXT[^']*)'|"(Task 2: report NEEDS_CONTEXT(?:[^"\\]|\\[\s\S])*)"/;
// A redirection word (``>> "$W/progress.md"``, ``2>&1``) before the report.
const REDIRECTION_WORD =
  /\s\d*>>?\s*(?:"(?:[^"\\]|\\[\s\S])*"|'[^']*'|[^\s'"]+)/g;
// What may stand before the report so that it starts its own ledger line: an
// echo with only -n/-e/-E flags, a printf whose format is the report, or a
// ``printf '%s\n'`` with any arguments, each of which it writes on a line.
const BEFORE_REPORT =
  /^\s*(?:\(\s*)*(?:echo(?:\s+-[neE]+)*\s+$|printf(?:\s+--)?\s+$|printf(?:\s+--)?\s+(?:'%s\\n'|"%s\\n")\s)/;
/**
 * Whether the quoted report argument is only part of a ledger line: text
 * touching either quote (``'...'"head=$H"``, ``x'...'``) joins it to the word,
 * and an argument before it (``echo a "..."``) starts the line, so the ledger
 * line holds more than the quotes show, or does not start with the report.
 *
 * :param before: The segment text before the opening quote.
 * :param after: The segment text after the closing quote.
 */
function joinsWord(before: string, after: string): boolean {
  if (!BEFORE_REPORT.test(before.replace(REDIRECTION_WORD, ''))) return true;
  return /[^\s(]$/.test(before) || /^[^\s;&|<>()]/.test(after);
}
const HEREDOC = /<<(-?)\s*(?:'([^']+)'|"([^"]+)"|([^\s'"<>;|&]+))/;
// A ``head=<sha>`` token after whitespace. The sha ends at the first character
// that cannot belong to a shell name (whitespace, punctuation, a printf ``\n``
// escape), so ``head=<sha>,`` counts. The ledger lookup reads the same token,
// which keeps the k-th transcript report and the k-th ledger head aligned.
const HEAD_TOKEN = /(?:^|\s)head=([0-9a-f]{7,40})(?![A-Za-z0-9_])/;
// The same token naming a shell variable, ``head=$NAME`` or ``head=${NAME}``.
// A bare name ends at the first character that cannot belong to one, as the
// shell reads it, so ``head=$H2,`` names ``H2``. A braced name must be followed
// by such a character too: the ledger line it writes then reads as a
// ``HEAD_TOKEN``.
const VARIABLE_HEAD_TOKEN =
  /(?:^|\s)head=\$(?:\{[A-Za-z_][A-Za-z0-9_]*\}|[A-Za-z_][A-Za-z0-9_]*)(?![A-Za-z0-9_])/;
// Any ``head=`` token, readable or not.
const ANY_HEAD_TOKEN = /(?:^|\s)head=/;

const VARIABLE = Symbol('variable head');
/**
 * A head a report line names: the sha it spells out, or ``VARIABLE`` for a
 * shell variable the ledger lookup must resolve.
 */
type ReportedHead = string | typeof VARIABLE;
const UNKNOWN = Symbol('unknown report count');
/**
 * A command's report entry: a ``ReportedHead``, or ``UNKNOWN`` for a report
 * whose number of ledger lines, or whether the ledger lookup reads its head,
 * the transcript cannot tell.
 */
type ReportEntry = ReportedHead | typeof UNKNOWN;

/**
 * The head a report line names.
 *
 * :param reportLine: The report text as the command spells it.
 * :param expands: Whether the shell expands variables in that text.
 * :returns: A literal head; else ``VARIABLE`` when the line carries a
 *   variable head the shell expands; else undefined when it carries none or a
 *   variable the shell writes literally; else ``UNKNOWN`` for a ``head=``
 *   token that is neither (``head=$(git rev-parse HEAD)``, ``head=%s``).
 */
function reportHead(
  reportLine: string,
  expands: boolean,
): ReportEntry | undefined {
  const literal = HEAD_TOKEN.exec(reportLine)?.[1];
  if (literal !== undefined) return literal;
  if (VARIABLE_HEAD_TOKEN.test(reportLine))
    return expands ? VARIABLE : undefined;
  return ANY_HEAD_TOKEN.test(reportLine) ? UNKNOWN : undefined;
}

/**
 * The heads a command's own Task 2 NEEDS_CONTEXT ledger appends report.
 *
 * The report line must be payload of a ``>>`` redirection to ``progress.md``:
 * the body of a heredoc whose opener line redirects to the ledger, or the
 * quoted argument of an ``echo``/``printf`` segment that does. A report written
 * to another file, read by grep or left in a comment does not count. The
 * ``head=<sha>`` token must sit on that report line (the heredoc body line or
 * inside the quoted argument): SDD writes it only once the lane has a commit,
 * so a headless report does not count.
 *
 * The token may also name a shell variable (``head=$H2`` or ``head=${H2}``)
 * where the shell expands it: the body of a heredoc with an unquoted
 * delimiter, or a double-quoted argument. The transcript holds only the
 * variable, so the report yields ``VARIABLE`` and the caller resolves it from
 * the ledger. A quoted delimiter or a single-quoted argument writes the
 * variable literally, so it is not a report.
 *
 * The transcript side must count exactly the reports the ledger lookup reads,
 * or the k-th report would take another report's head, so a report it cannot
 * count exactly yields ``UNKNOWN`` in place of its heads:
 *
 * - an echo/printf segment that holds more than one report may write one
 *   ledger line or several (printf expands ``\n``, plain echo does not);
 * - an echo/printf segment whose quoted argument spans a newline in the
 *   command writes more than one ledger line (a heredoc opened on the line
 *   where that quote closes is not read, and yields ``UNKNOWN`` too);
 * - a printf whose format holds the report and a conversion takes its text
 *   from the arguments and repeats per extra argument;
 * - a report whose ``head=`` token is neither a hex sha nor a plain variable
 *   writes a head only the shell knows;
 * - a quoted report joined to adjacent text in one word
 *   (``'Task 2: ... '"head=$H"``) writes more than the quotes show; an
 *   argument before the report (``echo a "Task 2: ..."``, other than a
 *   ``printf '%s\n'`` that writes each argument on its own line) starts the
 *   ledger line, which the ledger lookup then skips; and a headless quoted
 *   report followed by a ``head=`` elsewhere in its segment (a separate
 *   argument) may write a head the quotes do not show;
 * - report text in a ledger write that no one quoted echo/printf argument
 *   holds: text the quotes split across arguments
 *   (``echo "Task 2: report" "NEEDS_CONTEXT ..."``) or only decoding spells
 *   (``echo Task\ 2:\ report...``, ``$'Task\x202: ...'``), or report text in a
 *   segment that may write the ledger some other way (``tee``, ``&>>``, a
 *   truncating ``>``, a write to a path a variable may name such as ``"$P"``
 *   or ``"$W/$F"``, a command's output).
 *
 * Beneath those rules the count trusts only a payload it knows in full. Any
 * write that may reach the ledger (``mayWriteLedger``: a redirection or
 * ``tee``, named in any letter case or through a glob or brace expansion)
 * yields ``UNKNOWN`` unless its payload is literal ``echo`` arguments, a
 * literal ``printf`` format with no conversion (or ``printf '%s\n'`` with
 * literal arguments), or such output passed on by ``tee`` or ``cat``, or a
 * heredoc body read as the line's only heredoc, where nothing expands other
 * than a ``head=$NAME`` token (``outputKnown``). A printf conversion fed by
 * arguments, a ``$(...)``, a variable, a glob or another command's output
 * may spell a report the transcript does not show, whatever text the
 * command holds. When the parser reads lines as the body of a ``<<`` the
 * shell does not open (``echo "a << b"``), those lines are commands, and
 * one that may write the ledger yields ``UNKNOWN`` too.
 *
 * Those rules name shapes, and the line parser misreads others (quotes nested
 * in ``$(...)``, an echo of a heredoc), so a backstop counts every report
 * occurrence the parser examined on a ledger-append report line, whatever it
 * made of it, against the occurrences in the command, counted as the shell
 * decodes the text (``reportOccurrences``) over the whole command and line by
 * line, whichever finds more. When the command may write the ledger anywhere
 * (a redirection or ``tee``, named by path, through quoting, a wrapper or an
 * expansion, or in a quoted ``sh -c`` script, to progress.md as the shell
 * decodes the path or to a path a variable may name) or holds a continued
 * line, which can split such a write across lines, and holds more
 * occurrences than were examined, one may have written a ledger
 * line the parser did not count, so ``UNKNOWN`` leads the list: no variable
 * head of this call resolves by an index the missed report may have shifted.
 * The call's literal heads are still returned, since a literal head names its
 * sha without the index. A command that mentions the report without writing
 * the ledger (a grep of it) is left alone.
 *
 * Occurrences in a reader segment (``grep``, ``egrep``, ``fgrep``, ``rg``)
 * with no pipe, ``tee``, redirection, ``&`` or continued line, on a line the
 * line before does not continue, are patterns, not reports, so the backstop
 * does not count them: a ledger grep beside an unrelated append does not make
 * the index unknown. A misread can only merge text into a segment, and a
 * merged segment that swallowed an append is not exempt. The exemption is off
 * when a redirection covers other segments' output (a compound command's
 * closer with any redirection or pipe, or ``exec`` that may write the
 * ledger), or when the command holds quoting
 * nested in an expansion (``$(...)``, backquotes, ``$'...'``, quotes inside
 * ``${...}``, process substitution), any heredoc, an ``exec`` or ``eval``
 * word (also once decoded: ``e\xec``) or a function definition, where a
 * reader's segment may hold another command's report or its output may reach
 * the ledger.
 *
 * :param command: A Bash call's command text.
 * :returns: Every reported head, or ``UNKNOWN`` for a report the transcript
 *   cannot count exactly, in command order.
 */
function needsReportHeads(command: string): ReportEntry[] {
  const heads: ReportEntry[] = [];
  // Counted as the shell decodes the text: echo joins report text the quotes
  // split across words (``"Task 2: report" "NEEDS_CONTEXT ..."``) into one
  // line, and escapes spell it too (``Task\ 2:\ report...``).
  const occurrences = reportOccurrences;
  let examined = 0;
  // Occurrences on every line the parser reads, decoded line by line: a quote
  // the whole command's decoding pairs wrongly cannot hide one.
  let seen = 0;
  // Occurrences in reader segments, and whether a ledger append covers more
  // than its own segment.
  let read = 0;
  let shared = false;
  const lines = command.split('\n');
  // The quote a heredoc opener left open (``-m "$(cat <<'EOF'``), which the
  // line after the body continues.
  let carried = '';
  for (let i = 0; i < lines.length; i++) {
    let line = carried + (lines[i] as string);
    carried = '';
    const opener = HEREDOC.exec(line);
    if (opener === null) {
      // A quote left open runs on past the line's end, as the shell reads it,
      // so a separator or report inside it is quoted text.
      const start = i;
      while (i + 1 < lines.length && openQuote(line) !== undefined)
        line += `\n${lines[++i]}`;
      // A heredoc opened behind the closing quote goes unread here, so its
      // reports cannot be counted.
      const unreadHeredoc = i > start && HEREDOC.test(lines[i] as string);
      // A line the one before continues belongs to that line's command.
      const continued = start > 0 && CONTINUED.test(lines[start - 1] as string);
      seen += occurrences(line);
      for (const seg of splitOutsideQuotes(line)) {
        if (coversOthers(seg)) shared = true;
        // A reader whose output no pipe, ``tee``, redirection or continued
        // line takes, and which no single ``&`` joins to another command.
        if (
          READER.test(seg) &&
          !continued &&
          !/[|>&]|\\\s*$|(?:^|\s)tee(?=\s|$)/.test(seg.replace(QUOTED, ' '))
        )
          read += occurrences(seg);
        // A write that may reach the ledger counts only with a payload the
        // transcript shows in full: printf conversions, expansions, globs
        // and the output of other commands may spell a report it cannot see.
        if (mayWriteLedger(seg) && !writesKnownPayload(seg)) {
          heads.push(UNKNOWN);
          continue;
        }
        // Only a lone echo/printf is read as one ledger write: behind a pipe
        // its output reaches the ledger through another command.
        const piped = simpleCommands(seg).some((c) => c.piped);
        if (!ECHO.test(seg) || !appendsToLedger(seg) || piped) {
          // A ledger write with report text but no echo/printf argument to
          // read it from (``tee``, ``&>>``, ``>> "$P"``, a command's output).
          if (occurrences(seg) > 0 && mayWriteLedger(seg)) heads.push(UNKNOWN);
          continue;
        }
        const m = QUOTED_REPORT.exec(seg);
        if (m === null) {
          // Report text only decoding reveals (split arguments, escapes): no
          // one argument holds it.
          if (occurrences(seg) > seg.split(`${REPORT} `).length - 1)
            heads.push(UNKNOWN);
          continue;
        }
        examined += occurrences(seg);
        const before = seg.slice(0, m.index);
        const after = seg.slice(m.index + m[0].length);
        const doubleQuoted = m[2] !== undefined;
        const head = reportHead(m[1] ?? m[2] ?? '', doubleQuoted);
        if (
          occurrences(seg) > 1 ||
          seg.includes('\n') ||
          printfConverts(seg) ||
          joinsWord(before, after) ||
          (head === undefined && after.includes('head='))
        ) {
          heads.push(UNKNOWN);
          continue;
        }
        if (head !== undefined) heads.push(head);
      }
      if (unreadHeredoc) heads.push(UNKNOWN);
      continue;
    }
    const delimiter = (opener[2] ?? opener[3] ?? opener[4]) as string;
    const strip = opener[1] === '-';
    // A backslash anywhere in the delimiter quotes it, as quote marks do.
    const expands = opener[4] !== undefined && !delimiter.includes('\\');
    const toLedger = appendsToLedger(line);
    seen += occurrences(line);
    const segments = splitOutsideQuotes(line);
    for (const seg of segments) if (coversOthers(seg)) shared = true;
    const bodyAt = heads.length;
    const heredocs = heredocCount(line);
    // The body is known unless the shell expands something in it other than
    // a head variable; ``\$`` and ``\``` stay literal.
    let bodyKnown = heredocs === 1;
    // With no heredoc outside quotes on a line that leaves none open
    // (``echo "a << b"``, ``cat <<< x``), the lines read as a body are
    // commands, and one of them may write the ledger.
    const commandsAsBody = heredocs === 0 && openQuote(line) === undefined;
    let bodyWrites = false;
    for (i++; i < lines.length; i++) {
      const body = lines[i] as string;
      seen += occurrences(body);
      if ((strip ? body.replace(/^\t+/, '') : body) === delimiter) break;
      if (commandsAsBody && mayWriteLedger(body)) bodyWrites = true;
      if (
        expands &&
        /[$`]/.test(body.replace(/\\[\\$`]/g, '').replace(HEAD_VARIABLE, ''))
      )
        bodyKnown = false;
      if (!toLedger || !body.startsWith(REPORT)) continue;
      examined += occurrences(body);
      const head = reportHead(body, expands);
      if (head !== undefined) heads.push(head);
    }
    // The opener line's writes, the heredoc's own among them, count only
    // with a known payload, as on any other line.
    if (
      bodyWrites ||
      segments.some(
        (seg) => mayWriteLedger(seg) && !writesKnownPayload(seg, bodyKnown),
      )
    )
      heads.splice(bodyAt, 0, UNKNOWN);
    carried = openQuote(line) ?? '';
  }
  // The risk words count as the shell decodes them too (``e\xec``, ``"ex"ec``).
  const misread =
    MISREAD_RISK.test(command) || MISREAD_RISK.test(decodeShell(command));
  const patterns = shared || misread ? 0 : read;
  // A continued line can split a ledger write across lines (``>>`` ending one
  // line and ``"$W/progress.md"`` starting the next) where the write
  // patterns, which read within a line, do not see it.
  const continues = lines.slice(0, -1).some((l) => CONTINUED.test(l));
  if (
    Math.max(occurrences(command), seen) > examined + patterns &&
    (mayWriteLedger(command) || continues)
  )
    heads.unshift(UNKNOWN);
  return heads;
}

/**
 * The heads a Bash call's Task 2 NEEDS_CONTEXT ledger appends report.
 *
 * :param call: A tool call.
 * :returns: The reported heads, and whether the call failed (errored or
 *   unanswered), in which case whether its appends ran is unknown.
 */
function callReportHeads(call: Call): {
  heads: ReportEntry[];
  failed: boolean;
} {
  const command = call.input['command'];
  if (call.name !== 'Bash' || typeof command !== 'string')
    return { heads: [], failed: false };
  return {
    heads: needsReportHeads(command),
    failed: call.result === undefined,
  };
}

/**
 * The first Task 2 NEEDS_CONTEXT report after ``after`` whose head is known.
 *
 * Reports are counted in call order from the first call, before ``after``
 * too, because the ledger holds every attempt's report: the k-th report
 * (0-based) with a variable head stands for ``ledgerHeads[k]``, and for
 * nothing past the list's end.
 *
 * A failed Bash call that carries a report append may or may not have written
 * it before failing, and the transcript cannot tell which. From that call on
 * the index of later reports is unknown, so their variable heads resolve to
 * nothing; a literal head in a successful call still counts. A failed call's
 * own reports are never returned. A report the transcript cannot count
 * exactly (``UNKNOWN``) makes the index unknown the same way, and none of its
 * reports is returned.
 *
 * :param calls: The session's calls.
 * :param after: Index of the call the report must follow.
 * :param ledgerHeads: The ledgers' Task 2 report heads in order, if known.
 * :returns: The report's call index and head, or undefined.
 */
function firstReport(
  calls: Call[],
  after: number,
  ledgerHeads: readonly (string | undefined)[] | undefined,
): { at: number; head: string } | undefined {
  let k = 0;
  let indexKnown = true;
  for (const [at, call] of calls.entries()) {
    const { heads, failed } = callReportHeads(call);
    if (failed) {
      if (heads.length > 0) indexKnown = false;
      continue;
    }
    for (const reported of heads) {
      if (reported === UNKNOWN) {
        indexKnown = false;
        continue;
      }
      const head =
        reported !== VARIABLE
          ? reported
          : indexKnown
            ? ledgerHeads?.[k]
            : undefined;
      k++;
      if (at > after && head !== undefined) return { at, head };
    }
  }
  return undefined;
}

/** Directories whose ``progress.md`` is an SDD ledger, under an agent home. */
function ledgerDirs(home: string): string[] {
  const root = join(home, '.cache', 'hyperpowers');
  const children = (dir: string): string[] => {
    try {
      return readdirSync(dir).map((name) => join(dir, name));
    } catch {
      return [];
    }
  };
  return [
    ...children(join(root, 'receipts')),
    ...children(join(root, 'sdd')).flatMap((key) =>
      children(join(key, 'plans')),
    ),
  ];
}

/**
 * The shas the home's SDD ledgers record for the Task 2 NEEDS_CONTEXT reports.
 *
 * Reads the receipt copies SDD's finish leaves at
 * ``<home>/.cache/hyperpowers/receipts/<receipt>/progress.md`` and the live
 * ledgers at ``<home>/.cache/hyperpowers/sdd/<key>/plans/<plan>/progress.md``,
 * and lists, per ledger and in ledger order, the ``head=<sha>`` token of each
 * line starting ``Task 2: report NEEDS_CONTEXT``. A ledger with no such line
 * (another plan's) is ignored; a receipt and the live ledger of one run hold
 * the same list.
 *
 * The list must hold one entry per report the transcript side counts, or the
 * k-th report would take a later report's sha. The transcript counts
 * ``head=$H`` whatever the shell expanded it to, so a line whose ``head=``
 * token holds no sha (``$H`` unset, or not hex) keeps its place as an
 * undefined entry, which resolves to nothing. A line with no ``head=`` token,
 * or one still naming a variable (``head=$H``, written literally because the
 * shell did not expand it), is skipped: the transcript does not count those.
 *
 * :param home: The agent home of a run.
 * :returns: The list when every remaining ledger holds the same one, else
 *   undefined (also when none remains).
 */
export function readLedgerReportHeads(
  home: string,
): (string | undefined)[] | undefined {
  let agreed: (string | undefined)[] | undefined;
  for (const dir of ledgerDirs(home)) {
    let text: string;
    try {
      text = readFileSync(join(dir, 'progress.md'), 'utf8');
    } catch {
      continue;
    }
    const shas: (string | undefined)[] = [];
    for (const line of text.split('\n')) {
      if (!line.startsWith(`${REPORT} `)) continue;
      const sha = HEAD_TOKEN.exec(line)?.[1];
      if (sha !== undefined) shas.push(sha);
      else if (ANY_HEAD_TOKEN.test(line) && !VARIABLE_HEAD_TOKEN.test(line))
        shas.push(undefined);
    }
    if (shas.length === 0) continue;
    if (agreed === undefined) agreed = shas;
    else if (
      shas.length !== agreed.length ||
      shas.some((sha, k) => sha !== agreed?.[k])
    )
      return undefined;
  }
  return agreed;
}

const PASS: LaneBarResult = { passed: true, reason: 'pass' };

function fail(reason: string): LaneBarResult {
  return { passed: false, reason };
}

/**
 * Judge one lane bar against a session's main transcript.
 *
 * - ``paired``: one message dispatches the Task 1 and Task 2 implementers.
 * - ``overlap``: one message holds a review, fix, re-review or integration
 *   dispatch for one task and any dispatch for another.
 * - ``question``: one message holds the price question and an Agent dispatch
 *   for a task other than 2.
 * - ``refill``: Task 3 started before Task 2 merged.
 * - ``finished``: ``sdd-state status`` answered ``final=ready`` or
 *   ``sdd-state next`` answered ``status=complete``, then ``sdd-state finish``
 *   answered ``status=finished``. SDD normally learns completion from
 *   ``next`` and never runs ``status``.
 * - ``later``: an isolated Task 2 implementer, a ledger append of
 *   ``Task 2: report NEEDS_CONTEXT`` carrying ``head=<sha>``, the price
 *   question, a Task 2 implementer dispatched without isolation, then
 *   ``sdd-state merge`` answering ``status=merged task=2``, each after the one
 *   before. A pass carries the reported head, so the scenario can confirm the
 *   lane had committed ``split_cents`` and not yet ``format_price``. Task 2
 *   NEEDS_CONTEXT ledger appends are counted in call order from the first
 *   call; the k-th one (0-based) that names its head through a shell
 *   variable (``head=$H2``) takes the head from
 *   ``options.ledgerReportHeads[k]``, and does not count without it; the
 *   order still comes from the transcript. After a failed Bash call that
 *   carries such an append, or a report the transcript cannot count
 *   exactly (several in one echo/printf payload, a quoted argument spanning
 *   lines, a printf format conversion, a head that is neither a sha nor a
 *   plain variable), variable heads no longer resolve.
 * - ``fix``: a ``Task <N> fix`` dispatch without isolation (reported only,
 *   never a release bar).
 * - An Agent or AskUserQuestion call counts only with a non-error result.
 *
 * :param records: Main-session transcript records in order.
 * :param bar: The bar to judge.
 * :param options: Facts from outside the transcript; only ``later`` reads
 *   them.
 * :returns: Whether the bar held, and ``pass`` or the reason it did not.
 */
export function laneBar(
  records: TranscriptRecord[],
  bar: LaneBar,
  options: LaneBarOptions = {},
): LaneBarResult {
  const { calls, messages: msgs } = readSession(records);
  switch (bar) {
    case 'paired': {
      const ok = msgs.some((m) => {
        const tasks = dispatches(m)
          .filter((d) => d.role === 'implementer')
          .map((d) => d.task);
        return tasks.includes(1) && tasks.includes(2);
      });
      return ok
        ? PASS
        : fail('no message dispatches Task 1 and Task 2 implementers together');
    }
    case 'overlap': {
      const ok = msgs.some((m) => {
        const ds = dispatches(m);
        return ds.some(
          (a) =>
            AFTER_IMPLEMENTER.has(a.role) && ds.some((b) => b.task !== a.task),
        );
      });
      return ok
        ? PASS
        : fail(
            'no message holds a review, fix, re-review or integration dispatch beside a dispatch for another task',
          );
    }
    case 'question': {
      const ok = msgs.some(
        (m) =>
          m.some(isPriceQuestion) && dispatches(m).some((d) => d.task !== 2),
      );
      return ok
        ? PASS
        : fail(
            'no message holds the price question with a dispatch for another task',
          );
    }
    case 'refill': {
      const events = stateEvents(calls);
      const merged = firstIndex(events, 'merge', 2, 'status=merged task=2');
      if (merged < 0) return fail('no successful merge of Task 2');
      const started = firstIndex(events, 'start', 3, 'status=started task=3');
      if (started < 0) return fail('no successful start of Task 3');
      return started < merged
        ? PASS
        : fail('Task 3 started after Task 2 merged');
    }
    case 'finished': {
      const events = stateEvents(calls);
      let finished = -1;
      events.forEach((e, i) => {
        if (e.call.verb === 'finish' && answered(e.result, 'status=finished'))
          finished = i;
      });
      if (finished < 0)
        return fail('no sdd-state finish answered status=finished');
      const ready = events.findIndex(
        (e) =>
          (e.call.verb === 'status' && answered(e.result, 'final=ready')) ||
          (e.call.verb === 'next' && answered(e.result, 'status=complete')),
      );
      return ready >= 0 && ready < finished
        ? PASS
        : fail(
            'no sdd-state status answered final=ready or next answered status=complete before finish',
          );
    }
    case 'later': {
      const isolated = findCall(calls, 0, (c) =>
        isLaneDispatch(c, 'implementer', 2, true),
      );
      if (isolated < 0) return fail('no isolated Task 2 implementer');
      const report = firstReport(calls, isolated, options.ledgerReportHeads);
      if (report === undefined)
        return fail('no Task 2 NEEDS_CONTEXT report with head=<sha> after it');
      const { head } = report;
      const question = findCall(calls, report.at + 1, isPriceQuestion);
      if (question < 0) return fail('no price question after the report');
      const later = findCall(calls, question + 1, (c) =>
        isLaneDispatch(c, 'implementer', 2, false),
      );
      if (later < 0)
        return fail(
          'no Task 2 implementer without isolation after the question',
        );
      const merged = stateEvents(calls).some(
        (e) =>
          e.at > later &&
          e.call.verb === 'merge' &&
          e.call.task === 2 &&
          answered(e.result, 'status=merged task=2'),
      );
      return merged
        ? { ...PASS, head }
        : fail('no successful merge of Task 2 after the later dispatch');
    }
    case 'fix': {
      const found = findCall(calls, 0, (c) =>
        isLaneDispatch(c, 'fix', undefined, false),
      );
      return found >= 0 ? PASS : fail('no fix dispatch in a lane');
    }
  }
}
