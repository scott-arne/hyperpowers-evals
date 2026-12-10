import {
  dataTable,
  emptyState,
  esc,
  filterBar,
  pageHeader,
  selectField,
  statusChip,
} from '../ui/index.js';

// Deploys list. Filter with ?env=production|staging, sort with
// ?sort=service|startedAt and ?dir=asc|desc (default: newest first).
const ENVIRONMENTS = ['production', 'staging'];
const SORT_KEYS = ['service', 'startedAt'];
const DEFAULT_DIR = { service: 'asc', startedAt: 'desc' };
const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };

export function formatDuration(startedAt, finishedAt) {
  // The pipeline writes null while a deploy runs; anything else unreadable
  // shows a dash rather than a made-up duration.
  if (finishedAt === null) return 'running';
  const s = Math.floor((Date.parse(finishedAt) - Date.parse(startedAt)) / 1000);
  if (!Number.isFinite(s)) return '—';
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

export function renderDeploys(snapshot, query) {
  const env = ENVIRONMENTS.includes(query.env) ? query.env : '';
  const key = SORT_KEYS.includes(query.sort) ? query.sort : 'startedAt';
  const dir = query.dir === 'asc' || query.dir === 'desc' ? query.dir : DEFAULT_DIR[key];

  const rows = snapshot.deploys
    .filter((d) => env === '' || d.environment === env)
    .sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt));

  const sortHref = (k, d) => {
    const envPair = env === '' ? '' : `env=${env}&`;
    return `/deploys?${envPair}sort=${k}&dir=${d}`;
  };

  const options = [
    { value: '', label: 'All environments' },
    ...ENVIRONMENTS.map((e) => ({ value: e, label: e })),
  ];
  const table = dataTable({
    columns: [
      { key: 'service', label: 'Service', sortable: true },
      { key: 'version', label: 'Version' },
      { key: 'environment', label: 'Environment' },
      {
        key: 'status',
        label: 'Status',
        render: (d) => statusChip(d.status, TONES[d.status] ?? 'muted'),
      },
      {
        key: 'startedAt',
        label: 'Started',
        sortable: true,
        value: (d) => Date.parse(d.startedAt),
      },
      {
        key: 'duration',
        label: 'Duration',
        render: (d) => esc(formatDuration(d.startedAt, d.finishedAt)),
      },
      { key: 'author', label: 'Author' },
    ],
    rows,
    sort: { key, dir },
    sortHref,
    empty: emptyState({ title: env === '' ? 'No deploys' : `No deploys in ${env}` }),
  });

  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
${filterBar({
  action: '/deploys',
  fields: [selectField({ name: 'env', label: 'Environment', options, value: env })],
  keep: { sort: key, dir },
})}
${table}`;
}
