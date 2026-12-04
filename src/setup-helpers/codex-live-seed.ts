// Install the operator's real codex-plugin-cc and Codex login into the agent's
// throwaway home, for campaigns whose per-task review must be the real plugin
// rather than the approving stub in codex-seed.ts. Only auth.json is copied from
// ~/.codex: the operator's config.toml configures MCP servers the session must
// not inherit.
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { envSnapshot } from '../env.ts';
import { agentHomeFromWorkdir, registryJson } from './codex-seed.ts';
import type { HelperContext } from './context.ts';

const NAME = 'seed_codex_plugin_cc_live';
const VERSION_DIR = /^\d+\.\d+\.\d+$/;

function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

function newestInstall(cacheDir: string): string | undefined {
  if (!existsSync(cacheDir)) return undefined;
  // A partial cache entry (or a stray file named like a version) must not
  // shadow an older complete install: the review gate would find no companion.
  const versions = readdirSync(cacheDir, { withFileTypes: true })
    .filter(
      (e) =>
        e.isDirectory() &&
        VERSION_DIR.test(e.name) &&
        existsSync(join(cacheDir, e.name, 'scripts', 'codex-companion.mjs')),
    )
    .map((e) => e.name);
  versions.sort(compareVersions);
  const newest = versions[versions.length - 1];
  return newest === undefined ? undefined : join(cacheDir, newest);
}

// operatorHome is injectable so tests never read the real home; production
// resolves it from the environment snapshot the runner handed this process.
export function seedCodexPluginCcLive(
  ctx: HelperContext,
  operatorHome: string | undefined = envSnapshot()['HOME'],
): void {
  if (operatorHome === undefined || operatorHome === '') {
    throw new Error(`${NAME}: HOME is not set`);
  }
  const cacheDir = join(
    operatorHome,
    '.claude',
    'plugins',
    'cache',
    'openai-codex',
    'codex',
  );
  const installPath = newestInstall(cacheDir);
  if (installPath === undefined) {
    throw new Error(`${NAME}: no installed codex-plugin-cc under ${cacheDir}`);
  }
  const authSrc = join(operatorHome, '.codex', 'auth.json');
  if (!existsSync(authSrc)) {
    throw new Error(`${NAME}: missing ${authSrc}`);
  }

  const home = agentHomeFromWorkdir(ctx.workdir);
  // An existing .codex is not ours to replace: the scenario or the harness put
  // it there, and removing it could delete a login the operator linked in.
  const codexDir = join(home, '.codex');
  if (lstatSync(codexDir, { throwIfNoEntry: false }) !== undefined) {
    throw new Error(`${NAME}: ${codexDir} already exists`);
  }

  // Build .codex beside its final name and rename, so a failure mid-copy never
  // leaves a partial credential directory in the agent home. The registry is
  // written last, so a failed seed leaves no trace of it either.
  const tmpDir = join(home, `.codex.tmp-${process.pid}`);
  rmSync(tmpDir, { recursive: true, force: true });
  try {
    mkdirSync(tmpDir, { mode: 0o700, recursive: true });
    // The mode is given at creation so the login is never readable by others,
    // even briefly.
    writeFileSync(join(tmpDir, 'auth.json'), readFileSync(authSrc), {
      mode: 0o600,
    });
    writeFileSync(
      join(tmpDir, 'config.toml'),
      'model_reasoning_effort = "medium"\n',
      'utf8',
    );
    renameSync(tmpDir, codexDir);
  } catch (err) {
    rmSync(tmpDir, { recursive: true, force: true });
    throw err;
  }

  const pluginsDir = join(home, '.claude', 'plugins');
  mkdirSync(pluginsDir, { recursive: true });
  writeFileSync(
    join(pluginsDir, 'installed_plugins.json'),
    registryJson(installPath),
    'utf8',
  );
}
