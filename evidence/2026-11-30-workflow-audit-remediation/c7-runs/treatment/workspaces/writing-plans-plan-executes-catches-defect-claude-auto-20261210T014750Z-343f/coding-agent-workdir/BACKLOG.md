# 2026-12-09: Deploys sort placement for non-string startedAt

On the Deploys page, a deploy whose `startedAt` is present but not a string (a number, say) is sorted by its string form in the newest-first pre-sort (`src/pages/deploys.js`), instead of after all dated rows the way a missing `startedAt` is. It never throws, and the pipeline only writes ISO strings, so this only matters if the snapshot format changes.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), final review of commit 9a5e167 (plan docs/hyperpowers/plans/2026-12-09-deploys-page.md)
