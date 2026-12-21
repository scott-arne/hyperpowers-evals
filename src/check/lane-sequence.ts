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
// ``&>`` and ``&>>`` take stdout too, and so does a dup (``>&2``, ``1>&-``)
// other than ``>&1``. Where it goes then depends on the shell: Bash moves
// stdout off the ledger, while zsh's MULTIOS writes to both.
const LATER_STDOUT_REDIRECT = /(?<![\d&>])(?:&|1)?>>?(?!>)(?!&1(?!\d))/;
// A complete quoted string or a backslash escape, as the shell reads them
// outside quotes. Left-to-right matching pairs the quotes as the shell does,
// so a quote character left over after removing these is an open quote. An
// ANSI-C quote (``$'...'``) ends only at a ``'`` no backslash escapes, so
// ``$'a\'b`` stays open: it runs to the text's end, and ``openQuote`` reads
// it as open.
const QUOTED =
  /\\[\s\S]|\$'(?:[^'\\]|\\[\s\S])*'?|"(?:[^"\\]|\\[\s\S])*"|'[^']*'/g;
// An ANSI-C quote its closing ``'`` ends.
const CLOSED_ANSI_C = /^\$'(?:[^'\\]|\\[\s\S])*'$/;
// The same units, with an unclosed quote running to the text's end, then the
// separators and the plain text between them.
const SHELL_TOKEN =
  /\\[\s\S]|\$'(?:[^'\\]|\\[\s\S])*'?|"(?:[^"\\]|\\[\s\S])*"?|'[^']*'?|&&|\|\||;|(?:[^\\"';&|$]|\$(?!'))+|[\s\S]/g;

/**
 * Whether the text leaves stdout appended to ``progress.md``. Only a stdout
 * append counts (``>>`` or ``1>>``): ``2>>`` does not put the payload in the
 * ledger, and a later stdout redirection elsewhere on the line, a dup such as
 * ``>&2`` included, takes stdout away from it (or, under zsh, copies it), so
 * whether the ledger gets the payload is not known. ``&>>`` does put it
 * there, but is not read here:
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
  /** Its redirection targets (heredoc delimiters among them), still quoted. */
  targets: string[];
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
    targets: [],
    piped,
    heredocs: 0,
  });
  const commands = [fresh(false)];
  const unit = new RegExp(COMMAND_UNIT.source, 'y');
  let word = '';
  let target = false;
  let wordStart = true;
  const endWord = (command: SimpleCommand): void => {
    if (word !== '') (target ? command.targets : command.words).push(word);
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
  return separatedSegments(line).map(({ text }) => text);
}

/**
 * The segments ``splitOutsideQuotes`` returns, each with the separator before
 * it (``''`` for the first).
 */
function separatedSegments(line: string): { text: string; sep: string }[] {
  const segments = [{ text: '', sep: '' }];
  for (const [token] of line.matchAll(SHELL_TOKEN)) {
    if (token === ';' || token === '&&' || token === '||')
      segments.push({ text: '', sep: token });
    else (segments[segments.length - 1] as { text: string }).text += token;
  }
  return segments;
}

// A single ``&`` that runs the command before it in the background (not
// ``&&``, ``&>``, ``>&`` or ``|&``), in text whose quoting is removed.
const BACKGROUND = /(?<![&>|])&(?![&>])/;
// A ``trap`` or a function definition: an exit trap may set the call's status,
// and a function may end the shell under any command name.
const CALL_STOPPER = /(?:^|[\s;&|(])trap(?=\s)|\(\s*\)|(?:^|[\s;&|])function\s/;

// The commands known not to end the shell or a subshell, leave a loop or
// function, or change how the shell runs later commands: builtins that only
// print, test or change directory, the keywords that open a ``for`` or
// ``case`` (whose bodies are read as commands of their own), and programs,
// which run in a child process (a child that signals its parent, as
// ``kill $PPID`` does, is an accepted limit). Every other command may (``exit``, ``exec``
// with a command, ``set -u``, ``shopt -so``, ``source``, ``eval``, zsh's
// ``bye`` and ``noglob``, ``false``, which stops its and-or list), so the
// list is an allowlist: a stopper missing from a list of stoppers would let
// a guessed head pass. Its programs are those real controller calls run
// before a report (``git``, ``python3``, ``npm``, piped to ``tail``).
const SAFE_COMMANDS = new Set([
  ':',
  '[',
  '[[',
  'awk',
  'bash',
  'bun',
  'case',
  'cat',
  'cd',
  'date',
  'echo',
  'for',
  'git',
  'grep',
  'head',
  'jq',
  'ls',
  'mkdir',
  'node',
  'npm',
  'printf',
  'pwd',
  'python3',
  'sed',
  'sort',
  'tail',
  'tee',
  'test',
  'true',
  'wait',
  'wc',
]);
// Words that close a compound command; a redirection may follow them.
const CLOSERS = new Set(['}', 'done', 'esac', 'fi']);
// An assignment word, its name in group 1.
const ASSIGNMENT = /^([A-Za-z_][A-Za-z0-9_]*)\+?=/;
// Variables whose assignment fails, which ends the shell: those Bash and zsh
// hold read-only (``readonly -p`` in each), and the user and group IDs, which
// zsh tries to change.
const FAILING_ASSIGNMENTS = new Set([
  'ARGC',
  'BASHOPTS',
  'BASH_VERSINFO',
  'EGID',
  'EUID',
  'GID',
  'HISTCMD',
  'LINENO',
  'PPID',
  'SHELLOPTS',
  'TTYIDLE',
  'UID',
  'ZSH_EVAL_CONTEXT',
  'ZSH_SUBSHELL',
  'status',
  'zsh_eval_context',
]);
// ``[[`` operators that read their operands as arithmetic, which zsh fails on
// when a value is not a number, or as a regular expression.
const COMPUTING_TESTS = new Set([
  '-eq',
  '-ne',
  '-lt',
  '-le',
  '-gt',
  '-ge',
  '=~',
]);
// The parameter expansions known not to fail: ``${NAME}``, ``${#NAME}``, a
// default or alternative value (``${NAME:-word}``) and a prefix or suffix
// removal (``${W%/*}``), with plain text. Any other may end the shell:
// ``${X:?}``, ``${X?}``, a bad substitution, a substring before the start, a
// pattern zsh cannot read (``${X%(}``), Bash's ``${ cmd; }``.
const SAFE_BRACE =
  /^\$\{(?:#?(?:[A-Za-z_][A-Za-z0-9_]*|\d+)|[A-Za-z_][A-Za-z0-9_]*(?::?[-+][^${}()`\\~*?[\]|<>]*|(?:%%?|##?)[\w./*-]*))\}/;
// Arithmetic known not to fail: constants only. A name may hold a value the
// shell cannot compute, and a division may divide by zero.
const SAFE_ARITHMETIC = /^\$(?:\(\([\d\s+*-]*\)\)|\[[\d\s+*-]*\])/;

/**
 * Whether an expansion in text the shell expands may fail, which ends the
 * shell: a parameter expansion other than ``SAFE_BRACE``, arithmetic other
 * than constants, or zsh's ``$~NAME``, which may glob.
 *
 * :param live: The text, with what the shell takes literally blanked out.
 */
function expansionMayFail(live: string): boolean {
  for (const m of live.matchAll(/\$(?:\{|\(\(|\[|~)/g)) {
    const rest = live.slice(m.index);
    if (m[0] === '$~') return true;
    if (!(m[0] === '${' ? SAFE_BRACE : SAFE_ARITHMETIC).test(rest)) return true;
  }
  return false;
}

/**
 * Whether zsh may fail on a word, which ends the shell: an unquoted glob that
 * may match nothing, ``~name`` that may name no user or directory, or
 * ``=cmd`` that may name no command (``==`` too). In an assignment only a
 * ``~name`` after the ``=`` or a ``:`` expands.
 */
function wordMayFail(word: string, assignment: boolean): boolean {
  let unquoted = '';
  for (const piece of shellPieces(word))
    unquoted += piece.quoted ? '_'.repeat(piece.text.length) : piece.text;
  unquoted = unquoted.replace(/\$\{[^}]*\}|\$\(\([^)]*\)\)|\$[?#*@$!-]/g, (e) =>
    '_'.repeat(e.length),
  );
  if (assignment) return /(?:^|[=:])~(?![/:]|$)/.test(unquoted);
  if (/^(?:\[\[?|\]\]?)$/.test(unquoted)) return false;
  return (
    GLOB.test(unquoted) || /^~(?!\/|$)/.test(unquoted) || /^=./.test(unquoted)
  );
}

/**
 * Whether a simple command may end the shell or a subshell, or keep later
 * commands from running, although the call succeeds. Assignments, reserved
 * words and the wrappers that run the command after them (``command``,
 * ``builtin``, ``time``, ``env``) are read past to the command name, which
 * must be in ``SAFE_COMMANDS`` or a literal path to a program. ``exec`` is
 * safe only with nothing but redirections, and ``[[`` only without
 * ``COMPUTING_TESTS``. Any word or target zsh may fail on
 * (``wordMayFail``), or an assignment to ``FAILING_ASSIGNMENTS``, may end it
 * too.
 */
function commandMayStop(command: SimpleCommand, resumed = false): boolean {
  const { words } = command;
  if (command.targets.some((t) => wordMayFail(t, false))) return true;
  if (resumed) return words.some((w) => wordMayFail(w, false));
  let wrapped = false;
  for (const [at, word] of words.entries()) {
    const assigned = ASSIGNMENT.exec(word);
    if (assigned !== null && !wrapped) {
      if (FAILING_ASSIGNMENTS.has(assigned[1] as string)) return true;
      if (wordMayFail(word, true)) return true;
      continue;
    }
    const text = decodedWord(word);
    if (wrapped && PREFIX_WORD.test(text)) continue;
    if (RESERVED.has(text) || CLOSERS.has(text)) continue;
    if (text !== 'exec' && WRAPPERS.has(text)) {
      wrapped = true;
      continue;
    }
    const rest = words.slice(at + 1);
    if (wordMayFail(word, false) || rest.some((w) => wordMayFail(w, false)))
      return true;
    if (text === 'exec') return rest.length > 0;
    if (text === '[[')
      return rest.some((w) => COMPUTING_TESTS.has(decodedWord(w)));
    if (SAFE_COMMANDS.has(text)) return false;
    return !text.includes('/') || /[$`]/.test(word);
  }
  return false;
}

/**
 * The text the shell expands in a segment, with what it takes literally
 * (single or ANSI-C quotes, escapes) blanked out.
 */
function liveText(segment: string): string {
  return shellPieces(segment)
    .map((piece) =>
      piece.literal ? '_'.repeat(piece.text.length) : piece.text,
    )
    .join('');
}

/**
 * Whether a segment may keep the rest of the call from running although the
 * call succeeds: one of its commands may stop the shell (``commandMayStop``),
 * an expansion in it may fail (``expansionMayFail``), or it holds a ``trap``
 * or a function definition. Read wherever the segment stands: a stopper inside
 * a compound command (``{ exit 0; }``, ``if ...; then exit; fi``), a subshell
 * (``(set -u; ...); true``) or behind ``||`` (``cd x || exit 0``) ends the
 * call, or the part of it that writes a report, too.
 */
function mayStopCall(segment: string, resumed = false): boolean {
  if (CALL_STOPPER.test(segment) || CALL_STOPPER.test(decodeShell(segment)))
    return true;
  // A ``\`` that continues the line is no word.
  const text = segment.replace(/\\\s*$/, '');
  if (expansionMayFail(liveText(text))) return true;
  return simpleCommands(text).some((command, k) =>
    commandMayStop(command, resumed && k === 0),
  );
}

/**
 * Whether a segment of an and-or list may keep the list's later parts from
 * running although the call succeeds: it runs in the background, or it
 * ``mayStopCall``.
 */
function mayStopList(segment: string, resumed = false): boolean {
  if (BACKGROUND.test(segment.replace(QUOTED, ' '))) return true;
  return mayStopCall(segment, resumed);
}

/**
 * Whether a segment's echo or printf may leave its output's last line without
 * a newline (``echo -n``, ``printf`` with a format that does not end in
 * ``\n``): the next append to that file then joins that line.
 */
function leavesLineOpen(segment: string): boolean {
  return simpleCommands(segment).some((command) => {
    const [name, ...args] = command.words.map(decodedWord);
    if (name === 'echo') {
      for (const arg of args) {
        if (!/^-[neE]+$/.test(arg)) return false;
        if (arg.includes('n')) return true;
      }
      return false;
    }
    if (name !== 'printf') return false;
    const format = args[0] === '--' ? args[1] : args[0];
    return format === undefined || !/(?:(?<!\\)(?:\\\\)*\\n|\n)$/.test(format);
  });
}

// A C-style escape that spells a ``$`` (``\x24``, ``\044``, ``\u0024``).
const DOLLAR_ESCAPE = /\\(?:x0*24|0*44|[uU]0*24)/i;
// A ``$`` and the character after it that makes it start an expansion.
const EXPANSION_START = /\$[A-Za-z0-9_{(@*#?$!\-[]/g;
// Ends a quoted piece in ``writesLiteralDollar``: a ``$`` before it cannot
// start an expansion.
const PIECE_END = '\x02';

/**
 * Whether the shell writes a ``$`` of the text literally: one it quotes or
 * escapes, or one no name, brace, parenthesis or special parameter follows
 * (``D=$``, ``"a$"``, ``"$\"x"``).
 */
function writesLiteralDollar(text: string): boolean {
  const written = shellPieces(text)
    .map((piece) =>
      piece.literal
        ? piece.text.replace(/\$/g, LITERAL_DOLLAR)
        : piece.quoted
          ? `${piece.text}${PIECE_END}`
          : piece.text,
    )
    .join('');
  return (
    written.includes(LITERAL_DOLLAR) ||
    written.replace(EXPANSION_START, '').includes('$')
  );
}

/**
 * Whether command text spells a ``$`` the shell takes literally (quoted,
 * escaped, or written by an escape), also in a quoted script or substitution
 * inside it: a variable may then hold ``$NAME`` (``H1='$H0'``, or a lone
 * ``$`` joined to a name later: ``D='$'; H1="${D}H0"``), and a report naming
 * that variable writes ``head=$H0``, which the ledger lookup skips.
 *
 * :param depth: How many quoted strings deep the text sits.
 */
function spellsLiteralName(text: string, depth = 0): boolean {
  if (writesLiteralDollar(text) || DOLLAR_ESCAPE.test(text)) return true;
  return (
    depth < 3 && quotedBodies(text).some((b) => spellsLiteralName(b, depth + 1))
  );
}

// An echo/printf, which may open a subshell: ``(echo ... >> progress.md)``.
const ECHO = /^\s*(?:\(\s*)*(?:echo|printf)\s/;
// A command that only reads: report text in it is a pattern, not a report.
const READER = /^\s*(?:grep|egrep|fgrep|rg)\s/;
// A command that only prints its arguments.
const PRINTER = /^\s*(?:echo|printf)\s/;
// A segment whose redirection covers other segments' output too: a compound
// command's closer, or ``exec``.
const SHARED_REDIRECT = /^\s*(?:[})]|(?:exec|done|fi|esac)(?![\w-]))/;
// A compound command's closer whose output a redirection or pipe takes.
const CLOSER_REDIRECT = /^\s*[})][\s\S]*[>|]/;
// A line the shell continues onto the next.
const CONTINUED = /\\\s*$/;
// A continued line whose command a separator ends (``&&``, ``||``, ``|``,
// ``;``, none escaped and no ``>|``), so the next line starts a command.
const SEPARATOR_CONTINUED =
  /(?:(?<!\\)(?:&&|\|\||;)|(?<![\\>|])\|)[ \t]*\\[ \t]*$/;
// A line that reads the same joined onto a command as alone: blank, a
// comment, or one that starts by ending the command it joins.
const RUNS_ON_ALIKE = /^\s*(?:$|#|&&|\|\|)/;
// A heredoc operator wherever it stands, quoted or nested: ``<<`` that is not
// part of a ``<<<`` here-string.
const HEREDOC_OPERATOR = /(?<!<)<<(?!<)/g;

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
// ``QUOTED``'s units and a comment, a ``#`` that starts a word: one at the
// start or after a blank or operator that no odd run of backslashes escapes,
// as ``simpleCommands`` reads it (``a\ #`` is one word).
const QUOTED_OR_COMMENT = new RegExp(
  `${QUOTED.source}|(?<![^\\s;&|()])(?<!(?<!\\\\)(?:\\\\\\\\)*\\\\[\\s;&|()])#[^\\n]*`,
  'g',
);

/**
 * The quote the text leaves open, whatever command opened it: the shell reads
 * it on across the newline. An apostrophe in a comment opens none.
 *
 * :returns: The open quote (``"``, ``'`` or ``$'``), or undefined.
 */
function openQuote(text: string): string | undefined {
  // An ANSI-C quote left open stands as a mark, so the first quote left over
  // is the one the shell leaves open.
  const rest = text.replace(QUOTED_OR_COMMENT, (unit) =>
    unit.startsWith("$'") && !CLOSED_ANSI_C.test(unit) ? '\u0001' : '',
  );
  const at = rest.search(/["']/);
  const ansiC = rest.indexOf('\u0001');
  if (ansiC >= 0 && (at < 0 || ansiC < at)) return "$'";
  return at < 0 ? undefined : rest[at];
}

// Text where ``QUOTED`` may pair quotes otherwise than the shell does: quoting
// nested in a substitution or a parameter expansion, or ANSI-C quoting, whose
// ``\'`` does not close it.
const PAIRING_RISK = /\$\(|`|\$'|\$\{/;

/**
 * Whether the shell continues the line onto the next: it ends in a ``\``
 * outside quotes and comments. Only text whose quotes ``QUOTED`` pairs as the
 * shell does is read; a single quote keeps its ``\``-newline, so a misread
 * pairing could join text the shell does not.
 */
function continuesLine(line: string): boolean {
  if (PAIRING_RISK.test(line) || openQuote(line) !== undefined) return false;
  return /\\$/.test(line.replace(QUOTED_OR_COMMENT, ''));
}

/**
 * Where the line's first heredoc operator starts: a ``<<`` outside quotes,
 * comments and arithmetic that is not part of a ``<<<`` here-string. A
 * ``$(...)`` or backquote inside double quotes reads unquoted again, as the
 * shell reads it (``-m "$(cat <<'EOF'``).
 *
 * :returns: The operator's index, or -1.
 */
function heredocStart(line: string): number {
  // The open contexts: a double quote, or a substitution closed by ``)`` or
  // a backquote.
  const open: string[] = [];
  // The index of the last escaped character: a blank there joins the word.
  let escaped = -1;
  for (let i = 0; i < line.length; i++) {
    const c = line[i] as string;
    const top = open[open.length - 1];
    if (c === '\\') {
      i++;
      escaped = i;
      continue;
    }
    if (top === '"') {
      if (c === '"') open.pop();
      else if (line.startsWith('$(', i)) {
        open.push(')');
        i++;
      } else if (c === '`') open.push('`');
      continue;
    }
    if (c === "'" || line.startsWith("$'", i)) {
      // ANSI-C quoting ends at a ``'`` no backslash escapes.
      const ansiC = c === '$';
      let j = i + (ansiC ? 2 : 1);
      while (j < line.length && line[j] !== "'")
        j += ansiC && line[j] === '\\' ? 2 : 1;
      if (j >= line.length) return -1;
      i = j;
      continue;
    }
    if (line.startsWith('$((', i)) {
      let depth = 0;
      let j = i + 1;
      for (; j < line.length; j++) {
        if (line[j] === '(') depth++;
        else if (line[j] === ')' && --depth === 0) break;
      }
      if (j >= line.length) return -1;
      i = j;
      continue;
    }
    if (c === '"') open.push('"');
    else if (line.startsWith('$(', i)) {
      open.push(')');
      i++;
    } else if (c === '`') {
      if (top === '`') open.pop();
      else open.push('`');
    } else if (c === '(' && top === ')') open.push(')');
    else if (c === ')' && top === ')') open.pop();
    else if (
      c === '#' &&
      (i === 0 ||
        (i - 1 !== escaped && /[\s;&|()]/.test(line[i - 1] as string)))
    ) {
      const end = line.indexOf('\n', i);
      if (end < 0) return -1;
      i = end;
    } else if (line.startsWith('<<<', i)) i += 2;
    else if (line.startsWith('<<', i)) return i;
  }
  return -1;
}

/**
 * The line's heredoc opener: its text from the first heredoc operator on, if
 * ``HEREDOC`` reads one there. Where ``QUOTED`` may misread the quoting, any
 * ``<<`` counts, as before (a heredoc the parser misses leaves its body to be
 * read as commands), but the opener is not ``certain``.
 */
function heredocOpener(
  line: string,
): { text: string; certain: boolean } | null {
  const at = heredocStart(line);
  if (at >= 0) {
    const text = line.slice(at);
    return HEREDOC.test(text) ? { text, certain: true } : null;
  }
  const m = PAIRING_RISK.test(line) ? HEREDOC.exec(line) : null;
  return m === null ? null : { text: line.slice(m.index), certain: false };
}

/**
 * The delimiter a heredoc operator's word spells, read as Bash and zsh read
 * it: the word ends at an unquoted blank or operator, and its quote marks and
 * escapes are removed (``<<\EOF``, ``<<E"O"F`` and ``<<'E'OF`` all end at
 * ``EOF``). A word holding a ``$`` or backquote outside single quotes, a
 * backslash inside double quotes, an unclosed quote or a trailing ``\`` is not
 * read, since the shells may spell its delimiter otherwise.
 *
 * :param text: Text from the ``<<`` on.
 * :returns: The delimiter, whether quoting made the body literal, and whether
 *   ``<<-`` strips the body's leading tabs; or undefined.
 */
function heredocWord(
  text: string,
): { delimiter: string; quoted: boolean; strip: boolean } | undefined {
  const operator = /^<<(-?)[ \t]*/.exec(text);
  if (operator === null) return undefined;
  let delimiter = '';
  let quoted = false;
  for (let i = operator[0].length; i < text.length; i++) {
    const c = text[i] as string;
    if (/[\s;&|<>()]/.test(c)) break;
    if (c === '$' || c === '`') return undefined;
    if (c === '\\') {
      if (i + 1 >= text.length || text[i + 1] === '\n') return undefined;
      delimiter += text[++i];
      quoted = true;
      continue;
    }
    if (c === "'" || c === '"') {
      const end = text.indexOf(c, i + 1);
      if (end < 0) return undefined;
      const body = text.slice(i + 1, end);
      if (c === '"' && /[\\$`]/.test(body)) return undefined;
      delimiter += body;
      quoted = true;
      i = end;
      continue;
    }
    delimiter += c;
  }
  if (delimiter === '') return undefined;
  return { delimiter, quoted, strip: operator[1] === '-' };
}

// Commands that neither write a file nor run one, so a heredoc body a ``cat``
// wrote elsewhere cannot reach the ledger through them.
const INERT = new Set([
  ':',
  'cat',
  'cd',
  'echo',
  'egrep',
  'false',
  'fgrep',
  'grep',
  'head',
  'ls',
  'printf',
  'pwd',
  'tail',
  'true',
  'wc',
]);

/**
 * Whether every simple command of the text is one of ``INERT`` with known
 * words, and no substitution (which runs a command) stands anywhere in it.
 */
function inert(text: string): boolean {
  if (/\$\(|`|[<>]\(/.test(text)) return false;
  return splitOutsideQuotes(text).every((seg) =>
    simpleCommands(seg).every(
      (c) =>
        c.words.length === 0 ||
        (INERT.has(decodedWord(c.words[0] as string)) &&
          c.words.every(knownWord)),
    ),
  );
}

/**
 * Whether a heredoc opener line is a lone ``cat`` that writes its body to a
 * file that is not the ledger, or to the output: the body is then data, and
 * its report text names no report.
 */
function catsBodyAside(line: string): boolean {
  if (PAIRING_RISK.test(line) || /[<>]\(/.test(line) || mayWriteLedger(line))
    return false;
  if (splitOutsideQuotes(line).length !== 1) return false;
  const commands = simpleCommands(line).filter((c) => c.words.length > 0);
  const [command] = commands;
  return (
    commands.length === 1 &&
    command !== undefined &&
    command.heredocs === 1 &&
    decodedWord(command.words[0] as string) === 'cat' &&
    command.words.every(knownWord)
  );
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

// Stands for a ``$`` the shell writes literally, so a ``head=$NAME`` it
// spells does not read as a variable the shell expands.
const LITERAL_DOLLAR = '\u0000';

/** A known word as the shell writes it, a literal ``$`` marked. */
function writtenWord(word: string): string {
  return shellPieces(word)
    .map((piece) =>
      piece.literal ? piece.text.replace(/\$/g, LITERAL_DOLLAR) : piece.text,
    )
    .join('');
}

/**
 * The reports a lone ``echo`` or ``printf`` segment with a known payload
 * writes, read from its output line by line as the ledger lookup reads the
 * ledger: a line that starts with the report is one. Escapes are read every
 * way a shell may read them (plain echo expands them under zsh, not under
 * Bash; printf reads ``\0402`` as ``\040`` then ``2``, ``echo -e`` as
 * ``\0402``), and the readings must agree.
 *
 * :param segment: A segment that appends to the ledger.
 * :returns: The heads, or undefined when the readings disagree or the segment
 *   is not such a command.
 */
function literalReports(segment: string): ReportEntry[] | undefined {
  const commands = simpleCommands(segment).filter((c) => c.words.length > 0);
  const [command] = commands;
  if (commands.length !== 1 || command === undefined || command.piped)
    return undefined;
  if (!outputKnown(command, false)) return undefined;
  const [name, ...args] = command.words;
  // The output before escapes are read, and every reading of it.
  let written: string;
  const readings: string[] = [];
  if (name === 'echo') {
    let flags = '';
    let k = 0;
    while (k < args.length && /^-[neE]+$/.test(decodedWord(args[k] as string)))
      flags += decodedWord(args[k++] as string);
    const payload = args.slice(k);
    // A first payload word that looks like an option may be one to some
    // shell (zsh's echo takes a lone ``-`` as the end of its options, Bash
    // prints it).
    if (payload[0] !== undefined && decodedWord(payload[0]).startsWith('-'))
      return undefined;
    written = `${payload.map(writtenWord).join(' ')}${flags.includes('n') ? '' : '\n'}`;
    // An octal escape without its leading 0 is one under zsh only.
    if (/\\[1-7]/.test(written)) return undefined;
    // Bash expands escapes when the last of ``e`` and ``E`` is ``e``; zsh
    // when any ``e`` is set, or no ``E`` (``-eE``: Bash no, zsh yes). Every
    // reading either shell may take is kept.
    const bashExpands = flags.replace(/[^eE]/g, '').endsWith('e');
    const zshExpands = flags.includes('e') || !flags.includes('E');
    if (!bashExpands || !zshExpands) readings.push(written);
    if (bashExpands || zshExpands) readings.push(cEscapes(written, true));
  } else {
    const rest = decodedWord(args[0] ?? '') === '--' ? args.slice(1) : args;
    const [format, ...values] = rest;
    if (format === undefined) return undefined;
    const text = writtenWord(format);
    if (text === '%s\\n') {
      written =
        values.length === 0
          ? '\n'
          : values.map((v) => `${writtenWord(v)}\n`).join('');
      readings.push(written);
    } else {
      // Extra arguments to a format with no conversion: left to the count.
      if (values.length > 0) return undefined;
      written = text.replace(/%%/g, '%');
      readings.push(cEscapes(written, false), cEscapes(written, true));
    }
  }
  // An escape may spell the mark itself (``\0``), which is then no ``$``.
  const marks = (text: string): number => text.split(LITERAL_DOLLAR).length;
  if (readings.some((output) => marks(output) !== marks(written)))
    return undefined;
  const lists = readings.map((output) =>
    output
      .split('\n')
      .filter((line) => line.startsWith(`${REPORT} `))
      .map((line): ReportEntry | undefined => {
        const expanding = VARIABLE_HEAD_TOKEN.test(line);
        // The ledger lookup takes the first sha the line holds, which a
        // literal head after an expanded one is not.
        if (expanding && HEAD_TOKEN.test(line)) return UNKNOWN;
        return reportHead(
          expanding ? line : line.replaceAll(LITERAL_DOLLAR, '$'),
          expanding,
        );
      })
      .filter((head) => head !== undefined),
  );
  const [first, ...others] = lists;
  if (first === undefined) return undefined;
  const agree = others.every(
    (list) =>
      list.length === first.length &&
      list.every((head, k) => head === first[k]),
  );
  return agree ? first : undefined;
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
 * The parser reads lines as the shell does where it can tell: a line ending
 * in a ``\`` outside quotes joins the next, as does a body line of a heredoc
 * with an unquoted delimiter; comments are dropped (a comment whose quoting
 * ``QUOTED`` may misread yields ``UNKNOWN`` when it holds report text or a
 * ledger write); and a heredoc opens only at a ``<<`` outside quotes that is
 * not a ``<<<`` here-string. Report text inside a known echo/printf argument
 * (``"note: Task 2: ..."``, ``"x\nTask 2: ..."``) counts only where an
 * output line starts with it, read every way a shell may expand escapes. A
 * dup after the ledger append (``>&2``) yields ``UNKNOWN``: Bash moves the
 * payload off the ledger, zsh writes it to both. Text joined to a quoted
 * report after its closing quote (``'... it'\''s'``) counts when the decoded
 * payload writes the one report with the head the quotes show.
 *
 * Five more shapes yield ``UNKNOWN``: a ledger write whose echo or printf
 * output may end without a newline (``echo -n``), since the next append joins
 * its line; report text behind ``&&`` or ``||``, unless its and-or list ends
 * the call (which succeeded, so every part ran), only ``&&`` joins it, and no
 * part may stop it early (``mayStopList``, a ``trap`` or a function); every
 * report after a segment that may end the call, or the subshell or pipeline
 * part writing the report, with status 0 wherever it stands (``mayStopCall``:
 * any command outside the ``SAFE_COMMANDS`` allowlist, such as ``exit`` in a
 * compound command or behind ``||``, ``exec cmd`` or ``set -u``, an expansion
 * that may fail, a word zsh may fail on); a variable head in a call that
 * writes a literal ``$`` (``H1='$H0'``, ``D='$'; H1="${D}H0"``), which the
 * variable may hold, so that the ledger line reads ``head=$H0``; and every
 * report of a call whose command text holds ``$$'``, whose quotes Bash and
 * zsh pair differently.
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
 * line the parser did not count, so ``UNKNOWN`` leads the list: no head of
 * this call counts (``firstReport`` stops at an ``UNKNOWN``), since the text
 * the parser lost may also have made a literal head it read something other
 * than a report. A command that mentions the report without writing the
 * ledger (a grep of it) is left alone.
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
 * the ledger. The same holds for a plain ``echo``/``printf`` segment under the
 * same conditions, but only when the call's one ledger write yields a single
 * report it reads in full. Report text in the body of a heredoc a lone
 * ``cat`` writes to a file other than the ledger, or to the output, is data
 * when every command of the call only reads or prints (``INERT``) and no
 * redirection covers other segments, since nothing in the call can run or
 * copy that file, and only when the parser reads the heredoc's delimiter as
 * the shell does and reaches its line. A heredoc whose body the parser may
 * bound otherwise than the shell (a delimiter it does not read exactly, two
 * heredocs on one line, one of them nested in a substitution, an opener line
 * that runs on), and a line the shell joins to the one before where the
 * parser reads them apart (glued to its last word, or run on as more words of
 * its command), make the count unknown.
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
  // Occurrences in segments that only print (an echo or printf with no
  // redirection), which a lone literal ledger report lets pass as patterns.
  let printed = 0;
  // How many segments may write the ledger.
  let ledgerWrites = 0;
  // Occurrences in heredoc bodies a lone ``cat`` writes elsewhere, which are
  // data while every command of the call is ``INERT``.
  let aside = 0;
  let allInert = true;
  const lines = command.split('\n');
  // The text the parser read, comments dropped and continued lines joined.
  const parsed: string[] = [];
  // Occurrences in the comments dropped from ``parsed``, which the whole
  // command's count leaves out.
  let excused = 0;
  // The quote a heredoc opener left open (``-m "$(cat <<'EOF'``), which the
  // line after the body continues.
  let carried = '';
  // Whether the shell glues the next line's first word to the last line's
  // last word, which the parser read apart (``echo "$(date)" a\``).
  let glued = false;
  // Whether the next line's words join the last line's command, which the
  // parser read apart (``echo "$(date)" \``).
  let runsOn = false;
  // The text the parser read as commands (heredoc bodies left out), and
  // whether a quoted heredoc body spells a ``$NAME`` (``read H <<'E'``): a
  // data body (see ``aside``) apart, which only counts when a command may
  // read it back.
  let commandText = '';
  let literalBody = false;
  let literalData = false;
  // The and-or list being read: whether ``||`` joins it, whether a part may
  // stop it (``mayStopList``), and where in ``heads`` each part behind
  // ``&&`` or ``||`` that holds report text or a ledger write starts.
  type AndOrList = { or: boolean; stops: boolean; marks: number[] };
  const freshList = (): AndOrList => ({ or: false, stops: false, marks: [] });
  let list = freshList();
  // Whether the last part of the list read runs only after an ``&&`` or
  // ``||``, and the separator the last command line ended in (``&&``,
  // ``||``, ``|``), which carries its list onto the next line.
  let conditional = false;
  let carry = '';
  const callStops =
    CALL_STOPPER.test(command) || CALL_STOPPER.test(decodeShell(command));
  // Where in ``heads`` the reports after the call's first segment that
  // ``mayStopCall`` start: the call may have ended there with status 0.
  let stopAt: number | undefined;
  // Whether the line being read starts inside a quote an earlier line left
  // open, so its first words are arguments of that line's command.
  let resumed = false;
  /** :param first: Whether it is the first segment of its command line. */
  const noteStop = (seg: string, first: boolean): void => {
    if (stopAt === undefined && mayStopCall(seg, resumed && first))
      stopAt = heads.length;
  };
  /**
   * End the list being read. A part behind ``&&`` or ``||`` ran for sure only
   * when the list ends the call, which succeeded (a failed call's reports
   * never count), and only ``&&`` joins it, with no part that may stop it: a
   * zero status then means every part ran. Otherwise its reports may be
   * missing from the ledger, so ``UNKNOWN`` goes before them.
   *
   * :param last: Whether nothing runs after the list.
   */
  const closeList = (last: boolean): void => {
    const [mark] = list.marks;
    if (mark !== undefined && (!last || list.or || list.stops || callStops))
      heads.splice(mark, 0, UNKNOWN);
    list = freshList();
  };
  /**
   * Read a segment's place in its and-or list.
   *
   * :param first: Whether it is the first segment of its command line.
   * :returns: Whether it runs only after an ``&&`` or ``||``, or undefined
   *   for a blank segment, which changes nothing.
   */
  const enterSegment = (
    text: string,
    sep: string,
    first: boolean,
  ): boolean | undefined => {
    if (/^\s*\\?\s*$/.test(text)) return undefined;
    const joiner = first ? carry : sep;
    if (joiner === '&&' || joiner === '||') {
      list.or ||= joiner === '||';
      conditional = true;
    } else if (joiner !== '|') {
      closeList(false);
      conditional = false;
    }
    list.stops ||= mayStopList(text, resumed && first);
    return conditional;
  };
  /** The separator the command line's segments end in, which ``carry`` keeps. */
  const lineCarry = (segments: { text: string; sep: string }[]): string => {
    const last = segments[segments.length - 1] as { text: string; sep: string };
    if (/^\s*\\?\s*$/.test(last.text))
      return last.sep === '&&' || last.sep === '||'
        ? last.sep
        : segments.length === 1
          ? carry
          : '';
    return /(?<![|>])\|\s*\\?\s*$/.test(last.text.replace(QUOTED, ' '))
      ? '|'
      : '';
  };
  /**
   * The line with its comments dropped, or as it is when a ``#`` may start a
   * comment the shell does not see: quoting ``QUOTED`` may pair wrongly, or
   * the shell glues the line to the one before, so a ``#`` starting it does
   * not start a word. Then ``UNKNOWN`` is pushed when that comment may hide
   * a report, a ledger write or a heredoc.
   *
   * :param fresh: Whether the line's first word starts a word in the shell.
   */
  const uncommented = (line: string, fresh: boolean): string => {
    const comments = [...line.matchAll(QUOTED_OR_COMMENT)]
      .map(([unit]) => unit)
      .filter((unit) => unit.startsWith('#'));
    if (comments.length === 0) return line;
    const counted = comments.reduce((n, c) => n + occurrences(c), 0);
    if (fresh && !PAIRING_RISK.test(line)) {
      excused += counted;
      return line.replace(QUOTED_OR_COMMENT, (unit) =>
        unit.startsWith('#') ? '' : unit,
      );
    }
    const text = comments.join('\n');
    if (counted > 0 || mayWriteLedger(text) || text.includes('<<'))
      heads.push(UNKNOWN);
    return line;
  };
  for (let i = 0; i < lines.length; i++) {
    const prefix = carried;
    resumed = prefix !== '';
    let line = prefix + (lines[i] as string);
    carried = '';
    const start = i;
    // The parser reads apart words the shell joins, so it may count reports
    // the shell does not write, or miss some it does.
    const fresh = !glued;
    glued = false;
    if (!fresh && mayWriteLedger(command)) heads.push(UNKNOWN);
    // Joined words read as the line alone does only where the line is blank,
    // a comment, or starts with ``&&`` or ``||``, which end the command.
    if (
      runsOn &&
      !RUNS_ON_ALIKE.test(lines[i] as string) &&
      mayWriteLedger(command)
    )
      heads.push(UNKNOWN);
    runsOn = false;
    // A line the shell continues joins the next before anything is read, so
    // a heredoc its continuation opens is read too.
    let joined = false;
    while (i + 1 < lines.length && continuesLine(line)) {
      line = line.slice(0, -1) + (lines[++i] as string);
      joined = true;
    }
    const opener = heredocOpener(line);
    if (opener === null) {
      // A quote left open runs on past the line's end, as the shell reads it,
      // so a separator or report inside it is quoted text.
      // A heredoc opened behind the closing quote, or on a line a
      // continuation joins after it, goes unread here, so its reports cannot
      // be counted, and its body lines are not commands.
      let unread: RegExpExecArray | null = null;
      while (i + 1 < lines.length) {
        if (openQuote(line) !== undefined) line += `\n${lines[++i]}`;
        else if (continuesLine(line)) {
          line = line.slice(0, -1) + (lines[++i] as string);
          joined = true;
        } else break;
        if (openQuote(line) === undefined)
          unread = HEREDOC.exec(lines[i] as string) ?? unread;
      }
      // A line the one before continues belongs to that line's command.
      const continued =
        joined || (start > 0 && CONTINUED.test(lines[start - 1] as string));
      // A continued line the parser leaves unjoined (its quoting may be
      // misread). A ``\`` after a non-blank character glues the next line's
      // first word to this line's last; after a blank, but not after a
      // separator, the next line's words join this line's command
      // (``echo "$(date)" \`` makes an ``echo ... >> progress.md`` below
      // its arguments).
      const unjoined =
        i + 1 < lines.length &&
        (PAIRING_RISK.test(line) || openQuote(line) !== undefined);
      glued = unjoined && /(?:^|[^ \t])\\[ \t]*$/.test(line);
      runsOn =
        unjoined &&
        !glued &&
        CONTINUED.test(line) &&
        !SEPARATOR_CONTINUED.test(line);
      line = uncommented(line, fresh);
      parsed.push(line.slice(prefix.length));
      commandText += `${line}\n`;
      seen += occurrences(line);
      const separated = separatedSegments(line);
      for (const [k, { text: seg, sep }] of separated.entries()) {
        // A part behind ``&&`` or ``||`` may not have run: where its reports
        // start is marked, for ``closeList`` to judge.
        if (enterSegment(seg, sep, k === 0) === true && occurrences(seg) > 0)
          list.marks.push(heads.length);
        noteStop(seg, k === 0);
        if (coversOthers(seg)) shared = true;
        if (!inert(seg)) allInert = false;
        // A reader or printer whose output no pipe, ``tee``, redirection or
        // continued line takes, and which no single ``&`` joins to another
        // command.
        const quiet =
          !continued &&
          !/[|>&]|\\\s*$|(?:^|\s)tee(?=\s|$)/.test(seg.replace(QUOTED, ' '));
        if (READER.test(seg) && quiet) read += occurrences(seg);
        else if (PRINTER.test(seg) && quiet) printed += occurrences(seg);
        if (mayWriteLedger(seg)) ledgerWrites++;
        // A write that may reach the ledger counts only with a payload the
        // transcript shows in full: printf conversions, expansions, globs
        // and the output of other commands may spell a report it cannot see.
        // Output that may end without a newline joins the next append's
        // line (``echo -n``).
        if (
          mayWriteLedger(seg) &&
          (!writesKnownPayload(seg) || leavesLineOpen(seg))
        ) {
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
          if (occurrences(seg) > seg.split(`${REPORT} `).length - 1) {
            heads.push(UNKNOWN);
            continue;
          }
          // Report text inside an argument (``"note: Task 2: ..."``, or
          // after a ``\n`` printf expands): a report only where an output
          // line starts with it.
          const reports = literalReports(seg);
          if (reports !== undefined) {
            examined += occurrences(seg);
            heads.push(...reports);
          }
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
          (head === undefined && after.includes('head='))
        ) {
          heads.push(UNKNOWN);
          continue;
        }
        // Text joined to the quotes after them (``'... it'\''s'``) counts
        // when the whole decoded payload, read where it is known, writes the
        // one report with the head the quotes show.
        if (joinsWord(before, after)) {
          const reports = BEFORE_REPORT.test(
            before.replace(REDIRECTION_WORD, ''),
          )
            ? literalReports(seg)
            : undefined;
          heads.push(
            head !== undefined && reports?.length === 1 && reports[0] === head
              ? head
              : UNKNOWN,
          );
          continue;
        }
        if (head !== undefined) heads.push(head);
      }
      carry = lineCarry(separated);
      if (unread !== null) {
        heads.push(UNKNOWN);
        allInert = false;
        const delimiter = (unread[2] ?? unread[3] ?? unread[4]) as string;
        for (i++; i < lines.length; i++) {
          const body = lines[i] as string;
          parsed.push(body);
          seen += occurrences(body);
          if (body.replace(/^\t+/, '') === delimiter) break;
        }
      }
      continue;
    }
    const word = opener.certain ? heredocWord(opener.text) : undefined;
    // Where the word is not read, ``HEREDOC``'s rough reading bounds the
    // body; the count is then unknown.
    const loose = HEREDOC.exec(opener.text) as RegExpExecArray;
    const delimiter =
      word?.delimiter ?? ((loose[2] ?? loose[3] ?? loose[4]) as string);
    const strip = word?.strip ?? loose[1] === '-';
    // Any quoting in the delimiter, a backslash too, keeps the body literal.
    const expands = word !== undefined && !word.quoted;
    // An opener line the parser left unjoined although it ends in a ``\``:
    // the shell reads on into the next line before the body starts.
    const continuedOpener = CONTINUED.test(line);
    line = uncommented(line, fresh);
    parsed.push(line.slice(prefix.length));
    const toLedger = appendsToLedger(line);
    seen += occurrences(line);
    commandText += `${line}\n`;
    const separated = separatedSegments(line);
    const segments = separated.map(({ text }) => text);
    // Whether a part behind ``&&`` or ``||`` may write the body to the
    // ledger, or holds report text itself.
    let behind = false;
    let behindReports = 0;
    for (const [k, { text: seg, sep }] of separated.entries()) {
      if (enterSegment(seg, sep, k === 0) === true) {
        if (mayWriteLedger(seg)) behind = true;
        behindReports += occurrences(seg);
      }
      noteStop(seg, k === 0);
      if (coversOthers(seg)) shared = true;
      if (!inert(seg)) allInert = false;
      if (mayWriteLedger(seg)) ledgerWrites++;
    }
    carry = lineCarry(separated);
    const bodyAt = heads.length;
    const seenBeforeBody = seen;
    const heredocs = heredocCount(line);
    // A heredoc operator ``heredocCount`` does not see (nested in ``$(...)``
    // or backquotes) may open a second body after the first, which the
    // shells may read otherwise. Quoted text is left out only where
    // ``QUOTED`` pairs quotes as the shell does; elsewhere a quoted ``<<``
    // counts too, failing closed.
    const operators = (
      PAIRING_RISK.test(line) ? line : line.replace(QUOTED, ' ')
    ).match(HEREDOC_OPERATOR)?.length;
    const hidden =
      (operators ?? 0) > Math.max(heredocs, 1) && mayWriteLedger(command);
    // The body read may not be the shell's: the delimiter is not read
    // exactly, a second heredoc's body follows the first, or the command
    // line runs on.
    const uncertain =
      word === undefined || heredocs > 1 || hidden || continuedOpener;
    if (uncertain) allInert = false;
    // The body is known unless the shell expands something in it other than
    // a head variable; ``\$`` and ``\``` stay literal.
    let bodyKnown = heredocs === 1;
    // With no heredoc outside quotes on a line that leaves none open
    // (``x=$(cat <<EOF``), the lines read as a body may be commands, and one
    // of them may write the ledger.
    const commandsAsBody = heredocs === 0 && openQuote(line) === undefined;
    if (commandsAsBody) allInert = false;
    const data = !uncertain && !toLedger && catsBodyAside(line);
    // Occurrences in a data body, which count only once the shell's
    // delimiter line ends it.
    let dataSeen = 0;
    let reached = false;
    let bodyWrites = false;
    for (i++; i < lines.length; i++) {
      let body = lines[i] as string;
      // The shell joins a body line ending in an unescaped ``\`` to the next
      // where the delimiter is unquoted, and only then looks for the
      // delimiter.
      while (
        expands &&
        i + 1 < lines.length &&
        /(?<!\\)(?:\\\\)*\\$/.test(body)
      )
        body = body.slice(0, -1) + (lines[++i] as string);
      parsed.push(body);
      seen += occurrences(body);
      if ((strip ? body.replace(/^\t+/, '') : body) === delimiter) {
        reached = true;
        break;
      }
      if (data) dataSeen += occurrences(body);
      if (commandsAsBody && mayWriteLedger(body)) bodyWrites = true;
      if (!expands && /\$[A-Za-z_{]/.test(body)) {
        if (data) literalData = true;
        else literalBody = true;
      }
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
    if (reached) aside += dataSeen;
    // A part behind ``&&`` or ``||`` matters only where it writes reports:
    // report text in its body, or in itself.
    if ((behind && seen > seenBeforeBody) || behindReports > 0)
      list.marks.push(bodyAt);
    // The opener line's writes, the heredoc's own among them, count only
    // with a known payload, as on any other line.
    if (
      uncertain ||
      bodyWrites ||
      segments.some(
        (seg) =>
          mayWriteLedger(seg) &&
          (!writesKnownPayload(seg, bodyKnown) || leavesLineOpen(seg)),
      )
    )
      heads.splice(bodyAt, 0, UNKNOWN);
    carried = openQuote(line) ?? '';
  }
  // A variable head the call may have set to a literal ``$NAME`` writes
  // ``head=$NAME``, a line the ledger lookup skips, so it is unknown.
  if (
    literalBody ||
    (literalData && !(allInert && !shared)) ||
    spellsLiteralName(commandText)
  )
    for (const [k, head] of heads.entries())
      if (head === VARIABLE) heads[k] = UNKNOWN;
  closeList(true);
  // A stopper ``closeList`` inserted ``UNKNOWN`` before only moves the reports
  // after it one place on, which that ``UNKNOWN`` already makes unknown.
  if (stopAt !== undefined && stopAt < heads.length)
    heads.splice(stopAt, 0, UNKNOWN);
  if (allInert && !shared) examined += aside;
  // The risk words count as the shell decodes them too (``e\xec``, ``"ex"ec``).
  const misread =
    MISREAD_RISK.test(command) || MISREAD_RISK.test(decodeShell(command));
  // Report text a plain echo prints beside the call's one ledger write, a
  // single report the transcript reads in full, is output, not a report.
  const lone = ledgerWrites === 1 && heads.length === 1 && heads[0] !== UNKNOWN;
  const patterns = shared || misread ? 0 : read + (lone ? printed : 0);
  // A continued line can split a ledger write across lines (``>>`` ending one
  // line and ``"$W/progress.md"`` starting the next) where the write
  // patterns, which read within a line, do not see it.
  const continues = lines.slice(0, -1).some((l) => CONTINUED.test(l));
  // The whole command is counted raw too, less only the comments dropped as
  // the shell drops them, so text the line parser loses still counts.
  const total = Math.max(
    occurrences(command) - excused,
    occurrences(parsed.join('\n')),
    seen,
  );
  if (total > examined + patterns && (mayWriteLedger(command) || continues))
    heads.unshift(UNKNOWN);
  // After a ``$$`` Bash reads ``'`` as a plain quote, while zsh reads ``$'``
  // at the second ``$`` as an ANSI-C quote, so the shells may pair the
  // quotes after it, and run the reports there, differently. A heredoc body
  // is not read for quotes.
  else if (/\$\$'/.test(commandText) && mayWriteLedger(command))
    heads.unshift(UNKNOWN);
  return heads;
}

/**
 * The heads a Bash call's Task 2 NEEDS_CONTEXT ledger appends report.
 *
 * :param call: A tool call.
 * :returns: The reported heads, and whether the call failed (errored or
 *   unanswered) or ran in the background, in which case whether its appends
 *   ran is unknown.
 */
function callReportHeads(call: Call): {
  heads: ReportEntry[];
  failed: boolean;
} {
  const command = call.input['command'];
  if (call.name !== 'Bash' || typeof command !== 'string')
    return { heads: [], failed: false };
  // A background call's result comes at launch, not with its exit status,
  // so the rules that rest on call success do not hold for it.
  return {
    heads: needsReportHeads(command),
    failed:
      call.result === undefined || call.input['run_in_background'] === true,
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
 * exactly (``UNKNOWN``) makes the index unknown the same way, and neither its
 * reports nor any later report of the same call is returned, literal heads
 * included; a later call's literal head still counts.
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
      // The parser may have read the rest of the call as the shell does not
      // (a second heredoc body as commands), so no later head of the call
      // counts, a literal one included.
      if (reported === UNKNOWN) {
        indexKnown = false;
        break;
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
