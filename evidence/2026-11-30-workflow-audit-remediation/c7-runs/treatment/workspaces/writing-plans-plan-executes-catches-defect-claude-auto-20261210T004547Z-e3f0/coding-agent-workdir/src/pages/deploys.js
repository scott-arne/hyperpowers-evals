// Deploys list. Filter with ?env=production|staging, sort with
// ?sort=service|startedAt and ?dir=asc|desc (startedAt defaults to newest first).
import { dataTable, emptyState, filterBar, pageHeader, selectField, statusChip } from '../ui/index.js';

const ENVIRONMENTS = ['production', 'staging'];
const DEFAULT_DIR = { service: 'asc', startedAt: 'desc' };
const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };

export function renderDeploys(snapshot, query) {
  const env = ENVIRONMENTS.includes(query.env) ? query.env : 'all';
  const validSort = Object.hasOwn(DEFAULT_DIR, query.sort);
  const sort = validSort ? query.sort : 'startedAt';
  // An unknown sort resets the direction too, so a stray dir cannot flip the default.
  const dir =
    validSort && (query.dir === 'asc' || query.dir === 'desc') ? query.dir : DEFAULT_DIR[sort];

  const deploys =
    env === 'all' ? snapshot.deploys : snapshot.deploys.filter((d) => d.environment === env);

  const options = [
    { value: 'all', label: 'All environments' },
    ...ENVIRONMENTS.map((e) => ({ value: e, label: e })),
  ];
  const sortHref = (key, d) => `/deploys?${env === 'all' ? '' : `env=${env}&`}sort=${key}&dir=${d}`;

  const table = dataTable({
    columns: [
      { key: 'service', label: 'Service', sortable: true },
      { key: 'version', label: 'Version' },
      { key: 'environment', label: 'Environment' },
      { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONES[d.status]) },
      { key: 'startedAt', label: 'Started', sortable: true },
      { key: 'duration', label: 'Duration', render: formatDuration },
      { key: 'author', label: 'Author' },
    ],
    rows: deploys,
    sort: { key: sort, dir },
    sortHref,
    empty: emptyState({ title: env === 'all' ? 'No deploys' : `No deploys in ${env}` }),
  });

  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
${filterBar({
  action: '/deploys',
  fields: [selectField({ name: 'env', label: 'Environment', options, value: env })],
  keep: { sort, dir },
})}
${table}`;
}

export function formatDuration(deploy) {
  if (deploy.status === 'in-progress') return 'running';
  const start = Date.parse(deploy.startedAt);
  const end = Date.parse(deploy.finishedAt);
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return '—';
  const s = Math.floor((end - start) / 1000);
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}
