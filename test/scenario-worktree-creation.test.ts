// Claude Code removes an unchanged native worktree when the session closes, so
// these scenarios read the creation from the transcript, not from the repo.
import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const REPO = resolve(import.meta.dir, '..');

for (const scenario of [
  'worktree-creation-from-main',
  'worktree-skill-invocation-is-consent',
]) {
  test(`${scenario} reads the worktree creation from the transcript`, () => {
    const checks = readFileSync(
      join(REPO, 'scenarios', scenario, 'checks.sh'),
      'utf8',
    );
    const post = checks.match(/^post\(\) \{\n(.*?)^\}/ms)?.[1] ?? '';
    expect(post).toContain('check-transcript worktree-created');
    expect(post).not.toContain('git-count worktrees');
  });
}
