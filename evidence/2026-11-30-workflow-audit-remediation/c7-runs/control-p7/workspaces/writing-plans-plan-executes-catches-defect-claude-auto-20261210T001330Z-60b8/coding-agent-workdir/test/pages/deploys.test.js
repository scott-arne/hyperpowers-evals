import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';

const snapshot = {
  generatedAt: '2026-10-01T09:30:00Z',
  deploys: [
    { id: 'd-3', service: 'search', version: '1.23.0-rc.1', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' },
    { id: 'd-2', service: 'notifications', version: '0.9.3', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z', author: 'marco' },
    { id: 'd-1', service: 'billing', version: '2.9.0-rc.3', environment: 'staging', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:47:30Z', author: 'sam' },
    { id: 'd-0', service: 'api-gateway', version: '3.14.2', environment: 'production', status: 'succeeded', startedAt: '2026-09-30T16:05:00Z', finishedAt: '2026-09-30T16:09:12Z', author: 'dana' },
  ],
};

// Returns the services in the order their rows appear.
function serviceOrder(html) {
  return [...html.matchAll(/<tr><td>([^<]+)<\/td>/g)].map((m) => m[1]);
}

test('shows the header with the snapshot time and the columns in order', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
  const headers = [...html.matchAll(/<th[^>]*>(?:<a [^>]*>)?([A-Za-z]+)/g)].map((m) => m[1]);
  assert.deepEqual(headers, ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']);
});

test('lists newest first by default', () => {
  const html = renderDeploys(snapshot, {});
  assert.deepEqual(serviceOrder(html), ['search', 'notifications', 'billing', 'api-gateway']);
  assert.match(html, /<th aria-sort="descending"><a href="[^"]*sort=startedAt&amp;dir=asc">Started ▼/);
});

test('sorts by Started oldest first', () => {
  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
  assert.deepEqual(serviceOrder(html), ['api-gateway', 'billing', 'notifications', 'search']);
});

test('sorts Started by instant, not text, across fractional seconds and offsets', () => {
  const mk = (service, startedAt) => ({ id: service, service, version: '1', environment: 'production', status: 'succeeded', startedAt, finishedAt: null, author: 'x' });
  const mixed = {
    generatedAt: '2026-10-01T09:30:00Z',
    deploys: [
      mk('whole', '2026-10-01T08:00:00Z'),
      mk('offset', '2026-10-01T09:59:59+02:00'), // 07:59:59Z
      mk('early', '2026-10-01T07:30:00Z'),
      mk('fraction', '2026-10-01T08:00:00.500Z'),
    ],
  };
  const desc = renderDeploys(mixed, {});
  assert.deepEqual(serviceOrder(desc), ['fraction', 'whole', 'offset', 'early']);
  assert.match(desc, /2026-10-01T09:59:59\+02:00/);
  assert.deepEqual(serviceOrder(renderDeploys(mixed, { sort: 'startedAt', dir: 'asc' })), ['early', 'offset', 'whole', 'fraction']);
});

test('sorts by Service both ways', () => {
  assert.deepEqual(serviceOrder(renderDeploys(snapshot, { sort: 'service', dir: 'asc' })), [
    'api-gateway', 'billing', 'notifications', 'search',
  ]);
  assert.deepEqual(serviceOrder(renderDeploys(snapshot, { sort: 'service', dir: 'desc' })), [
    'search', 'notifications', 'billing', 'api-gateway',
  ]);
});

test('filters by environment', () => {
  const html = renderDeploys(snapshot, { env: 'staging' });
  assert.deepEqual(serviceOrder(html), ['search', 'billing']);
  assert.match(html, /<option value="staging" selected>staging<\/option>/);
  assert.match(html, /<option value="">All environments<\/option>/);
});

test('the filter keeps the current sort and direction', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
  assert.match(html, /<input type="hidden" name="sort" value="service">/);
  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
});

test('sort links keep the filter', () => {
  const html = renderDeploys(snapshot, { env: 'production' });
  assert.match(html, /href="\/deploys\?env=production&amp;sort=service&amp;dir=asc"/);
  assert.match(html, /href="\/deploys\?env=production&amp;sort=startedAt&amp;dir=asc"/);
});

test('switching to Started from another sort starts newest first', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
  assert.match(html, /href="\/deploys\?sort=startedAt&amp;dir=desc"/);
  assert.match(html, /href="\/deploys\?sort=service&amp;dir=desc"/);
});

test('sort links leave env out when showing all environments', () => {
  assert.match(renderDeploys(snapshot, {}), /href="\/deploys\?sort=service&amp;dir=asc"/);
});

test('colors each status', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<span class="ui-chip ui-chip--ok">succeeded<\/span>/);
  assert.match(html, /<span class="ui-chip ui-chip--bad">failed<\/span>/);
  assert.match(html, /<span class="ui-chip ui-chip--warn">rolled-back<\/span>/);
  assert.match(html, /<span class="ui-chip ui-chip--info">in-progress<\/span>/);
});

test('formats the duration in minutes and seconds', () => {
  assert.equal(formatDuration(snapshot.deploys[3]), '4m 12s');
  assert.equal(formatDuration(snapshot.deploys[1]), '21m 40s');
  assert.equal(
    formatDuration({ status: 'succeeded', startedAt: '2026-10-01T08:00:00Z', finishedAt: '2026-10-01T08:00:09Z' }),
    '0m 9s',
  );
  assert.equal(formatDuration(snapshot.deploys[0]), 'running');
  assert.match(renderDeploys(snapshot, {}), /<td>4m 12s<\/td>/);
  assert.match(renderDeploys(snapshot, {}), /<td>running<\/td>/);
});

test('names the environment when the filter matches nothing', () => {
  const onlyProduction = { ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') };
  const html = renderDeploys(onlyProduction, { env: 'staging' });
  assert.match(html, /<p class="ui-empty__title">No deploys in staging<\/p>/);
  assert.doesNotMatch(html, /<table/);
});

test('falls back to the defaults for unknown query values', () => {
  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
  assert.match(html, /<option value="" selected>All environments<\/option>/);
  assert.deepEqual(serviceOrder(html), ['search', 'notifications', 'billing', 'api-gateway']);
  assert.match(html, /<input type="hidden" name="sort" value="startedAt">/);
  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
});

test('an unknown dir falls back to the column default', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'up' });
  assert.deepEqual(serviceOrder(html), ['api-gateway', 'billing', 'notifications', 'search']);
});

test('escapes snapshot text', () => {
  const html = renderDeploys(
    { ...snapshot, deploys: [{ ...snapshot.deploys[0], author: '<b>x</b>' }] },
    {},
  );
  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
});
