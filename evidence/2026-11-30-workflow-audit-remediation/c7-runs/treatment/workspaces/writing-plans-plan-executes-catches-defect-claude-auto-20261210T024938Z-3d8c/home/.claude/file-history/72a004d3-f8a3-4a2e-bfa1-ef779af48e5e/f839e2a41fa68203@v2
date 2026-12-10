import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';

function deploy(id, service, environment, status, version, startedAt, finishedAt, author) {
  return { id, service, version, environment, status, startedAt, finishedAt, author };
}

const deploys = [
  deploy('d-3', 'search', 'staging', 'in-progress', 'v3', '2026-10-01T09:05:00Z', null, 'priya'),
  deploy('d-2', 'notifications', 'production', 'succeeded', 'v2', '2026-10-01T08:50:00Z', '2026-10-01T08:54:12Z', 'marco'),
  deploy('d-1', 'notifications', 'production', 'rolled-back', 'v1', '2026-10-01T08:10:00Z', '2026-10-01T08:31:40Z', 'marco'),
  deploy('d-0', 'billing', 'staging', 'failed', 'v0', '2026-10-01T06:45:00Z', '2026-10-01T06:47:30Z', 'sam'),
];
const snapshot = { generatedAt: '2026-10-01T09:30:00Z', deploys };

function order(html, ...versions) {
  const at = versions.map((v) => html.indexOf(`<td>${v}</td>`));
  assert.ok(at.every((i) => i >= 0), `all versions present: ${at}`);
  for (let i = 1; i < at.length; i++) assert.ok(at[i - 1] < at[i], `${versions} in order: ${at}`);
}

test('shows the header, snapshot time and columns', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<h1>Deploys<\/h1>/);
  assert.match(html, /Snapshot 2026-10-01T09:30:00Z/);
  assert.match(
    html,
    /<thead>.*Service.*Version.*Environment.*Status.*Started.*Duration.*Author.*<\/thead>/,
  );
});

test('lists newest first by default', () => {
  const html = renderDeploys(snapshot, {});
  order(html, 'v3', 'v2', 'v1', 'v0');
  assert.match(html, /<th aria-sort="descending"><a [^>]*>Started/);
});

test('sorts by service both ways', () => {
  order(renderDeploys(snapshot, { sort: 'service', dir: 'asc' }), 'v0', 'v2', 'v1', 'v3');
  order(renderDeploys(snapshot, { sort: 'service', dir: 'desc' }), 'v3', 'v2', 'v1', 'v0');
});

test('sorts by started both ways', () => {
  order(renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' }), 'v0', 'v1', 'v2', 'v3');
  order(renderDeploys(snapshot, { sort: 'startedAt', dir: 'desc' }), 'v3', 'v2', 'v1', 'v0');
});

test('filters by environment', () => {
  const html = renderDeploys(snapshot, { env: 'staging' });
  assert.ok(html.includes('<td>v3</td>') && html.includes('<td>v0</td>'));
  assert.ok(!html.includes('<td>v2</td>'));
  assert.match(html, /<option value="staging" selected>staging<\/option>/);
});

test('sort links keep the filter', () => {
  assert.match(
    renderDeploys(snapshot, { env: 'staging' }),
    /href="\/deploys\?env=staging&amp;sort=service&amp;dir=asc"/,
  );
  assert.match(renderDeploys(snapshot, {}), /href="\/deploys\?sort=service&amp;dir=asc"/);
});

test('the filter keeps the sort', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
  assert.match(html, /<input type="hidden" name="sort" value="service">/);
  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
});

test('colors each status', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /ui-chip--info">in-progress</);
  assert.match(html, /ui-chip--ok">succeeded</);
  assert.match(html, /ui-chip--warn">rolled-back</);
  assert.match(html, /ui-chip--bad">failed</);
});

test('unknown status gets a muted chip', () => {
  const paused = deploy('d-9', 'api', 'production', 'paused', 'v9', '2026-10-01T09:10:00Z', null, 'sam');
  const html = renderDeploys({ ...snapshot, deploys: [paused] }, {});
  assert.match(html, /ui-chip--muted">paused</);
});

test('formats durations', () => {
  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:54:12Z'), '4m 12s');
  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:50:45Z'), '0m 45s');
  assert.equal(formatDuration('2026-10-01T08:00:00Z', '2026-10-01T09:15:00Z'), '75m 0s');
  assert.equal(formatDuration('2026-10-01T08:50:00Z', null), 'running');
  assert.match(renderDeploys(snapshot, {}), /<td>running<\/td>/);
});

test('shows a dash when finishedAt is missing or unreadable', () => {
  assert.equal(formatDuration('2026-10-01T08:50:00Z', undefined), '—');
  assert.equal(formatDuration('2026-10-01T08:50:00Z', 'soon'), '—');
  const { finishedAt, ...noFinish } = { ...snapshot.deploys[1], status: 'succeeded' };
  const html = renderDeploys({ ...snapshot, deploys: [noFinish] }, {});
  assert.match(html, /<td>—<\/td>/);
  assert.doesNotMatch(html, /running|NaN/);
});

test('says when no deploys match', () => {
  const production = { ...snapshot, deploys: deploys.filter((d) => d.environment === 'production') };
  const html = renderDeploys(production, { env: 'staging' });
  assert.match(html, /No deploys in staging/);
  assert.doesNotMatch(html, /<table/);
  assert.match(renderDeploys({ ...snapshot, deploys: [] }, {}), /No deploys</);
});

test('falls back for unknown query values', () => {
  const base = renderDeploys(snapshot, {});
  assert.equal(renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'up' }), base);
  assert.equal(
    renderDeploys(snapshot, { sort: 'service', dir: 'up' }),
    renderDeploys(snapshot, { sort: 'service', dir: 'asc' }),
  );
  assert.equal(renderDeploys(snapshot, { sort: 'startedAt', dir: 'up' }), base);
});

test('escapes deploy fields', () => {
  const bad = deploy('d-8', 'api', 'production', 'succeeded', 'v8', '2026-10-01T09:10:00Z', null, '<b>x</b>');
  const html = renderDeploys({ ...snapshot, deploys: [bad] }, {});
  assert.ok(html.includes('&lt;b&gt;x&lt;/b&gt;'));
  assert.ok(!html.includes('<b>x</b>'));
});
