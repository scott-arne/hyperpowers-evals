import { describe, expect, test } from 'bun:test';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { CommandRunner } from '../src/agents/command-runner.ts';
import { seedCodexPluginCcLive } from '../src/setup-helpers/codex-live-seed.ts';

class UnusedRunner implements CommandRunner {
  run() {
    return { status: 0, stdout: '', stderr: '' };
  }
}

// The operator's config.toml defaults to one holding only an MCP server; null
// leaves it absent.
function makeRun(
  opts: { versions?: string[]; auth?: boolean; config?: string | null } = {},
) {
  const root = mkdtempSync(join(tmpdir(), 'codex-live-'));
  const operator = join(root, 'operator');
  const runDir = join(root, 'run');
  const workdir = join(runDir, 'coding-agent-workdir');
  const home = join(runDir, 'home');
  mkdirSync(workdir, { recursive: true });
  mkdirSync(home, { recursive: true });
  const base = join(operator, '.claude/plugins/cache/openai-codex/codex');
  for (const v of opts.versions ?? ['1.0.9', '1.0.10', 'latest']) {
    mkdirSync(join(base, v, 'scripts'), { recursive: true });
    writeFileSync(join(base, v, 'scripts', 'codex-companion.mjs'), '');
  }
  mkdirSync(join(operator, '.codex'), { recursive: true });
  if (opts.auth !== false) {
    writeFileSync(join(operator, '.codex', 'auth.json'), '{"tok":"secret"}\n');
  }
  const config =
    opts.config === undefined
      ? '[mcp_servers.probe]\ncommand = "x"\n'
      : opts.config;
  if (config !== null) {
    writeFileSync(join(operator, '.codex', 'config.toml'), config);
  }
  const ctx = {
    workdir,
    templateDir: undefined,
    superpowersRoot: undefined,
    run: new UnusedRunner(),
  };
  return { operator, home, ctx, base };
}

describe('seedCodexPluginCcLive', () => {
  test('seeds the newest installed plugin', () => {
    const r = makeRun();
    seedCodexPluginCcLive(r.ctx, r.operator);
    const reg = JSON.parse(
      readFileSync(
        join(r.home, '.claude/plugins/installed_plugins.json'),
        'utf8',
      ),
    );
    expect(reg.plugins['codex@openai-codex'][0].installPath).toBe(
      join(r.base, '1.0.10'),
    );
  });

  test('copies auth.json with mode 0600', () => {
    const r = makeRun();
    seedCodexPluginCcLive(r.ctx, r.operator);
    const dst = join(r.home, '.codex', 'auth.json');
    expect(readFileSync(dst, 'utf8')).toBe('{"tok":"secret"}\n');
    expect(statSync(dst).mode & 0o777).toBe(0o600);
  });

  test('writes a config.toml without MCP servers', () => {
    const r = makeRun();
    seedCodexPluginCcLive(r.ctx, r.operator);
    const cfg = readFileSync(join(r.home, '.codex', 'config.toml'), 'utf8');
    expect(cfg).not.toContain('mcp_servers');
  });

  test("copies the operator's model and provider table, nothing else", () => {
    const r = makeRun({
      config: [
        'model = "gpt-test"',
        'model_provider = "azure"',
        'model_reasoning_effort = "high"',
        'stream_idle_timeout_ms = 300000',
        '',
        '[model_providers.azure]',
        'base_url = "https://provider.example/openai"',
        'env_key = "PROBE_PROVIDER_KEY"',
        'env_http_headers = { "api-key" = "PROBE_PROVIDER_KEY" }',
        'wire_api = "responses"',
        'supports_websockets = false',
        '',
        '[model_providers.other]',
        'base_url = "https://other.example"',
        '',
        '[mcp_servers.probe]',
        'command = "x"',
        '',
        '[profiles.x]',
        'model = "profile-model"',
        '',
      ].join('\n'),
    });
    seedCodexPluginCcLive(r.ctx, r.operator);
    const cfg = readFileSync(join(r.home, '.codex', 'config.toml'), 'utf8');
    expect(Bun.TOML.parse(cfg)).toEqual({
      model: 'gpt-test',
      model_provider: 'azure',
      model_reasoning_effort: 'high',
      model_providers: {
        azure: {
          base_url: 'https://provider.example/openai',
          env_key: 'PROBE_PROVIDER_KEY',
          env_http_headers: { 'api-key': 'PROBE_PROVIDER_KEY' },
          wire_api: 'responses',
          supports_websockets: false,
        },
      },
      features: { daemon_auto_start: false },
    });
    expect(cfg).not.toContain('mcp_servers');
    expect(cfg).not.toContain('profiles');
    expect(cfg).not.toContain('other.example');
  });

  test('without a provider copies only the model and effort', () => {
    const r = makeRun({
      config: [
        'model = "gpt-test"',
        'model_reasoning_effort = "low"',
        'approval_policy = "never"',
        '',
        '[mcp_servers.probe]',
        'command = "x"',
        '',
      ].join('\n'),
    });
    seedCodexPluginCcLive(r.ctx, r.operator);
    const cfg = readFileSync(join(r.home, '.codex', 'config.toml'), 'utf8');
    expect(Bun.TOML.parse(cfg)).toEqual({
      model: 'gpt-test',
      model_reasoning_effort: 'low',
      features: { daemon_auto_start: false },
    });
  });

  test('without an operator config.toml writes the minimal config', () => {
    const r = makeRun({ config: null });
    seedCodexPluginCcLive(r.ctx, r.operator);
    const cfg = readFileSync(join(r.home, '.codex', 'config.toml'), 'utf8');
    expect(Bun.TOML.parse(cfg)).toEqual({
      model_reasoning_effort: 'medium',
      features: { daemon_auto_start: false },
    });
  });

  test("replaces the operator's features with the daemon turned off", () => {
    const r = makeRun({
      config: '[features]\ndaemon_auto_start = true\nhooks = true\n',
    });
    seedCodexPluginCcLive(r.ctx, r.operator);
    const cfg = readFileSync(join(r.home, '.codex', 'config.toml'), 'utf8');
    expect(Bun.TOML.parse(cfg)).toEqual({
      features: { daemon_auto_start: false },
    });
  });

  test('an unparsable operator config.toml fails without echoing it', () => {
    const r = makeRun({ config: 'base_url = "https://secret.example\n' });
    let message = '';
    try {
      seedCodexPluginCcLive(r.ctx, r.operator);
    } catch (err) {
      message = (err as Error).message;
    }
    expect(message).toContain(join(r.operator, '.codex', 'config.toml'));
    expect(message).not.toContain('secret.example');
    expect(existsSync(join(r.home, '.codex'))).toBe(false);
  });

  test('refuses a TOML date or time in the provider table', () => {
    for (const line of [
      'created = 1979-05-27T07:32:00Z',
      'created = 1979-05-27T07:32:00',
      'created = 1979-05-27',
      'created = 07:32:00',
    ]) {
      const r = makeRun({
        config: [
          'model_provider = "azure"',
          '',
          '[model_providers.azure]',
          'base_url = "https://provider.example"',
          line,
          '',
        ].join('\n'),
      });
      let message = '';
      try {
        seedCodexPluginCcLive(r.ctx, r.operator);
      } catch (err) {
        message = (err as Error).message;
      }
      expect(message).toBe(
        'seed_codex_plugin_cc_live: cannot copy model_providers.azure.created from the operator config',
      );
      expect(existsSync(join(r.home, '.codex'))).toBe(false);
    }
  });

  test('refuses a TOML date or time as the selected provider value', () => {
    for (const value of [
      '1979-05-27T07:32:00Z',
      '1979-05-27T07:32:00',
      '1979-05-27',
      '07:32:00',
    ]) {
      const r = makeRun({
        config: [
          'model_provider = "azure"',
          '',
          '[model_providers]',
          `azure = ${value}`,
          '',
        ].join('\n'),
      });
      let message = '';
      try {
        seedCodexPluginCcLive(r.ctx, r.operator);
      } catch (err) {
        message = (err as Error).message;
      }
      expect(message).toBe(
        'seed_codex_plugin_cc_live: cannot copy model_providers.azure from the operator config',
      );
      expect(existsSync(join(r.home, '.codex'))).toBe(false);
    }
  });

  test('fails without auth.json', () => {
    const r = makeRun({ auth: false });
    expect(() => seedCodexPluginCcLive(r.ctx, r.operator)).toThrow(
      new RegExp(`missing .*${join(r.operator, '.codex', 'auth.json')}`),
    );
    expect(existsSync(join(r.home, '.codex'))).toBe(false);
  });

  test('ignores a higher-version regular file', () => {
    const r = makeRun();
    writeFileSync(join(r.base, '9.0.0'), 'not a directory');
    seedCodexPluginCcLive(r.ctx, r.operator);
    const reg = JSON.parse(
      readFileSync(
        join(r.home, '.claude/plugins/installed_plugins.json'),
        'utf8',
      ),
    );
    expect(reg.plugins['codex@openai-codex'][0].installPath).toBe(
      join(r.base, '1.0.10'),
    );
  });

  test('ignores a newer incomplete directory beside an older valid one', () => {
    const r = makeRun({ versions: ['1.0.9'] });
    mkdirSync(join(r.base, '2.0.0'), { recursive: true });
    mkdirSync(join(r.base, '3.0.0', 'scripts'), { recursive: true });
    seedCodexPluginCcLive(r.ctx, r.operator);
    const reg = JSON.parse(
      readFileSync(
        join(r.home, '.claude/plugins/installed_plugins.json'),
        'utf8',
      ),
    );
    expect(reg.plugins['codex@openai-codex'][0].installPath).toBe(
      join(r.base, '1.0.9'),
    );
  });

  test('fails when only incomplete installs exist', () => {
    const r = makeRun({ versions: [] });
    mkdirSync(join(r.base, '2.0.0'), { recursive: true });
    expect(() => seedCodexPluginCcLive(r.ctx, r.operator)).toThrow(
      'no installed codex-plugin-cc',
    );
  });

  test('fails without an installed plugin', () => {
    const r = makeRun({ versions: ['latest'] });
    expect(() => seedCodexPluginCcLive(r.ctx, r.operator)).toThrow(
      'no installed codex-plugin-cc',
    );
  });

  test('a failed seed leaves neither .codex nor installed_plugins.json', () => {
    const r = makeRun();
    const authSrc = join(r.operator, '.codex', 'auth.json');
    chmodSync(authSrc, 0o000);
    try {
      expect(() => seedCodexPluginCcLive(r.ctx, r.operator)).toThrow();
    } finally {
      chmodSync(authSrc, 0o600);
    }
    expect(existsSync(join(r.home, '.codex'))).toBe(false);
    expect(
      existsSync(join(r.home, '.claude/plugins/installed_plugins.json')),
    ).toBe(false);
    expect(readdirSync(r.home).filter((n) => n.startsWith('.codex'))).toEqual(
      [],
    );
  });

  test('refuses an existing .codex and leaves it alone', () => {
    const r = makeRun();
    const existing = join(r.home, '.codex');
    mkdirSync(existing);
    writeFileSync(join(existing, 'keep'), 'mine\n');
    expect(() => seedCodexPluginCcLive(r.ctx, r.operator)).toThrow(existing);
    expect(readFileSync(join(existing, 'keep'), 'utf8')).toBe('mine\n');
    expect(
      existsSync(join(r.home, '.claude/plugins/installed_plugins.json')),
    ).toBe(false);
  });
});
