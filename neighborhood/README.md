# Neighborhood Experiments

A growing field journal at [caseyhudetz.com/neighborhood/](https://caseyhudetz.com/neighborhood/), built as part of the existing static portfolio. This is **not** a separate CMS or website.

## Structure

- `neighborhood/projects.json`: editorial source of truth. Each experiment has a slug, title, question, genesis, experiment, observed outcome, next step and artifact links.
- `scripts/build-neighborhood.mjs`: reusable collection and detail-page templates. Generates standalone HTML for every project, with canonical URLs, metadata, accessible links and shared styling.
- `neighborhood/index.html`: generated collection page.
- `neighborhood/<slug>/index.html`: generated experiment detail pages.
- `neighborhood/neighborhood.css`: responsive styles shared by the homepage feature, collection and detail pages.
- `neighborhood/litter-picker/viewer/` and `/manual/`: self-contained HTML artifacts supplied for the AeroReach concept and hosted directly on this site. The viewer's incomplete ending was repaired to initialize the 3D model.
- `images/neighborhood/aeroreach-concept.svg`: cover illustration extracted from the supplied assembly manual.
- `index.html`: a prominent feature near the start of the portfolio, plus a link from the existing Neighborhood Stewardship section.

**Do not hand-edit generated page HTML.** Edit the JSON or the template in `scripts/build-neighborhood.mjs`, then regenerate and commit the output.

## Add or update an experiment

1. Add or edit an object in `neighborhood/projects.json`. Use a new lowercase hyphenated `slug` for a new experiment.
2. Keep **genesis**, **experiment** and **outcome** distinct. Don't represent a working demo as an improvement on the ground. If evidence isn't available, say what's not yet documented.
3. Use real image assets or leave `image` null for the intentional typographic placeholder. Only link existing public artifacts. Images may be local root-relative paths such as `/images/neighborhood/stump.jpg` or public HTTPS images.
4. Run:
   ```sh
   node scripts/build-neighborhood.mjs
   node scripts/build-neighborhood.mjs --check
   ```
5. Review new pages with a local server from the repository root (for example `python3 -m http.server 8000`). Check desktop, mobile, alt text and links. Commit the JSON, generator changes if needed and regenerated HTML.

The [GitHub Actions workflow](../.github/workflows/build-neighborhood.yml) also rebuilds pages when the project source or template changes on `main`. It checks syntax, generates the pages and commits any changed output.

## What to do comes first

The first `artifacts` link becomes the button under the title, the rest are quiet links beside it, and `tryIt` is one line on what happens next. `actions` adds links that come before the artifacts. Links that are only background go in `references`, which sit after the story. `starter` adds an invitation after The experiment that opens a dialog with steps and a prompt people can copy into their own AI: `heading`, `intro` and `button` for the invitation, then `title`, `steps`, an optional `note` and `prompt` (an array, one string per line).

## The editorial contract

Each detail page follows the same structure:

1. **Where it began:** the actual local observation or question.
2. **The experiment:** what was made or attempted.
3. **What happened so far:** observable evidence, not invented metrics.
4. **What I'd test next:** a useful follow-up, not an asserted result.

The source links in each project are evidence of an artifact, **not** evidence of civic impact. Stages like "Published" or "Working prototype" refer to the artifact.

The original portfolio content, existing external project links and existing GoatCounter analytics are preserved.

## Deployment

GitHub Pages deploys the portfolio from the `main` branch. A successful merge to `main` should trigger its existing Pages workflow. Check the GitHub Pages deployment before claiming the live site has updated.

## Experiments with interactive artifacts

Projects can optionally set `layout: "essay"` and an `embeds` array in `projects.json`. The generator adds a full-width artifact section with sandboxed same-site iframes and separate full-page links, while keeping existing project pages unchanged. Review any externally sourced scripts in uploaded HTML before publishing. The AeroReach manual and interactive viewer are **concept/prototype materials, not validated manufacturing instructions**.
