// Deploys list. Filter with ?env=production|staging, sort with
// ?sort=service|startedAt and ?dir=asc|desc (default: newest first).
import { dataTable, emptyState, esc, filterBar, pageHeader, selectField, statusChip } from '../ui/index.js';

const ENVIRONMENTS = ['production', 'staging'];
const DEFAULT_DIR = { startedAt: 'desc', service: 'asc' };
const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };

export function formatDuration(startedAt, finishedAt) {
  if (finishedAt === null) return 'running';
  const ms = Date.parse(finishedAt) - Date.parse(startedAt);
  if (!(ms >= 0)) return '\u2014'; // NaN (unparseable or missing) or negative
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

export function renderDeploys(snapshot, query) {
  const env = ENVIRONMENTS.includes(query.env) ? query.env : '';
  const sortKey = Object.hasOwn(DEFAULT_DIR, query.sort) ? query.sort : 'startedAt';
  // A missing sort is the default sort, so a dir applies to it; an unknown one resets both.
  const validSort = query.sort === undefined || sortKey === query.sort;
  const dir = validSort && (query.dir === 'asc' || query.dir === 'desc') ? query.dir : DEFAULT_DIR[sortKey];

  let deploys = snapshot.deploys;
  if (env) deploys = deploys.filter((d) => d.environment === env);
  deploys = [...deploys].sort((a, b) => String(b.startedAt ?? '').localeCompare(String(a.startedAt ?? '')));

  const columns = [
    { key: 'service', label: 'Service', sortable: true },
    { key: 'version', label: 'Version' },
    { key: 'environment', label: 'Environment' },
    { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONES[d.status]) },
    { key: 'startedAt', label: 'Started', sortable: true },
    {
      key: 'duration',
      label: 'Duration',
      render: (d) => esc(formatDuration(d.startedAt, d.status === 'in-progress' ? null : d.finishedAt)),
    },
    { key: 'author', label: 'Author' },
  ];

  const filters = filterBar({
    action: '/deploys',
    fields: [
      selectField({
        name: 'env',
        label: 'Environment',
        options: [{ value: '', label: 'All environments' }, ...ENVIRONMENTS.map((e) => ({ value: e, label: e }))],
        value: env,
      }),
    ],
    keep: { sort: sortKey, dir },
  });

  const table = dataTable({
    columns,
    rows: deploys,
    sort: { key: sortKey, dir },
    sortHref: (key, nextDir) => `/deploys?${env ? `env=${env}&` : ''}sort=${key}&dir=${nextDir}`,
    empty: emptyState({ title: env ? `No deploys in ${env}` : 'No deploys' }),
  });

  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
${filters}
${table}`;
}
