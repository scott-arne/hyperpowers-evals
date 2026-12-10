// Deploys list. Filter with ?env=production|staging, sort with
// ?sort=service|startedAt and ?dir=asc|desc (newest deploy first by default).
import { dataTable, emptyState, esc, filterBar, pageHeader, selectField, statusChip } from '../ui/index.js';

const ENVIRONMENTS = ['production', 'staging'];
const SORTS = { startedAt: 'desc', service: 'asc' };
const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };

export function formatDuration(deploy) {
  if (deploy.status === 'in-progress') return 'running';
  const ms = Date.parse(deploy.finishedAt) - Date.parse(deploy.startedAt);
  if (Number.isNaN(ms) || ms < 0) return 'unknown';
  const total = Math.floor(ms / 1000);
  return `${Math.floor(total / 60)}m ${total % 60}s`;
}

export function renderDeploys(snapshot, query) {
  const env = ENVIRONMENTS.includes(query.env) ? query.env : 'all';
  const sort = Object.hasOwn(SORTS, query.sort) ? query.sort : 'startedAt';
  const dir = query.dir === 'asc' || query.dir === 'desc' ? query.dir : SORTS[sort];

  let deploys = snapshot.deploys ?? [];
  if (env !== 'all') deploys = deploys.filter((d) => d.environment === env);
  // Newest first, so rows the table sort considers equal keep that order.
  deploys = [...deploys].sort((a, b) => b.startedAt.localeCompare(a.startedAt));

  const sortHref = (key, toggledDir) => {
    // Only the active column toggles; any other column starts in its default direction.
    const nextDir = key === sort ? toggledDir : SORTS[key];
    const params = new URLSearchParams();
    if (env !== 'all') params.set('env', env);
    params.set('sort', key);
    params.set('dir', nextDir);
    return `/deploys?${params}`;
  };

  const filters = filterBar({
    action: '/deploys',
    fields: [
      selectField({
        name: 'env',
        label: 'Environment',
        options: [{ value: '', label: 'All environments' }, ...ENVIRONMENTS.map((e) => ({ value: e, label: e }))],
        value: env === 'all' ? '' : env,
      }),
    ],
    keep: { sort, dir },
  });

  const table = dataTable({
    columns: [
      { key: 'service', label: 'Service', sortable: true },
      { key: 'version', label: 'Version' },
      { key: 'environment', label: 'Environment' },
      { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONES[d.status] ?? 'muted') },
      { key: 'startedAt', label: 'Started', sortable: true },
      { key: 'duration', label: 'Duration', render: (d) => esc(formatDuration(d)) },
      { key: 'author', label: 'Author' },
    ],
    rows: deploys,
    sort: { key: sort, dir },
    sortHref,
    empty: emptyState({ title: env === 'all' ? 'No deploys' : `No deploys in ${env}` }),
  });

  return pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` }) + filters + table;
}
