# Phase 3: Editorial Split-Desk self-audit and diff summary

Review branch: `redesign/editorial-split-desk-2026`  
Target branch: `main`  
Status: **unmerged**, awaiting review.

## 1. Zero lost Neighborhood Lab work

All eight original `/neighborhood/<slug>/` URLs remain and are linked from the new collection:

1. Stump — `/neighborhood/stump/` · live app: https://stump.hudetz.workers.dev/
2. Cross Broadway — `/neighborhood/cross-broadway/` · game: https://crossing-broadway.hudetz.workers.dev/
3. Agentic Block Party Planning — `/neighborhood/agentic-block-party/` · repository: https://github.com/caseyhudetz/cornelia-block
4. Seeing the Neighborhood — `/neighborhood/civic-data-visualizations/` · six interactive tools listed below
5. East Lakeview Ledger — `/neighborhood/east-lakeview-ledger/` · publication: https://eastlakeviewledger.com/
6. The Weekly Mission — `/neighborhood/weekly-mission/`
7. Gone — `/neighborhood/gone/` · app: https://gone.hudetz.workers.dev/
8. A Better Litter Picker — `/neighborhood/litter-picker/` · viewer `/neighborhood/litter-picker/viewer/`; manual `/neighborhood/litter-picker/manual/`

Nested tools all retained and linked separately from the collection: **Jurisdiction**, **Bike Crashes**, **Scoot**, **The Rats of Lakeview**, **Graffiti in the 44th Ward** and **Lakeview Brain**. The last five have real screenshots captured from locally served original app HTML. Jurisdiction retains its original app link and existing screenshot.

Also included: **Wendt Park mural**, with original imagery and Sun-Times article. The retired `/neighborhood/visualizing-outcomes/` redirect remains.

## 2. Paths, media, original sources

- `CNAME`: unchanged, `caseyhudetz.com`.
- Resume: `/resume.html` and `/casey-hudetz-resume.pdf` untouched.
- LinkedIn: https://www.linkedin.com/in/hudetz/ retained globally.
- Preserved original media: all 18 original files under `images/`, all five original files under `videos/`, all five embedded standalone visualization apps, viewer and manual. New map preview screenshots were added, not substituted for originals.
- All generated image sources, local root paths and destination anchors pass `scripts/site-audit.mjs`.
- Original full essays preserved in `content/essays/`. Original long homepage preserved in `archive/index-2026.html`. Original linked talks and publications are retained in their intended sections or original archive.
- Known external pages confirmed through public access: the Smashing Magazine article and Chicago Sun-Times mural story. Cloudflare Workers app domains could not be independently fetched through the verification service, so they are preserved exactly as supplied by the original site and GitHub source. Their ongoing availability is not asserted.

## 3. Design and language

- Warm paper `#F7F5F0`, secondary `#EFECE4`, card `#FCFBF8`, ink `#171715`, subdued ink `#5F5E58`, hairlines `#E2DDD3`, green `#1F563E`.
- Newsreader for headings, Inter at 15.5px/1.6 for UI, IBM Plex Mono for metadata.
- New site stylesheet contains zero gradients or non-none card shadows.
- No country flag emojis in the stage record. Docusign spelling uses the lowercase s. No banned marketing language found across four generated pages.
- Unlabeled filler films, graduate-school animation exercises and tiny test cards are not featured. Underlying assets remain.

## 4. Responsive and interactive verification

**GitHub Actions passed**, including Playwright Chromium on Ubuntu 24.04, in [run 46311118349](https://github.com/caseyhudetz/casey-hudetz/actions/runs/46311118349).

Verified:
- Pinned desktop rail at and above 960px; mobile header below 960px.
- Home bio visible at mobile width without opening the menu.
- Filters on Selected Work and Neighborhood Lab, including the mixed `creative built` category for the mural.
- All six flagship cards and 15 neighborhood items present.
- Copy-email function calls Clipboard API; mobile menu opens and closes.
- No document-level horizontal overflow at 390, 768, 959, 960, 1280 or 1440 pixels.
- Hairline card styling and warm paper background.
- Four main routes load from the local static server.
- Browser snapshots are attached to the successful CI run as `editorial-split-desk-previews`. These are review aids, not a substitute for a human design review.

## 5. Diff summary

**Added**
- `styles.css`, `site.js`
- `ideas/index.html`, `stories/index.html`
- `scripts/build-site.mjs`, `scripts/site-audit.mjs`, `scripts/browser-audit.mjs`
- `content/essays/oegads.html`, `content/essays/managers.html`, `content/essays/edgar.html`
- `archive/index-2026.html`
- `docs/repository-audit.md`, this document
- Five genuine app preview PNGs under `images/neighborhood/previews/`

**Modified**
- `index.html`, `neighborhood/index.html` (the two redesigned generated pages)
- `scripts/build-neighborhood.mjs` (detail pages only; no longer owns top-level Lab index)
- `neighborhood/<eight-original-slugs>/index.html` (shared typographic and navigation update)
- `styles.css` (iterative new design; only its final version is included in this diff)
- `README.md`, `neighborhood/README.md`
- `.github/workflows/build-neighborhood.yml` (generates and validates both site and detail pages)

**Left untouched**
- `CNAME`, `resume.html`, `casey-hudetz-resume.pdf`
- All original media in `images/` and `videos/`
- Original embedded visualization app sources, original AeroReach viewer and manual
- `css/styles.css`, `js/main.js`, `js/neighborhood-experiments.js` retained for archive compatibility
- Old `/neighborhood/visualizing-outcomes/` redirect
- All eight experiment slugs, app and source links

**Deleted:** none.

## Remaining review decisions

- The five captured data-map previews are real screenshots but some apps depend on external 311 APIs or map tiles. Inspect the CI snapshots and Lab grid before merging.
- Cloudflare Worker destinations are sourced from the current repository; external uptime was not conclusively verified.
- GitHub Pages live site will remain unchanged until this PR is merged into `main`.
