import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';

const deploy = (fields) => ({
  version: '1.0.0',
  environment: 'production',
  status: 'succeeded',
  finishedAt: null,
  author: 'sam',
  ...fields,
});

const snapshot = {
  generatedAt: '2026-10-01T09:30:00Z',
  deploys: [
    deploy({ id: 'd-3', service: 'billing', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z' }),
    deploy({ id: 'd-2', service: 'search', status: 'failed', startedAt: '2026-10-01T08:00:00Z', finishedAt: '2026-10-01T08:04:12Z' }),
    deploy({ id: 'd-1', service: 'api', status: 'rolled-back', startedAt: '2026-09-30T08:00:00Z', finishedAt: '2026-09-30T08:21:40Z' }),
  ],
};

// Order the service names appear in the table body.
function serviceOrder(html) {
  return [...html.matchAll(/<tr><td>([^<]+)<\/td>/g)].map((m) => m[1]);
}

test('shows the header with the snapshot time', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
});

test('lists the columns in order, newest first by default', () => {
  const html = renderDeploys(snapshot, {});
  const headers = [...html.matchAll(/<th[^>]*>(?:<a [^>]*>)?([A-Za-z]+)/g)].map((m) => m[1]);
  assert.deepEqual(headers, ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']);
  assert.deepEqual(serviceOrder(html), ['billing', 'search', 'api']);
  assert.match(html, /<th aria-sort="descending"><a href="[^"]*">Started ▼<\/a><\/th>/);
});

test('sorts by service both ways', () => {
  assert.deepEqual(serviceOrder(renderDeploys(snapshot, { sort: 'service', dir: 'asc' })), ['api', 'billing', 'search']);
  assert.deepEqual(serviceOrder(renderDeploys(snapshot, { sort: 'service', dir: 'desc' })), ['search', 'billing', 'api']);
});

test('sorts by started both ways', () => {
  assert.deepEqual(serviceOrder(renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' })), ['api', 'search', 'billing']);
  assert.deepEqual(serviceOrder(renderDeploys(snapshot, { sort: 'startedAt', dir: 'desc' })), ['billing', 'search', 'api']);
});

test('filters by environment and keeps the sort in the filter form', () => {
  const html = renderDeploys(snapshot, { env: 'production', sort: 'service', dir: 'asc' });
  assert.deepEqual(serviceOrder(html), ['api', 'search']);
  assert.match(html, /<option value="production" selected>production<\/option>/);
  assert.match(html, /<input type="hidden" name="sort" value="service">/);
  assert.match(html, /<input type="hidden" name="dir" value="asc">/);
});

test('offers all environments as the default filter option', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<option value="" selected>All environments<\/option>/);
  assert.match(html, /<option value="staging">staging<\/option>/);
});

test('sort links keep the filter', () => {
  const html = renderDeploys(snapshot, { env: 'production' });
  assert.match(html, /href="\/deploys\?env=production&amp;sort=service&amp;dir=asc"/);
  assert.match(html, /href="\/deploys\?env=production&amp;sort=startedAt&amp;dir=asc"/);
});

test('sort links leave env out when showing all environments', () => {
  assert.match(renderDeploys(snapshot, {}), /href="\/deploys\?sort=service&amp;dir=asc"/);
});

test('colors each status', () => {
  const html = renderDeploys(
    { ...snapshot, deploys: [...snapshot.deploys, deploy({ id: 'd-0', service: 'x', startedAt: '2026-09-01T00:00:00Z', finishedAt: '2026-09-01T00:01:00Z' })] },
    {},
  );
  assert.match(html, /<span class="ui-chip ui-chip--ok">succeeded<\/span>/);
  assert.match(html, /<span class="ui-chip ui-chip--bad">failed<\/span>/);
  assert.match(html, /<span class="ui-chip ui-chip--warn">rolled-back<\/span>/);
  assert.match(html, /<span class="ui-chip ui-chip--info">in-progress<\/span>/);
});

test('formats durations in minutes and seconds', () => {
  assert.equal(formatDuration(snapshot.deploys[1]), '4m 12s');
  assert.equal(formatDuration(snapshot.deploys[2]), '21m 40s');
  assert.equal(formatDuration(deploy({ startedAt: '2026-10-01T08:00:00Z', finishedAt: '2026-10-01T08:00:45Z' })), '0m 45s');
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<td>4m 12s<\/td>/);
});

test('shows running for an in-progress deploy', () => {
  assert.equal(formatDuration(snapshot.deploys[0]), 'running');
  assert.match(renderDeploys(snapshot, {}), /<td>running<\/td>/);
});

test('shows a dash for durations the snapshot cannot support', () => {
  const started = '2026-10-01T08:00:00Z';
  assert.equal(formatDuration(deploy({ startedAt: started, finishedAt: '2026-10-01T07:59:00Z' })), '—');
  assert.equal(formatDuration(deploy({ startedAt: started, finishedAt: 'garbage' })), '—');
  assert.equal(formatDuration(deploy({ startedAt: started, status: 'succeeded', finishedAt: null })), '—');
  assert.equal(formatDuration(deploy({ startedAt: started, status: 'in-progress' })), 'running');
});

test('sorts a deploy with an unparseable startedAt as the oldest', () => {
  const bad = deploy({ id: 'd-x', service: 'zzz', startedAt: 'garbage' });
  const html = renderDeploys({ ...snapshot, deploys: [bad, ...snapshot.deploys] }, {});
  assert.deepEqual(serviceOrder(html), ['billing', 'search', 'api', 'zzz']);
});

test('names the environment when the filter matches nothing', () => {
  const html = renderDeploys({ ...snapshot, deploys: snapshot.deploys.slice(1) }, { env: 'staging' });
  assert.match(html, /No deploys in staging/);
  assert.doesNotMatch(html, /<table/);
});

test('falls back to the defaults for unknown query values', () => {
  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
  assert.match(html, /<option value="" selected>All environments<\/option>/);
  assert.deepEqual(serviceOrder(html), ['billing', 'search', 'api']);
  assert.match(html, /<input type="hidden" name="sort" value="startedAt">/);
  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
});

test('escapes deploy fields', () => {
  const html = renderDeploys({ ...snapshot, deploys: [deploy({ id: 'x', service: '<b>', startedAt: '2026-10-01T00:00:00Z', finishedAt: '2026-10-01T00:00:01Z' })] }, {});
  assert.match(html, /&lt;b&gt;/);
});
