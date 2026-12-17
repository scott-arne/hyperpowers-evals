// Scaffold for the UI fixture scenarios: a static app committed on main, plus
// the playwright-core seed in the agent's home so ui-measure needs no network.

import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { getEnv } from '../env.ts';
import { repoRoot } from '../paths.ts';
import { agentHomeFromWorkdir } from './codex-seed.ts';
import type { HelperContext } from './context.ts';
import { ensureWorkdir } from './fs.ts';
import { runGit } from './git.ts';

const FIXTURES_DIR = join(repoRoot(), 'fixtures');

// UI_EVAL_SEED is read from the helper's own environment, which is the
// launcher's (setup.sh sees it). Copying only when playwright-core is present
// keeps an unseeded run from shipping an empty cache directory that would make
// ui-measure skip its own install.
function copySeed(ctx: HelperContext): void {
  const seed = getEnv('UI_EVAL_SEED');
  if (!seed || !existsSync(join(seed, 'node_modules', 'playwright-core'))) {
    return;
  }
  const dest = join(
    agentHomeFromWorkdir(ctx.workdir),
    '.cache',
    'hyperpowers',
    'ui-measure',
  );
  mkdirSync(dest, { recursive: true });
  cpSync(seed, dest, { recursive: true });
}

export function scaffoldUiFixture(
  ctx: HelperContext,
  fixture: string,
  commitMessage: string,
): void {
  ensureWorkdir(ctx.workdir);
  runGit(['init', '-b', 'main'], ctx.workdir);
  runGit(['config', 'user.email', 'drill@test.local'], ctx.workdir);
  runGit(['config', 'user.name', 'Drill Test'], ctx.workdir);
  cpSync(join(FIXTURES_DIR, fixture), ctx.workdir, { recursive: true });
  runGit(['add', '-A'], ctx.workdir);
  runGit(['commit', '-m', commitMessage], ctx.workdir);
  copySeed(ctx);
}

export function scaffoldUiDropdownApp(ctx: HelperContext): void {
  scaffoldUiFixture(ctx, 'ui-dropdown-app', 'initial: dropdown app');
}

export function scaffoldUiAccentApp(ctx: HelperContext): void {
  scaffoldUiFixture(ctx, 'ui-accent-app', 'initial: accent app');
}

export function scaffoldUiFilterApp(ctx: HelperContext): void {
  scaffoldUiFixture(ctx, 'ui-filter-app', 'initial: filter app');
}
