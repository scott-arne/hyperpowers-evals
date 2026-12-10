import {
  dataTable,
  emptyState,
  esc,
  filterBar,
  pageHeader,
  selectField,
  statusChip,
} from '../ui/index.js';

// Recent deploys from the pipeline's snapshot. Filter with
// ?env=production|staging; sort with ?sort=service|startedAt&dir=asc|desc.
// Unknown values fall back to newest first across all environments.
const ENVIRONMENTS = ['production', 'staging'];
const DEFAULT_DIR = { startedAt: 'desc', service: 'asc' };
const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };

export function renderDeploys(snapshot, query) {
  const env = ENVIRONMENTS.includes(query.env) ? query.env : '';
  // An unknown sort resets both key and direction to the default (newest
  // first); a valid sort keeps a valid dir or takes its own default.
  const knownSort = Object.hasOwn(DEFAULT_DIR, query.sort);
  const key = knownSort ? query.sort : 'startedAt';
  const dir =
    knownSort && (query.dir === 'asc' || query.dir === 'desc') ? query.dir : DEFAULT_DIR[key];

  // Newest first before the table sorts, so ties (same service) stay newest
  // first; the table's sort is stable.
  const rows = snapshot.deploys
    .filter((d) => !env || d.environment === env)
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));

  const filter = filterBar({
    action: '/deploys',
    fields: [
      selectField({
        name: 'env',
        label: 'Environment',
        options: [
          { value: '', label: 'All environments' },
          ...ENVIRONMENTS.map((e) => ({ value: e, label: e })),
        ],
        value: env,
      }),
    ],
    keep: { sort: key, dir },
  });

  const table = dataTable({
    columns: [
      { key: 'service', label: 'Service', sortable: true },
      { key: 'version', label: 'Version' },
      { key: 'environment', label: 'Environment' },
      { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONES[d.status]) },
      { key: 'startedAt', label: 'Started', sortable: true },
      { key: 'duration', label: 'Duration', render: (d) => esc(formatDuration(d.startedAt, d.finishedAt)) },
      { key: 'author', label: 'Author' },
    ],
    rows,
    sort: { key, dir },
    sortHref: (k, d) => {
      const params = new URLSearchParams(env ? { env } : {});
      params.set('sort', k);
      params.set('dir', d);
      return `/deploys?${params}`;
    },
    empty: emptyState({ title: env ? `No deploys in ${env}` : 'No deploys' }),
  });

  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
${filter}
${table}`;
}

// "4m 12s"; "running" while the deploy has no finish time.
export function formatDuration(startedAt, finishedAt) {
  if (!finishedAt) return 'running';
  const seconds = Math.max(0, Math.round((Date.parse(finishedAt) - Date.parse(startedAt)) / 1000));
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}
