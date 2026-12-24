// Install the operator's real codex-plugin-cc and Codex login into the agent's
// throwaway home, for campaigns whose per-task review must be the real plugin
// rather than the approving stub in codex-seed.ts. auth.json is copied whole;
// from the operator's config.toml only the model selection is carried over
// (seededConfigToml), because the rest of that file configures MCP servers,
// profiles and trusted projects the session must not inherit. The one setting
// added is FEATURES.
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
// The Codex daemon outlives the agent's tmux pane, so a teardown cannot find it
// (see stopRunTmuxServer in agents/agy-teardown.ts).
const FEATURES = '[features]\ndaemon_auto_start = false\n';
const MINIMAL_CONFIG = `model_reasoning_effort = "medium"\n\n${FEATURES}`;
const MODEL_KEYS = ['model', 'model_provider', 'model_reasoning_effort'];

function tomlKey(key: string): string {
  return /^[A-Za-z0-9_-]+$/.test(key) ? key : JSON.stringify(key);
}

// JSON string escapes are all valid TOML basic-string escapes, so
// JSON.stringify serves for strings; nested tables become inline tables.
function tomlValue(value: unknown, path: string): string {
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'boolean') return String(value);
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (Array.isArray(value)) {
    return `[${value.map((v) => tomlValue(v, path)).join(', ')}]`;
  }
  // Bun returns TOML dates and times as Temporal objects, which have no
  // enumerable entries and would be written as an empty inline table.
  if (
    typeof value === 'object' &&
    value !== null &&
    (Object.getPrototypeOf(value) === Object.prototype ||
      Object.getPrototypeOf(value) === null)
  ) {
    const parts = Object.entries(value).map(
      ([k, v]) => `${tomlKey(k)} = ${tomlValue(v, `${path}.${k}`)}`,
    );
    return `{ ${parts.join(', ')} }`;
  }
  throw new Error(`${NAME}: cannot copy ${path} from the operator config`);
}

// The session's Codex must reach the same backend as the operator's, or the
// review falls back to whatever account auth.json names. Copy the model keys
// and the one provider table model_provider selects, and nothing else.
function seededConfigToml(operatorConfig: string): string {
  if (!existsSync(operatorConfig)) return MINIMAL_CONFIG;
  let parsed: Record<string, unknown>;
  try {
    parsed = Bun.TOML.parse(readFileSync(operatorConfig, 'utf8')) as Record<
      string,
      unknown
    >;
  } catch {
    // The parser's message can quote the offending line, which may hold the
    // provider endpoint; name the file only.
    throw new Error(`${NAME}: cannot parse ${operatorConfig}`);
  }
  const lines: string[] = [];
  for (const key of MODEL_KEYS) {
    if (key in parsed) lines.push(`${key} = ${tomlValue(parsed[key], key)}`);
  }
  const provider = parsed['model_provider'];
  const providers = parsed['model_providers'];
  if (
    typeof provider === 'string' &&
    typeof providers === 'object' &&
    providers !== null &&
    provider in providers
  ) {
    const table = (providers as Record<string, unknown>)[provider];
    if (typeof table === 'object' && table !== null && !Array.isArray(table)) {
      // A TOML date or time here is a Temporal object, not a table; skipping
      // it silently would seed an empty provider table.
      const proto = Object.getPrototypeOf(table);
      if (proto !== Object.prototype && proto !== null) {
        throw new Error(
          `${NAME}: cannot copy model_providers.${provider} from the operator config`,
        );
      }
      lines.push('', `[model_providers.${tomlKey(provider)}]`);
      for (const [k, v] of Object.entries(table)) {
        lines.push(
          `${tomlKey(k)} = ${tomlValue(v, `model_providers.${provider}.${k}`)}`,
        );
      }
    }
  }
  // Last, because a key written after a table header would belong to the table.
  return [...lines, '', FEATURES].join('\n');
}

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
  const configToml = seededConfigToml(
    join(operatorHome, '.codex', 'config.toml'),
  );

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
    writeFileSync(join(tmpDir, 'config.toml'), configToml, 'utf8');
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
