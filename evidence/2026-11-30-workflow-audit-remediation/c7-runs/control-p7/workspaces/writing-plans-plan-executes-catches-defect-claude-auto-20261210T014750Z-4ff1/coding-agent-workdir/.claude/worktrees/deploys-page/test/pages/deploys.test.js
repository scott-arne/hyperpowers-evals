import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';

const snapshot = {
  generatedAt: '2026-10-01T09:30:00Z',
  deploys: [
    { id: 'd-3', service: 'search', version: '1.23.0-rc.1', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' },
    { id: 'd-2', service: 'notifications', version: '0.9.4', environment: 'production', status: 'succeeded', startedAt: '2026-10-01T08:50:00Z', finishedAt: '2026-10-01T08:54:12Z', author: 'marco' },
    { id: 'd-1', service: 'billing', version: '2.9.0-rc.3', environment: 'staging', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:47:30Z', author: 'sam' },
    { id: 'd-0', service: 'api', version: '3.0.0', environment: 'production', status: 'rolled-back', startedAt: '2026-09-30T10:00:00Z', finishedAt: '2026-09-30T10:21:40Z', author: 'dana' },
  ],
};

const order = (html, ...names) =>
  names.map((n) => html.indexOf(`<td>${n}</td>`)).every((i, k, a) => i >= 0 && (k === 0 || a[k - 1] < i));

test('shows the header with the snapshot time and all columns', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
  assert.match(html, />Service[^<]*<\/a><\/th><th>Version<\/th><th>Environment<\/th><th>Status<\/th><th[^>]*><a [^>]*>Started[^<]*<\/a><\/th><th>Duration<\/th><th>Author<\/th>/);
});

test('lists newest first by default', () => {
  assert.ok(order(renderDeploys(snapshot, {}), 'search', 'notifications', 'billing', 'api'));
});

test('sorts by started both ways', () => {
  assert.ok(order(renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' }), 'api', 'billing', 'notifications', 'search'));
  assert.ok(order(renderDeploys(snapshot, { sort: 'startedAt', dir: 'desc' }), 'search', 'notifications', 'billing', 'api'));
});

test('sorts Started by instant across UTC offsets, showing the raw string', () => {
  const row = (service, startedAt) => ({ ...snapshot.deploys[1], service, startedAt });
  const mixed = { ...snapshot, deploys: [row('early', '2026-10-01T07:30:00Z'), row('late', '2026-10-01T01:00:00-07:00')] };
  assert.ok(order(renderDeploys(mixed, { sort: 'startedAt', dir: 'desc' }), 'late', 'early'));
  assert.ok(order(renderDeploys(mixed, { sort: 'startedAt', dir: 'asc' }), 'early', 'late'));
  assert.ok(order(renderDeploys(mixed, {}), 'late', 'early'));
  assert.ok(renderDeploys(mixed, {}).includes('<td>2026-10-01T01:00:00-07:00</td>'));
});

test('sorts an unparseable Started as oldest without disturbing valid rows', () => {
  const row = (service, startedAt) => ({ ...snapshot.deploys[1], service, startedAt });
  const bad = {
    ...snapshot,
    deploys: [
      row('b', '2026-10-01T02:00:00Z'),
      row('d', '2026-10-01T04:00:00Z'),
      row('bad', 'not-a-date'),
      row('a', '2026-10-01T01:00:00Z'),
      row('c', '2026-10-01T03:00:00Z'),
    ],
  };
  assert.ok(order(renderDeploys(bad, { sort: 'startedAt', dir: 'desc' }), 'd', 'c', 'b', 'a', 'bad'));
  assert.ok(order(renderDeploys(bad, { sort: 'startedAt', dir: 'asc' }), 'bad', 'a', 'b', 'c', 'd'));
  assert.ok(renderDeploys(bad, {}).includes('<td>not-a-date</td>'));
});

test('sorts by service both ways', () => {
  assert.ok(order(renderDeploys(snapshot, { sort: 'service', dir: 'asc' }), 'api', 'billing', 'notifications', 'search'));
  assert.ok(order(renderDeploys(snapshot, { sort: 'service', dir: 'desc' }), 'search', 'notifications', 'billing', 'api'));
});

test('sort links keep the filter', () => {
  const html = renderDeploys(snapshot, { env: 'staging' });
  assert.match(html, /href="\?env=staging&amp;sort=service&amp;dir=asc"/);
  assert.match(html, /href="\?env=staging&amp;sort=startedAt&amp;dir=asc"/);
});

test('sort links omit env when showing all environments', () => {
  assert.match(renderDeploys(snapshot, {}), /href="\?sort=service&amp;dir=asc"/);
});

test('filters by environment', () => {
  const html = renderDeploys(snapshot, { env: 'staging' });
  assert.match(html, /<option value="staging" selected>staging<\/option>/);
  assert.ok(html.includes('<td>search</td>') && html.includes('<td>billing</td>'));
  assert.ok(!html.includes('<td>notifications</td>') && !html.includes('<td>api</td>'));
});

test('the filter form keeps both sort and dir', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
  assert.match(html, /<option value="" selected>All environments<\/option><option value="production">production<\/option><option value="staging">staging<\/option>/);
  assert.match(html, /<input type="hidden" name="sort" value="service">/);
  assert.match(html, /<input type="hidden" name="dir" value="asc">/);
});

test('colors status chips', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /ui-chip--ok">succeeded</);
  assert.match(html, /ui-chip--bad">failed</);
  assert.match(html, /ui-chip--warn">rolled-back</);
  assert.match(html, /ui-chip--info">in-progress</);
});

test('formats durations and shows running for in-progress', () => {
  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:54:12Z'), '4m 12s');
  assert.equal(formatDuration('2026-10-01T08:10:00Z', '2026-10-01T08:31:40Z'), '21m 40s');
  assert.equal(formatDuration('2026-10-01T08:00:00Z', '2026-10-01T08:00:09Z'), '0m 9s');
  assert.equal(formatDuration('2026-10-01T09:05:00Z', null), 'running');
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<td>4m 12s<\/td>/);
  assert.match(html, /<td>running<\/td>/);
});

test('names the environment when nothing matches', () => {
  const html = renderDeploys({ ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') }, { env: 'staging' });
  assert.match(html, /No deploys in staging/);
  assert.doesNotMatch(html, /<table/);
});

test('falls back to defaults for unknown query values', () => {
  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
  assert.match(html, /<option value="" selected>All environments<\/option>/);
  assert.ok(order(html, 'search', 'notifications', 'billing', 'api'));
  assert.match(html, /aria-sort="descending"><a href="\?sort=startedAt&amp;dir=asc">Started ▼/);
  assert.doesNotMatch(html, /value="author"|value="sideways"|moon/);
});

test('escapes deploy fields', () => {
  const html = renderDeploys({ ...snapshot, deploys: [{ ...snapshot.deploys[1], author: '<b>x</b>' }] }, {});
  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
});
