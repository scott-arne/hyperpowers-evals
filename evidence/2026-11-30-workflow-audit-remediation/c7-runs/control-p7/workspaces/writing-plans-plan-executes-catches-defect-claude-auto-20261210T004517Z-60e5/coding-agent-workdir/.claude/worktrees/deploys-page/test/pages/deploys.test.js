import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';

const snapshot = {
  generatedAt: '2026-10-01T09:30:00Z',
  deploys: [
    { id: 'd-3', service: 'billing', version: '1.23.0-rc.1', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' },
    { id: 'd-2', service: 'notifications', version: '0.9.3', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z', author: 'marco' },
    { id: 'd-1', service: 'search', version: '2.9.0-rc.3', environment: 'staging', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:47:30Z', author: 'sam' },
    { id: 'd-0', service: 'api-gateway', version: '3.14.2', environment: 'production', status: 'succeeded', startedAt: '2026-09-30T16:05:00Z', finishedAt: '2026-09-30T16:09:12Z', author: 'dana' },
  ],
};

// Row order as the list of services, read from the first cell of each body row.
function serviceOrder(html) {
  return [...html.matchAll(/<tr><td>([^<]+)<\/td>/g)].map((m) => m[1]);
}

test('shows the header with the snapshot time and all columns', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
  const headers = [...html.matchAll(/<th[^>]*>(?:<a [^>]*>)?([A-Za-z]+)/g)].map((m) => m[1]);
  assert.deepEqual(headers, ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']);
});

test('lists newest first by default', () => {
  const html = renderDeploys(snapshot, {});
  assert.deepEqual(serviceOrder(html), ['billing', 'notifications', 'search', 'api-gateway']);
  assert.match(html, /<th aria-sort="descending"><a href="[^"]*">Started ▼<\/a><\/th>/);
});

test('sorts by service both ways', () => {
  assert.deepEqual(serviceOrder(renderDeploys(snapshot, { sort: 'service', dir: 'asc' })), [
    'api-gateway', 'billing', 'notifications', 'search',
  ]);
  assert.deepEqual(serviceOrder(renderDeploys(snapshot, { sort: 'service', dir: 'desc' })), [
    'search', 'notifications', 'billing', 'api-gateway',
  ]);
});

test('sorts by started both ways', () => {
  assert.deepEqual(serviceOrder(renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' })), [
    'api-gateway', 'search', 'notifications', 'billing',
  ]);
  assert.deepEqual(serviceOrder(renderDeploys(snapshot, { sort: 'startedAt', dir: 'desc' })), [
    'billing', 'notifications', 'search', 'api-gateway',
  ]);
});

test('sort links keep the environment filter', () => {
  const html = renderDeploys(snapshot, { env: 'staging', sort: 'service', dir: 'asc' });
  assert.match(html, /<a href="\/deploys\?env=staging&amp;sort=service&amp;dir=desc">Service ▲<\/a>/);
  assert.match(html, /<a href="\/deploys\?env=staging&amp;sort=startedAt&amp;dir=asc">Started<\/a>/);
});

test('sort links leave out env when showing all environments', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<a href="\/deploys\?sort=service&amp;dir=asc">Service<\/a>/);
});

test('filters by environment and keeps the sort in the form', () => {
  const html = renderDeploys(snapshot, { env: 'production', sort: 'service', dir: 'asc' });
  assert.deepEqual(serviceOrder(html), ['api-gateway', 'notifications']);
  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
  assert.match(html, /<option value="production" selected>production<\/option>/);
  assert.match(html, /<option value="">All environments<\/option>/);
  assert.match(html, /<input type="hidden" name="sort" value="service">/);
  assert.match(html, /<input type="hidden" name="dir" value="asc">/);
});

test('colors each status', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<span class="ui-chip ui-chip--ok">succeeded<\/span>/);
  assert.match(html, /<span class="ui-chip ui-chip--bad">failed<\/span>/);
  assert.match(html, /<span class="ui-chip ui-chip--warn">rolled-back<\/span>/);
  assert.match(html, /<span class="ui-chip ui-chip--info">in-progress<\/span>/);
});

test('formats durations in minutes and seconds', () => {
  assert.equal(formatDuration(snapshot.deploys[3]), '4m 12s');
  assert.equal(formatDuration(snapshot.deploys[1]), '21m 40s');
  assert.equal(formatDuration(snapshot.deploys[2]), '2m 30s');
  assert.equal(
    formatDuration({ status: 'succeeded', startedAt: '2026-10-01T00:00:00Z', finishedAt: '2026-10-01T00:00:45Z' }),
    '0m 45s',
  );
  assert.equal(formatDuration(snapshot.deploys[0]), 'running');
  assert.match(renderDeploys(snapshot, {}), /<td>4m 12s<\/td>/);
  assert.match(renderDeploys(snapshot, {}), /<td>running<\/td>/);
});

test('names the environment when the filter matches nothing', () => {
  const only = { ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') };
  const html = renderDeploys(only, { env: 'staging' });
  assert.match(html, /No deploys in staging/);
  assert.doesNotMatch(html, /<table/);
});

test('falls back to defaults for unknown query values', () => {
  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
  assert.match(html, /<option value="" selected>All environments<\/option>/);
  assert.deepEqual(serviceOrder(html), ['billing', 'notifications', 'search', 'api-gateway']);
  assert.match(html, /<input type="hidden" name="sort" value="startedAt">/);
  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
});

test('escapes snapshot text', () => {
  const evil = { ...snapshot, deploys: [{ ...snapshot.deploys[0], author: '<script>' }] };
  assert.match(renderDeploys(evil, {}), /&lt;script&gt;/);
});
