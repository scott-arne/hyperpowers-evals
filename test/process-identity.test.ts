import { expect, test } from 'bun:test';
import { spawn, spawnSync } from 'node:child_process';

// stopRunTmuxServer sends SIGKILL only to a group with a process that two `ps`
// snapshots list under one pid, group and start time. A `ps` that prints a
// different start time for the same process would leave every survivor alive,
// so this reads one live process repeatedly and expects one answer.

const READS = 20;
const OVER_MS = 3000;

test('a live process keeps one pid, group and start time', async () => {
  const child = spawn('sleep', ['30'], { detached: true, stdio: 'ignore' });
  try {
    const { pid } = child;
    if (pid === undefined) {
      throw new Error('sleep did not start');
    }
    const seen = new Set<string>();
    for (let i = 0; i < READS; i++) {
      const args = ['-o', 'pid=,pgid=,lstart=', '-p', String(pid)];
      const r = spawnSync('ps', args, { encoding: 'utf8' });
      expect(r.status).toBe(0);
      seen.add(r.stdout.trim());
      await new Promise((next) => setTimeout(next, OVER_MS / (READS - 1)));
    }
    expect([...seen]).toHaveLength(1);
    // The child leads its own group, and a start time follows the two ids.
    expect([...seen][0]).toMatch(new RegExp(`^${pid}\\s+${pid}\\s+\\S`));
  } finally {
    child.kill('SIGKILL');
  }
}, 30_000);
