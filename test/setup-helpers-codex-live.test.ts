import { describe, expect, test } from 'bun:test';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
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

function makeRun(opts: { versions?: string[]; auth?: boolean } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'codex-live-'));
  const operator = join(root, 'operator');
  const runDir = join(root, 'run');
  const workdir = join(runDir, 'coding-agent-workdir');
  const home = join(runDir, 'home');
  mkdirSync(workdir, { recursive: true });
  mkdirSync(home, { recursive: true });
  const base = join(operator, '.claude/plugins/cache/openai-codex/codex');
  for (const v of opts.versions ?? ['1.0.9', '1.0.10', 'latest']) {
    mkdirSync(join(base, v), { recursive: true });
  }
  mkdirSync(join(operator, '.codex'), { recursive: true });
  if (opts.auth !== false) {
    writeFileSync(join(operator, '.codex', 'auth.json'), '{"tok":"secret"}\n');
  }
  writeFileSync(
    join(operator, '.codex', 'config.toml'),
    '[mcp_servers.probe]\ncommand = "x"\n',
  );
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
    expect(cfg).toContain('model_reasoning_effort = "medium"');
  });

  test('fails without auth.json', () => {
    const r = makeRun({ auth: false });
    expect(() => seedCodexPluginCcLive(r.ctx, r.operator)).toThrow(
      new RegExp(`missing .*${join(r.operator, '.codex', 'auth.json')}`),
    );
    expect(existsSync(join(r.home, '.codex'))).toBe(false);
  });

  test('fails without an installed plugin', () => {
    const r = makeRun({ versions: ['latest'] });
    expect(() => seedCodexPluginCcLive(r.ctx, r.operator)).toThrow(
      'no installed codex-plugin-cc',
    );
  });
});
