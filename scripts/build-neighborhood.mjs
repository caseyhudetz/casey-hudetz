// Build the static collection and detail pages from neighborhood/projects.json.
// node scripts/build-neighborhood.mjs           -> write pages
// node scripts/build-neighborhood.mjs --check   -> compare with committed output
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const VIEWPORT_VIZ_STYLE=`<style>
/* A dashboard is a viewport, not a document to grow to its scroll height. */
.lab-page .lab-viz-gallery .lab-viz-content iframe {
  display:block;
  width:100%;
  height:clamp(480px, 62vw, 700px);
  max-height:80vh;
  min-height:0;
}
@media (max-width:680px) {
  .lab-page .lab-viz-gallery .lab-viz-content iframe {
    height:clamp(420px, 72vh, 580px);
    max-height:none;
  }
}
/* An embedded map captures the thumb that is trying to scroll past it, so
   phones get a picture that opens the map on its own page instead. */
.lab-viz-shot { display:none; }
@media (max-width:680px), (pointer:coarse) {
  .lab-page .lab-viz-gallery .lab-viz-content iframe.has-shot { display:none; }
  .lab-viz-shot { display:block; position:relative; border:1px solid #d9d9d4; border-radius:12px; overflow:hidden; }
  .lab-viz-shot img { display:block; width:100%; height:auto; }
  .lab-viz-shot span { display:block; padding:14px 16px; background:#161616; color:#fff; font-size:16px; font-weight:600; line-height:1.25; text-align:center; }
}
</style>
`;

function buildPages(data) {
  const h=(v)=>String(v??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  const ps=data.projects;
  if(!Array.isArray(ps)||ps.length===0)throw Error("At least one project is required");
  const unique=new Set(ps.map(p=>p.slug));
  if(unique.size!==ps.length)throw Error("Project slugs must be unique");
  for(const p of ps){for(const k of (p.customPage?["title","slug","question"]:["title","slug","category","stage","question","summary","genesis","experiment","outcome","next","artifacts"])){if(!p[k])throw Error(`Missing ${k}: ${p.slug}`)}}
  const head=(title,desc,url,extraHead="")=>`<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><meta name="theme-color" content="#FAFAFA">
<meta name="description" content="${h(desc)}">
<meta property="og:title" content="${h(title)}"><meta property="og:description" content="${h(desc)}">
<meta property="og:type" content="website"><meta property="og:url" content="${h(url)}">
<link rel="canonical" href="${h(url)}"><title>${h(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&amp;family=Space+Grotesk:wght@400;500;600;700&amp;display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/styles.css?v=20261010-civic-repair-1">
<link rel="stylesheet" href="/neighborhood/neighborhood.css?v=20261220d">
${extraHead}</head><body class="lab-page">
<a class="lab-skip" href="#main-content">Skip to content</a>
<header class="lab-header"><div class="lab-wrap lab-header-row">
<a class="lab-brand" href="/">Casey Hudetz</a>
${url.endsWith("/neighborhood/")?'':'<nav class="lab-nav" aria-label="Site"><a href="/neighborhood/">All experiments</a></nav>'}
</div></header>`;
  const analytics=`<script data-goatcounter="https://chudetz.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script></body></html>\n`;
  const foot=`<footer class="lab-footer"><div class="lab-wrap"><a href="/">Back to the portfolio ↗</a></div></footer>\n`+analytics;
  // Detail pages already end with "All experiments", so they skip the footer link.
  const detailFoot=analytics;
  const visual=(p,detail=false)=>p.image?`<img src="${h(p.image)}" alt="${h(p.imageAlt||p.title)}" loading="${detail?"eager":"lazy"}" decoding="async"${p.imageFit==="contain"?' style="object-fit:contain;object-position:top center"':""}>`:"";
  const cards=ps.filter(p=>!p.hideFromIndex).map(p=>`<a class="lab-card${p.image?"":" lab-card--text"}" href="${p.href?h(p.href):`/neighborhood/${h(p.slug)}/`}"${p.href&&/^https?:/.test(p.href)?' target="_blank" rel="noopener noreferrer"':""} aria-label="${p.href?"Open":"Read"} the ${h(p.title)} experiment">
${p.image?`<div class="lab-card-media${(p.cardImage?p.cardImageFit:p.imageFit)==="contain"?" lab-card-media--contain":""}">${visual(p.cardImage?{...p,image:p.cardImage,imageAlt:p.cardImageAlt||p.imageAlt,imageFit:p.cardImageFit}:p)}</div>`:""}
<div class="lab-card-body"><h3>${h(p.title)}</h3>
<p class="lab-card-question">${h(p.question)}</p></div></a>`).join("\n");
  const index=`<main class="lab-main" id="main-content"><div class="lab-wrap">
<section class="lab-hero" aria-labelledby="lab-title">
<h1 id="lab-title">Little experiments.<br>Real places.</h1>
<p class="lab-hero-lede">${h(data.intro)}</p>
</section>
<section class="lab-collection" aria-labelledby="experiments-heading"><div class="lab-collection-intro">
<h2 id="experiments-heading">The experiments</h2></div>
<div class="lab-grid">${cards}</div>
</section></div></main>`;
  const files={"neighborhood/index.html":head("Neighborhood Experiments | Casey Hudetz","A living collection of small AI, design and civic experiments in Chicago's East Lakeview.","https://caseyhudetz.com/neighborhood/")+index+foot};
  const section=(title,body,isOutcome=false,after="")=>`<section class="lab-detail-section${isOutcome?" lab-detail-section--outcome":""}">
<div class="lab-detail-section-head"><h2>${h(title)}</h2></div><p>${h(body)}</p>${after}</section>`;
  ps.forEach((p,i)=>{
    if(p.customPage)return;
    const next=i<ps.length-1 ? ps[i+1] : null;
    const links=p.artifacts.length?`<ul class="lab-artifact-list">${p.artifacts.map(a=>`<li><a href="${h(a.href)}" target="_blank" rel="noopener noreferrer">${h(a.label)} <span aria-hidden="true">↗</span></a></li>`).join("")}</ul>`:`<p class="lab-aside-note">No public artifact is linked yet. Evidence can be added here as this experiment develops.</p>`;
    const isEssay=p.layout==="essay";
    const aside=isEssay||p.hideAside?"":`<aside class="lab-detail-aside" aria-label="Experiment details"><div class="lab-detail-aside-card">
<p class="lab-aside-stage">${h(p.stage)}</p>
${links}
</div></aside>`;
    const embeds=p.embeds?.length?`<section class="lab-prototype-gallery" aria-labelledby="prototype-artifacts-title">
<h2 id="prototype-artifacts-title">${h(p.embedHeading||"The prototypes")}</h2>
<p class="lab-prototype-lede">${h(p.embedIntro||"These are exploratory artifacts, not completed or tested products.")}</p>
${p.embeds.map((e,i)=>`<div class="lab-prototype-block">
<div class="lab-prototype-heading"><div><h3>${h(e.title)}</h3><p>${h(e.description)}</p></div><a href="${h(e.src)}" target="_blank" rel="noopener noreferrer">${h(e.label||"Open separately")}</a></div>
<iframe title="${h(e.title)}" src="${h(e.src)}" class="lab-prototype-frame" loading="lazy" referrerpolicy="no-referrer" sandbox="allow-scripts allow-downloads allow-modals allow-pointer-lock"></iframe>
</div>`).join("")}
</section>`:"";
    const viewportViz=p.vizLayout==="viewport";
    const visualizations=p.visualizations?.length?`<section class="lab-viz-gallery" aria-labelledby="viz-gallery-title">
<h2 id="viz-gallery-title">Explore the maps</h2>
<p class="lab-viz-lede">Six maps, one question each. Explore them here or open any of them on its own page. They show what the city recorded, not that anything got fixed.</p>
<div class="lab-viz-list">
${p.visualizations.map(v=>`<section class="lab-viz-item" aria-label="${h(v.title)}">
<div class="lab-viz-header"><h3>${h(v.title)}</h3><p>${h(v.focus)}</p></div>
<div class="lab-viz-content">
<p>${h(v.description)}</p>
<div class="lab-viz-links"><a href="${h(v.open||v.src)}" target="_blank" rel="noopener noreferrer">Open full-screen</a><a href="${h(v.source)}" target="_blank" rel="noopener noreferrer">Source code</a></div>
<iframe title="${h(v.title)} interactive neighborhood visualization" src="${h(v.src)}"${v.shot?' class="has-shot"':""} loading="lazy" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer"${viewportViz?"":` style="height:${h(v.height||900)}px" data-min-height="${h(v.height||900)}"${v.origin==="live"?"":' data-viz-autosize="true"'}`}></iframe>
${v.shot?`<a class="lab-viz-shot" href="${h(v.open||v.src)}" target="_blank" rel="noopener noreferrer"><img src="${h(v.shot)}" alt="${h(v.title)} map" width="780" height="960" loading="lazy" decoding="async"><span>Open the map</span></a>`:""}
</div></section>`).join("")}
</div>
</section>`:"";
    const vizResizeScript=p.visualizations?.length&&!viewportViz?`<script>
(() => {
  for (const frame of document.querySelectorAll('iframe[data-viz-autosize]')) {
    const minHeight = Number(frame.dataset.minHeight) || 900;
    const resize = () => {
      try {
        const doc = frame.contentDocument;
        if (!doc?.body) return;
        const needed = Math.max(doc.body.scrollHeight,doc.documentElement.scrollHeight) + 24;
        frame.style.height = Math.min(3200,Math.max(minHeight,needed)) + 'px';
      } catch (_) { /* external pages may not grant height access */ }
    };
    frame.addEventListener('load', () => {
      resize();
      try {
        const doc=frame.contentDocument;
        if (doc?.body && 'ResizeObserver' in window) {
          const observer=new ResizeObserver(resize);
          observer.observe(doc.body);
        }
      } catch (_) {}
    });
  }
})();
</script>`:"";
    const mirrorLayout=p.layout==="mirror" && p.proposal;
    const proposalVisual=mirrorLayout?`<figure class="mirror-original">
<img src="${h(p.image)}" alt="${h(p.imageAlt)}" width="2550" height="1424" loading="eager" decoding="async">
<figcaption>Original proposal shared with ${h(p.proposal.recipient)} on ${h(p.proposal.date)}.</figcaption>
</figure>`:"";
    const mirrorMap=mirrorLayout?`<figure class="mirror-map">
<div class="mirror-map-crop"><img src="${h(p.image)}" alt="${h(p.proposal.mapAlt)}" loading="lazy" decoding="async"></div>
<figcaption>Green circle: the proposed mirror location at the Optima parking lot exit, just south of Stratford.</figcaption>
</figure>`:"";
    const mirrorViews=mirrorLayout?`<div class="mirror-request"><strong>${h(p.proposal.request)}</strong><p>${h(p.proposal.goal)}</p></div>
<div class="mirror-comparison mirror-proposal-views" aria-label="The two views from the original proposal">
<figure><img src="${h(p.outcomeImages[0].src)}" alt="${h(p.outcomeImages[0].alt)}" loading="lazy" decoding="async"><figcaption>Facing south · proposed mirror</figcaption></figure>
<figure><div class="mirror-north-crop"><img src="${h(p.image)}" alt="North-facing view from the proposal showing the back of the proposed mirror beside the sidewalk and parking lot exit" loading="lazy" decoding="async"></div><figcaption>Facing north · reverse view</figcaption></figure>
</div>`:"";
    const mirrorComparison=mirrorLayout&&p.outcomeImages?.length?`<div class="mirror-comparison" aria-label="AI mockup compared with the installed mirror">${p.outcomeImages.map(e=>`<figure><a href="${h(e.src)}" target="_blank" rel="noopener noreferrer"><img src="${h(e.src)}" alt="${h(e.alt)}" loading="lazy" decoding="async"></a><figcaption>${h(e.caption)}</figcaption></figure>`).join("")}</div>`:"";
    const richContent=Boolean(embeds||visualizations);
    const metrics=p.metrics?.length?`<div class="lab-case-metrics" aria-label="Results so far">${p.metrics.map(m=>`<div class="lab-case-metric"><strong class="lab-metric-value">${h(m.value)}</strong><span class="lab-metric-label">${h(m.label)}</span><small class="lab-metric-note">${h(m.note||"")}</small></div>`).join("")}</div>`:"";
    const evidence=p.evidenceImages?.length?`<div class="lab-case-evidence" aria-label="Original project evidence">${p.evidenceImages.map(e=>`<figure><img src="${h(e.src)}" alt="${h(e.alt)}" loading="lazy" decoding="async"><figcaption>${h(e.caption)}</figcaption></figure>`).join("")}</div>`:"";
    const outcomeEvidence=p.outcomeImages?.length?`\n<div class="lab-case-evidence lab-case-evidence--outcome" aria-label="Photos from the experiment">${p.outcomeImages.map(e=>`<figure><img src="${h(e.src)}" alt="${h(e.alt)}" loading="lazy" decoding="async"><figcaption>${h(e.caption)}</figcaption></figure>`).join("")}</div>`:"";
    const main=`<main class="lab-main" id="main-content"><div class="lab-wrap">
<article>
<header class="lab-detail-hero">
<h1>${h(p.title)}</h1><p class="lab-detail-question">${h(p.question)}</p>${isEssay?`<p class="lab-essay-status">${h(p.stage)}</p>`:""}${metrics}</header>
${mirrorLayout?proposalVisual:p.image?`<figure class="lab-detail-visual${p.imageFit==="contain"?" lab-detail-visual--contain":""}${isEssay?" lab-detail-visual--essay":""}">${visual(p,true)}</figure>`:""}${p.imageCredit?`\n<p class="lab-detail-credit">${h(p.imageCredit.text)}${p.imageCredit.href?` · <a href="${h(p.imageCredit.href)}" target="_blank" rel="noopener noreferrer">${h(p.imageCredit.label||"See the original")} ↗</a>`:""}</p>`:""}
<div class="lab-detail-layout${isEssay?" lab-detail-layout--essay":""}${p.hideAside&&!isEssay?" lab-detail-layout--solo":""}${mirrorLayout?" mirror-story":""}"><div class="lab-detail-story">
${section("Where it began",p.genesis,false,mirrorMap)}
${evidence}
${section("The experiment",p.experiment,false,mirrorViews)}
${section("What happened",p.outcome,true)}${mirrorLayout?mirrorComparison:outcomeEvidence}
${richContent?"":section("What comes next",p.next)}
</div>${aside}</div></article>
${embeds}
${visualizations}
${richContent?`<div class="lab-essay-followup">${section("What comes next",p.next)}</div>`:""}
<nav class="lab-pagination" aria-label="Experiment navigation">
<a class="lab-pagination-home" href="/neighborhood/">All experiments</a>
${next?`<a class="lab-pagination-next" href="/neighborhood/${h(next.slug)}/"><span>Next experiment</span><strong>${h(next.title)}</strong></a>`:""}</nav>
${vizResizeScript}
</div></main>`;
    files[`neighborhood/${p.slug}/index.html`]=head(`${p.title} | Neighborhood Experiments | Casey Hudetz`,p.question,`https://caseyhudetz.com/neighborhood/${p.slug}/`,viewportViz?VIEWPORT_VIZ_STYLE:mirrorLayout?'<link rel="stylesheet" href="/neighborhood/broadway-mirror/mirror.css?v=20261223a">\n':"")+main+detailFoot;
  });
  return files;
}

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const projects=JSON.parse(fs.readFileSync(path.join(root,'neighborhood/projects.json'),'utf8'));
const files=buildPages(projects);
const check=process.argv.includes('--check');
let stale=false;
for(const [p,html] of Object.entries(files)){
  const full=path.join(root,p);
  if(check){
    if(!fs.existsSync(full)||fs.readFileSync(full,'utf8')!==html){console.error('Stale generated page: '+p);stale=true;}
  }else{fs.mkdirSync(path.dirname(full),{recursive:true});fs.writeFileSync(full,html,'utf8');console.log('Wrote '+p);}
}
if(check){if(stale)process.exitCode=1;else console.log('All '+Object.keys(files).length+' generated pages match their source.');}
