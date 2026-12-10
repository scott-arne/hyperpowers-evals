import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';

const deploy = (o) => ({
  version: '1.0.0',
  author: 'sam',
  finishedAt: '2026-10-01T00:00:00Z',
  status: 'succeeded',
  ...o,
});

const snapshot = {
  generatedAt: '2026-10-01T09:30:00Z',
  deploys: [
    deploy({ id: 'd3', service: 'search', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null }),
    deploy({ id: 'd2', service: 'api', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z' }),
    deploy({ id: 'd1', service: 'billing', environment: 'production', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:49:12Z' }),
  ],
};

const order = (html, ...names) => names.map((n) => html.indexOf(`<td>${n}</td>`));
const ascending = (xs) => xs.every((x, i) => x >= 0 && (i === 0 || xs[i - 1] < x));

test('shows the header with the snapshot time', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<h1>Deploys<\/h1>/);
  assert.match(html, /Snapshot 2026-10-01T09:30:00Z/);
});

test('renders the columns in order', () => {
  const html = renderDeploys(snapshot, {});
  const head = html.match(/<thead>.*<\/thead>/s)[0];
  const labels = ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author'];
  assert.ok(ascending(labels.map((l) => head.indexOf(l))));
});

test('lists newest first by default', () => {
  const html = renderDeploys(snapshot, {});
  assert.ok(ascending(order(html, 'search', 'api', 'billing')));
  assert.match(html, /aria-sort="descending"><a href="[^"]*">Started ▼/);
});

test('sorts by service both ways and keeps the filter in sort links', () => {
  const asc = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
  assert.ok(ascending(order(asc, 'api', 'billing', 'search')));
  const desc = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
  assert.ok(ascending(order(desc, 'search', 'billing', 'api')));
  const filtered = renderDeploys(snapshot, { env: 'production', sort: 'service', dir: 'asc' });
  assert.match(filtered, /href="\/deploys\?env=production&amp;sort=service&amp;dir=desc"/);
  assert.match(filtered, /href="\/deploys\?env=production&amp;sort=startedAt&amp;dir=asc"/);
});

test('sorts by started both ways', () => {
  const asc = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
  assert.ok(ascending(order(asc, 'billing', 'api', 'search')));
  const desc = renderDeploys(snapshot, { sort: 'startedAt', dir: 'desc' });
  assert.ok(ascending(order(desc, 'search', 'api', 'billing')));
});

test('sorts started by instant, not by timestamp text', () => {
  const mixed = {
    generatedAt: '2026-10-01T10:00:00Z',
    deploys: [
      deploy({ id: 'a', service: 'whole', environment: 'production', startedAt: '2026-10-01T09:00:00Z' }),
      deploy({ id: 'b', service: 'fraction', environment: 'production', startedAt: '2026-10-01T09:00:00.500Z' }),
      deploy({ id: 'c', service: 'offset', environment: 'production', startedAt: '2026-10-01T09:30:00+02:00' }),
      deploy({ id: 'd', service: 'plain', environment: 'production', startedAt: '2026-10-01T08:00:00Z' }),
    ],
  };
  // instants: offset 07:30Z < plain 08:00Z < whole 09:00:00Z < fraction 09:00:00.5Z
  const asc = renderDeploys(mixed, { sort: 'startedAt', dir: 'asc' });
  assert.ok(ascending(order(asc, 'offset', 'plain', 'whole', 'fraction')));
  const desc = renderDeploys(mixed, { sort: 'startedAt', dir: 'desc' });
  assert.ok(ascending(order(desc, 'fraction', 'whole', 'plain', 'offset')));
  assert.ok(ascending(order(renderDeploys(mixed, {}), 'fraction', 'whole', 'plain', 'offset')));
  assert.match(desc, /2026-10-01T09:30:00\+02:00/);
});

test('breaks service ties newest first even when the snapshot is oldest first', () => {
  const snap = {
    generatedAt: '2026-10-01T10:00:00Z',
    deploys: [
      deploy({ id: 'a1', service: 'api', version: '1.0.1', environment: 'production', startedAt: '2026-10-01T01:00:00Z' }),
      deploy({ id: 'b1', service: 'billing', version: '3.0.0', environment: 'production', startedAt: '2026-10-01T02:00:00Z' }),
      deploy({ id: 'a2', service: 'api', version: '1.0.2', environment: 'production', startedAt: '2026-10-01T03:00:00Z' }),
    ],
  };
  for (const dir of ['asc', 'desc']) {
    const html = renderDeploys(snap, { sort: 'service', dir });
    const [newer, older] = [html.indexOf('<td>1.0.2</td>'), html.indexOf('<td>1.0.1</td>')];
    assert.ok(newer >= 0 && newer < older, `dir=${dir}`);
  }
});

test('filters by environment and keeps the sort in the filter form', () => {
  const html = renderDeploys(snapshot, { env: 'production', sort: 'service', dir: 'asc' });
  assert.match(html, /<option value="production" selected>production<\/option>/);
  assert.doesNotMatch(html, /<td>search<\/td>/);
  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
  assert.match(html, /<input type="hidden" name="sort" value="service">/);
  assert.match(html, /<input type="hidden" name="dir" value="asc">/);
});

test('offers All environments, production and staging, All by default', () => {
  const html = renderDeploys(snapshot, {});
  assert.match(html, /<option value="" selected>All environments<\/option>/);
  assert.match(html, /<option value="staging">staging<\/option>/);
});

test('colors each status', () => {
  const html = renderDeploys(
    { ...snapshot, deploys: [...snapshot.deploys, deploy({ id: 'd0', service: 'x', environment: 'staging', startedAt: '2026-09-30T00:00:00Z', finishedAt: '2026-09-30T00:01:00Z' })] },
    {},
  );
  assert.match(html, /ui-chip--ok">succeeded</);
  assert.match(html, /ui-chip--bad">failed</);
  assert.match(html, /ui-chip--warn">rolled-back</);
  assert.match(html, /ui-chip--info">in-progress</);
});

test('formats duration as minutes and seconds, running while in progress', () => {
  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:54:12Z'), '4m 12s');
  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:50:45Z'), '0m 45s');
  assert.equal(formatDuration('2026-10-01T08:10:00Z', '2026-10-01T09:31:40Z'), '81m 40s');
  assert.equal(formatDuration('2026-10-01T09:05:00Z', null), 'running');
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
  assert.ok(ascending(order(html, 'search', 'api', 'billing')));
  assert.doesNotMatch(html, /name="sort" value="author"/);
  assert.match(renderDeploys(snapshot, { sort: 'toString' }), /name="sort" value="startedAt"/);
  const unknownDir = renderDeploys(snapshot, { sort: 'service', dir: 'up' });
  assert.ok(ascending(order(unknownDir, 'api', 'billing', 'search')));
});

test('escapes snapshot text', () => {
  const html = renderDeploys({ ...snapshot, deploys: [deploy({ id: 'x', service: '<b>', environment: 'staging', startedAt: '2026-10-01T00:00:00Z' })] }, {});
  assert.match(html, /<td>&lt;b&gt;<\/td>/);
});
