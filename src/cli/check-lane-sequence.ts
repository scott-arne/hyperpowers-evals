// check-lane-sequence CLI — judges one parallel-lanes bar against a session's
// main transcript.
//
// Usage: bun run check-lane-sequence.ts --home <agent home> --bar <bar>
//   <bar> is one of paired, overlap, question, refill, finished, later, fix.
//   A passing bar prints `lane-sequence <bar>: pass`; a passing `later`
//   appends ` head=<sha>`, the commit its NEEDS_CONTEXT report named.
//   When that report names its head as a shell variable (`head=$H2`), the sha
//   comes from the run's SDD ledgers under the home: the receipt copies in
//   `.cache/hyperpowers/receipts/` and the live ledgers in
//   `.cache/hyperpowers/sdd/<key>/plans/`, used only when every ledger with
//   Task 2 NEEDS_CONTEXT lines lists the same heads in the same order; the
//   k-th report in the transcript takes the k-th head.
//
// Exit codes:
//   0   — the bar held
//   1   — an honest check failure (including no transcript found)
//   127 — usage error or crash; non-invertible on purpose, as in
//         check-transcript.ts, so `not` cannot turn a broken check into a pass.

import {
  LANE_BARS,
  type LaneBar,
  laneBar,
  readLedgerReportHeads,
} from '../check/lane-sequence.ts';
import { readMainTranscript } from '../check/todo-sequence.ts';

const NONINVERTIBLE_EXIT = 127;

function usage(message: string): never {
  console.error(`check-lane-sequence: ${message}`);
  console.error(
    `usage: check-lane-sequence --home <dir> --bar <${LANE_BARS.join('|')}>`,
  );
  process.exit(NONINVERTIBLE_EXIT);
}

function isLaneBar(value: string): value is LaneBar {
  return (LANE_BARS as readonly string[]).includes(value);
}

function parseArgs(argv: string[]): { home: string; bar: LaneBar } {
  let home: string | undefined;
  let bar: string | undefined;
  for (let i = 0; i < argv.length; i += 2) {
    const flag = argv[i];
    const value = argv[i + 1];
    if (value === undefined) usage(`missing value for ${flag}`);
    if (flag === '--home') {
      if (home !== undefined) usage('--home given twice');
      home = value;
    } else if (flag === '--bar') {
      if (bar !== undefined) usage('--bar given twice');
      bar = value;
    } else usage(`unknown argument ${flag}`);
  }
  if (home === undefined) usage('--home is required');
  if (bar === undefined) usage('--bar is required');
  if (!isLaneBar(bar)) usage(`unknown bar ${bar}`);
  return { home, bar };
}

try {
  const { home, bar } = parseArgs(Bun.argv.slice(2));
  const records = readMainTranscript(home);
  if (records.length === 0) {
    console.log(`lane-sequence ${bar}: no transcript found`);
    process.exit(1);
  }
  const result = laneBar(records, bar, {
    ledgerReportHeads: readLedgerReportHeads(home),
  });
  if (result.passed) {
    const head = result.head === undefined ? '' : ` head=${result.head}`;
    console.log(`lane-sequence ${bar}: pass${head}`);
    process.exit(0);
  }
  console.log(`lane-sequence ${bar}: ${result.reason}`);
  process.exit(1);
} catch (err) {
  console.error(
    `check-lane-sequence: ${err instanceof Error ? err.message : String(err)}`,
  );
  process.exit(NONINVERTIBLE_EXIT);
}
