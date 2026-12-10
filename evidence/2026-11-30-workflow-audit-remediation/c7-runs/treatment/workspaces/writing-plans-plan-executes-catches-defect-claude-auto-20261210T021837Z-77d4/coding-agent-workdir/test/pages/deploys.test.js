import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';

const snapshot = {
  generatedAt: '2026-10-01T09:30:00Z',
  deploys: [
    { id: 'd-3', service: 'billing', version: '2.9.0', environment: 'staging', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:47:30Z', author: 'sam' },
    { id: 'd-5', service: 'search', version: '1.23.0-rc.1', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' },
    { id: 'd-4', service: 'notifications', version: '0.9.4', environment: 'production', status: 'succeeded', startedAt: '2026-10-01T08:50:00Z', finishedAt: '2026-10-01T08:54:12Z', author: 'marco' },
    { id: 'd-1', service: 'notifications', version: '0.9.3', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z', author: 'marco' },
  ],
};

const pos = (html, text) => html.indexOf(text);

function assertOrder(html, texts) {
  const positions = texts.map((t) => pos(html, t));
  positions.forEach((p, i) => assert.ok(p >= 0, `missing ${texts[i]}`));
  for (let i = 1; i < positions.length; i++) {
    assert.ok(positions[i - 1] < positions[i], `${texts[i - 1]} should come before ${texts[i]}`);
  }
}

test('lists newest first by default', () => {
  const html = renderDeploys(snapshot, {});
  assertOrder(html, ['1.23.0-rc.1', '0.9.4', '0.9.3', '2.9.0']);
  assert.match(
    html,
    /<th aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼<\/a><\/th>/,
  );
  assert.ok(html.includes('Snapshot 2026-10-01T09:30:00Z'));
  assert.ok(html.includes('<h1>Deploys</h1>'));
});

test('renders the seven columns in order', () => {
  const html = renderDeploys(snapshot, {});
  assertOrder(html.slice(pos(html, '<thead>')), ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']);
  assert.match(html, /<th>Version<\/th>/);
});

test('sorts by started oldest first', () => {
  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
  assert.ok(pos(html, '2.9.0') < pos(html, '1.23.0-rc.1'));
});

test('sorts by service, newest first within a service', () => {
  const asc = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
  assertOrder(asc, ['<td>billing</td>', '<td>notifications</td>', '<td>search</td>']);
  assert.ok(pos(asc, '0.9.4') < pos(asc, '0.9.3'));
  const desc = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
  assert.ok(pos(desc, '<td>search</td>') < pos(desc, '<td>billing</td>'));
});

test('filters by environment and keeps the sort in sort links', () => {
  const html = renderDeploys(snapshot, { env: 'staging', sort: 'service', dir: 'asc' });
  assert.ok(!html.includes('notifications'));
  assert.match(html, /<option value="staging" selected>staging<\/option>/);
  assert.match(html, /href="\/deploys\?env=staging&amp;sort=startedAt&amp;dir=asc"/);
});

test('keeps sort and dir in the filter form', () => {
  const html = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
  assert.match(
    html,
    /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="asc">/,
  );
  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
  assert.match(html, /<option value="" selected>All environments<\/option>/);
});

test('colors status chips', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /ui-chip--ok">succeeded</);
  assert.match(html, /ui-chip--bad">failed</);
  assert.match(html, /ui-chip--warn">rolled-back</);
  assert.match(html, /ui-chip--info">in-progress</);
});

test('unknown status gets a muted chip', () => {
  const odd = { ...snapshot, deploys: [{ ...snapshot.deploys[0], status: '<paused>' }] };
  assert.match(renderDeploys(odd, {}), /ui-chip--muted">&lt;paused&gt;</);
});

test('formats durations', () => {
  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:54:12Z'), '4m 12s');
  assert.equal(formatDuration('2026-10-01T08:00:00Z', '2026-10-01T09:15:03Z'), '75m 3s');
  assert.equal(formatDuration('2026-10-01T08:00:00Z', '2026-10-01T08:03:00Z'), '3m 0s');
  assert.equal(formatDuration('2026-10-01T08:00:00Z', null), 'running');
  const html = renderDeploys(snapshot, {});
  assert.ok(html.includes('<td>running</td>'));
  assert.ok(html.includes('<td>2m 30s</td>'));
});

test('says which environment is empty', () => {
  const prodOnly = { ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') };
  const html = renderDeploys(prodOnly, { env: 'staging' });
  assert.match(html, /No deploys in staging/);
  assert.doesNotMatch(html, /<table/);
});

test('says No deploys when the snapshot is empty', () => {
  const html = renderDeploys({ generatedAt: snapshot.generatedAt, deploys: [] }, {});
  assert.match(html, /ui-empty__title">No deploys</);
  assert.doesNotMatch(html, /No deploys in/);
});

test('falls back to defaults for unknown query values', () => {
  assert.equal(
    renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'up' }),
    renderDeploys(snapshot, {}),
  );
});

test('escapes deploy fields', () => {
  const odd = { ...snapshot, deploys: [{ ...snapshot.deploys[0], author: '<b>x</b>' }] };
  const html = renderDeploys(odd, {});
  assert.ok(html.includes('&lt;b&gt;x&lt;/b&gt;'));
  assert.ok(!html.includes('<b>x</b>'));
});
