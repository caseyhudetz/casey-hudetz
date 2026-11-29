# Neighborhood Lab

This section includes the eight original East Lakeview experiments and their permanent URLs. The top-level collection now lives inside the four-page Editorial Split-Desk site.

## What generates what

- `scripts/build-site.mjs` generates `/neighborhood/index.html` along with `/`, `/ideas/` and `/stories/`.
- `scripts/build-neighborhood.mjs` generates the original eight experiment detail pages only. It must not overwrite the Lab index.
- `neighborhood/projects.json` is the shared source for the eight experiments and links to the six visualization apps.
- `neighborhood/neighborhood.css` remains in use for detailed experiments, with final editorial tokens from `/styles.css`.
- `/images/neighborhood/previews/` has actual locally rendered screenshots of the five standalone data maps, captured in the browser audit and committed alongside the generated pages.
- `/images/neighborhood/seeing-neighborhood.svg` is the overview graphic for Seeing the Neighborhood.

## Existing routes

`/neighborhood/stump/`, `/neighborhood/cross-broadway/`, `/neighborhood/agentic-block-party/`, `/neighborhood/civic-data-visualizations/`, `/neighborhood/east-lakeview-ledger/`, `/neighborhood/weekly-mission/`, `/neighborhood/gone/`, `/neighborhood/litter-picker/`.

Nested visualization URLs remain under `/neighborhood/visualizations/apps/`. The 3D litter picker viewer and assembly guide remain under `/neighborhood/litter-picker/`. The retired Visualizing Outcomes URL continues redirecting to `/neighborhood/`.

## Editing

Edit `neighborhood/projects.json` for source content and artifact links. Then run:

```sh
node scripts/build-neighborhood.mjs
node scripts/build-site.mjs
node scripts/build-neighborhood.mjs --check
node scripts/build-site.mjs --check
node scripts/site-audit.mjs
```

Never claim a planting, crash reduction, request approval or physical prototype result unless the original evidence supports it.
