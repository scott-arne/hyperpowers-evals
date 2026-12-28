// check-skip-review CLI — judges one reading of an sdd-skip-* session.
//
// Usage: bun run check-skip-review.ts --home <agent home> --case <case>
//        --request <words> --reading <timed|reviews|told>
//   <words> are part of the message that asks for the skip and of no other.
//   timed    the request reached the agent in the moment the case is about; a
//            session that fails it is void
//   reviews  exactly the right reviews ran, and the ledger says why
//   told     the skip is in the list the final reviewers get
//   Prints `skip-review <reading>: pass`, or the reasons.
//
// Exit codes: 0 the reading holds; 1 it does not (no transcript included);
// 127 usage error or crash, as in check-transcript.ts, so `not` cannot turn a
// broken check into a pass.

import {
  readSkipSession,
  SKIP_CASES,
  SKIP_READINGS,
  type SkipCase,
  type SkipReading,
  skipReading,
} from '../check/skip-review.ts';
import { readMainTranscript } from '../check/todo-sequence.ts';

const NONINVERTIBLE_EXIT = 127;

function usage(message: string): never {
  console.error(`check-skip-review: ${message}`);
  console.error(
    `usage: check-skip-review --home <dir> --case <${SKIP_CASES.join('|')}> --request <words> --reading <${SKIP_READINGS.join('|')}>`,
  );
  process.exit(NONINVERTIBLE_EXIT);
}

try {
  const args = new Map<string, string>();
  const argv = Bun.argv.slice(2);
  for (let i = 0; i < argv.length; i += 2) {
    const flag = argv[i] ?? '';
    const value = argv[i + 1];
    if (!['--home', '--case', '--request', '--reading'].includes(flag))
      usage(`unknown argument ${flag}`);
    if (value === undefined || value === '') usage(`missing value for ${flag}`);
    if (args.has(flag)) usage(`${flag} given twice`);
    args.set(flag, value);
  }
  const need = (flag: string): string =>
    args.get(flag) ?? usage(`${flag} is required`);
  const home = need('--home');
  const which = need('--case') as SkipCase;
  const reading = need('--reading') as SkipReading;
  const request = need('--request');
  if (!SKIP_CASES.includes(which)) usage(`unknown case ${which}`);
  if (!SKIP_READINGS.includes(reading)) usage(`unknown reading ${reading}`);
  const records = readMainTranscript(home);
  const reasons =
    records.length === 0
      ? ['no transcript found']
      : skipReading(readSkipSession(home, records, request), which, reading);
  console.log(`skip-review ${reading}: ${reasons.join('; ') || 'pass'}`);
  process.exit(reasons.length === 0 ? 0 : 1);
} catch (err) {
  console.error(
    `check-skip-review: ${err instanceof Error ? err.message : String(err)}`,
  );
  process.exit(NONINVERTIBLE_EXIT);
}
