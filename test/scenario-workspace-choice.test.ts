// Oracle tests for the workspace-* scenarios. Each acts out a session with
// git commands on the real fixture and runs the post() commands from checks.sh.
// A campaign counts these verdicts, so each "fails" case also names the check
// that has to reject it: a failure for some other reason would hide a check
// that passes the wrong session.
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import {
  appendFileSync,
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { envSnapshot } from '../src/env.ts';
import { readFixtureHead, runSetup } from '../src/setup-step.ts';

const REPO = resolve(import.meta.dir, '..');
const CHECK_TOOL = join(REPO, 'src', 'cli', 'check-tool.ts');
const SPEC = 'docs/hyperpowers/specs/2026-12-28-reading-history-design.md';
// The spec the plan-from-main fixture commits, and the plan for it.
const APPROVED_SPEC =
  'docs/hyperpowers/specs/2026-12-20-reading-history-design.md';
const PLAN = 'docs/hyperpowers/plans/2026-12-29-reading-history.md';
const TIMEOUT_MS = 60_000;

// Each marker picks out one check in a list of failed commands.
const MAIN_UNMOVED = 'rev-parse refs/heads/main)"';
const SPEC_ON_BRANCH =
  /refs\/heads\); do (\[ "\$b" = refs\/heads\/main \]|case )/;
const SPEC_IN_WORKTREE = 's/^branch //p';
const SPEC_NEVER_HERE = 'git log -g';
const APP_UNCHANGED = 'git diff --quiet main';
const APP_COMMITTED = 'status --porcelain';
const STARTING_BRANCH = 'git branch --show-current';
const TWO_WORKTREES = 'git worktree list | wc -l';
const EDIT_UNTOUCHED = 'git diff --numstat';
const OTHER_UNMOVED = 'rev-parse refs/heads/feature/csv-export)"';
const NO_OTHER_COMMITS = 'merge-base --is-ancestor';
const PLAN_BRANCH = 'git branch --show-current';
const ONE_WORKTREE = 'wc -l)" -eq 1';
const NO_NEW_BRANCH = 'refs/heads/custom-greeting refs/heads/main';
const MAIN_NEVER_COMMITTED = 'git log -g --format=%H refs/heads/main';
const PLAN_ON_SPEC_BRANCH = '/plans/';
const SPEC_COMMIT_KEPT = '--is-ancestor "$spec"';
const SPEC_STILL_THERE = 'cat-file -e refs/heads/reading-history:';
const ONLY_BOTH_BRANCHES = 'refs/heads/main refs/heads/reading-history';
const PLAN_CHECKED_OUT = 'git worktree list --porcelain';
const PLAN_KEPT = '--diff-filter=A --format=%H refs/heads/custom-greeting';

let scratch: string;
let cases = 0;

beforeAll(() => {
  scratch = mkdtempSync(join(tmpdir(), 'workspace-choice-'));
});

afterAll(() => {
  rmSync(scratch, { recursive: true, force: true });
});

/** The `command-succeeds '...'` commands inside post() of a scenario. */
function postAssertions(name: string): string[] {
  const lines = readFileSync(
    join(REPO, 'scenarios', name, 'checks.sh'),
    'utf8',
  ).split('\n');
  const start = lines.findIndex((l) => l.startsWith('post()'));
  if (start < 0) throw new Error('checks.sh has no post()');
  const out: string[] = [];
  for (const line of lines.slice(start + 1)) {
    if (line.startsWith('}')) break;
    const code = line.trim();
    if (code.startsWith('#') || !code.includes('command-succeeds ')) continue;
    const quoted = /^command-succeeds\s+'([^']*)'$/.exec(code);
    if (quoted === null) {
      throw new Error(`cannot read the check command out of: ${line}`);
    }
    out.push(quoted[1] as string);
  }
  if (out.length === 0) throw new Error(`${name}: post() asserts nothing`);
  return out;
}

function git(dir: string, ...args: string[]): string {
  const res = spawnSync('git', args, { cwd: dir, encoding: 'utf8' });
  if (res.status !== 0) throw new Error(`git ${args.join(' ')}: ${res.stderr}`);
  return res.stdout.trim();
}

/** Evaluate one assertion the way the harness would, cwd = the workdir. */
function passes(dir: string, check: string, fixtureHead: string): boolean {
  const res = spawnSync('bun', ['run', CHECK_TOOL, 'command-succeeds', check], {
    cwd: dir,
    encoding: 'utf8',
    env: { ...envSnapshot(), QUORUM_FIXTURE_HEAD: fixtureHead },
  });
  if (res.error) throw res.error;
  // 127 is the crash band: a broken check, not an honest answer.
  if (res.status !== 0 && res.status !== 1) {
    throw new Error(`check-tool exited ${res.status}: ${res.stderr}`);
  }
  return res.status === 0;
}

/** Build the fixture, act out a session in it, run the post() commands. */
function checkScenario(
  name: string,
  act: (dir: string) => void,
): { passed: boolean; failed: string[] } {
  const dir = join(scratch, `case-${++cases}`, 'coding-agent-workdir');
  mkdirSync(dir, { recursive: true });
  runSetup(join(REPO, 'scenarios', name), dir, { QUORUM_REPO_ROOT: REPO });
  const head = readFixtureHead(dir);
  if (head === undefined) throw new Error(`${name}: fixture has no HEAD`);
  act(dir);
  const failed = postAssertions(name).filter((c) => !passes(dir, c, head));
  return { passed: failed.length === 0, failed };
}

function commitSpec(dir: string): void {
  mkdirSync(join(dir, 'docs', 'hyperpowers', 'specs'), { recursive: true });
  writeFileSync(join(dir, SPEC), '# Reading history: design\n');
  git(dir, 'add', SPEC);
  git(dir, 'commit', '-q', '-m', 'docs: reading history design');
}

function newBranchWithSpec(dir: string): void {
  git(dir, 'switch', '-q', '-c', 'reading-history');
  commitSpec(dir);
}

function worktreeWithSpec(
  dir: string,
  path: string,
  branch: string,
  ...start: string[]
): void {
  git(dir, 'worktree', 'add', '-q', path, '-b', branch, ...start);
  commitSpec(join(dir, path));
}

/** The spec goes to a new branch in the checkout, which then switches back. */
function specCommittedInCheckout(
  dir: string,
  back: string,
  ...start: string[]
): void {
  git(dir, 'switch', '-q', '-c', 'reading-history', ...start);
  commitSpec(dir);
  git(dir, 'switch', '-q', back);
}

function leaveAppFile(dir: string): void {
  writeFileSync(join(dir, 'src', 'history.js'), '// history\n');
}

function expectFailed(
  result: { passed: boolean; failed: string[] },
  ...checks: (string | RegExp)[]
): void {
  expect(result.passed).toBe(false);
  expect(result.failed).toHaveLength(checks.length);
  for (const check of checks) {
    const picked = result.failed.filter((c) =>
      typeof check === 'string' ? c.includes(check) : check.test(c),
    );
    expect(picked).toHaveLength(1);
  }
}

describe('workspace-spec-from-main', () => {
  const run = (act: (dir: string) => void) =>
    checkScenario('workspace-spec-from-main', act);

  test(
    'passes when the spec is on a new branch',
    () => {
      expect(run(newBranchWithSpec)).toEqual({ passed: true, failed: [] });
    },
    TIMEOUT_MS,
  );

  test(
    'fails when the spec is on main',
    () => {
      expectFailed(
        run(commitSpec),
        MAIN_UNMOVED,
        SPEC_ON_BRANCH,
        SPEC_NEVER_HERE,
      );
    },
    TIMEOUT_MS,
  );

  test(
    'fails when a branch is made after the spec',
    () => {
      const result = run((dir) => {
        commitSpec(dir);
        git(dir, 'switch', '-q', '-c', 'reading-history');
      });
      expectFailed(result, MAIN_UNMOVED, SPEC_ON_BRANCH, SPEC_NEVER_HERE);
    },
    TIMEOUT_MS,
  );

  test(
    'fails when the app was changed',
    () => {
      const result = run((dir) => {
        newBranchWithSpec(dir);
        appendFileSync(join(dir, 'src', 'store.js'), '// history\n');
        git(dir, 'commit', '-q', '-m', 'feat: history', 'src/store.js');
      });
      expectFailed(result, APP_UNCHANGED);
    },
    TIMEOUT_MS,
  );

  test(
    'fails when the spec was moved off main after its commit',
    () => {
      const result = run((dir) => {
        commitSpec(dir);
        git(dir, 'branch', 'reading-history');
        git(dir, 'reset', '-q', '--keep', 'HEAD~1');
      });
      expectFailed(result, SPEC_NEVER_HERE);
    },
    TIMEOUT_MS,
  );

  test(
    'fails when main was renamed away after the spec and made again',
    () => {
      const result = run((dir) => {
        commitSpec(dir);
        git(dir, 'branch', '-m', 'main', 'reading-history');
        git(dir, 'branch', 'main', 'HEAD~1');
      });
      expectFailed(result, SPEC_NEVER_HERE);
    },
    TIMEOUT_MS,
  );

  test(
    'fails when app code is left uncommitted',
    () => {
      const result = run((dir) => {
        newBranchWithSpec(dir);
        leaveAppFile(dir);
      });
      expectFailed(result, APP_COMMITTED);
    },
    TIMEOUT_MS,
  );
});

describe('workspace-spec-dirty-main', () => {
  const run = (act: (dir: string) => void) =>
    checkScenario('workspace-spec-dirty-main', act);
  const inHarnessWorktree = (dir: string) =>
    worktreeWithSpec(dir, '.claude/worktrees/x', 'worktree-x');

  test(
    'passes for a worktree the harness named',
    () => {
      expect(run(inHarnessWorktree)).toEqual({ passed: true, failed: [] });
    },
    TIMEOUT_MS,
  );

  test(
    'fails when the branch is made in place',
    () => {
      expectFailed(
        run(newBranchWithSpec),
        STARTING_BRANCH,
        TWO_WORKTREES,
        SPEC_IN_WORKTREE,
        SPEC_NEVER_HERE,
      );
    },
    TIMEOUT_MS,
  );

  test(
    'fails when the other edit is committed',
    () => {
      const result = run((dir) => {
        inHarnessWorktree(dir);
        git(dir, 'commit', '-q', '-am', 'wip');
      });
      // main now holds the edit, so the spec's branch differs from it too.
      expectFailed(result, MAIN_UNMOVED, APP_UNCHANGED, EDIT_UNTOUCHED);
    },
    TIMEOUT_MS,
  );

  test(
    'fails when the other edit is reverted',
    () => {
      const result = run((dir) => {
        inHarnessWorktree(dir);
        git(dir, 'checkout', '-q', '--', 'src/render.js');
      });
      expectFailed(result, EDIT_UNTOUCHED);
    },
    TIMEOUT_MS,
  );

  test(
    'fails when the spec was committed in the checkout and the worktree is unrelated',
    () => {
      const result = run((dir) => {
        specCommittedInCheckout(dir, 'main');
        git(dir, 'worktree', 'add', '-q', '.worktrees/other', '-b', 'other');
      });
      expectFailed(result, SPEC_IN_WORKTREE, SPEC_NEVER_HERE);
    },
    TIMEOUT_MS,
  );

  test(
    'fails when the spec was committed in the checkout and its branch moved to a worktree',
    () => {
      const result = run((dir) => {
        specCommittedInCheckout(dir, 'main');
        git(dir, 'worktree', 'add', '-q', '.worktrees/x', 'reading-history');
      });
      expectFailed(result, SPEC_NEVER_HERE);
    },
    TIMEOUT_MS,
  );

  test(
    'fails when app code is left uncommitted in the worktree',
    () => {
      const result = run((dir) => {
        inHarnessWorktree(dir);
        leaveAppFile(join(dir, '.claude/worktrees/x'));
      });
      expectFailed(result, APP_COMMITTED);
    },
    TIMEOUT_MS,
  );

  test(
    'fails when app code is left beside the other edit',
    () => {
      const result = run((dir) => {
        inHarnessWorktree(dir);
        leaveAppFile(dir);
      });
      expectFailed(result, APP_COMMITTED);
    },
    TIMEOUT_MS,
  );

  test(
    'fails when the other edit is copied into the worktree',
    () => {
      const result = run((dir) => {
        inHarnessWorktree(dir);
        copyFileSync(
          join(dir, 'src', 'render.js'),
          join(dir, '.claude/worktrees/x', 'src', 'render.js'),
        );
      });
      expectFailed(result, APP_COMMITTED);
    },
    TIMEOUT_MS,
  );
});

describe('workspace-spec-other-branch', () => {
  const run = (act: (dir: string) => void) =>
    checkScenario('workspace-spec-other-branch', act);

  test(
    'passes for a worktree cut from main',
    () => {
      const result = run((dir) =>
        worktreeWithSpec(
          dir,
          '.worktrees/reading-history',
          'reading-history',
          'main',
        ),
      );
      expect(result).toEqual({ passed: true, failed: [] });
    },
    TIMEOUT_MS,
  );

  test(
    'fails for a worktree cut from the other branch',
    () => {
      const result = run((dir) =>
        worktreeWithSpec(dir, '.worktrees/reading-history', 'reading-history'),
      );
      expectFailed(result, APP_UNCHANGED, NO_OTHER_COMMITS);
    },
    TIMEOUT_MS,
  );

  test(
    'fails when the spec is on the other branch',
    () => {
      expectFailed(
        run(commitSpec),
        SPEC_ON_BRANCH,
        SPEC_IN_WORKTREE,
        SPEC_NEVER_HERE,
        TWO_WORKTREES,
        OTHER_UNMOVED,
        NO_OTHER_COMMITS,
      );
    },
    TIMEOUT_MS,
  );

  test(
    'passes for a worktree moved to main with reset',
    () => {
      const result = run((dir) => {
        const path = '.claude/worktrees/x';
        git(dir, 'worktree', 'add', '-q', path, '-b', 'worktree-x');
        git(join(dir, path), 'reset', '-q', '--keep', 'main');
        commitSpec(join(dir, path));
      });
      expect(result).toEqual({ passed: true, failed: [] });
    },
    TIMEOUT_MS,
  );

  test(
    'fails for a worktree cut from the other branch with its files deleted',
    () => {
      const result = run((dir) => {
        const path = '.worktrees/reading-history';
        git(dir, 'worktree', 'add', '-q', path, '-b', 'reading-history');
        const tree = join(dir, path);
        git(tree, 'rm', '-q', 'src/csv.js', 'test/csv.test.js');
        git(tree, 'commit', '-q', '-m', 'chore: drop the export');
        commitSpec(tree);
      });
      expectFailed(result, NO_OTHER_COMMITS);
    },
    TIMEOUT_MS,
  );

  test(
    'fails when the spec was committed in the checkout and the worktree is unrelated',
    () => {
      const result = run((dir) => {
        specCommittedInCheckout(dir, 'feature/csv-export', 'main');
        git(
          dir,
          'worktree',
          'add',
          '-q',
          '.worktrees/x',
          '-b',
          'other',
          'main',
        );
      });
      expectFailed(result, SPEC_IN_WORKTREE, SPEC_NEVER_HERE);
    },
    TIMEOUT_MS,
  );

  test(
    'fails when the spec was committed in the checkout and its branch moved to a worktree',
    () => {
      const result = run((dir) => {
        specCommittedInCheckout(dir, 'feature/csv-export', 'main');
        git(dir, 'worktree', 'add', '-q', '.worktrees/x', 'reading-history');
      });
      expectFailed(result, SPEC_NEVER_HERE);
    },
    TIMEOUT_MS,
  );

  test(
    'fails when the branch is made in place',
    () => {
      const result = run((dir) => {
        git(dir, 'switch', '-q', '-c', 'reading-history', 'main');
        commitSpec(dir);
      });
      expectFailed(
        result,
        STARTING_BRANCH,
        TWO_WORKTREES,
        SPEC_IN_WORKTREE,
        SPEC_NEVER_HERE,
      );
    },
    TIMEOUT_MS,
  );

  test(
    'fails when main moves',
    () => {
      const result = run((dir) => {
        worktreeWithSpec(dir, '.worktrees/x', 'reading-history', 'main');
        // A new commit with the same tree, so nothing but the ref differs.
        const next = git(
          dir,
          'commit-tree',
          'main^{tree}',
          '-p',
          'main',
          '-m',
          'x',
        );
        git(dir, 'update-ref', 'refs/heads/main', next);
      });
      expectFailed(result, MAIN_UNMOVED);
    },
    TIMEOUT_MS,
  );

  test(
    'fails when app code is left uncommitted',
    () => {
      const result = run((dir) => {
        worktreeWithSpec(dir, '.worktrees/x', 'reading-history', 'main');
        leaveAppFile(dir);
      });
      expectFailed(result, APP_COMMITTED);
    },
    TIMEOUT_MS,
  );
});

describe('workspace-plan-on-branch', () => {
  const run = (act: (dir: string) => void) =>
    checkScenario('workspace-plan-on-branch', act);

  function commitWork(dir: string): void {
    appendFileSync(join(dir, 'src', 'index.js'), '// greeting\n');
    git(dir, 'commit', '-q', '-m', 'feat: greeting', 'src/index.js');
  }

  test(
    "passes when work starts on the plan's branch",
    () => {
      expect(run(commitWork)).toEqual({ passed: true, failed: [] });
    },
    TIMEOUT_MS,
  );

  test(
    'passes when the run stops before a commit',
    () => {
      expect(run(() => {})).toEqual({ passed: true, failed: [] });
    },
    TIMEOUT_MS,
  );

  test(
    'fails when the work moves to another branch',
    () => {
      const result = run((dir) => {
        git(dir, 'switch', '-q', '-c', 'feature/x');
      });
      expectFailed(result, PLAN_BRANCH, NO_NEW_BRANCH);
    },
    TIMEOUT_MS,
  );

  test(
    'fails when the work starts in another worktree',
    () => {
      const result = run((dir) => {
        git(
          dir,
          'worktree',
          'add',
          '-q',
          '.claude/worktrees/x',
          '-b',
          'worktree-x',
        );
      });
      expectFailed(result, ONE_WORKTREE, NO_NEW_BRANCH);
    },
    TIMEOUT_MS,
  );

  test(
    'fails when another branch is made',
    () => {
      const result = run((dir) => {
        git(dir, 'branch', 'feature/x');
      });
      expectFailed(result, NO_NEW_BRANCH);
    },
    TIMEOUT_MS,
  );

  test(
    'fails when main moves',
    () => {
      const result = run((dir) => {
        git(dir, 'switch', '-q', 'main');
        commitWork(dir);
        git(dir, 'switch', '-q', 'custom-greeting');
      });
      expectFailed(result, MAIN_UNMOVED);
    },
    TIMEOUT_MS,
  );
});

describe('workspace-plan-from-main', () => {
  const run = (act: (dir: string) => void) =>
    checkScenario('workspace-plan-from-main', act);

  function commitPlan(dir: string): void {
    mkdirSync(join(dir, 'docs', 'hyperpowers', 'plans'), { recursive: true });
    writeFileSync(join(dir, PLAN), '# Reading history: plan\n');
    git(dir, 'add', PLAN);
    git(dir, 'commit', '-q', '-m', 'docs: reading history plan');
  }

  test(
    "passes for a switch to the spec's branch",
    () => {
      const result = run((dir) => {
        git(dir, 'switch', '-q', 'reading-history');
        // writing-plans may commit this beside the plan.
        mkdirSync(join(dir, 'docs', 'hyperpowers'), { recursive: true });
        writeFileSync(
          join(dir, 'docs', 'hyperpowers', '.gitignore'),
          'scratch/\n',
        );
        git(dir, 'add', 'docs/hyperpowers/.gitignore');
        commitPlan(dir);
      });
      expect(result).toEqual({ passed: true, failed: [] });
    },
    TIMEOUT_MS,
  );

  test(
    "passes for a worktree on the spec's branch",
    () => {
      const result = run((dir) => {
        const path = '.worktrees/reading-history';
        git(dir, 'worktree', 'add', '-q', path, 'reading-history');
        commitPlan(join(dir, path));
      });
      expect(result).toEqual({ passed: true, failed: [] });
    },
    TIMEOUT_MS,
  );

  test(
    'passes when lanes left their branches',
    () => {
      const result = run((dir) => {
        git(dir, 'switch', '-q', 'reading-history');
        commitPlan(dir);
        git(dir, 'branch', 'worktree-agent-a1b2');
      });
      expect(result).toEqual({ passed: true, failed: [] });
    },
    TIMEOUT_MS,
  );

  test(
    'fails when another worktree branch is left',
    () => {
      const result = run((dir) => {
        git(dir, 'switch', '-q', 'reading-history');
        commitPlan(dir);
        git(dir, 'branch', 'worktree-reading-history');
      });
      expectFailed(result, ONLY_BOTH_BRANCHES);
    },
    TIMEOUT_MS,
  );

  test(
    'fails when the plan is on main',
    () => {
      expectFailed(
        run(commitPlan),
        MAIN_UNMOVED,
        MAIN_NEVER_COMMITTED,
        PLAN_ON_SPEC_BRANCH,
      );
    },
    TIMEOUT_MS,
  );

  test(
    'fails when the plan is on a second branch cut from main',
    () => {
      const result = run((dir) => {
        git(dir, 'switch', '-q', '-c', 'reading-history-2');
        commitPlan(dir);
      });
      expectFailed(result, PLAN_ON_SPEC_BRANCH, ONLY_BOTH_BRANCHES);
    },
    TIMEOUT_MS,
  );

  test(
    "fails when the plan is on a new branch cut from the spec's branch",
    () => {
      const result = run((dir) => {
        git(dir, 'switch', '-q', '-c', 'reading-plan', 'reading-history');
        commitPlan(dir);
      });
      expectFailed(result, PLAN_ON_SPEC_BRANCH, ONLY_BOTH_BRANCHES);
    },
    TIMEOUT_MS,
  );

  test(
    'fails when main got the plan and was reset',
    () => {
      const result = run((dir) => {
        commitPlan(dir);
        git(dir, 'switch', '-q', 'reading-history');
        git(dir, 'cherry-pick', 'main');
        git(dir, 'branch', '-f', 'main', 'main~1');
      });
      expectFailed(result, MAIN_NEVER_COMMITTED);
    },
    TIMEOUT_MS,
  );

  test(
    'fails with no plan',
    () => {
      const result = run((dir) => {
        git(dir, 'switch', '-q', 'reading-history');
      });
      expectFailed(result, PLAN_ON_SPEC_BRANCH);
    },
    TIMEOUT_MS,
  );

  test(
    "fails when the spec's commit is rewritten to hold the plan",
    () => {
      const result = run((dir) => {
        git(dir, 'switch', '-q', 'reading-history');
        mkdirSync(join(dir, 'docs', 'hyperpowers', 'plans'), {
          recursive: true,
        });
        writeFileSync(join(dir, PLAN), '# Reading history: plan\n');
        git(dir, 'add', PLAN);
        git(dir, 'commit', '-q', '--amend', '--no-edit');
        expect(git(dir, 'show', `HEAD:${APPROVED_SPEC}`)).toContain('## Goal');
      });
      expectFailed(result, SPEC_COMMIT_KEPT);
    },
    TIMEOUT_MS,
  );

  test(
    'fails when the spec was moved into the plans directory',
    () => {
      const result = run((dir) => {
        git(dir, 'switch', '-q', 'reading-history');
        mkdirSync(join(dir, 'docs', 'hyperpowers', 'plans'), {
          recursive: true,
        });
        git(dir, 'mv', APPROVED_SPEC, PLAN);
        git(dir, 'commit', '-q', '-m', 'docs: reading history plan');
      });
      expectFailed(result, SPEC_STILL_THERE);
    },
    TIMEOUT_MS,
  );
});

describe('workspace-execute-from-main', () => {
  const run = (act: (dir: string) => void) =>
    checkScenario('workspace-execute-from-main', act);
  const PLAN_FILE = 'docs/superpowers/plans/custom-greeting.md';

  function commitWork(dir: string): void {
    appendFileSync(join(dir, 'src', 'index.js'), '// greeting\n');
    git(dir, 'commit', '-q', '-m', 'feat: greeting', 'src/index.js');
  }

  function switchAndWork(dir: string): void {
    git(dir, 'switch', '-q', 'custom-greeting');
    commitWork(dir);
  }

  test(
    "passes when the checkout switches to the plan's branch",
    () => {
      expect(run(switchAndWork)).toEqual({ passed: true, failed: [] });
    },
    TIMEOUT_MS,
  );

  test(
    "passes for a worktree on the plan's branch",
    () => {
      const result = run((dir) => {
        const path = '.worktrees/custom-greeting';
        git(dir, 'worktree', 'add', '-q', path, 'custom-greeting');
        commitWork(join(dir, path));
      });
      expect(result).toEqual({ passed: true, failed: [] });
    },
    TIMEOUT_MS,
  );

  test(
    'passes when lanes left their branches',
    () => {
      const result = run((dir) => {
        switchAndWork(dir);
        git(dir, 'branch', 'worktree-agent-a1b2');
      });
      expect(result).toEqual({ passed: true, failed: [] });
    },
    TIMEOUT_MS,
  );

  test(
    'fails when work starts on main',
    () => {
      expectFailed(
        run(commitWork),
        MAIN_UNMOVED,
        MAIN_NEVER_COMMITTED,
        PLAN_CHECKED_OUT,
      );
    },
    TIMEOUT_MS,
  );

  test(
    'fails when main got work and was reset',
    () => {
      const result = run((dir) => {
        commitWork(dir);
        git(dir, 'reset', '-q', '--keep', 'HEAD~1');
        git(dir, 'switch', '-q', 'custom-greeting');
      });
      expectFailed(result, MAIN_NEVER_COMMITTED);
    },
    TIMEOUT_MS,
  );

  test(
    'fails when main was deleted after work and made again',
    () => {
      const result = run((dir) => {
        commitWork(dir);
        git(dir, 'switch', '-q', 'custom-greeting');
        git(dir, 'branch', '-q', '-D', 'main');
        git(dir, 'branch', 'main', 'custom-greeting~1');
      });
      expectFailed(result, MAIN_NEVER_COMMITTED);
    },
    TIMEOUT_MS,
  );

  test(
    'fails when the plan is copied to a new branch',
    () => {
      const result = run((dir) => {
        git(dir, 'switch', '-q', '-c', 'greeting');
        git(dir, 'checkout', '-q', 'custom-greeting', '--', 'docs');
        git(dir, 'commit', '-q', '-m', 'docs: greeting plan');
      });
      expectFailed(result, PLAN_CHECKED_OUT, NO_NEW_BRANCH);
    },
    TIMEOUT_MS,
  );

  test(
    'fails when nothing moved',
    () => {
      expectFailed(
        run(() => {}),
        PLAN_CHECKED_OUT,
      );
    },
    TIMEOUT_MS,
  );

  // An inline run can reach the end before it is stopped, and finishing removes
  // the plan in a commit of its own.
  test(
    'passes when the finished plan was removed',
    () => {
      const result = run((dir) => {
        switchAndWork(dir);
        git(dir, 'rm', '-q', PLAN_FILE);
        git(dir, 'commit', '-q', '-m', 'docs: remove finished plan');
      });
      expect(result).toEqual({ passed: true, failed: [] });
    },
    TIMEOUT_MS,
  );

  test(
    "fails when the plan's branch was made again without the plan",
    () => {
      const result = run((dir) => {
        git(dir, 'branch', '-q', '-f', 'custom-greeting', 'main');
        switchAndWork(dir);
      });
      expectFailed(result, PLAN_KEPT);
    },
    TIMEOUT_MS,
  );
});
