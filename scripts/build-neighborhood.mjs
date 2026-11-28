// Build the nine static pages from one editable source: neighborhood/projects.json.
// node scripts/build-neighborhood.mjs           -> write pages
// node scripts/build-neighborhood.mjs --check   -> compare with committed output
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

function buildPages(data) {
  const h=(v)=>String(v??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  const ps=data.projects;
  if(!Array.isArray(ps)||ps.length===0)throw Error("At least one project is required");
  const unique=new Set(ps.map(p=>p.slug));
  if(unique.size!==ps.length)throw Error("Project slugs must be unique");
  for(const p of ps){for(const k of ["title","slug","category","stage","question","summary","genesis","experiment","outcome","next","artifacts"]){if(!p[k])throw Error(`Missing ${k}: ${p.slug}`)}}
  const head=(title,desc,url)=>`<!doctype html><html lang="en"><head>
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
<link rel="stylesheet" href="/neighborhood/neighborhood.css?v=1">
</head><body class="lab-page">
<a class="lab-skip" href="#main-content">Skip to content</a>
<header class="lab-header"><div class="lab-wrap lab-header-row">
<a class="lab-brand" href="/">Casey Hudetz <strong>/ Neighborhood Experiments</strong></a>
<nav class="lab-nav" aria-label="Site"><a href="/">Portfolio</a><a href="/neighborhood/">All experiments</a></nav>
</div></header>`;
  const foot=`<footer class="lab-footer"><div class="lab-wrap"><span>Small experiments in East Lakeview, Chicago.</span><a href="/">Back to the portfolio ↗</a></div></footer>
<script data-goatcounter="https://chudetz.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script></body></html>\n`;
  const tile=(p)=>`<div class="lab-tile-type"><span>${h(p.category)}</span><strong>${h(p.title)}</strong><i>Question → experiment → what happened</i></div>`;
  const visual=(p,detail=false)=>p.image?`<img src="${h(p.image)}" alt="${h(p.imageAlt||p.title)}" loading="${detail?"eager":"lazy"}" decoding="async"${p.imageFit==="contain"?' style="object-fit:contain;object-position:top center"':""}>`:tile(p);
  const cards=ps.map(p=>`<a class="lab-card" href="/neighborhood/${h(p.slug)}/" aria-label="Read the ${h(p.title)} experiment">
<div class="lab-card-media${p.imageFit==="contain"?" lab-card-media--contain":""}">${visual(p)}</div>
<div class="lab-card-body"><span class="lab-card-category">${h(p.category)}</span><h3>${h(p.title)}</h3>
<p class="lab-card-question">${h(p.question)}</p><p class="lab-card-stage">${h(p.stage)} <span class="lab-card-arrow" aria-hidden="true">↗</span></p></div></a>`).join("\n");
  const index=`<main class="lab-main" id="main-content"><div class="lab-wrap">
<section class="lab-hero" aria-labelledby="lab-title"><span class="lab-kicker">East Lakeview · Chicago · ongoing</span>
<h1 id="lab-title">Little experiments.<br>Real places.</h1>
<p class="lab-hero-lede">${h(data.intro)} The question isn't just whether something can be built. It's what happens when it meets a real street, neighbor or civic process.</p>
<div class="lab-statline"><span>${ps.length} experiments</span><span>One neighborhood</span><span>Outcomes being documented</span></div>
</section>
<section class="lab-collection" aria-labelledby="experiments-heading"><div class="lab-collection-intro">
<h2 id="experiments-heading">The experiments</h2><p>Working software, physical proposals, stories and civic workflows. Each page follows the idea, the attempt and the evidence so far.</p></div>
<div class="lab-grid">${cards}</div>
<p class="lab-honesty"><strong>A prototype is not a civic outcome.</strong> These are public working notes, not polished success stories. Where the real-world result is unclear or hasn't been measured, the project page says so.</p>
</section></div></main>`;
  const files={"neighborhood/index.html":head("Neighborhood Experiments | Casey Hudetz","A living collection of small AI, design and civic experiments in Chicago's East Lakeview.","https://caseyhudetz.com/neighborhood/")+index+foot};
  const section=(number,title,body,isOutcome=false)=>`<section class="lab-detail-section${isOutcome?" lab-detail-section--outcome":""}">
<div class="lab-detail-section-head"><span>${number}</span><h2>${h(title)}</h2></div><p>${h(body)}</p></section>`;
  ps.forEach((p,i)=>{
    const next=ps[(i+1)%ps.length];
    const links=p.artifacts.length?`<ul class="lab-artifact-list">${p.artifacts.map(a=>`<li><a href="${h(a.href)}" target="_blank" rel="noopener noreferrer">${h(a.label)} <span aria-hidden="true">↗</span></a></li>`).join("")}</ul>`:`<p class="lab-aside-note">No public artifact is linked yet. Evidence can be added here as this experiment develops.</p>`;
    const main=`<main class="lab-main" id="main-content"><div class="lab-wrap">
<nav class="lab-breadcrumb" aria-label="Breadcrumb"><a href="/">Portfolio</a><span>/</span><a href="/neighborhood/">Experiments</a><span>/</span><span aria-current="page">${h(p.title)}</span></nav>
<article>
<header class="lab-detail-hero"><span class="lab-kicker">${h(p.category)}</span>
<h1>${h(p.title)}</h1><p class="lab-detail-question">${h(p.question)}</p><p class="lab-detail-dek">${h(p.summary)}</p></header>
<figure class="lab-detail-visual${p.imageFit==="contain"?" lab-detail-visual--contain":""}">${visual(p,true)}</figure>
<div class="lab-detail-layout"><div class="lab-detail-story">
${section("01","Where it began",p.genesis)}
${section("02","The experiment",p.experiment)}
${section("03","What happened so far",p.outcome,true)}
${section("04","What I'd test next",p.next)}
</div><aside class="lab-detail-aside" aria-label="Experiment details"><div class="lab-detail-aside-card">
<span class="lab-aside-eyebrow">Current stage</span><p class="lab-aside-stage">${h(p.stage)}</p>
<span class="lab-aside-eyebrow">Artifacts and working links</span>${links}
<p class="lab-aside-note">These notes separate a working demonstration from a measured change in the neighborhood.</p>
</div></aside></div></article>
<nav class="lab-next-item" aria-label="Explore more experiments">
<a href="/neighborhood/"><span class="lab-back-label">↑ Back to</span><span class="lab-back-title">All experiments</span></a>
<a href="/neighborhood/${h(next.slug)}/"><span class="lab-back-label">Next experiment →</span><span class="lab-back-title">${h(next.title)}</span></a></nav>
</div></main>`;
    files[`neighborhood/${p.slug}/index.html`]=head(`${p.title} | Neighborhood Experiments | Casey Hudetz`,p.question,`https://caseyhudetz.com/neighborhood/${p.slug}/`)+main+foot;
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
