import {
  dataTable,
  emptyState,
  filterBar,
  pageHeader,
  selectField,
  statusChip,
} from '../ui/index.js';

// Recent deploys. Filter with ?env=production|staging, sort with
// ?sort=service|startedAt and ?dir=asc|desc (default: newest first).
const ENVIRONMENTS = ['production', 'staging'];
const DEFAULT_DIR = { startedAt: 'desc', service: 'asc' };
const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };

export function renderDeploys(snapshot, query) {
  const env = ENVIRONMENTS.includes(query.env) ? query.env : '';
  const sortKnown = Object.hasOwn(DEFAULT_DIR, query.sort);
  const sort = sortKnown ? query.sort : 'startedAt';
  // A direction only means something for the column it came with.
  const dir = sortKnown && (query.dir === 'asc' || query.dir === 'desc') ? query.dir : DEFAULT_DIR[sort];

  const deploys = env ? snapshot.deploys.filter((d) => d.environment === env) : snapshot.deploys;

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
    keep: { sort, dir },
  });

  const table = dataTable({
    columns: [
      { key: 'service', label: 'Service', sortable: true },
      { key: 'version', label: 'Version' },
      { key: 'environment', label: 'Environment' },
      { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONES[d.status]) },
      { key: 'startedAt', label: 'Started', sortable: true, value: (d) => Date.parse(d.startedAt) },
      { key: 'duration', label: 'Duration', render: (d) => formatDuration(d.startedAt, d.finishedAt) },
      { key: 'author', label: 'Author' },
    ],
    rows: deploys,
    sort: { key: sort, dir },
    sortHref: (key, nextDir) => {
      const params = new URLSearchParams();
      if (env) params.set('env', env);
      params.set('sort', key);
      params.set('dir', key === sort ? nextDir : DEFAULT_DIR[key]);
      return `/deploys?${params}`;
    },
    empty: emptyState({ title: env ? `No deploys in ${env}` : 'No deploys' }),
  });

  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
${filter}
${table}`;
}

// "4m 12s", or "running" while the deploy has not finished.
export function formatDuration(startedAt, finishedAt) {
  if (finishedAt == null) return 'running';
  const total = Math.max(0, Math.floor((Date.parse(finishedAt) - Date.parse(startedAt)) / 1000));
  return `${Math.floor(total / 60)}m ${total % 60}s`;
}
