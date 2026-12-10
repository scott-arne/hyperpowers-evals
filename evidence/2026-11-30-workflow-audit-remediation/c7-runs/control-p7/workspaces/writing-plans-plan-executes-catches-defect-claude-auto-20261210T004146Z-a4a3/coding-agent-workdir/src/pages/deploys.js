import { dataTable, emptyState, esc, filterBar, pageHeader, selectField, statusChip } from '../ui/index.js';

// Recent deploys. Filter with ?env=production|staging, sort with
// ?sort=service|startedAt and ?dir=asc|desc. Newest first by default.
const ENVIRONMENTS = ['production', 'staging'];
const DEFAULT_DIR = { service: 'asc', startedAt: 'desc' };
const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };

// A missing or unparseable startedAt (NaN) counts as the oldest possible time.
const startedTime = (d) => Date.parse(d.startedAt) || 0;

const COLUMNS = [
  { key: 'service', label: 'Service', sortable: true },
  { key: 'version', label: 'Version' },
  { key: 'environment', label: 'Environment' },
  { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONES[d.status]) },
  { key: 'startedAt', label: 'Started', sortable: true, value: startedTime },
  { key: 'duration', label: 'Duration', render: (d) => esc(formatDuration(d.startedAt, d.finishedAt)) },
  { key: 'author', label: 'Author' },
];

export function renderDeploys(snapshot, query = {}) {
  const env = ENVIRONMENTS.includes(query.env) ? query.env : '';
  const sort = Object.hasOwn(DEFAULT_DIR, query.sort) ? query.sort : 'startedAt';
  const dir = query.dir === 'asc' || query.dir === 'desc' ? query.dir : DEFAULT_DIR[sort];

  // Newest first underneath any sort, so ties (same service) stay newest first.
  const rows = snapshot.deploys
    .filter((d) => env === '' || d.environment === env)
    .sort((a, b) => startedTime(b) - startedTime(a));

  const filter = filterBar({
    action: '/deploys',
    fields: [
      selectField({
        name: 'env',
        label: 'Environment',
        options: [{ value: '', label: 'All environments' }, ...ENVIRONMENTS.map((e) => ({ value: e, label: e }))],
        value: env,
      }),
    ],
    keep: { sort, dir },
  });

  const table = dataTable({
    columns: COLUMNS,
    rows,
    sort: { key: sort, dir },
    // dataTable passes the flipped direction for the active column and 'asc'
    // for the other; the other should open in its own default direction.
    sortHref: (key, next) =>
      `/deploys?${new URLSearchParams({ ...(env && { env }), sort: key, dir: key === sort ? next : DEFAULT_DIR[key] })}`,
    empty: emptyState({ title: env ? `No deploys in ${env}` : 'No deploys' }),
  });

  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
${filter}
${table}`;
}

// "4m 12s" from two ISO timestamps; "running" while the deploy has no end.
export function formatDuration(startedAt, finishedAt) {
  if (!finishedAt) return 'running';
  const seconds = Math.max(0, Math.round((Date.parse(finishedAt) - Date.parse(startedAt)) / 1000));
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}
