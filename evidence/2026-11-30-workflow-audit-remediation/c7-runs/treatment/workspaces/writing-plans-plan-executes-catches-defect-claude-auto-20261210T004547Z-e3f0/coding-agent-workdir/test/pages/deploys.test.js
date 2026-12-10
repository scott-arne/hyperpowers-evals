import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';

const d4 = { id: 'd-4', service: 'search', version: '1.4.0', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' };
const d3 = { id: 'd-3', service: 'notifications', version: '0.9.2', environment: 'production', status: 'succeeded', startedAt: '2026-10-01T08:50:00Z', finishedAt: '2026-10-01T08:54:12Z', author: 'marco' };
const d2 = { id: 'd-2', service: 'billing', version: '2.8.1', environment: 'staging', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:47:30Z', author: 'sam' };
const d1 = { id: 'd-1', service: 'api-gateway', version: '3.1.0', environment: 'production', status: 'rolled-back', startedAt: '2026-09-30T16:05:00Z', finishedAt: '2026-09-30T16:12:48Z', author: 'dana' };

const snapshot = { generatedAt: '2026-10-01T09:30:00Z', deploys: [d1, d2, d3, d4] };

function inOrder(html, ...names) {
  const positions = names.map((n) => html.indexOf(`<td>${n}</td>`));
  assert.ok(positions.every((p) => p >= 0), `missing a row among ${names}`);
  for (let i = 1; i < positions.length; i++) {
    assert.ok(positions[i - 1] < positions[i], `${names[i - 1]} should precede ${names[i]}`);
  }
}

test('header shows the title and snapshot time', () => {
  assert.match(
    renderDeploys(snapshot, {}),
    /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/,
  );
});

test('lists newest first by default', () => {
  const html = renderDeploys(snapshot, {});
  inOrder(html, 'search', 'notifications', 'billing', 'api-gateway');
  assert.match(
    html,
    /<th aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼<\/a><\/th>/,
  );
});

test('renders the columns in order', () => {
  assert.match(
    renderDeploys(snapshot, {}),
    /<th>[^]*Service[^]*Version<\/th><th>Environment<\/th><th>Status<\/th><th[^>]*>.*Started.*<\/th><th>Duration<\/th><th>Author<\/th>/,
  );
});

test('sorts by service both ways', () => {
  inOrder(renderDeploys(snapshot, { sort: 'service', dir: 'asc' }), 'api-gateway', 'billing', 'notifications', 'search');
  inOrder(renderDeploys(snapshot, { sort: 'service', dir: 'desc' }), 'search', 'notifications', 'billing', 'api-gateway');
});

test('sorts by start time oldest first', () => {
  inOrder(renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' }), 'api-gateway', 'billing', 'notifications', 'search');
});

test('service sort defaults to ascending without a dir', () => {
  const html = renderDeploys(snapshot, { sort: 'service' });
  inOrder(html, 'api-gateway', 'search');
  assert.match(html, /aria-sort="ascending"/);
});

test('filters by environment', () => {
  const html = renderDeploys(snapshot, { env: 'staging' });
  assert.ok(html.includes('<td>search</td>'));
  assert.ok(html.includes('<td>billing</td>'));
  assert.ok(!html.includes('<td>notifications</td>'));
  assert.ok(!html.includes('<td>api-gateway</td>'));
  assert.match(html, /<option value="staging" selected>staging<\/option>/);
});

test('sort links keep the environment', () => {
  assert.match(
    renderDeploys(snapshot, { env: 'staging' }),
    /href="\/deploys\?env=staging&amp;sort=service&amp;dir=asc"/,
  );
});

test('keeps sort and dir in the filter form', () => {
  assert.match(
    renderDeploys(snapshot, { sort: 'service', dir: 'desc' }),
    /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="desc">/,
  );
});

test('colors each status', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /ui-chip--ok">succeeded</);
  assert.match(html, /ui-chip--bad">failed</);
  assert.match(html, /ui-chip--warn">rolled-back</);
  assert.match(html, /ui-chip--info">in-progress</);
});

test('formats durations', () => {
  assert.equal(formatDuration(d3), '4m 12s');
  assert.equal(formatDuration(d1), '7m 48s');
  assert.equal(formatDuration(d4), 'running');
  assert.equal(
    formatDuration({ status: 'succeeded', startedAt: '2026-10-01T08:00:00Z', finishedAt: '2026-10-01T08:00:05Z' }),
    '0m 5s',
  );
  const long = { status: 'succeeded', startedAt: '2026-10-01T08:00:00Z', finishedAt: '2026-10-01T09:15:03Z' };
  assert.equal(formatDuration(long), '75m 3s');
  assert.ok(renderDeploys(snapshot, {}).includes('<td>4m 12s</td>'));
});

test('duration shows a dash when the times are unusable', () => {
  assert.equal(formatDuration({ status: 'failed', startedAt: '2026-10-01T08:00:00Z', finishedAt: null }), '—');
  assert.equal(
    formatDuration({ status: 'failed', startedAt: '2026-10-01T08:00:00Z', finishedAt: '2026-10-01T07:00:00Z' }),
    '—',
  );
});

test('says which environment has no deploys', () => {
  const html = renderDeploys({ generatedAt: snapshot.generatedAt, deploys: [d1, d3] }, { env: 'staging' });
  assert.match(html, /<p class="ui-empty__title">No deploys in staging<\/p>/);
  assert.doesNotMatch(html, /<table/);
});

test('falls back to defaults for unknown query values', () => {
  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'up' });
  inOrder(html, 'search', 'notifications', 'billing', 'api-gateway');
  assert.match(html, /<option value="all" selected>All environments<\/option>/);
  assert.match(html, /aria-sort="descending"/);
  assert.match(
    renderDeploys(snapshot, { sort: 'service', dir: 'up' }),
    /<th aria-sort="ascending"><a [^>]*>Service/,
  );
  const stray = renderDeploys(snapshot, { sort: 'author', dir: 'asc' });
  inOrder(stray, 'search', 'notifications', 'billing', 'api-gateway');
  assert.match(stray, /<input type="hidden" name="sort" value="startedAt"><input type="hidden" name="dir" value="desc">/);
});

test('escapes snapshot text', () => {
  const html = renderDeploys({ generatedAt: snapshot.generatedAt, deploys: [{ ...d3, author: '<b>x</b>' }] }, {});
  assert.ok(html.includes('&lt;b&gt;x&lt;/b&gt;'));
  assert.ok(!html.includes('<b>x</b>'));
});
