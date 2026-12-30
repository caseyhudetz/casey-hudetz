# Website management hub
Updated: 2026-12-17

Start here for any website task. This is the shared, public-safe project handoff; actual repository files and deployment settings override historical notes. Never store credentials, private conversations or personal data here.

## Sites
- Personal: https://caseyhudetz.com — https://github.com/caseyhudetz/casey-hudetz. GitHub Pages deployment from main verified after PR #18 on 2026-12-17. GitHub default is currently claude/strengthen-types-mkab8idsafr8sf0j-D2OdT, not main.
- Ledger: https://eastlakeviewledger.com — https://github.com/caseyhudetz/ledger. Default main; Cloudflare deployment per prior history. Current layout and deployment configuration need discovery; older README/Wrangler paths were not found on main.
- Lakeview Labs: https://lakeviewlabs.org — https://github.com/caseyhudetz/lakeview-labs. Default claude/repo-setup-h8fxqf; main does not exist as of this check. README describes static index.html, css/styles.css, js/main.js, assets/ and design/ reference files. Hosting/publish branch needs confirmation. Do not confuse earlier 311 map experiments with current Labs homepage.

## Personal site baseline
- Approved homepage introduction: I'm an AI builder, speaker and neighborhood steward exploring how technology changes the way we work, create and live together. The search and share descriptions use the same line with "Chicago neighborhood steward".
- Prior work: combined neighborhood sections; mobile improvements across experiments; broad redesign PR #13 rolled back. Verify current code before relying on these historical notes.
- Preserve existing homepage, video labels, navigation behavior, typography and neighborhood routes unless explicitly requested.
- Prefer small targeted improvements. No arrow emojis, duplicate visible name/branding or gratuitous redesign. Do not invent video titles. Check responsive layouts.

## Ledger editorial and design
Hyperlocal satire, criticize problems not people, never punch down. Long-scroll reading experience per prior decisions. Preserve existing stories, newsletter/contact behavior and URLs; shop paused. Verify current implementation before edits. Keep deployment secrets outside source code.

## Workflow for every update
1. Identify target site and exact requested outcome. Read this file and relevant current code, confirm deployment branch and inspect open related PRs.
2. Scope the smallest change; preserve unrelated files and behavior. For broad work audit dependencies and routes before editing.
3. Use a branch and PR for site changes. Include a concise diff summary, tests and mobile/desktop checks. Obtain merge approval unless explicitly authorized to publish.
4. After approval merge to verified production branch, check deployment and live page; distinguish merged from deployed and disclose checks not performed.
5. Update this hub when durable decisions, unresolved tasks or deployment details change. Use GitHub PR history for individual changes instead of accumulating long chat transcripts.
6. Never force push, delete branches, change hosting or expose secrets as incidental cleanup.

## Backlog (not authorization to implement)
- Personal: verify exact video titles with owner/source; fix only requested labels. Consider Cloudflare R2 video hosting only if requested.
- All: confirm actual production branch and hosting settings; consider correcting misleading default branches separately with owner approval.
- Ledger: locate current deployment configuration and verify newsletter/contact workflow before modifications.
- Labs: verify actual live deployment and current site architecture before changes.

## Handoff
In a new chat: "Read the Website Management hub at https://github.com/caseyhudetz/casey-hudetz/blob/main/PROJECT_CONTEXT.md and help me update [site]."

## Homepage contact and copy preference
Keep email and LinkedIn out of the opening hero; retain them in the bottom contact section. Keep the approved tagline, trim redundant supporting copy and favor generous but proportionate media spacing.

The homepage uses a compact introduction with the approved tagline and section links. Use Inter for both headings and body text on the homepage. Keep project captions concrete. Load css/home.css after shared styles so portfolio refinements stay local to the homepage. The compact fixed name appears on scroll. The opening (#intro) is followed by three selected projects (The “Bug-Free” Workforce, Art Damaged and For the Ages), writing and talks, neighborhood work and film. Keep #about near the end with one portrait beside Contact. Use brief speaking credits instead of a venue grid. In Selected work, let the pictures lead: each project is a picture, a title and one line. No eyebrows and no lists of links. The “Bug-Free” Workforce card opens the Smashing Magazine article and its Watch button plays the talk, so don’t repeat the article under Writing.

Keep the homepage introduction in normal flow at every width. Only the compact name bar stays fixed. On wider screens it shows the section links once the opening ones scroll away. Scroll past Art Damaged on desktop and mobile when checking for overlap.

At 680px and below, pair the name with a Menu disclosure. Reuse the desktop section links and leave them visible if JavaScript is unavailable. Check both menu states and scroll to a section before signing off.

Featured videos, recorded talks and film thumbnails open in the video overlay. Keep their source links usable without JavaScript. Keep the Ledger out of the portfolio project grids.

## Neighborhood maps
The maps on /neighborhood/civic-data-visualizations/ embed the live apps at *.hudetz.workers.dev (Jurisdiction, Bike crashes, Scoot, Rats). Graffiti and Lakeview Brain have no live address of their own yet, so the site carries copies in neighborhood/visualizations/apps/: copy index.html over from graffiti-watch and lakeview-brain whenever those change. The old bike, scoot and rats copies are redirects. Phones show a picture (`shot` in projects.json) that opens the map, because an embedded map traps scrolling. The older *.caseymhudetz.workers.dev addresses no longer resolve.

## Agent page, essays and search files
- /for-ai/ is the guide for AI agents and /for-ai.txt is its plain-text copy. Change both together and update the date. The homepage menu links to it as For AI Agents, in orange because it opens another page.
- /llms.txt points agents to the guide. Keep new text files as .txt because .assetsignore keeps .md files off Cloudflare.
- Essays live at /writing/<slug>/ and share css/essay.css. The homepage links to them; Edgar still opens in the reader. Old #oegads and #managers links redirect in js/main.js.
- Add new public pages to sitemap.xml by hand.
- Clickable email addresses copy to the clipboard and say so. They never open a mail app. The homepage handles this in js/main.js. On other pages, use a mailto: link and load /js/copy-email.js.

## Homepage motion
Each Selected work picture acts out its project while scrolling: ties to colleagues fade as the line to AI draws in, the museum picture gets slashed and the starry sky pushes in. js/home-scroll.js sets --p from 0 to 1 and css/home.css does the rest. With reduced motion or no JavaScript, the finished picture shows. Keep motion tied to what a project means. Don't add general fade-ins, and don't pin sections, because that makes the page taller.

Keep video out of the introduction. Each talk shows its thumbnail, and the IxDA one plays five silent seconds once when it comes into view. Cards with data-clip play a preview on mouse hover or keyboard focus. Contraption Workshop and Brick My Block use data-scrub, a sheet of 36 frames that follows the scroll. Keep that to these two so the page stays calm. js/home-clips.js runs all three and skips them for reduced motion or data saving. Files live in images/clips/.

Keep Films and visual studies three across on desktop, and keep the AI videos inside the open AI experiments group.

Talk pages live at /talks/<slug>/ and use css/essay.css plus css/talk.css. Keep internal Docusign details, survey scores and colleagues’ names out of them.

For the Ages plays For-The-Ages-web.mp4 (720p, 30 fps) from the R2 videos bucket. The full-quality December 2026 cut is For The Ages - Final.mp4. The October file, For The Ages Final.mp4, has black gaps, so do not link it.

The For the Ages picture writes its title as you scroll. The lettering and stars come from the film (images/for-the-ages/), and the SVG mask paths in index.html trace the pen. Keep px units on the dash values, because Firefox needs them.
