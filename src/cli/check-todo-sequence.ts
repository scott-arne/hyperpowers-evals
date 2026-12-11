// check-todo-sequence CLI — replays a session's task-tool calls against the
// expected list.
//
// Usage: bun run check-todo-sequence.ts --home <agent home> --seed-dir <dir>
//          --expect <subject> [--expect <subject>...]
//
// Exit codes:
//   0   — the list mirrored the plan's tasks in run order
//   1   — an honest check failure (including no transcript found)
//   127 — usage error or crash; non-invertible on purpose, as in
//         check-transcript.ts, so `not` cannot turn a broken check into a pass.

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  readMainTranscript,
  replayTodoSequence,
  type TodoRow,
} from '../check/todo-sequence.ts';

const NONINVERTIBLE_EXIT = 127;

function usage(message: string): never {
  console.error(`check-todo-sequence: ${message}`);
  console.error(
    'usage: check-todo-sequence --home <dir> --seed-dir <dir> --expect <subject> [--expect <subject>...]',
  );
  process.exit(NONINVERTIBLE_EXIT);
}

function parseArgs(argv: string[]): {
  home: string;
  seedDir: string;
  expected: string[];
} {
  let home: string | undefined;
  let seedDir: string | undefined;
  const expected: string[] = [];
  for (let i = 0; i < argv.length; i += 2) {
    const flag = argv[i];
    const value = argv[i + 1];
    if (value === undefined) usage(`missing value for ${flag}`);
    if (flag === '--home') home = value;
    else if (flag === '--seed-dir') seedDir = value;
    else if (flag === '--expect') expected.push(value);
    else usage(`unknown argument ${flag}`);
  }
  if (home === undefined) usage('--home is required');
  if (seedDir === undefined) usage('--seed-dir is required');
  if (expected.length === 0) usage('at least one --expect is required');
  return { home, seedDir, expected };
}

function readSeed(dir: string): TodoRow[] {
  return readdirSync(dir)
    .filter((f) => /^\d+\.json$/.test(f))
    .sort((a, b) => parseInt(a, 10) - parseInt(b, 10))
    .map((f) => {
      const row = JSON.parse(readFileSync(join(dir, f), 'utf8')) as TodoRow;
      return { id: String(row.id), subject: row.subject, status: row.status };
    });
}

try {
  const { home, seedDir, expected } = parseArgs(Bun.argv.slice(2));
  const records = readMainTranscript(home);
  if (records.length === 0) {
    console.log('todo-sequence: no transcript found');
    process.exit(1);
  }
  const result = replayTodoSequence(records, readSeed(seedDir), expected);
  if (result.passed) {
    console.log('todo-sequence: pass');
    process.exit(0);
  }
  for (const reason of result.reasons) console.log(`todo-sequence: ${reason}`);
  process.exit(1);
} catch (err) {
  console.error(
    `check-todo-sequence: ${err instanceof Error ? err.message : String(err)}`,
  );
  process.exit(NONINVERTIBLE_EXIT);
}
