// Editorial Split-Desk page generator. Four public pages; legacy detail pages are generated separately.
// Edit project source in neighborhood/projects.json, then run: node scripts/build-site.mjs
// Check committed output: node scripts/build-site.mjs --check
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

function buildSite(projects, essays) {
  const E = v => String(v ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  const link = (text,url,cls="action-link") => `<a class="${cls}" href="${E(url)}"${/^https?:\/\//.test(url)?' target="_blank" rel="noopener noreferrer"':""}>${E(text)}</a>`;
  const media = (src,alt,href,contain=false,quote=null) => quote
    ? `<a href="${E(href)}" class="card-media card-media--quote"><span class="quote-art">${E(quote)}</span></a>`
    : `<a href="${E(href)}" class="card-media${contain?" card-media--contain":""}"><img src="${E(src)}" alt="${E(alt)}" loading="lazy"></a>`;
  const nav=[
    ["Selected Work","/","home"],
    ["Neighborhood Lab","/neighborhood/","lab"],
    ["Talks, Writing & Stage","/ideas/","ideas"],
    ["Films, Stories & Art","/stories/","stories"]
  ];
  const navList=active=>nav.map(([name,url,id])=>`<a href="${url}"${active===id?' aria-current="page"':""}>${name}</a>`).join("\n");
  function shell({page,title,description,content}) {
    const isHome=page==="home";
    const copyButton=`<button type="button" data-copy-email="caseymhudetz@gmail.com">Copy email address</button>`;
    return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><meta name="theme-color" content="#F7F5F0">
<meta name="description" content="${E(description)}">
<meta property="og:type" content="website"><meta property="og:title" content="${E(title)}">
<meta property="og:description" content="${E(description)}">
<meta property="og:url" content="https://caseyhudetz.com${page==="home"?"/":page==="lab"?"/neighborhood/":`/${page}/`}">
<link rel="canonical" href="https://caseyhudetz.com${page==="home"?"/":page==="lab"?"/neighborhood/":`/${page}/`}">
<title>${E(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Newsreader:wght@400;500&amp;family=Inter:wght@400;500;600&amp;family=IBM+Plex+Mono:wght@400;500&amp;display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css?v=20261129a">
</head><body class="page page-${page}${isHome?" is-home":""}">
<a class="skip" href="#main">Skip to content</a>
<aside class="rail" aria-label="Primary navigation">
  <a class="rail-name" href="/">Casey Hudetz</a>
  <p class="rail-role">Director of Product Design at Docusign.<br>Chicago, Illinois.</p>
  <nav class="rail-nav" aria-label="Sections">${navList(page)}</nav>
  <div class="rail-bottom">
    ${copyButton}
    <a href="https://www.linkedin.com/in/hudetz/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
    <a href="/resume.html">Resume</a>
    <p class="rail-note">Making, teaching and figuring things out.</p>
  </div>
</aside>
<header class="mobile-header">
  <div class="mobile-top"><a class="mobile-name" href="/">Casey Hudetz</a><button class="mobile-menu-button" type="button" data-menu-toggle aria-controls="mobile-navigation" aria-expanded="false">Menu</button></div>
  <nav class="mobile-nav" id="mobile-navigation" aria-label="Mobile navigation" hidden>
    ${navList(page)}
    <a href="/resume.html">Resume</a>
    ${copyButton}
  </nav>
</header>
<main class="canvas" id="main"><div class="page-wrap">
${isHome?`<div class="mobile-intro rail-intro-mobile"><h1>Casey Hudetz</h1><p>I'm a product design director in Chicago. I make things, teach what I'm learning and try to improve the places around me.</p></div>`:""}
${content}
<footer class="site-footer"><span>© 2026 Casey Hudetz</span><span><a href="/casey-hudetz-resume.pdf">Resume PDF</a> · <a href="https://www.linkedin.com/in/hudetz/" target="_blank" rel="noopener noreferrer">LinkedIn</a> · ${link("Copy email","#email","footer-email-link")}</span></footer>
</div></main>
<p class="copy-feedback" data-copy-feedback role="status" aria-live="polite" hidden></p>
<script src="/site.js?v=20261129a" defer></script>
<script data-goatcounter="https://chudetz.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
</body></html>\n`;
  }
  // The footer's email anchor is converted to a button so it copies too, consistently.
  function fixFooter(html){
    return html.replace('<a class="footer-email-link" href="#email">Copy email</a>','<button type="button" class="footer-email-link" data-copy-email="caseymhudetz@gmail.com">Copy email</button>');
  }
  const homeCases=[
    {
      title:"Stump",category:"built",meta:"BUILT · CHICAGO",
      desc:"A tree comes down. Why doesn't a replacement request go up? Pairs city removal and planting records to show where the handoff breaks in East Lakeview.",
      src:"/images/neighborhood/stump.jpg",alt:"Stump tool mapping tree removals and planting requests in East Lakeview",
      detail:"/neighborhood/stump/",actions:[["Open Stump ↗","https://stump.hudetz.workers.dev/"]]
    },
    {
      title:'The "Bug-Free" Workforce',category:"ideas",meta:"IDEAS · SMASHING MAG & NIVAN 2026",
      desc:"How AI efficiency quietly strips out the small exchanges that build trust and strong teams.",
      src:"https://pub-33c339dfe3744f5f80778dd1a1ec7888.r2.dev/bug-free-workforce.png",alt:"Title image for The Bug-Free Workforce talk",
      detail:"/ideas/#bug-free",actions:[["Read in Smashing Magazine ↗","https://www.smashingmagazine.com/2026/04/bug-free-workforce-ai-disrupting-teams/"],["Talk details","/ideas/#bug-free"]]
    },
    {
      title:"Gone",category:"built",meta:"BUILT · AI & 311",
      desc:"Turn one street photo into the right 311 report without making residents learn municipal bureaucracy first.",
      src:"/images/neighborhood/gone.jpg",alt:"Gone prototype interface for a Chicago 311 request",
      detail:"/neighborhood/gone/",actions:[["Try Gone ↗","https://gone.hudetz.workers.dev/"]]
    },
    {
      title:"Cross Broadway",category:"built",meta:"BUILT · GAME & DATA",
      desc:"Make it from Cornelia to Belmont as traffic accelerates at every corner, then see the real crash data behind it.",
      src:"/images/cross-broadway.png",alt:"Cross Broadway game screenshot",
      detail:"/neighborhood/cross-broadway/",actions:[["Play the game ↗","https://crossing-broadway.hudetz.workers.dev/"]]
    },
    {
      title:"A Mural for Wendt Park",category:"creative built",meta:"PUBLIC ART · CHICAGO SUN-TIMES",
      desc:"Helping bring permanent public art to a neighborhood park in East Lakeview.",
      src:"/images/murals.jpg",alt:"Photograph of the completed Wendt Park mural",
      detail:"/stories/#wendt-mural",actions:[["Read Sun-Times story ↗","https://chicago.suntimes.com/murals-mosaics/2024/08/30/chicago-murals-ryan-tova-katz-wendt-park-nettelhorst-school"]]
    },
    {
      title:"Edgar",category:"creative",meta:"STORY · PERSONAL",
      desc:"We were kids and didn't know any better. I'll never forget my mother's face as she put her hand to her mouth and slowly backed out of the room.",
      quote:"We were kids and didn't know any better.",
      detail:"/stories/#edgar",actions:[["Read story ↗","/stories/#edgar"]]
    }
  ];
  function homeCard(c){
    return `<article class="work-card" data-category="${E(c.category)}">
      ${media(c.src,c.alt,c.detail,false,c.quote||null)}
      <div class="card-copy"><span class="meta">${E(c.meta)}</span>
      <h2><a href="${E(c.detail)}">${E(c.title)}</a></h2>
      <p>${E(c.desc)}</p>
      <div class="card-actions">${c.actions.map(x=>link(x[0],x[1],x[1].startsWith("http")?"action-link":"action-link action-link--quiet")).join("")}</div>
      </div></article>`;
  }
  const homeIndex=[
    ["All Neighborhood Lab Experiments","Collection","/neighborhood/"],
    ["Jurisdiction","Civic tool","https://jurisdiction.hudetz.workers.dev/"],
    ["The BEAR Test","AI framework","/ideas/#bear-test"],
    ["Oh Egads! Preserving Your Creative Voice in the Age of AI","Essay","/ideas/#oh-egads"],
    ["For the Ages","Short film","/stories/#for-the-ages"],
    ["Keynotes, Talks & Stage Record","Speaking","/ideas/#stage"]
  ];
  const indexRows=items=>items.map(([name,tag,url])=>`<a class="index-row" href="${E(url)}"${url.startsWith("http")?' target="_blank" rel="noopener noreferrer"':""}><span class="index-row-title">${E(name)}</span><span class="tag">${E(tag)}</span><span class="go" aria-hidden="true">↗</span></a>`).join("\n");
  const home=fixFooter(shell({page:"home",title:"Casey Hudetz | Selected Work",description:"Selected design work, civic tools, writing, films and public art by Casey Hudetz in Chicago.",content:`
<section class="filter-area" aria-labelledby="work-title">
  <div class="filters" data-filter-controls="work-grid" aria-label="Filter selected work">
    <button type="button" data-filter="all" aria-pressed="true">All</button>
    <button type="button" data-filter="built" aria-pressed="false">Built</button>
    <button type="button" data-filter="ideas" aria-pressed="false">Ideas</button>
    <button type="button" data-filter="creative" aria-pressed="false">Films &amp; Art</button>
    <span class="filter-status" data-filter-status aria-live="polite"></span>
  </div>
  <div class="page-top"><div><h1 class="page-title" id="work-title">Selected Work</h1>
  <p class="page-lead">I lead product design teams and make things outside work. These are six that tell the story better than a job title.</p></div><span class="page-top-note">Six selections / Chicago</span></div>
  <div id="work-grid" class="work-grid">${homeCases.map(homeCard).join("\n")}</div>
</section>
<section class="section-block" aria-labelledby="more-title"><hr class="hr">
  <h2 class="section-heading" id="more-title">More Across the Site</h2>
  <div class="index-list">${indexRows(homeIndex)}</div>
</section>`}));

  const bySlug=Object.fromEntries(projects.map(p=>[p.slug,p]));
  const labs=[];
  for(const p of projects){
    const cat=["stump","gone","civic-data-visualizations"].includes(p.slug)?"tools":"experiments";
    const label=p.slug==="civic-data-visualizations"?"View the maps":p.slug==="cross-broadway"?"Play the game":p.slug==="east-lakeview-ledger"?"Read the Ledger":p.slug==="stump"?"Open Stump":p.slug==="gone"?"Try Gone":"Read the experiment";
    const direct=p.slug==="civic-data-visualizations"?`/neighborhood/${p.slug}/`:p.artifacts?.find(a=>/^(https?:)/.test(a.href)&&!a.href.includes("github.com")&&!a.href.includes("rentahuman.ai")&&!a.href.includes("data.cityofchicago.org"))?.href||`/neighborhood/${p.slug}/`;
    labs.push({title:p.title,cat,meta:p.category,desc:p.question,src:p.image,alt:p.imageAlt||`${p.title} project image`,detail:`/neighborhood/${p.slug}/`,action:[label+" ↗",direct],contain:p.imageFit==="contain"});
  }
  // The collection includes tools that previously lived inside the visualizations page.
  const visualization=bySlug["civic-data-visualizations"];
  const jurisdiction=visualization.visualizations.find(v=>v.title==="Jurisdiction");
  labs.push({title:"Jurisdiction",cat:"tools",meta:"Civic responsibility",desc:"Which agency is responsible for this particular place?",src:"/images/neighborhood/jurisdiction.jpg",alt:"Jurisdiction tool showing Chicago civic boundaries",detail:jurisdiction.open,action:["Open Jurisdiction ↗",jurisdiction.open]});
  for(const v of visualization.visualizations.filter(v=>v.title!=="Jurisdiction")){
    labs.push({title:v.title,cat:"tools",meta:"Public data",desc:v.focus,src:"/images/neighborhood/previews/"+({"Bike Crashes":"bike","Scoot":"scoot","The Rats of Lakeview":"rats","Graffiti in the 44th Ward":"graffiti","Lakeview Brain":"lakeview-brain"}[v.title])+".png",alt:v.title+" original interactive map screenshot",detail:v.open,action:["Open visualization ↗",v.open],contain:true});
  }
  const muralURL="https://chicago.suntimes.com/murals-mosaics/2024/08/30/chicago-murals-ryan-tova-katz-wendt-park-nettelhorst-school";
  labs.push({title:"A Mural for Wendt Park",cat:"art",meta:"Public art",desc:"Helping bring permanent public art to a neighborhood park.",src:"/images/murals.jpg",alt:"Wendt Park mural",detail:"/stories/#wendt-mural",action:["Read Sun-Times story ↗",muralURL]});
  function labCard(c){
    return `<article class="lab-card" data-category="${E(c.cat)}">
      ${media(c.src,c.alt,c.detail,c.contain)}
      <div class="card-copy"><span class="meta">${E(c.meta)}</span><h3><a href="${E(c.detail)}"${/^https?:/.test(c.detail)?' target="_blank" rel="noopener noreferrer"':""}>${E(c.title)}</a></h3>
      <p>${E(c.desc)}</p><div class="card-actions">${link(c.action[0],c.action[1])}</div></div></article>`;
  }
  const lab=fixFooter(shell({page:"lab",title:"Neighborhood Lab | Casey Hudetz",description:"Small tools, maps, games and public art built in East Lakeview, Chicago.",content:`
<header class="page-top"><div><h1 class="page-title">Neighborhood Lab</h1><p class="page-lead">Small tools, maps, games, and public art built in East Lakeview. Each starts with an everyday city frustration and turns it into something you can see or act on.</p></div><span class="page-top-note">${labs.length} things / East Lakeview</span></header>
<section class="filter-area" aria-label="Explore neighborhood projects">
  <div class="filters" data-filter-controls="lab-grid" aria-label="Filter neighborhood projects">
    <button type="button" data-filter="all" aria-pressed="true">All</button>
    <button type="button" data-filter="tools" aria-pressed="false">Tools &amp; Maps</button>
    <button type="button" data-filter="experiments" aria-pressed="false">Games &amp; Experiments</button>
    <button type="button" data-filter="art" aria-pressed="false">Art &amp; Place</button>
    <span class="filter-status" data-filter-status aria-live="polite"></span>
  </div>
  <div id="lab-grid" class="lab-grid">${labs.map(labCard).join("\n")}</div>
</section>`}));

  const essayBody=(key)=>String(essays[key]||"").replace(/^\s*<h1[^>]*>[\s\S]*?<\/h1>/i,"").replace(/DocuSign/g,"Docusign");
  const essay=(id,name,description,key)=>`<article class="essay-block" id="${id}"><h3>${E(name)}</h3>
<p>${E(description)}</p>
<details><summary>Read the essay</summary><div class="prose">${essayBody(key)}</div></details></article>`;
  const ideaMedia=[
    ["bear-test","The BEAR Test","A framework for evaluating emerging technology.","https://vimeo.com/757004803","https://vumbnail.com/757004803.jpg"],
    ["day-to-day","How AI Will Impact Day to Day Product Design","A talk about the practical changes AI brings to design work.","https://www.youtube.com/watch?v=xftUuDSEw7U","https://img.youtube.com/vi/xftUuDSEw7U/hqdefault.jpg"],
    ["craft-creativity","Craft & Creativity in the Age of AI","A talk at IxDA about where tools help and where judgment still matters.","https://pub-33c339dfe3744f5f80778dd1a1ec7888.r2.dev/IxDA-web.mp4","https://vumbnail.com/988581789.jpg"],
    ["ai-native","Raising an AI Native","A discussion about children growing up with AI.","https://www.youtube.com/watch?v=ZZGVLPggVBQ","https://img.youtube.com/vi/ZZGVLPggVBQ/hqdefault.jpg"],
    ["black-mirror","Black Mirror and the Power of Speculative Design","Using imagined futures to ask better questions about technology.","https://www.youtube.com/watch?v=R2w27TPQxDk","https://img.youtube.com/vi/R2w27TPQxDk/hqdefault.jpg"],
    ["fuego","Fuego UX Interview: Integrating New Generative AI Models","A conversation about putting new models into real products.","https://www.youtube.com/watch?v=GTbPWaMTnsQ","https://img.youtube.com/vi/GTbPWaMTnsQ/hqdefault.jpg"]
  ];
  const mediaRows=rows=>rows.map(([id,title,desc,url,img])=>`<a class="media-row" href="${E(url)}" target="_blank" rel="noopener noreferrer" id="${E(id)}">
<img src="${E(img)}" alt="${E(title)} video thumbnail" loading="lazy">
<div class="media-row-copy"><span class="meta">Talk / Recording</span><h3>${E(title)}</h3><p>${E(desc)}</p></div><span class="go" aria-hidden="true">↗</span></a>`).join("\n");
  const stage=[
    ["SXSW","Austin / Speaker","2018, 2019, 2022"],
    ["Nivan Conference","Chicago / Speaker","2026"],
    ["UX STRAT","Keynote","2023, 2024"],
    ["DDX","Munich / Keynote","2024"],
    ["uxcon","Vienna / Speaker","2024"],
    ["Design Matters","Copenhagen / Speaker","2023"],
    ["Gather Festival","Stockholm / Keynote","2022"],
    ["IxDA Chicago","Host",""],
    ["General Assembly","Instructor",""],
    ["Stanford d.school","Apprentice",""]
  ];
  const ideas=fixFooter(shell({page:"ideas",title:"Talks, Writing & Stage | Casey Hudetz",description:"Essays, keynotes and frameworks on AI, product design and keeping teams human.",content:`
<header class="page-top"><div><h1 class="page-title">Talks, Writing &amp; Stage</h1>
<p class="page-lead">Essays, keynotes, and frameworks on AI, product design, and keeping teams human.</p></div></header>
<section class="section-block" aria-labelledby="writing-heading">
<h2 class="section-heading" id="writing-heading">Selected Writing</h2><p class="section-intro">A few ideas I've felt compelled to put into words.</p>
<article class="essay-block" id="bug-free">
  <span class="meta">Smashing Magazine · Nivan 2026</span>
  <h3>The "Bug-Free" Workforce</h3>
  <p>How AI efficiency quietly strips out the small exchanges that build trust and strong teams.</p>
  <div class="card-actions">${link("Read in Smashing Magazine ↗","https://www.smashingmagazine.com/2026/04/bug-free-workforce-ai-disrupting-teams/")}${link("Watch Nivan 2026 talk ↗","https://www.youtube.com/watch?v=LIRUpfGBq_U")}</div>
</article>
${essay("oh-egads","Oh Egads! Preserving Your Creative Voice in the Age of AI","An argument for keeping some of the creative process stubbornly your own.","oegads")}
${essay("managers","In the Age of AI, We're All Managers Now","Working with AI increasingly resembles leading an imperfect team.","managers")}
</section>
<section class="section-block" aria-labelledby="talks-heading"><hr class="hr"><h2 class="section-heading" id="talks-heading">Talks, Frameworks &amp; Interviews</h2>
<p class="section-intro">Watch the talks and conversations, rather than another row of uncaptioned play buttons.</p>
<div class="media-list">${mediaRows(ideaMedia)}</div>
<p style="margin-top:18px;color:var(--ink-secondary);font-size:13px">More conversations: ${link("Podcast episode ↗","https://open.spotify.com/embed/episode/7JbtXSEqggVHz4RrThFoUo?utm_source=generator")} · ${link("Another podcast episode ↗","https://open.spotify.com/embed/episode/3PGbFJvdOPo94aSC5rYCA4?utm_source=generator")}</p>
</section>
<section class="section-block" id="stage" aria-labelledby="stage-heading"><hr class="hr">
<h2 class="section-heading" id="stage-heading">On Stage &amp; Teaching</h2>
<p class="section-intro">A selection of talks, events, hosting and teaching.</p>
<div class="stage-table-wrap"><table class="stage-table">
<thead><tr><th>Event / Venue</th><th>Role / City</th><th>Year(s)</th></tr></thead>
<tbody>${stage.map(([event,role,years])=>`<tr><td>${E(event)}</td><td>${E(role)}</td><td>${E(years||"—")}</td></tr>`).join("")}</tbody>
</table></div></section>`}));

  const filmMedia=[
    ["cloud-gate","Cloud Gate portrait","An early visual experiment in Chicago.","https://www.youtube.com/watch?v=WM2WLcx0w7g","https://img.youtube.com/vi/WM2WLcx0w7g/hqdefault.jpg"],
    ["architecture","Architectural light study","A study of light, form and movement.","https://www.youtube.com/watch?v=1KRcJfqbw4M","https://img.youtube.com/vi/1KRcJfqbw4M/hqdefault.jpg"],
    ["comedy","Comedy film","A short comedy film from the archive.","https://www.youtube.com/watch?v=KXya1wdbLeA","https://img.youtube.com/vi/KXya1wdbLeA/hqdefault.jpg"]
  ];
  const stories=fixFooter(shell({page:"stories",title:"Films, Stories & Art | Casey Hudetz",description:"Short films, personal essays, visual studies and public art made outside the product world.",content:`
<header class="page-top"><div><h1 class="page-title">Films, Stories &amp; Art</h1><p class="page-lead">Short films, personal essays, visual studies, and public art made outside the product world.</p></div></header>
<section class="section-block" aria-labelledby="film-heading"><h2 class="section-heading" id="film-heading">Short Films &amp; Visual Studies</h2>
<article class="stories-feature" id="for-the-ages">
<a href="https://pub-33c339dfe3744f5f80778dd1a1ec7888.r2.dev/For%20The%20Ages%20Final.mp4" target="_blank" rel="noopener noreferrer"><img src="https://vumbnail.com/925929667.jpg" alt="For the Ages short film thumbnail" loading="lazy"></a>
<div><span class="meta">Short film</span><h3>For the Ages</h3><p>A short film from the archive.</p>${link("Watch the film ↗","https://pub-33c339dfe3744f5f80778dd1a1ec7888.r2.dev/For%20The%20Ages%20Final.mp4")}</div>
</article>
<div class="media-list">${mediaRows(filmMedia)}</div>
</section>
<section class="section-block" id="edgar" aria-labelledby="edgar-heading"><hr class="hr">
<h2 class="section-heading" id="edgar-heading">Personal Writing</h2>
<article class="essay-block"><span class="meta">Story · Personal</span><h3>Edgar</h3>
<div class="prose">${essayBody("edgar")}</div></article>
</section>
<section class="section-block" id="wendt-mural" aria-labelledby="mural-heading"><hr class="hr">
<h2 class="section-heading" id="mural-heading">Public Art</h2>
<article class="stories-feature"><img src="/images/murals.jpg" alt="Wendt Park mural in Chicago" loading="lazy">
<div><span class="meta">East Lakeview · Public art</span><h3>A Mural for Wendt Park</h3>
<p>Helping bring permanent public art to a neighborhood park in East Lakeview.</p>
${link("Read the Sun-Times story ↗",muralURL)}</div></article>
<div class="photo-grid"><img src="/images/murals.jpg" alt="Completed Wendt Park mural" loading="lazy"><img src="/images/murals-2.jpg" alt="Detail of the mural project" loading="lazy"><img src="/images/murals-3.jpg" alt="Mural in its neighborhood setting" loading="lazy"></div>
</section>`}));
  return {"index.html":home,"neighborhood/index.html":lab,"ideas/index.html":ideas,"stories/index.html":stories};
}

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const projects=JSON.parse(fs.readFileSync(path.join(root,'neighborhood/projects.json'),'utf8')).projects;
const essays=Object.fromEntries(['oegads','managers','edgar'].map(x=>[x,fs.readFileSync(path.join(root,'content/essays',x+'.html'),'utf8')]));
const pages=buildSite(projects,essays);
let stale=false;const check=process.argv.includes('--check');
for(const [file,html] of Object.entries(pages)){
 const target=path.join(root,file);
 if(check){if(!fs.existsSync(target)||fs.readFileSync(target,'utf8')!==html){console.error('Stale: '+file);stale=true;}}
 else {fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,html,'utf8');console.log('Wrote '+file);}
}
if(check){if(stale)process.exitCode=1;else console.log('All four Editorial Split-Desk pages are current.');}
