// Deploys list. Filter with ?env=production|staging, sort with
// ?sort=service|startedAt and ?dir=asc|desc (default: newest first).
import {
  dataTable,
  emptyState,
  esc,
  filterBar,
  pageHeader,
  selectField,
  statusChip,
} from '../ui/index.js';

const ENVIRONMENTS = ['production', 'staging'];
const DEFAULT_DIR = { startedAt: 'desc', service: 'asc' };
const TONES = {
  succeeded: 'ok',
  failed: 'bad',
  'rolled-back': 'warn',
  'in-progress': 'info',
};

export function renderDeploys(snapshot, query) {
  const env = ENVIRONMENTS.includes(query.env) ? query.env : 'all';
  const sort = query.sort === 'service' ? 'service' : 'startedAt';
  const dir = query.dir === 'asc' || query.dir === 'desc' ? query.dir : DEFAULT_DIR[sort];

  const rows =
    env === 'all' ? snapshot.deploys : snapshot.deploys.filter((d) => d.environment === env);

  const options = [
    { value: '', label: 'All environments' },
    ...ENVIRONMENTS.map((e) => ({ value: e, label: e })),
  ];
  const filter = filterBar({
    action: '/deploys',
    fields: [
      selectField({
        name: 'env',
        label: 'Environment',
        options,
        value: env === 'all' ? '' : env,
      }),
    ],
    keep: { sort, dir },
  });

  const sortHref = (key, nextDir) => {
    const params = new URLSearchParams();
    if (env !== 'all') params.set('env', env);
    params.set('sort', key);
    // dataTable passes 'asc' for an inactive column; Started opens newest first.
    params.set('dir', key === 'startedAt' && sort !== 'startedAt' ? 'desc' : nextDir);
    return `/deploys?${params}`;
  };

  const table = dataTable({
    columns: [
      { key: 'service', label: 'Service', sortable: true },
      { key: 'version', label: 'Version' },
      { key: 'environment', label: 'Environment' },
      {
        key: 'status',
        label: 'Status',
        render: (row) => statusChip(row.status, TONES[row.status]),
      },
      { key: 'startedAt', label: 'Started', sortable: true },
      { key: 'duration', label: 'Duration', render: (row) => esc(formatDuration(row)) },
      { key: 'author', label: 'Author' },
    ],
    rows,
    sort: { key: sort, dir },
    sortHref,
    empty: emptyState({ title: env === 'all' ? 'No deploys' : `No deploys in ${env}` }),
  });

  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
${filter}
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
