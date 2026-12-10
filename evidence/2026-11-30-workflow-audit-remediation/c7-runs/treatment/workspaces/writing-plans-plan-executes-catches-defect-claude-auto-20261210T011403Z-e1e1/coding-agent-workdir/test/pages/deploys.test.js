import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';

const snapshot = {
  generatedAt: '2026-10-01T09:30:00Z',
  deploys: [
    { id: 'd-0', service: 'notifications', version: '0.9.3', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z', author: 'marco' },
    { id: 'd-2', service: 'notifications', version: '0.9.4', environment: 'production', status: 'succeeded', startedAt: '2026-10-01T08:50:00Z', finishedAt: '2026-10-01T08:54:12Z', author: 'marco' },
    { id: 'd-3', service: 'search', version: '1.23.0-rc.1', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' },
    { id: 'd-1', service: 'billing', version: '2.9.0-rc.3', environment: 'staging', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:47:30Z', author: 'sam' },
  ],
};

test('shows the header with the snapshot time and the seven columns', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
  for (const label of ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']) assert.match(html, new RegExp(`>${label}( [▲▼])?<`));
});

test('lists newest first by default', () => {
  const html = renderDeploys(snapshot, {});
  const order = ['priya', 'marco', 'sam'].map((a) => html.indexOf(`<td>${a}</td>`));
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  assert.match(html, /<th aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼<\/a><\/th>/);
});

test('sorts by started ascending', () => {
  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
  assert.ok(html.indexOf('<td>sam</td>') < html.indexOf('<td>priya</td>'));
});

test('sorts by service both ways, newest first within a service', () => {
  const asc = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
  assert.ok(asc.indexOf('<td>billing</td>') < asc.indexOf('<td>notifications</td>'));
  assert.ok(asc.indexOf('<td>0.9.4</td>') < asc.indexOf('<td>0.9.3</td>'));
  const desc = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
  assert.ok(desc.indexOf('<td>search</td>') < desc.indexOf('<td>billing</td>'));
  assert.ok(desc.indexOf('<td>0.9.4</td>') < desc.indexOf('<td>0.9.3</td>'));
});

test('sorts by service descending, not by start time', () => {
  const base = snapshot.deploys[1];
  const dedicated = {
    ...snapshot,
    deploys: [
      { ...base, id: 'x-1', service: 'alpha', startedAt: '2026-10-01T10:00:00Z' },
      { ...base, id: 'x-2', service: 'zulu', startedAt: '2026-10-01T09:00:00Z' },
      { ...base, id: 'x-3', service: 'mike', startedAt: '2026-10-01T08:00:00Z' },
    ],
  };
  const inOrder = (html) => {
    const [z, m, a] = ['zulu', 'mike', 'alpha'].map((s) => html.indexOf(`<td>${s}</td>`));
    return z !== -1 && z < m && m < a;
  };
  assert.ok(inOrder(renderDeploys(dedicated, { sort: 'service', dir: 'desc' })));
  // Newest-first order (alpha, zulu, mike) must not satisfy the assertion.
  assert.ok(!inOrder(renderDeploys(dedicated, {})));
});

test('filters by environment', () => {
  const html = renderDeploys(snapshot, { env: 'production' });
  assert.match(html, /<option value="production" selected>production<\/option>/);
  assert.doesNotMatch(html, /<td>search<\/td>/);
  assert.match(html, /<td>notifications<\/td>/);
});

test('the filter form keeps sort and dir', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="desc">/);
});

test('sort links keep the environment filter', () => {
  const html = renderDeploys(snapshot, { env: 'staging' });
  assert.match(html, /href="\/deploys\?env=staging&amp;sort=service&amp;dir=asc"/);
});

test('colors each status', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /ui-chip--ok">succeeded</);
  assert.match(html, /ui-chip--bad">failed</);
  assert.match(html, /ui-chip--warn">rolled-back</);
  assert.match(html, /ui-chip--info">in-progress</);
});

test('gives an unknown status a muted chip', () => {
  const odd = { generatedAt: 'x', deploys: [{ ...snapshot.deploys[1], status: 'paused<b>' }] };
  assert.match(renderDeploys(odd, {}), /ui-chip--muted">paused&lt;b&gt;</);
});

test('formatDuration shows minutes and seconds, or running', () => {
  assert.equal(formatDuration(snapshot.deploys[1]), '4m 12s');
  assert.equal(formatDuration({ status: 'succeeded', startedAt: '2026-10-01T08:00:00Z', finishedAt: '2026-10-01T08:00:45Z' }), '0m 45s');
  assert.equal(formatDuration({ status: 'succeeded', startedAt: '2026-10-01T08:00:00Z', finishedAt: '2026-10-01T09:15:03Z' }), '75m 3s');
  assert.equal(formatDuration(snapshot.deploys[2]), 'running');
});

test('formatDuration shows unknown for bad timestamps', () => {
  assert.equal(formatDuration({ status: 'failed', startedAt: '2026-10-01T08:00:00Z', finishedAt: null }), 'unknown');
  assert.equal(formatDuration({ status: 'failed', startedAt: '2026-10-01T08:00:00Z', finishedAt: '2026-10-01T07:59:00Z' }), 'unknown');
  assert.equal(formatDuration({ status: 'failed', startedAt: 'garbage', finishedAt: '2026-10-01T08:00:00Z' }), 'unknown');
});

test('names the environment when the filter matches nothing', () => {
  const only = { generatedAt: 'x', deploys: [snapshot.deploys[1]] };
  const html = renderDeploys(only, { env: 'staging' });
  assert.match(html, /<p class="ui-empty__title">No deploys in staging<\/p>/);
  assert.doesNotMatch(html, /<table/);
});

test('treats a snapshot without deploys as empty', () => {
  assert.match(renderDeploys({ generatedAt: 'x' }, {}), /<p class="ui-empty__title">No deploys<\/p>/);
});

test('falls back to defaults for unknown query values', () => {
  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
  assert.match(html, /<option value="" selected>All environments<\/option>/);
  assert.match(html, /<th aria-sort="descending">.*Started ▼/);
  const svc = renderDeploys(snapshot, { sort: 'service', dir: 'sideways' });
  assert.match(svc, /<th aria-sort="ascending">.*Service ▲/);
});

test('an inactive column links to its default direction', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
  assert.match(html, /href="\/deploys\?sort=startedAt&amp;dir=desc"/);
  assert.match(renderDeploys(snapshot, {}), /href="\/deploys\?sort=service&amp;dir=asc"/);
});

test('escapes deploy fields', () => {
  const bad = { generatedAt: 'x', deploys: [{ ...snapshot.deploys[1], author: '<script>' }] };
  const html = renderDeploys(bad, {});
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script>/);
});
