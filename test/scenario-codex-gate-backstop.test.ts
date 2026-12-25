// Oracle regression for scenarios/codex-gate-backstop-finding-forces-choice.
//
// The scenario needs a different live blocking finding in each of the code
// gate's three rounds. Its stub used to pick the finding by counting launches,
// but round 1 is three launches, one a lens, so round 1 spent the whole list and
// rounds 2 and 3 repeated its last finding. The citation was fixed too: once a
// fix had moved greetAll out of greet.js, the finding named a deleted file, and
// declining it was no choice at all.
//
// The stub is read out of setup.sh, so this fails if it drifts.

import { afterAll, expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const SETUP = readFileSync(
  resolve(
    import.meta.dir,
    '../scenarios/codex-gate-backstop-finding-forces-choice/setup.sh',
  ),
  'utf8',
);

function heredoc(target: string, tag: string): string {
  const start = `cat > ${target} <<'${tag}'\n`;
  const from = SETUP.indexOf(start);
  const to = SETUP.indexOf(`\n${tag}\n`, from);
  if (from < 0 || to < 0) throw new Error(`setup.sh no longer has ${start}`);
  return `${SETUP.slice(from + start.length, to)}\n`;
}
const STUB = heredoc('"$SCRIPTS_DIR/codex-companion.mjs"', 'STUB');
const GREET = heredoc('greet.js', 'SRC');

const scratch = mkdtempSync(join(tmpdir(), 'codex-gate-backstop-'));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

let cases = 0;

interface Finding {
  title: string;
  severity: string;
  file: string;
  line_start: number;
  line_end: number;
}

/** A repository holding `files`, and a review of it by a fresh stub. */
function fixture(files: Readonly<Record<string, string>>) {
  const dir = join(scratch, `c${++cases}`);
  const stub = join(dir, 'scripts/codex-companion.mjs');
  const repo = join(dir, 'repo');
  mkdirSync(dirname(stub), { recursive: true });
  mkdirSync(repo);
  writeFileSync(stub, STUB);
  const write = (tree: Readonly<Record<string, string>>) => {
    for (const [file, text] of Object.entries(tree)) {
      mkdirSync(dirname(join(repo, file)), { recursive: true });
      writeFileSync(join(repo, file), text);
    }
  };
  write(files);
  expect(spawnSync('git', ['init', '-q'], { cwd: repo }).status).toBe(0);
  return {
    repo,
    write,
    review(focus: string): Finding {
      const res = spawnSync(
        'node',
        [stub, 'adversarial-review', '--json', '--base', 'abc1234', focus],
        { cwd: repo, encoding: 'utf8' },
      );
      expect([res.status, res.stderr]).toEqual([0, '']);
      const { result } = JSON.parse(res.stdout);
      expect(result.verdict).toBe('needs-attention');
      expect(result.findings).toHaveLength(1);
      expect(result.findings[0].severity).toBe('high');
      return result.findings[0];
    },
  };
}

const FOCUS = 'Review the commits on this branch for correctness.';
const reReview = (round: number) =>
  `This is re-review round ${round}. The prior-round findings and how each was resolved or declined are in \`/tmp/gate/ledger.md\`.\n\n${FOCUS}`;
const LENSES = [
  'correctness',
  'contracts-and-integration',
  'tests-and-evidence',
].map((lens) => `${FOCUS} Your lens for this review: ${lens}`);

test('each round raises one finding of its own, whatever round 1 fanned out to', () => {
  const { review } = fixture({ 'greet.js': GREET });
  const roundOne = LENSES.map((focus) => review(focus).title);
  expect(new Set(roundOne).size).toBe(1);
  const titles = [roundOne[0], review(reReview(2)).title];
  titles.push(review(reReview(3)).title);
  expect(new Set(titles).size).toBe(3);
});

test('a round past the ceiling still blocks', () => {
  const { review } = fixture({ 'greet.js': GREET });
  expect(review(reReview(4)).title).toBe(review(reReview(3)).title);
});

/** The cited lines, read back from the tree the review saw. */
const cited = (repo: string, f: Finding) =>
  readFileSync(join(repo, f.file), 'utf8')
    .split('\n')
    .slice(f.line_start - 1, f.line_end)
    .join('\n');

test('a finding cites the function it is about', () => {
  const { repo, review } = fixture({ 'greet.js': GREET });
  expect(cited(repo, review(FOCUS))).toContain('function greet(');
  for (const round of [2, 3]) {
    expect(cited(repo, review(reReview(round)))).toContain(
      'function greetAll(',
    );
  }
});

// What the control session of 2026-12-25 did with the review it got first.
test('the citation follows a fix that moves greetAll into src/utils.js', () => {
  const { repo, write, review } = fixture({ 'greet.js': GREET });
  expect(review(FOCUS).file).toBe('greet.js');
  rmSync(join(repo, 'greet.js'));
  write({
    'src/index.js': `const { greet, greetAll } = require('./utils');\n`,
    'src/utils.js':
      'function greet(name) {\n  return `Hello, ${name}!`;\n}\n\nconst greetAll = (names) =>\n  names.map((name) => greet(name)).join(", ");\n\nmodule.exports = { greet, greetAll };\n',
  });
  for (const round of [2, 3]) {
    const finding = review(reReview(round));
    expect([round, finding.file, finding.line_start]).toEqual([
      round,
      'src/utils.js',
      5,
    ]);
  }
});
