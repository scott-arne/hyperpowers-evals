import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';

const snapshot = {
  generatedAt: '2026-10-01T09:30:00Z',
  deploys: [
    { id: 'd-3', service: 'search', version: '1.23.0-rc.1', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' },
    { id: 'd-2', service: 'api-gateway', version: '3.14.2', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z', author: 'marco' },
    { id: 'd-1', service: 'billing', version: '2.9.0', environment: 'production', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:49:12Z', author: 'sam' },
    { id: 'd-0', service: 'notifications', version: '0.9.4', environment: 'staging', status: 'succeeded', startedAt: '2026-09-30T16:05:00Z', finishedAt: '2026-09-30T16:05:45Z', author: 'dana' },
  ],
};
const pos = (html, text) => html.indexOf(`<td>${text}</td>`);

test('renders the header with the snapshot time', () => {
  assert.match(
    renderDeploys(snapshot, {}),
    /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/,
  );
});

test('renders the columns in order', () => {
  const html = renderDeploys(snapshot, {});
  const labels = ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author'];
  const at = labels.map((l) => html.indexOf(l, html.indexOf('<thead>')));
  for (let i = 0; i < at.length; i++) assert.ok(at[i] >= 0, labels[i]);
  for (let i = 1; i < at.length; i++) assert.ok(at[i - 1] < at[i], labels[i]);
});

test('lists newest first by default', () => {
  const html = renderDeploys(snapshot, {});
  assert.ok(pos(html, 'search') < pos(html, 'api-gateway'));
  assert.ok(pos(html, 'api-gateway') < pos(html, 'billing'));
  assert.ok(pos(html, 'billing') < pos(html, 'notifications'));
  assert.match(
    html,
    /<th aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼<\/a><\/th>/,
  );
});

test('sorts by started ascending', () => {
  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
  assert.ok(pos(html, 'notifications') < pos(html, 'billing'));
  assert.ok(pos(html, 'billing') < pos(html, 'api-gateway'));
  assert.ok(pos(html, 'api-gateway') < pos(html, 'search'));
});

test('sorts by service both ways', () => {
  const asc = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
  assert.ok(pos(asc, 'api-gateway') < pos(asc, 'billing'));
  assert.ok(pos(asc, 'billing') < pos(asc, 'notifications'));
  assert.ok(pos(asc, 'notifications') < pos(asc, 'search'));
  const desc = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
  assert.ok(pos(desc, 'search') < pos(desc, 'notifications'));
  assert.ok(pos(desc, 'notifications') < pos(desc, 'billing'));
  assert.ok(pos(desc, 'billing') < pos(desc, 'api-gateway'));
});

test('sort links keep the environment filter', () => {
  const html = renderDeploys(snapshot, { env: 'staging', sort: 'service', dir: 'asc' });
  assert.match(html, /href="\/deploys\?env=staging&amp;sort=service&amp;dir=desc"/);
  assert.match(html, /href="\/deploys\?env=staging&amp;sort=startedAt&amp;dir=desc"/);
});

test('started header opens newest first from another sort', () => {
  const fromService = renderDeploys(snapshot, { env: 'staging', sort: 'service', dir: 'asc' });
  assert.ok(fromService.includes('href="/deploys?env=staging&amp;sort=startedAt&amp;dir=desc"'));
  const fromAsc = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
  assert.ok(fromAsc.includes('href="/deploys?sort=startedAt&amp;dir=desc"'));
  assert.ok(fromAsc.includes('href="/deploys?sort=service&amp;dir=asc"'));
});

test('filter form carries sort and dir', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
  assert.match(
    html,
    /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="desc">/,
  );
  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
});

test('filters by environment', () => {
  const html = renderDeploys(snapshot, { env: 'production' });
  assert.match(html, /<option value="production" selected>production<\/option>/);
  assert.ok(html.includes('<td>api-gateway</td>'));
  assert.ok(html.includes('<td>billing</td>'));
  assert.ok(!html.includes('<td>search</td>'));
});

test('defaults to all environments', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<option value="" selected>All environments<\/option>/);
  for (const s of ['search', 'api-gateway', 'billing', 'notifications']) {
    assert.ok(html.includes(`<td>${s}</td>`), s);
  }
});

test('colors each status', () => {
  const html = renderDeploys(snapshot, {});
  assert.ok(html.includes('ui-chip--info">in-progress<'));
  assert.ok(html.includes('ui-chip--warn">rolled-back<'));
  assert.ok(html.includes('ui-chip--bad">failed<'));
  assert.ok(html.includes('ui-chip--ok">succeeded<'));
});

test('formats durations', () => {
  assert.equal(formatDuration(snapshot.deploys[2]), '4m 12s');
  assert.equal(formatDuration(snapshot.deploys[1]), '21m 40s');
  assert.equal(formatDuration(snapshot.deploys[3]), '0m 45s');
  assert.equal(formatDuration(snapshot.deploys[0]), 'running');
  assert.equal(
    formatDuration({ status: 'succeeded', startedAt: '2026-10-01T08:00:00Z', finishedAt: '2026-10-01T09:12:05Z' }),
    '72m 5s',
  );
});

test('duration shows a dash when a finished deploy has no finishedAt', () => {
  assert.equal(
    formatDuration({ status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: null }),
    '—',
  );
});

test('duration shows a dash when finishedAt is before startedAt', () => {
  assert.equal(
    formatDuration({ status: 'failed', startedAt: '2026-10-01T09:00:00Z', finishedAt: '2026-10-01T08:58:30Z' }),
    '—',
  );
  assert.equal(
    formatDuration({ status: 'failed', startedAt: '2026-10-01T09:00:00Z', finishedAt: '2026-10-01T09:00:00Z' }),
    '0m 0s',
  );
});

test('says which environment has no deploys', () => {
  const production = { ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') };
  const html = renderDeploys(production, { env: 'staging' });
  assert.match(html, /No deploys in staging/);
  assert.doesNotMatch(html, /<table/);
});

test('says no deploys when the snapshot is empty', () => {
  assert.match(
    renderDeploys({ ...snapshot, deploys: [] }, {}),
    /<p class="ui-empty__title">No deploys<\/p>/,
  );
});

test('falls back to defaults for unknown query values', () => {
  assert.equal(
    renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' }),
    renderDeploys(snapshot, {}),
  );
  assert.equal(
    renderDeploys(snapshot, { sort: 'service', dir: 'sideways' }),
    renderDeploys(snapshot, { sort: 'service', dir: 'asc' }),
  );
});

test('escapes service and author', () => {
  const evil = { ...snapshot, deploys: [{ ...snapshot.deploys[1], service: '<b>x</b>', author: 'a&b' }] };
  const html = renderDeploys(evil, {});
  assert.ok(html.includes('&lt;b&gt;x&lt;/b&gt;'));
  assert.ok(html.includes('a&amp;b'));
  assert.ok(!html.includes('<b>x</b>'));
});
