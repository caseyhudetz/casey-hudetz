// Self-audit for Editorial Split-Desk. Run after both static generators.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const exists=p=>fs.existsSync(path.join(root,p));
const pages=['index.html','neighborhood/index.html','ideas/index.html','stories/index.html'];
const htmls=Object.fromEntries(pages.map(x=>[x,read(x)]));
const projects=JSON.parse(read('neighborhood/projects.json')).projects;
const css=read('styles.css'),script=read('site.js');
const failures=[];
const check=(ok,label)=>{if(!ok)failures.push(label);else console.log('PASS '+label)};

check(read('CNAME').trim()==='caseyhudetz.com','CNAME and custom domain');
check(exists('resume.html')&&exists('casey-hudetz-resume.pdf'),'Both resume paths are preserved');
check(exists('archive/index-2026.html'),'Unmodified historical homepage archived');
check(projects.length===8&&new Set(projects.map(x=>x.slug)).size===8,'Eight source experiments are present');
const lab=htmls['neighborhood/index.html'];
for(const p of projects){
  check(lab.includes('/neighborhood/'+p.slug+'/')&&exists('neighborhood/'+p.slug+'/index.html'),'Neighborhood project preserved: '+p.slug);
  for(const artifact of p.artifacts||[]) {
    if(artifact.href.startsWith('https:')) check(exists('neighborhood/'+p.slug+'/index.html')&&read('neighborhood/'+p.slug+'/index.html').includes(artifact.href.replace(/&/g,'&amp;')),'Project artifact still linked: '+p.slug+' '+artifact.label);
  }
}
const maps=projects.find(p=>p.slug==='civic-data-visualizations').visualizations;
for(const m of maps){
  check(lab.includes(m.open||m.src),'Visualization linked: '+m.title);
}
check(lab.includes('jurisdiction.hudetz.workers.dev')&&lab.includes('A Mural for Wendt Park'),'Jurisdiction and Wendt Park mural in Lab');
check(exists('neighborhood/litter-picker/viewer/index.html')&&exists('neighborhood/litter-picker/manual/index.html'),'AeroReach viewer and manual preserved');
check(exists('neighborhood/visualizing-outcomes/index.html'),'Retired experiment redirect retained');
check((htmls['index.html'].match(/class="work-card"/g)||[]).length===6,'Exactly six flagship cards on home');
check((lab.match(/class="lab-card"/g)||[]).length===15,'15 discoverable neighborhood cards, including six visualizations and the mural');
check((htmls['ideas/index.html'].match(/<tr>/g)||[]).length===11,'Ten speaking credentials in stage ledger');
check(htmls['ideas/index.html'].includes('id="bug-free"')&&htmls['ideas/index.html'].includes('id="bear-test"')&&htmls['ideas/index.html'].includes('id="stage"'),'Required Ideas anchor targets');
check(htmls['stories/index.html'].includes('id="edgar"')&&htmls['stories/index.html'].includes('id="for-the-ages"'),'Stories anchors and full Edgar text');
check(pages.every(p=>htmls[p].includes('data-copy-email=')&&htmls[p].includes('id="mobile-navigation"')&&htmls[p].includes('/site.js?')),'Shared mobile menu and copy email on all four pages');
check(pages.every(p=>htmls[p].includes('aria-current="page"')&&htmls[p].includes('/styles.css?')),'Shared shell and active nav on all four pages');
check(htmls['index.html'].includes('class="mobile-intro rail-intro-mobile"')&&css.includes('@media (max-width:959px)')&&css.includes('.mobile-intro {display:block'),'Mobile bio visible without opening menu');
check(css.includes('grid-template-columns:repeat(2,minmax(0,1fr))')&&css.includes('grid-template-columns:1fr'),'Responsive two-to-one card grid');
check(!/gradient\s*\(/i.test(css)&&!/box-shadow\s*:\s*(?!none\b)/i.test(css),'No gradients or visual card shadows in new CSS');
check(!/🇦|🇩|🇸|🇺/.test(htmls['ideas/index.html']),'No flag emoji in stage list');
check(pages.every(p=>!/DocuSign|DOCUSIGN/.test(htmls[p])),'Docusign lowercase-s spelling');
const banned=/\b(?:leveraging|passionate|intersection of|holistic|human-centric|elevate|curate|craft-driven journey|bridging the gap)\b/i;
check(pages.every(p=>!banned.test(htmls[p])),'No banned marketing language on four pages');
check(pages.every(p=>htmls[p].includes('https://www.linkedin.com/in/hudetz/')),'LinkedIn preserved on all four pages');
check(htmls['index.html'].includes('https://www.smashingmagazine.com/2026/04/bug-free-workforce-ai-disrupting-teams/')&&htmls['index.html'].includes('https://gone.hudetz.workers.dev/')&&htmls['index.html'].includes('https://crossing-broadway.hudetz.workers.dev/')&&htmls['index.html'].includes('https://stump.hudetz.workers.dev/'),'Homepage app and article links preserved');
check(htmls['stories/index.html'].includes('chicago.suntimes.com/murals-mosaics/2024/08/30/')&&htmls['ideas/index.html'].includes('https://vimeo.com/757004803'),'Mural and BEAR Test links preserved');

function resolveRoute(src,from){
  const pathOnly=src.split(/[?#]/)[0];
  if(!pathOnly||pathOnly==='/')return 'index.html';
  let rel;
  if(pathOnly.startsWith('/'))rel=pathOnly.slice(1);
  else rel=path.posix.normalize(path.posix.join(path.posix.dirname(from),pathOnly));
  if(rel.endsWith('/'))rel+='index.html';
  if(!path.posix.extname(rel))rel+='/index.html';
  return rel;
}
const mainAndDetails=[...pages,...projects.map(x=>'neighborhood/'+x.slug+'/index.html')];
const imagePattern=/<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi;
let images=0,local=0;
for(const pg of mainAndDetails){
  const source=read(pg);let m;
  while((m=imagePattern.exec(source))){
    images++;
    if(!/\balt=["'][^"']*["']/.test(m[0]))failures.push('Missing image alt on '+pg+' '+m[1]);
    if(/^(?:https?:|\/\/|data:)/.test(m[1]))continue;
    local++;
    const rel=resolveRoute(m[1],pg);
    if(!exists(rel))failures.push('Broken local image path: '+pg+' -> '+m[1]+' ('+rel+')');
  }
  for(const match of source.matchAll(/(?:href|src)=["']([^"']+)["']/g)){
    const href=match[1];
    if(!href.startsWith('/'))continue;
    const rel=resolveRoute(href,pg);
    if(!exists(rel))failures.push('Broken root path: '+pg+' -> '+href+' ('+rel+')');
    const hash=href.indexOf('#');
    if(hash>=0&&href.slice(hash+1)&&exists(rel)){
      const target=read(rel),id=href.slice(hash+1);
      if(!target.includes('id="'+id+'"'))failures.push('Missing destination anchor: '+href);
    }
  }
}
console.log('Checked '+images+' images, including '+local+' local assets.');
check(!failures.some(x=>x.startsWith('Broken local image path')),'All local image src paths resolve');
check(!failures.some(x=>x.startsWith('Broken root path')),'All root-anchored href/src paths resolve');

// Lightweight interaction simulation using a small DOM stub (no network/browser dependencies).
class El {
  constructor(attrs={}){
    this.attrs={...attrs}; this.dataset={...attrs.dataset}; this.listeners={};this.hidden=false;this.textContent='';
    this.children=[];this.items={};
  }
  addEventListener(type,fn){(this.listeners[type]??=[]).push(fn)}
  dispatch(type,evt={}){for(const fn of this.listeners[type]||[])fn(evt)}
  setAttribute(k,v){this.attrs[k]=v}
  getAttribute(k){return this.attrs[k]??null}
  querySelectorAll(q){return this.items[q]||[]}
  append(){}
  remove(){}
}
const button=(filter)=>new El({'data-filter':filter,dataset:{filter}});
const bAll=button('all'),bBuilt=button('built'),bIdeas=button('ideas'),bCreative=button('creative');
bAll.setAttribute('aria-pressed','true');
const cards=[new El({'data-category':'built'}),new El({'data-category':'ideas'}),new El({'data-category':'creative built'})];
const status=new El(),bar=new El({'data-filter-controls':'grid'}),grid=new El();
bar.items['button[data-filter]']=[bAll,bBuilt,bIdeas,bCreative];
bar.items['[data-filter-status]']=[status];
bar.querySelector=(q)=>q==='[data-filter-status]'?status:null;
grid.items['[data-category]']=cards;
const copy=new El({'data-copy-email':'caseymhudetz@gmail.com'}),feedback=new El();
const menu=new El(),menuNav=new El();
menu.getAttribute=(k)=>menu.attrs[k]??null;
menuNav.items['a']=[new El()];
const documentStub={
  querySelector(q){if(q==='[data-menu-toggle]')return menu;if(q==='[data-copy-feedback]')return feedback;return null},
  querySelectorAll(q){if(q==='[data-filter-controls]')return [bar];if(q==='[data-copy-email]')return [copy];return []},
  getElementById(id){return id==='grid'?grid:id==='mobile-navigation'?menuNav:null},
  addEventListener(){},
  createElement(){return new El()}
};
let copied=null;
const context={document:documentStub,navigator:{clipboard:{writeText:async text=>{copied=text}}},setTimeout:()=>1,clearTimeout:()=>{},console};
vm.runInNewContext(script,context);
bCreative.dispatch('click');
check(cards[0].hidden&&cards[1].hidden&&!cards[2].hidden&&bCreative.getAttribute('aria-pressed')==='true','Film & Art filter handles multi-category cards');
bAll.dispatch('click');
check(cards.every(x=>!x.hidden),'All filter restores full grid');
menu.dispatch('click');
check(menu.getAttribute('aria-expanded')==='true'&&!menuNav.hidden,'Mobile menu opens');
menuNav.items['a'][0].dispatch('click');
check(menu.getAttribute('aria-expanded')==='false'&&menuNav.hidden,'Mobile menu closes after navigation');
copy.dispatch('click');
await Promise.resolve();
check(copied==='caseymhudetz@gmail.com','Copy email interaction calls clipboard');

if(failures.length) {
  console.error('\nSITE AUDIT FAILED:\n'+failures.map(x=>'- '+x).join('\n'));
  process.exit(1);
}
console.log('\nSITE AUDIT PASSED: routes, assets, copy, hierarchy, responsive CSS and simulated interactions.');
