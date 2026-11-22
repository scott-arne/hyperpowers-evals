import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { z } from 'zod';
import type { AgentConfig } from '../contracts/agent-config.ts';
import { getEnv } from '../env.ts';
import { AntigravityAgent } from './antigravity.ts';
import { CodexAgent } from './codex.ts';
import type { CommandRunner } from './command-runner.ts';
import { CopilotAgent } from './copilot.ts';
import { GeminiAgent } from './gemini.ts';
import { KimiAgent } from './kimi.ts';
import { OpenCodeAgent } from './opencode.ts';
import { PiAgent } from './pi.ts';
import { writePrivateFileNoFollow } from './private-file.ts';

/** The isolated home a run hands an agent to provision. Absence is undefined
 *  (§5.5): a missing skeleton root is undefined, never null. */
export interface RunHome {
  /** The agent's isolated config dir (<runHome>/<home_config_subdir>). */
  readonly configDir: string;
  /** The dir the coding agent runs in (resolves project-trust paths). */
  readonly workdir: string;
  /** Root holding `<runtime>-home-skeleton/`, or undefined when none is seeded. */
  readonly skeletonRoot: string | undefined;
  /** The run's record directory (<outRoot>/<run>), distinct from the workspace
   *  that holds configDir and workdir. Kimi roots its artifact-root guard here. */
  readonly runDir: string;
  /** The scenario's `# claude-env:` opt-in (parseClaudeEnvDirective), written to
   *  the Claude env-file by Claude provisioning; other agents ignore it. */
  readonly claudeEnv?: Readonly<Record<string, string>>;
}

/** Behavior contract for a coding agent (§5.4): config plus a single
 *  provisioning motion that seeds the isolated config dir and returns the extra
 *  environment gauntlet must pass into the agent CLI. */
export interface CodingAgent {
  readonly config: AgentConfig;
  // Seed the isolated agent-config dir; return extra env to pass to gauntlet.
  // `runner` is the subprocess seam for agents whose provisioning shells out
  // (codex/gemini/opencode/kimi/antigravity). Declarative adapters
  // (DefaultAgent, ClaudeAgent) ignore it — a 1-arg method satisfies this
  // 2-arg signature via TS method bivariance, so they need no change.
  provision(home: RunHome, runner: CommandRunner): Record<string, string>;
}

// Thrown by an agent's provision() when setup fails (missing required input, a
// non-zero provisioning subprocess, a missing staged plugin file). The runner
// maps it to a 'setup'-stage indeterminate verdict. Defined here, not in
// runner/index.ts, so adapters import it without a runner<->agents cycle.
export class ProvisionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ProvisionError';
  }
}

/**
 * Make the operator's real AWS token caches resolvable under a run's throwaway
 * $HOME. The AWS SDK locates the SSO token cache via `getHomeDir()` (the HOME
 * env var), NOT via AWS_CONFIG_FILE / AWS_SHARED_CREDENTIALS_FILE — and the
 * launcher pins HOME to `runHome` (which has no `.aws`). So a profile that
 * resolves credentials from an `aws sso login` token would fail with "SSO
 * session invalid" even though the config files are anchored. Symlink the real
 * `sso/cache` (read by the AWS JS SDK for the SSO token) into `<runHome>/.aws/...`
 * so the token resolves. `cli/cache` (the AWS CLI's assume-role/STS cache, not
 * read by the JS SDK) is anchored too as a harmless best-effort include for any
 * tool that does consult it.
 *
 * Best-effort and narrow by design: each link is created only when its real
 * source dir exists (static-key auth and not-yet-logged-in cases are untouched),
 * and only the token-cache subdirs are exposed — not the whole `~/.aws` — because
 * the agent runs with --dangerously-skip-permissions.
 *
 * @param runHome - the per-run throwaway home root (HOME the launcher pins).
 * @param realAwsDir - the operator's real `.aws` directory.
 */
export function anchorAwsTokenCaches(
  runHome: string,
  realAwsDir: string,
): void {
  for (const rel of [join('sso', 'cache'), join('cli', 'cache')]) {
    const realCache = join(realAwsDir, rel);
    if (!existsSync(realCache)) continue; // best-effort: nothing to anchor
    const linkPath = join(runHome, '.aws', rel);
    // Create the parent (e.g. <runHome>/.aws/sso) but NOT the leaf — the leaf is
    // the symlink itself.
    mkdirSync(join(linkPath, '..'), { recursive: true });
    // Fresh run home: linkPath normally does not exist. If a symlink we own is
    // already there (e.g. a re-provision), replace it; never follow into a
    // non-symlink we didn't create.
    if (isSymlink(linkPath)) {
      rmSync(linkPath);
    } else if (existsSync(linkPath)) {
      continue; // unexpected real dir/file at the destination — leave it alone
    }
    symlinkSync(realCache, linkPath);
  }
}

/** True iff `p` exists and is a symlink (lstat does not follow). */
function isSymlink(p: string): boolean {
  try {
    return lstatSync(p).isSymbolicLink();
  } catch {
    return false;
  }
}

/** Basename of the per-run Claude auth env file ClaudeAgent.provision writes
 *  under configDir. The runner derives the $CLAUDE_ENV_FILE substitution from
 *  this deterministic path, so the constant is the single source of truth for
 *  both sides. */
export const CLAUDE_ENV_FILE_NAME = '.claude-env';

/** Claude auth provider, as detected from the host environment. */
export type ClaudeProvider = 'vertex' | 'bedrock' | 'api-key';

/**
 * Detect which Claude auth provider the host environment is configured for.
 * The explicit CLAUDE_CODE_USE_* switches win over an incidental
 * ANTHROPIC_API_KEY — an operator who has moved providers often still carries
 * stale AWS or API-key vars in the shell, and the switch is the deliberate
 * signal. Both switches set at once is ambiguous: fail loud rather than pick.
 * Returns null when no provider signal is present (caller decides the error).
 */
export function detectClaudeProvider(): ClaudeProvider | null {
  const vertex = (getEnv('CLAUDE_CODE_USE_VERTEX') ?? '') !== '';
  const bedrock = (getEnv('CLAUDE_CODE_USE_BEDROCK') ?? '') !== '';
  if (vertex && bedrock) {
    throw new ProvisionError(
      'Both CLAUDE_CODE_USE_VERTEX and CLAUDE_CODE_USE_BEDROCK are set; unset one so the Claude provider is unambiguous',
    );
  }
  if (vertex) return 'vertex';
  if (bedrock) return 'bedrock';
  if ((getEnv('ANTHROPIC_API_KEY') ?? '') !== '') return 'api-key';
  return null;
}

/** Per-provider Opus model ids used by `model: auto` (claude-auto.yaml) when
 *  the host does not set ANTHROPIC_MODEL. Providers name the same model
 *  differently: a Bedrock inference profile, a Vertex publisher model, and the
 *  Anthropic API alias. */
const AUTO_MODEL_BY_PROVIDER: Record<ClaudeProvider, string> = {
  vertex: 'claude-opus-5-5',
  bedrock: 'us.anthropic.claude-opus-4-8',
  'api-key': 'opus',
};

/**
 * Resolve the model id for a claude config with `model: auto`
 * (claude-auto.yaml). The host's ANTHROPIC_MODEL wins when set — it comes from
 * the same environment that selects the provider, so it is already in that
 * provider's naming scheme. Otherwise fall back to the provider's Opus id.
 * Throws at setup when no provider signal exists, rather than launching claude
 * with a blank model.
 */
export function resolveClaudeAutoModel(): string {
  const hostModel = getEnv('ANTHROPIC_MODEL') ?? '';
  if (hostModel !== '') return hostModel;
  const provider = detectClaudeProvider();
  if (provider === null) {
    throw new ProvisionError(
      'claude-auto: no Claude provider detected — set CLAUDE_CODE_USE_VERTEX, CLAUDE_CODE_USE_BEDROCK, or ANTHROPIC_API_KEY',
    );
  }
  return AUTO_MODEL_BY_PROVIDER[provider];
}

/** The env vars that map the model aliases a session hands its subagents
 *  (`model: sonnet`) to concrete model ids. */
const CLAUDE_ALIAS_MODEL_ENV = [
  'ANTHROPIC_DEFAULT_OPUS_MODEL',
  'ANTHROPIC_DEFAULT_SONNET_MODEL',
  'ANTHROPIC_DEFAULT_HAIKU_MODEL',
] as const;

/** Vertex alias pins. Claude Code's own Vertex fallback for `sonnet` is Sonnet
 *  4.5, so without a pin a subagent's tier depends on whether the operator's
 *  shell happens to set one. Bedrock has no verified set, and API-key aliases
 *  resolve natively. The haiku id is the one Claude Code's model table uses on
 *  Vertex. */
const VERTEX_ALIAS_MODELS: Record<
  (typeof CLAUDE_ALIAS_MODEL_ENV)[number],
  string
> = {
  ANTHROPIC_DEFAULT_OPUS_MODEL: 'claude-opus-5-5',
  ANTHROPIC_DEFAULT_SONNET_MODEL: 'claude-sonnet-5-5',
  ANTHROPIC_DEFAULT_HAIKU_MODEL: 'claude-haiku-4-5@20251001',
};

/** Gateway routing a host may set, forwarded so a gateway setup survives the
 *  launcher dropping every inherited ANTHROPIC_* var. */
const CLAUDE_GATEWAY_ENV = [
  'ANTHROPIC_BASE_URL',
  'ANTHROPIC_VERTEX_BASE_URL',
  'ANTHROPIC_BEDROCK_BASE_URL',
];

/**
 * The .claude-env lines every provider mode shares. The launcher sources the
 * env-file only after dropping the inherited Claude env, so anything Claude
 * Code should see from the host has to be written here. A host alias pin wins
 * over the Vertex default, the same rule ANTHROPIC_MODEL follows for
 * `model: auto`.
 */
function claudeSharedEnvLines(provider: ClaudeProvider): string[] {
  // The run home has no Claude install, so the native installer's updater
  // writes a full binary (~344 MB) under home/.local/share/claude every run.
  // The launcher runs the host `claude` on PATH; that copy is never used.
  const lines: string[] = [
    `export DISABLE_AUTOUPDATER=${shellSingleQuote('1')}`,
  ];
  for (const key of CLAUDE_ALIAS_MODEL_ENV) {
    const hostValue = getEnv(key) ?? '';
    const value =
      hostValue !== ''
        ? hostValue
        : provider === 'vertex'
          ? VERTEX_ALIAS_MODELS[key]
          : '';
    if (value !== '') {
      lines.push(`export ${key}=${shellSingleQuote(value)}`);
    }
  }
  for (const key of CLAUDE_GATEWAY_ENV) {
    const value = getEnv(key) ?? '';
    if (value !== '') {
      lines.push(`export ${key}=${shellSingleQuote(value)}`);
    }
  }
  return lines;
}

/**
 * Build the GOOGLE_APPLICATION_CREDENTIALS export line for Vertex Claude auth.
 * google-auth-library resolves Application Default Credentials via
 * GOOGLE_APPLICATION_CREDENTIALS or the well-known file under
 * `os.homedir()/.config/gcloud` — and the launcher pins HOME to the throwaway
 * run home, which has no `.config/gcloud`. Anchor the operator's real ADC by
 * exporting its real path (the same move as the AWS_CONFIG_FILE anchoring in
 * the Bedrock branch). An operator-set GOOGLE_APPLICATION_CREDENTIALS is
 * forwarded as-is; otherwise the well-known file under `realGcloudDir` is
 * used; with neither, fail at setup with the fix in the message rather than
 * letting the agent die mid-run on an opaque auth error.
 */
export function vertexAdcExportLine(realGcloudDir: string): string {
  const explicit = getEnv('GOOGLE_APPLICATION_CREDENTIALS') ?? '';
  if (explicit !== '') {
    return `export GOOGLE_APPLICATION_CREDENTIALS=${shellSingleQuote(explicit)}`;
  }
  const wellKnown = join(realGcloudDir, 'application_default_credentials.json');
  if (existsSync(wellKnown)) {
    return `export GOOGLE_APPLICATION_CREDENTIALS=${shellSingleQuote(wellKnown)}`;
  }
  throw new ProvisionError(
    `No Google ADC found for Vertex Claude auth: set GOOGLE_APPLICATION_CREDENTIALS or run \`gcloud auth application-default login\` (looked for ${wellKnown})`,
  );
}

/** The minimal `.claude.json` surface quorum reads/writes: an object whose
 *  `projects` map (when present) is itself an object. Everything else passes
 *  through untouched so claude can evolve the file without breaking us. */
const ClaudeJsonSchema = z
  .object({ projects: z.record(z.unknown()).optional() })
  .passthrough();

/** The `settings.json` surface quorum writes: the `claudeMdExcludes` glob list.
 *  Everything else (claude writes theme and prompt flags here) passes through. */
const ClaudeSettingsSchema = z
  .object({ claudeMdExcludes: z.array(z.string()).optional() })
  .passthrough();

// The instruction files Claude Code loads from each ancestor of its cwd,
// AGENTS.md included. Kept as plain globs: a `**` inside a brace group is not a
// globstar to every matcher, so `{...,.claude/rules/**}` can miss nested rule
// files.
const ANCESTOR_CLAUDE_MD_GLOBS = [
  'CLAUDE.md',
  'CLAUDE.local.md',
  '.claude/CLAUDE.md',
  '.claude/rules/**',
  'AGENTS.md',
  '.claude/AGENTS.md',
];

function ancestorClaudeMdExcludes(workdir: string): string[] {
  const excludes: string[] = [];
  let dir = dirname(resolve(workdir));
  for (;;) {
    excludes.push(...ANCESTOR_CLAUDE_MD_GLOBS.map((glob) => join(dir, glob)));
    const parent = dirname(dir);
    if (parent === dir) {
      return excludes;
    }
    dir = parent;
  }
}

/** Declarative agents whose provisioning is fully driven by YAML. Just creates
 *  the isolated config dir; the agent finds it via its $HOME default. */
class DefaultAgent implements CodingAgent {
  readonly config: AgentConfig;
  constructor(config: AgentConfig) {
    this.config = config;
  }
  provision(home: RunHome): Record<string, string> {
    mkdirSync(home.configDir, { recursive: true });
    return {};
  }
}

/** Claude-family provisioning: create the config dir, trust the run's project so
 *  the CLI never prompts, and write a mode-0600 .claude-env carrying the API key
 *  for the launcher. No onboarding skeleton is seeded — recent claude boots on
 *  API-key auth + the trust block (it runs/auto-completes onboarding each run). */
class ClaudeAgent implements CodingAgent {
  readonly config: AgentConfig;
  constructor(config: AgentConfig) {
    this.config = config;
  }
  provision(home: RunHome): Record<string, string> {
    const { configDir, workdir } = home;
    mkdirSync(configDir, { recursive: true });

    const claudeJsonPath = join(configDir, '.claude.json');

    // Trust the run's project so claude doesn't prompt. No onboarding skeleton
    // is needed — recent claude boots on API-key auth + this trust block and
    // auto-completes onboarding each run. (IS_DEMO=1 is deliberately NOT set: it
    // skips the first-run flow that activates auth on a fresh config, producing
    // "Not logged in".) Parse any existing file (boundary §4.1) rather than
    // asserting its shape.
    const claudeJson = existsSync(claudeJsonPath)
      ? ClaudeJsonSchema.parse(JSON.parse(readFileSync(claudeJsonPath, 'utf8')))
      : ClaudeJsonSchema.parse({});
    const projects: Record<string, unknown> = { ...claudeJson.projects };
    projects[resolve(workdir)] = {
      hasTrustDialogAccepted: true,
      projectOnboardingSeenCount: 1,
      hasClaudeMdExternalIncludesApproved: true,
      hasClaudeMdExternalIncludesWarningShown: true,
    };
    writeFileSync(
      claudeJsonPath,
      `${JSON.stringify({ ...claudeJson, projects }, null, 2)}\n`,
    );

    // Claude Code loads CLAUDE.md files from every ancestor of its cwd as
    // project instructions. Run dirs sit under the operator's home, so the
    // host's ~/.claude/CLAUDE.md and the parent repos' files would reach the
    // subject agent. The throwaway HOME does not stop that walk; excluding every
    // ancestor of the workdir does, and leaves the fixture's own files loaded.
    const settingsPath = join(configDir, 'settings.json');
    const settings = existsSync(settingsPath)
      ? ClaudeSettingsSchema.parse(
          JSON.parse(readFileSync(settingsPath, 'utf8')),
        )
      : ClaudeSettingsSchema.parse({});
    const claudeMdExcludes = [
      ...new Set([
        ...(settings.claudeMdExcludes ?? []),
        ...ancestorClaudeMdExcludes(workdir),
      ]),
    ];
    writeFileSync(
      settingsPath,
      `${JSON.stringify({ ...settings, claudeMdExcludes }, null, 2)}\n`,
    );

    // Seed the per-run auth env-file the launcher sources. Mutually exclusive
    // modes, selected by required_env:
    //   - Vertex (CLAUDE_CODE_USE_VERTEX present): write the Vertex vars + the
    //     Google ADC anchor; no API key, no API-key approval.
    //   - Bedrock (CLAUDE_CODE_USE_BEDROCK present): write the Bedrock + AWS
    //     forwarding vars; no API key, no API-key approval.
    //   - API key (ANTHROPIC_API_KEY present): write the key + record the
    //     approval fingerprint so claude doesn't prompt headless.
    //   - Auto (none of the above pinned — claude-auto.yaml): detect the
    //     provider from the host environment (detectClaudeProvider) and seed
    //     the matching mode, so one agent name works on Vertex, Bedrock, and
    //     API-key hosts alike.
    const envFile = join(configDir, CLAUDE_ENV_FILE_NAME);
    // The scenario's opt-in goes last, after every provider and shared line.
    const scenarioLines = Object.entries(home.claudeEnv ?? {}).map(
      ([key, value]) => `export ${key}=${shellSingleQuote(value)}`,
    );
    if (this.config.required_env.includes('CLAUDE_CODE_USE_VERTEX')) {
      this.seedVertexAuth(envFile, scenarioLines);
    } else if (this.config.required_env.includes('CLAUDE_CODE_USE_BEDROCK')) {
      this.seedBedrockAuth(envFile, dirname(configDir), scenarioLines);
    } else if (this.config.required_env.includes('ANTHROPIC_API_KEY')) {
      this.seedApiKeyAuth(envFile, claudeJsonPath, scenarioLines);
    } else {
      const provider = detectClaudeProvider();
      if (provider === 'vertex') {
        this.seedVertexAuth(envFile, scenarioLines);
      } else if (provider === 'bedrock') {
        this.seedBedrockAuth(envFile, dirname(configDir), scenarioLines);
      } else if (provider === 'api-key') {
        this.seedApiKeyAuth(envFile, claudeJsonPath, scenarioLines);
      } else {
        throw new ProvisionError(
          'claude-auto: no Claude provider detected — set CLAUDE_CODE_USE_VERTEX, CLAUDE_CODE_USE_BEDROCK, or ANTHROPIC_API_KEY',
        );
      }
    }
    return {};
  }

  /** Seed Vertex auth: write the .claude-env with the Vertex provider vars and
   *  the Google ADC anchor (see vertexAdcExportLine). */
  private seedVertexAuth(envFile: string, scenarioLines: string[]): void {
    writePrivateFileNoFollow(
      envFile,
      this.vertexEnvFileContents(scenarioLines),
    );
  }

  /** Seed Bedrock auth: write the .claude-env with the Bedrock + AWS vars and,
   *  for profile auth, anchor the operator's SSO/CLI token caches. */
  private seedBedrockAuth(
    envFile: string,
    runHome: string,
    scenarioLines: string[],
  ): void {
    writePrivateFileNoFollow(
      envFile,
      this.bedrockEnvFileContents(scenarioLines),
    );
    // The SDK finds the SSO/assume-role token cache via HOME (which the
    // launcher pins to the run home), not via the anchored AWS_*_FILE vars.
    // For profile auth, symlink the operator's real token caches in so the
    // `aws sso login` session resolves. Best-effort; static-key auth needs none.
    if ((getEnv('AWS_PROFILE') ?? '') !== '') {
      anchorAwsTokenCaches(runHome, join(homedir(), '.aws'));
    }
  }

  /** Seed API-key auth: write the key and record the approval fingerprint so
   *  claude does not prompt headless. */
  private seedApiKeyAuth(
    envFile: string,
    claudeJsonPath: string,
    scenarioLines: string[],
  ): void {
    // Read the key through the one sanctioned env module (§6.5), never
    // process.env. Empty means unset; fail at the setup stage rather than
    // silently writing a blank key.
    const apiKey = getEnv('ANTHROPIC_API_KEY') ?? '';
    if (apiKey === '') {
      throw new ProvisionError(
        'ANTHROPIC_API_KEY not set; cannot seed Claude auth',
      );
    }
    // The mode-0600 secret env file goes through the shared O_NOFOLLOW writer
    // so a pre-placed symlink at the destination cannot redirect the API key.
    // `export` so the sourced value reaches the launcher's `exec env … claude`
    // child (the Bedrock branch exports its vars the same way).
    const lines = [
      `export ANTHROPIC_API_KEY=${shellSingleQuote(apiKey)}`,
      ...claudeSharedEnvLines('api-key'),
      ...scenarioLines,
    ];
    writePrivateFileNoFollow(envFile, `${lines.join('\n')}\n`);
    approveClaudeApiKey(claudeJsonPath, apiKey);
  }

  /** Build the .claude-env contents for Vertex auth. Exports
   *  CLAUDE_CODE_USE_VERTEX, CLOUD_ML_REGION, and ANTHROPIC_VERTEX_PROJECT_ID
   *  (all required), anchors Google ADC via GOOGLE_APPLICATION_CREDENTIALS
   *  (the launcher repoints $HOME away from the operator's real
   *  ~/.config/gcloud — see vertexAdcExportLine), and forwards the optional
   *  Google Cloud context vars that are actually set. Every value is
   *  shell-quoted; the file is sourced by the launcher under `set -u`. */
  private vertexEnvFileContents(scenarioLines: string[]): string {
    const lines: string[] = [];
    const useVertex = getEnv('CLAUDE_CODE_USE_VERTEX') ?? '';
    const region = getEnv('CLOUD_ML_REGION') ?? '';
    const project = getEnv('ANTHROPIC_VERTEX_PROJECT_ID') ?? '';
    if (useVertex === '') {
      throw new ProvisionError(
        'CLAUDE_CODE_USE_VERTEX not set; cannot seed Vertex Claude auth',
      );
    }
    if (region === '') {
      throw new ProvisionError(
        'CLOUD_ML_REGION not set; cannot seed Vertex Claude auth',
      );
    }
    if (project === '') {
      throw new ProvisionError(
        'ANTHROPIC_VERTEX_PROJECT_ID not set; cannot seed Vertex Claude auth',
      );
    }
    lines.push(`export CLAUDE_CODE_USE_VERTEX=${shellSingleQuote(useVertex)}`);
    lines.push(`export CLOUD_ML_REGION=${shellSingleQuote(region)}`);
    lines.push(
      `export ANTHROPIC_VERTEX_PROJECT_ID=${shellSingleQuote(project)}`,
    );
    lines.push(vertexAdcExportLine(join(homedir(), '.config', 'gcloud')));
    // Forward optional Google Cloud context that is actually set (some Vertex
    // setups key quotas/routing off these).
    for (const key of ['GOOGLE_CLOUD_PROJECT', 'GOOGLE_CLOUD_LOCATION']) {
      const value = getEnv(key) ?? '';
      if (value !== '') {
        lines.push(`export ${key}=${shellSingleQuote(value)}`);
      }
    }
    lines.push(...claudeSharedEnvLines('vertex'), ...scenarioLines);
    return `${lines.join('\n')}\n`;
  }

  /** Build the .claude-env contents for Bedrock auth. Exports CLAUDE_CODE_USE_BEDROCK
   *  and AWS_REGION (both required), forwards whichever AWS auth vars are present
   *  (profile or static keys), and — because the launcher repoints $HOME to the
   *  throwaway dir — anchors AWS_CONFIG_FILE / AWS_SHARED_CREDENTIALS_FILE at the
   *  operator's real home so the SDK still resolves a named profile. Every value
   *  is shell-quoted; the file is sourced by the launcher under `set -u`. */
  private bedrockEnvFileContents(scenarioLines: string[]): string {
    const lines: string[] = [];
    const useBedrock = getEnv('CLAUDE_CODE_USE_BEDROCK') ?? '';
    const region = getEnv('AWS_REGION') ?? '';
    if (useBedrock === '') {
      throw new ProvisionError(
        'CLAUDE_CODE_USE_BEDROCK not set; cannot seed Bedrock Claude auth',
      );
    }
    if (region === '') {
      throw new ProvisionError(
        'AWS_REGION not set; cannot seed Bedrock Claude auth',
      );
    }
    lines.push(
      `export CLAUDE_CODE_USE_BEDROCK=${shellSingleQuote(useBedrock)}`,
    );
    lines.push(`export AWS_REGION=${shellSingleQuote(region)}`);

    // Forward AWS auth that is actually set. Profile auth needs the config files
    // anchored at the REAL home (the launcher pins $HOME away from it); static
    // keys/session tokens are self-contained and need no files.
    const profile = getEnv('AWS_PROFILE') ?? '';
    if (profile !== '') {
      const realAwsDir = join(homedir(), '.aws');
      lines.push(`export AWS_PROFILE=${shellSingleQuote(profile)}`);
      lines.push(
        `export AWS_CONFIG_FILE=${shellSingleQuote(join(realAwsDir, 'config'))}`,
      );
      lines.push(
        `export AWS_SHARED_CREDENTIALS_FILE=${shellSingleQuote(join(realAwsDir, 'credentials'))}`,
      );
    }
    for (const key of [
      'AWS_DEFAULT_REGION',
      'AWS_ACCESS_KEY_ID',
      'AWS_SECRET_ACCESS_KEY',
      'AWS_SESSION_TOKEN',
    ]) {
      const value = getEnv(key) ?? '';
      if (value !== '') {
        lines.push(`export ${key}=${shellSingleQuote(value)}`);
      }
    }
    lines.push(...claudeSharedEnvLines('bedrock'), ...scenarioLines);
    return `${lines.join('\n')}\n`;
  }
}

/** Record a per-config approval for the run's API key so Claude Code does not
 *  prompt "Detected a custom API key… use this key?" when launched headless
 *  with ANTHROPIC_API_KEY. The fingerprint is the key's last 20 chars; it is
 *  added to customApiKeyResponses.approved (idempotently) and scrubbed from
 *  rejected. */
function approveClaudeApiKey(configPath: string, apiKey: string): void {
  const config: Record<string, unknown> = existsSync(configPath)
    ? (JSON.parse(readFileSync(configPath, 'utf8')) as Record<string, unknown>)
    : {};
  const existing = config['customApiKeyResponses'];
  const responses: Record<string, unknown> =
    typeof existing === 'object' && existing !== null
      ? (existing as Record<string, unknown>)
      : {};
  config['customApiKeyResponses'] = responses;
  const fingerprint = apiKey.slice(-20);

  const approvedRaw = responses['approved'];
  const approved: string[] = Array.isArray(approvedRaw)
    ? (approvedRaw as string[])
    : [];
  responses['approved'] = approved;
  if (!approved.includes(fingerprint)) {
    approved.push(fingerprint);
  }

  const rejectedRaw = responses['rejected'];
  responses['rejected'] = Array.isArray(rejectedRaw)
    ? (rejectedRaw as string[]).filter((item) => item !== fingerprint)
    : [];

  writeFileSync(configPath, JSON.stringify(config));
}

/** Single-quote a value for a POSIX shell, escaping embedded single quotes.
 *  Exported for reuse by the runner's context-dir _SH substitutions. */
export function shellSingleQuote(s: string): string {
  return `'${s.replaceAll("'", `'\\''`)}'`;
}

// name -> custom adapter factory. Each dialect with provisioning beyond the
// declarative default registers here; everything else falls through to
// DefaultAgent.
const CUSTOM_AGENTS: Readonly<
  Record<string, (config: AgentConfig) => CodingAgent>
> = {
  codex: (config) => new CodexAgent(config),
  gemini: (config) => new GeminiAgent(config),
  pi: (config) => new PiAgent(config),
  copilot: (config) => new CopilotAgent(config),
  opencode: (config) => new OpenCodeAgent(config),
  kimi: (config) => new KimiAgent(config),
  antigravity: (config) => new AntigravityAgent(config),
};

/** Resolve the agent implementation for a config: the Claude provisioner when
 *  the runtime family (or, absent that, the name) is `claude`; a registered
 *  custom adapter when the name matches; else the declarative default. */
export function resolveAgent(config: AgentConfig): CodingAgent {
  const name = config.runtime_family ?? config.name;
  if (name === 'claude') {
    return new ClaudeAgent(config);
  }
  const factory = CUSTOM_AGENTS[name];
  if (factory !== undefined) {
    return factory(config);
  }
  return new DefaultAgent(config);
}
