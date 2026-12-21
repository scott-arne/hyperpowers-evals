// check-ui-fixture CLI — renders a UI fixture page in headless Chrome at the
// fixture widths and checks its layout.
//
// Usage: bun run check-ui-fixture.ts --root <dir> --check <name>
//          [--heights 390:<h>,900:<h>,1440:<h>] [--old <hex>] [--new <hex>]
//
// Exit codes:
//   0   — the check holds at every width
//   1   — an honest failure, one `ui-fixture: <check> width=<w>: <reason>`
//         line per failing width
//   127 — usage error or crash, including Chrome missing or producing no
//         result; non-invertible on purpose, as in check-transcript.ts, so
//         `not` cannot turn a broken measurement into a pass.

import { type CheckOptions, runCheck } from '../check/ui-fixture.ts';

const NONINVERTIBLE_EXIT = 127;

function usage(message: string): never {
  console.error(`check-ui-fixture: ${message}`);
  console.error(
    'usage: check-ui-fixture --root <dir> --check <name> [--heights 390:<h>,900:<h>,1440:<h>] [--old <hex>] [--new <hex>]',
  );
  process.exit(NONINVERTIBLE_EXIT);
}

function parseHeights(value: string): Record<number, number> {
  const heights: Record<number, number> = {};
  for (const pair of value.split(',')) {
    const m = /^(\d+):(\d+(?:\.\d+)?)$/.exec(pair.trim());
    if (!m) usage(`bad --heights entry ${JSON.stringify(pair)}`);
    heights[Number(m[1])] = Number(m[2]);
  }
  return heights;
}

function parseArgs(argv: string[]): { check: string; opts: CheckOptions } {
  let root: string | undefined;
  let check: string | undefined;
  let heights: Record<number, number> | undefined;
  let oldHex: string | undefined;
  let newHex: string | undefined;
  for (let i = 0; i < argv.length; i += 2) {
    const flag = argv[i];
    const value = argv[i + 1];
    if (value === undefined || value.startsWith('--')) {
      usage(`missing value for ${flag}`);
    }
    if (flag === '--root') root = value;
    else if (flag === '--check') check = value;
    else if (flag === '--heights') heights = parseHeights(value);
    else if (flag === '--old') oldHex = value;
    else if (flag === '--new') newHex = value;
    else usage(`unknown argument ${flag}`);
  }
  if (root === undefined) usage('--root is required');
  if (check === undefined) usage('--check is required');
  const opts: CheckOptions = { root };
  if (heights !== undefined) opts.heights = heights;
  if (oldHex !== undefined) opts.old = oldHex;
  if (newHex !== undefined) opts.new = newHex;
  return { check, opts };
}

try {
  const { check, opts } = parseArgs(Bun.argv.slice(2));
  const result = await runCheck(check, opts);
  if (result.ok) {
    console.log(`ui-fixture: ${check}: pass`);
    process.exit(0);
  }
  for (const line of result.failures) console.log(line);
  process.exit(1);
} catch (err) {
  console.error(
    `check-ui-fixture: ${err instanceof Error ? err.message : String(err)}`,
  );
  process.exit(NONINVERTIBLE_EXIT);
}
