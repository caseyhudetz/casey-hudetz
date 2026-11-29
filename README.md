# Casey Hudetz | Editorial Split-Desk

A lightweight, four-page personal site on GitHub Pages.

## Public pages

- `/` — Selected Work: six featured cards with All, Built, Ideas and Films & Art filters.
- `/neighborhood/` — Neighborhood Lab: eight original experiments, six visualization experiences and the Wendt Park mural.
- `/ideas/` — Talks, Writing & Stage: full essays, talks, interviews and speaking record.
- `/stories/` — Films, Stories & Art: films, Edgar and public art.

All existing `/neighborhood/<slug>/` detail pages and nested apps remain at their original URLs.

## Files and editorial source

- `styles.css`: warm-paper design tokens, Newsreader/Inter/IBM Plex Mono typography and desktop rail/mobile header.
- `site.js`: client-side filters, copy email and mobile navigation.
- `scripts/build-site.mjs`: produces the four public pages from `neighborhood/projects.json` and `content/essays/*.html`.
- `scripts/build-neighborhood.mjs`: produces the eight original experiment detail pages **only**. It no longer owns `neighborhood/index.html`.
- `content/essays/`: the original Edgar, Oh Egads and Managers articles extracted without rewriting their text.
- `archive/index-2026.html`: the original homepage preserved as a source archive.
- `docs/repository-audit.md`: source inventory, preservation notes and all original project references.
- `scripts/site-audit.mjs`: route, image, navigation, content and interaction tests.
- `CNAME`: unchanged.
- `resume.html` and `casey-hudetz-resume.pdf`: unchanged.

## Local development

Node 22 or later:

```sh
node scripts/build-neighborhood.mjs
node scripts/build-site.mjs
node scripts/build-neighborhood.mjs --check
node scripts/build-site.mjs --check
node scripts/site-audit.mjs
python3 -m http.server 8000
```

Edit the project data or essays, then regenerate. Do not edit generated HTML without updating its source.

## Deployment

GitHub Pages serves the `main` branch. The GitHub Actions workflow validates source and generated files. This redesign was prepared in a feature branch and presented through a pull request so it can be reviewed before merging.

## Editorial rules

- Do not invent outcomes, counts, project links or inaccessible assets.
- Show source-derived work rather than marketing language.
- Preserve original neighborhood experiment URLs and external app launches.
- No gradients, drop-shadow cards or decorative country flags.
- Keep evergreen content short. The archive retains older material intentionally omitted from the four main pages.
