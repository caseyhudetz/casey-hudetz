# Repository audit before Editorial Split-Desk redesign

Source: `main`, commit `e4a1961c8d110238125205bc25db3344d244765a`. Date: 2026-11-29.

## Tooling
- Plain HTML, CSS and JavaScript; Node 22 static generator for neighborhood detail pages.
- `CNAME` is `caseyhudetz.com`. GitHub Pages from `main`.
- Existing homepage preserved byte-for-byte at `archive/index-2026.html`.
- All media and linked project detail pages stay at their existing paths.

## Existing Neighborhood Lab projects
- [Stump](/neighborhood/stump/) — Trees + 311; image: /images/neighborhood/stump.jpg; links: https://stump.hudetz.workers.dev/, https://github.com/caseyhudetz/stump
- [Cross Broadway](/neighborhood/cross-broadway/) — Game + street safety; image: /images/cross-broadway.png; links: https://crossing-broadway.hudetz.workers.dev/, https://github.com/caseyhudetz/crossing-broadway
- [Agentic Block Party Planning](/neighborhood/agentic-block-party/) — AI + organizing; image: /images/block-party.jpg; links: https://github.com/caseyhudetz/cornelia-block
- [Seeing the Neighborhood](/neighborhood/civic-data-visualizations/) — Maps + public data; image: /images/neighborhood/seeing-neighborhood.svg; links: https://github.com/caseyhudetz/jurisdiction, https://github.com/caseyhudetz?tab=repositories
- [The East Lakeview Ledger](/neighborhood/east-lakeview-ledger/) — Satire + publishing; image: https://raw.githubusercontent.com/caseyhudetz/ledger/main/site/November.png; links: https://eastlakeviewledger.com/, https://github.com/caseyhudetz/ledger
- [The Weekly Mission](/neighborhood/weekly-mission/) — Agents + real-world action; image: /images/neighborhood/weekly-mission-flow.svg; links: https://rentahuman.ai/, https://data.cityofchicago.org/Transportation/Traffic-Crashes-Crashes/85ca-t3if
- [Gone](/neighborhood/gone/) — Computer vision + 311; image: /images/neighborhood/gone.jpg; links: https://gone.hudetz.workers.dev/
- [A Better Litter Picker](/neighborhood/litter-picker/) — Making + AI; image: /images/neighborhood/aeroreach-concept.svg; links: none; embeds: /neighborhood/litter-picker/viewer/, /neighborhood/litter-picker/manual/

## Nested visualization apps
- Jurisdiction: https://jurisdiction.hudetz.workers.dev/; source https://github.com/caseyhudetz/jurisdiction
- Bike Crashes: /neighborhood/visualizations/apps/bike/; source https://github.com/caseyhudetz/bike
- Scoot: /neighborhood/visualizations/apps/scoot/; source https://github.com/caseyhudetz/scoot
- The Rats of Lakeview: /neighborhood/visualizations/apps/rats/; source https://github.com/caseyhudetz/rats
- Graffiti in the 44th Ward: /neighborhood/visualizations/apps/graffiti/; source https://github.com/caseyhudetz/graffiti-watch
- Lakeview Brain: /neighborhood/visualizations/apps/lakeview-brain/; source https://github.com/caseyhudetz/lakeview-brain

## Additional existing neighborhood work
- Jurisdiction: https://jurisdiction.hudetz.workers.dev/
- Wendt Park mural: https://chicago.suntimes.com/murals-mosaics/2024/08/30/chicago-murals-ryan-tova-katz-wendt-park-nettelhorst-school
- Retired `/neighborhood/visualizing-outcomes/` redirect must be preserved.

## Other preserved assets and URLs
- `/resume.html` and `/casey-hudetz-resume.pdf`
- `/images/` and `/videos/`; original pictures, screenshots and recordings are untouched.
- LinkedIn: https://www.linkedin.com/in/hudetz/
- Smashing Magazine article: https://www.smashingmagazine.com/2026/04/bug-free-workforce-ai-disrupting-teams/
- Conference talks, film media and podcasts are inventoried from the archived homepage.
- Full original article bodies moved from inline templates into `content/essays/`.

## Known limitations
- Hosted data maps depend on live public APIs or outside scripts, so their inner content can change independently of this repository.
- Some original media are hosted on YouTube, Vimeo or Cloudflare R2. Preserve the observed URLs rather than invent replacements.
- The original README was written for an earlier design system and is out of date.
