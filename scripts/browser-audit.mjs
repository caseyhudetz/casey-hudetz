// Browser-level responsive and interaction smoke tests for the generated static site.
// Requires Playwright Chromium. Captures a few review screenshots as CI artifacts.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';

const base='http://127.0.0.1:8123';
const server=spawn('python3',['-m','http.server','8123','--bind','127.0.0.1'],{stdio:'ignore'});
let browser;
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const load=async (page,route='/') => {
  const response=await page.goto(base+route,{waitUntil:'domcontentloaded',timeout:20000});
  assert(response?.ok(),'Failed to load '+route+' ('+response?.status()+')');
  await page.locator('main').waitFor();
};
const noOverflow=async(page,label)=>{
  const sizes=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:window.innerWidth}));
  assert(sizes.scroll<=sizes.viewport+2,label+' overflows viewport: '+JSON.stringify(sizes));
};
try {
  for(let tries=0;tries<30;tries++){
    try {const r=await fetch(base+'/');if(r.ok)break;}catch(_){}
    await sleep(100);
  }
  browser=await chromium.launch({headless:true});
  mkdirSync('artifacts/previews',{recursive:true});
  const desktop=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
  await desktop.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async str=>{window.__copied=str}}});
  });
  await load(desktop);
  await noOverflow(desktop,'Desktop home');
  assert(await desktop.locator('.rail').isVisible(),'Desktop rail should be visible');
  assert(!(await desktop.locator('.mobile-header').isVisible()),'Mobile header should be hidden on desktop');
  assert.equal(await desktop.locator('#work-grid .work-card').count(),6);
  await desktop.locator('button[data-filter="ideas"]').click();
  assert.equal(await desktop.locator('#work-grid .work-card:visible').count(),1,'Ideas filter');
  await desktop.locator('button[data-filter="creative"]').click();
  assert.equal(await desktop.locator('#work-grid .work-card:visible').count(),2,'Films & Art filter with multi-category mural');
  await desktop.locator('button[data-filter="all"]').click();
  assert.equal(await desktop.locator('#work-grid .work-card:visible').count(),6,'Reset to All');
  const visual=await desktop.locator('.work-card').first().evaluate(el=>({shadow:getComputedStyle(el).boxShadow,border:getComputedStyle(el).borderWidth,background:getComputedStyle(document.body).backgroundColor}));
  assert.equal(visual.shadow,'none','No card drop shadow');
  assert.equal(visual.border,'1px','Hairline card');
  assert.equal(visual.background,'rgb(247, 245, 240)','Warm paper background');
  await desktop.screenshot({path:'artifacts/previews/desktop-home.png',fullPage:true});

  await load(desktop,'/neighborhood/');
  await noOverflow(desktop,'Desktop lab');
  assert.equal(await desktop.locator('#lab-grid .lab-card').count(),15);
  await desktop.locator('button[data-filter="tools"]').click();
  assert.equal(await desktop.locator('#lab-grid .lab-card:visible').count(),9);
  await desktop.locator('button[data-filter="experiments"]').click();
  assert.equal(await desktop.locator('#lab-grid .lab-card:visible').count(),5);
  await desktop.locator('button[data-filter="art"]').click();
  assert.equal(await desktop.locator('#lab-grid .lab-card:visible').count(),1);
  await desktop.locator('button[data-filter="all"]').click();
  await desktop.screenshot({path:'artifacts/previews/desktop-neighborhood.png',fullPage:true});

  const mobile=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  await mobile.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async str=>{window.__copied=str}}});
  });
  await load(mobile);
  await noOverflow(mobile,'Mobile home');
  assert(await mobile.locator('.mobile-header').isVisible(),'Mobile header not visible');
  assert(await mobile.locator('.rail-intro-mobile').isVisible(),'Home intro must be visible without menu');
  assert(!(await mobile.locator('.mobile-nav').isVisible()),'Menu must start closed');
  await mobile.locator('[data-menu-toggle]').click();
  assert(await mobile.locator('.mobile-nav').isVisible(),'Menu should open');
  assert.equal(await mobile.locator('[data-menu-toggle]').getAttribute('aria-expanded'),'true');
  await mobile.locator('.mobile-nav [data-copy-email]').click();
  await mobile.waitForFunction(()=>window.__copied==='caseymhudetz@gmail.com');
  await mobile.locator('[data-menu-toggle]').click();
  await mobile.screenshot({path:'artifacts/previews/mobile-home.png',fullPage:true});
  await mobile.locator('[data-menu-toggle]').click();
  await mobile.locator('.mobile-nav a[href="/ideas/"]').click();
  await mobile.waitForURL('**/ideas/');
  await noOverflow(mobile,'Mobile Ideas');
  assert(await mobile.locator('h1').innerText().then(x=>x.includes('Talks, Writing')),'Ideas title');
  await mobile.locator('[data-menu-toggle]').click();
  await mobile.locator('.mobile-nav a[href="/stories/"]').click();
  await mobile.waitForURL('**/stories/');
  await noOverflow(mobile,'Mobile Stories');
  assert(await mobile.locator('#edgar').count()===1,'Edgar present');
  await load(mobile,'/neighborhood/');
  await noOverflow(mobile,'Mobile Lab');
  await mobile.screenshot({path:'artifacts/previews/mobile-neighborhood.png',fullPage:true});
  for(const width of [768,959,960,1280]){
    await mobile.setViewportSize({width,height:900});
    await load(mobile,'/');
    await noOverflow(mobile,'Home at '+width+'px');
    const rail=await mobile.locator('.rail').isVisible();
    assert.equal(rail,width>=960,'Rail breakpoint '+width);
    const introduction=await mobile.locator('.rail-intro-mobile').isVisible();
    assert.equal(introduction,width<960,'Mobile intro breakpoint '+width);
  }
  // Capture actual locally served visualization interfaces for their collection cards.
  // These are screenshots of the existing apps, not synthetic or decorative replacements.
  mkdirSync('images/neighborhood/previews',{recursive:true});
  const preview=await browser.newPage({viewport:{width:1100,height:720},deviceScaleFactor:1});
  const apps=['bike','scoot','rats','graffiti','lakeview-brain'];
  for(const name of apps){
    const response=await preview.goto(base+'/neighborhood/visualizations/apps/'+name+'/',{waitUntil:'domcontentloaded',timeout:25000});
    assert(response?.ok(),'Map preview source unavailable: '+name);
    await preview.waitForTimeout(1350);
    await preview.screenshot({path:'images/neighborhood/previews/'+name+'.png',fullPage:false});
    console.log('Captured real visualization: '+name);
  }
  await preview.close();
  console.log('BROWSER AUDIT PASSED: 4 routes, filtering, copy email, rail/mobile navigation, 4 breakpoints, overflow, paper and hairlines.');
} finally {
  if(browser) await browser.close();
  server.kill('SIGTERM');
}
