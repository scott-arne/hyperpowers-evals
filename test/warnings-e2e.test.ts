import { afterAll, expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { runPhase } from '../src/checks/index.ts';
import { compose } from '../src/composer.ts';
import { FinalVerdictSchema } from '../src/contracts/verdict.ts';

const REPO = resolve(import.meta.dir, '..');
const CLI = join(REPO, 'src', 'cli', 'index.ts');

const created: string[] = [];
function tmp(prefix: string): string {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  created.push(dir);
  return dir;
}
afterAll(() => {
  for (const dir of created) rmSync(dir, { recursive: true, force: true });
});

function checksShWith(body: string): string {
  const checksSh = join(tmp('scn-'), 'checks.sh');
  writeFileSync(checksSh, body);
  return checksSh;
}

test("a passing check's multi-line stderr reaches quorum show as one warning line", async () => {
  const workdir = tmp('wd-');
  const checksSh = checksShWith(
    'pre() { :; }\npost() {\n  command-succeeds \'printf "\\nfirst\\nsecond\\n" >&2\'\n}\n',
  );
  const { records } = await runPhase({
    checksSh,
    phase: 'post',
    workdir,
    repoRoot: REPO,
    agentHome: workdir,
  });
  const verdict = FinalVerdictSchema.parse(
    compose({
      gauntlet: { status: 'pass', summary: '', reasoning: '', run_id: 'r' },
      checks: [...records],
      captureEmpty: false,
      error: null,
    }),
  );
  expect(verdict.final).toBe('pass');

  const dir = join(tmp('results-'), 'scn-claude-20260612T010101Z-abcd');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'verdict.json'), JSON.stringify(verdict));
  const proc = spawnSync('bun', [CLI, 'show', dir, '--no-color'], {
    encoding: 'utf8',
  });
  expect(proc.status).toBe(0);
  expect(proc.stdout).toContain('↳ warning: first');
  // The check's own command text names `second`, so only the warning lines
  // are inspected.
  const warningLines = proc.stdout
    .split('\n')
    .filter((l) => l.includes('↳ warning:'));
  expect(warningLines).toHaveLength(1);
  expect(warningLines[0]).not.toContain('second');
});
