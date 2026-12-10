import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';

const snapshot = {
  generatedAt: '2026-10-01T09:30:00Z',
  deploys: [
    { id: 'd-3', service: 'search', version: '1.23.0-rc.1', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' },
    { id: 'd-2', service: 'notifications', version: '0.9.3', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z', author: 'marco' },
    { id: 'd-1', service: 'billing', version: '2.9.0-rc.3', environment: 'staging', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:47:30Z', author: 'sam' },
    { id: 'd-0', service: 'api', version: '3.14.2', environment: 'production', status: 'succeeded', startedAt: '2026-09-30T16:05:00Z', finishedAt: '2026-09-30T16:09:12Z', author: 'dana' },
  ],
};

const order = (html, ...names) =>
  names.map((n) => html.indexOf(`<td>${n}</td>`)).every((i, k, a) => i >= 0 && (k === 0 || a[k - 1] < i));

test('shows the header with the snapshot time and all columns', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
  for (const label of ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']) {
    assert.match(html, new RegExp(`<th[^>]*>(<a [^>]*>)?${label}`));
  }
});

test('lists newest first by default', () => {
  const html = renderDeploys(snapshot, {});
  assert.ok(order(html, 'search', 'notifications', 'billing', 'api'));
  assert.match(html, /<th aria-sort="descending"><a href="\?sort=startedAt&amp;dir=asc">Started ▼<\/a><\/th>/);
});

test('sorts by started oldest first', () => {
  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
  assert.ok(order(html, 'api', 'billing', 'notifications', 'search'));
});

test('sorts by service both ways', () => {
  assert.ok(order(renderDeploys(snapshot, { sort: 'service', dir: 'asc' }), 'api', 'billing', 'notifications', 'search'));
  assert.ok(order(renderDeploys(snapshot, { sort: 'service', dir: 'desc' }), 'search', 'notifications', 'billing', 'api'));
});

test('sort links keep the filter', () => {
  const html = renderDeploys(snapshot, { env: 'staging' });
  assert.match(html, /href="\?env=staging&amp;sort=service&amp;dir=asc"/);
});

test('filters by environment and keeps the current sort', () => {
  const html = renderDeploys(snapshot, { env: 'staging', sort: 'service', dir: 'desc' });
  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
  assert.match(html, /<option value="staging" selected>staging<\/option>/);
  assert.match(html, /<input type="hidden" name="sort" value="service">/);
  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
  assert.ok(order(html, 'search', 'billing'));
  assert.doesNotMatch(html, /<td>notifications<\/td>/);
});

test('offers all environments by default', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<option value="" selected>All environments<\/option><option value="production">production<\/option><option value="staging">staging<\/option>/);
});

test('colors status chips', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /ui-chip--ok">succeeded</);
  assert.match(html, /ui-chip--bad">failed</);
  assert.match(html, /ui-chip--warn">rolled-back</);
  assert.match(html, /ui-chip--info">in-progress</);
});

test('formats durations', () => {
  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:54:12Z'), '4m 12s');
  assert.equal(formatDuration('2026-10-01T08:10:00Z', '2026-10-01T08:31:40Z'), '21m 40s');
  assert.equal(formatDuration('2026-10-01T08:00:00Z', '2026-10-01T08:00:05Z'), '0m 5s');
  assert.equal(formatDuration('2026-10-01T09:05:00Z', null), 'running');
  assert.equal(formatDuration('2026-10-01T09:00:00Z', '2026-10-01T08:58:30Z'), '—');
  assert.equal(formatDuration('garbage', '2026-10-01T08:58:30Z'), '—');
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<td>4m 12s<\/td>/);
  assert.match(html, /<td>running<\/td>/);
});

test('names the environment when nothing matches', () => {
  const only = { ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') };
  const html = renderDeploys(only, { env: 'staging' });
  assert.match(html, /No deploys in staging/);
  assert.doesNotMatch(html, /<table/);
});

test('falls back to defaults for unknown query values', () => {
  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
  assert.match(html, /<option value="" selected>All environments<\/option>/);
  assert.ok(order(html, 'search', 'notifications', 'billing', 'api'));
  assert.doesNotMatch(html, /value="moon"|value="author"|value="sideways"/);
});

test('falls back to the default direction for an unknown dir alone', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'sideways' });
  assert.ok(order(html, 'search', 'notifications', 'billing', 'api'));
  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
});

test('falls back to the default sort for an unknown sort alone', () => {
  const html = renderDeploys(snapshot, { sort: 'author', dir: 'asc' });
  assert.ok(order(html, 'api', 'billing', 'notifications', 'search'));
  assert.match(html, /<input type="hidden" name="sort" value="startedAt">/);
});
