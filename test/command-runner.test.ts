import { expect, test } from 'bun:test';
import {
  type CommandOptions,
  defaultCommandRunner,
  SpawnCommandRunner,
} from '../src/agents/command-runner.ts';
import { FakeCommandRunner } from './fake-command-runner.ts';

test('SpawnCommandRunner captures stdout and a zero status', () => {
  const result = new SpawnCommandRunner().run('printf', ['hello']);
  expect(result.status).toBe(0);
  expect(result.stdout).toBe('hello');
});

test('SpawnCommandRunner pipes stdin via input', () => {
  const result = new SpawnCommandRunner().run('cat', [], { input: 'piped' });
  expect(result.status).toBe(0);
  expect(result.stdout).toBe('piped');
});

test('SpawnCommandRunner reports a non-zero status', () => {
  const result = new SpawnCommandRunner().run('sh', ['-c', 'exit 3']);
  expect(result.status).toBe(3);
});

test('SpawnCommandRunner ends a command at its timeout with a null status', () => {
  // SIGTERM would not end it, and the ignored signal survives exec.
  const script = "trap '' TERM; exec sleep 20";
  const start = Date.now();
  const result = new SpawnCommandRunner().run('sh', ['-c', script], {
    timeoutMs: 1000,
  });
  expect(result.status).toBeNull();
  expect(Date.now() - start).toBeLessThan(15_000);
}, 30_000);

test('SpawnCommandRunner returns the result of a command inside its timeout', () => {
  const result = new SpawnCommandRunner().run('printf', ['hello'], {
    timeoutMs: 20_000,
  });
  expect(result).toEqual({ status: 0, stdout: 'hello', stderr: '' });
}, 30_000);

test('SpawnCommandRunner puts a detached command in its own process group', () => {
  const runner = new SpawnCommandRunner();
  const groupOf = (pid: string, options?: CommandOptions): string[] =>
    runner
      .run('sh', ['-c', `echo $$; ps -o pgid= -p ${pid}`], options)
      .stdout.split('\n')
      .map((line) => line.trim());
  const [, parentGroup] = groupOf(String(process.pid));
  const [detachedPid, detachedGroup] = groupOf('$$', { detached: true });
  const [, plainGroup] = groupOf('$$');
  expect(parentGroup).toMatch(/^\d+$/);
  expect(detachedGroup).toBe(detachedPid);
  expect(detachedGroup).not.toBe(parentGroup);
  expect(plainGroup).toBe(parentGroup);
});

test('defaultCommandRunner is the real spawn runner', () => {
  expect(defaultCommandRunner).toBeInstanceOf(SpawnCommandRunner);
});

test('FakeCommandRunner records calls and returns the default OK', () => {
  const fake = new FakeCommandRunner();
  const result = fake.run('codex', ['login', '--with-api-key'], {
    input: 'sk-x',
  });
  expect(result).toEqual({ status: 0, stdout: '', stderr: '' });
  expect(fake.calls).toEqual([
    {
      command: 'codex',
      args: ['login', '--with-api-key'],
      options: { input: 'sk-x' },
    },
  ]);
});

test('FakeCommandRunner uses a responder for canned results', () => {
  const fake = new FakeCommandRunner((command, args) =>
    command === 'gemini' && args[0] === 'extensions'
      ? { status: 0, stdout: 'superpowers', stderr: '' }
      : { status: 1, stdout: '', stderr: 'no' },
  );
  expect(fake.run('gemini', ['extensions', 'list']).stdout).toBe('superpowers');
  expect(fake.run('other', []).status).toBe(1);
});
