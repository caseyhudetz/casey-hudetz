import {DISPLAY_VARIANTS,compileDisplay} from './display.js?v=10';
import {catalog} from './engine.js';
import {palette,inventory,exportCSV,exportJSON,exportLDraw,exportBrickLink,validateCatalogGeometry,validate} from './model.js';
import {loadThree,createViewer,wire,press} from './viewer.js?v=11';
import {buildBricks} from './bricks3d.js?v=11';
const $=id=>document.getElementById(id);
let stage=null;const groups=new Map();
const title='A Chicago Three-Flat';
let settings={variant:'facade'},model=compileDisplay(catalog,settings.variant),angle=2.65,viewMode="model",step=1;
const variantButtons=[...document.querySelectorAll('[data-variant]')],variantCache=new Map();
let printing=false;
const currency=m=>'$'+Math.round(inventory(m.bricks).reduce((sum,p)=>sum+p.quantity*p.price,0)).toLocaleString();
function variantModel(id){
 if(!variantCache.has(id))variantCache.set(id,compileDisplay(catalog,id));
 return variantCache.get(id);
}
function fileStem(){return 'brick-my-block-'+(model.variant||'footprint')}
function renderVariantThumbnails(){
 const active=model;
 for(let b of variantButtons){
  let m=variantModel(b.dataset.variant);
  b.setAttribute('aria-pressed',String(m.variant===settings.variant));
  b.querySelector('.variantDepth').textContent=(m.D*8/25.4).toFixed(1)+' in deep';
  b.querySelector('.variantMeta').textContent=m.bricks.length.toLocaleString()+' pcs · '+currency(m);
  let canvas=b.querySelector('canvas'),v=canvasContext(canvas);
  if(v){model=m;drawModel(v.ctx,v.w,v.h,m.steps.length-1,2.60,false,-1,.35,false,true)}
 }
 model=active;
}
variantButtons.forEach(b=>b.onclick=()=>{
 if(printing||settings.variant===b.dataset.variant)return;
 settings.variant=b.dataset.variant;
 update(true);
});
function shade(hex,m){let h=hex.slice(1);return '#'+[0,2,4].map(i=>Math.min(255,Math.round(parseInt(h.slice(i,i+2),16)*m)).toString(16).padStart(2,'0')).join('')}
function canvasContext(c){let rect=c.getBoundingClientRect(),dpi=Math.min(devicePixelRatio||1,2);if(!rect.width||!rect.height)return null;c.width=rect.width*dpi;c.height=rect.height*dpi;let ctx=c.getContext('2d');ctx.scale(dpi,dpi);return {ctx,w:rect.width,h:rect.height}}
function render(){
 if(stage)return;
 let info=canvasContext($('modelCanvas'));if(!info)return;if(viewMode==='roof')drawRoof(info.ctx,info.w,info.h);else drawModel(info.ctx,info.w,info.h,model.steps.length-1,angle,false,-1,viewMode==='front'||viewMode==='rear'?.06:viewMode==='detail'?.12:.30,viewMode==='detail');}
function stepBricks(i){return model.steps[i].indices.map(j=>model.bricks[j])}
function drawModel(ctx,w,h,maxStep,angle,highlight=false,isolatedFloor=-1,viewPitch=null,detail=false,thumbnail=false){
 ctx.clearRect(0,0,w,h);let included=model.steps.slice(0,maxStep+1).flatMap(s=>s.indices),range=model.floorRanges?.[isolatedFloor];
 if(range)included=included.filter(i=>{let b=model.bricks[i];return b.z>=range.bottom&&b.z+b.h<=range.top&&b.component!=='ornamental entry crown'});
 let bricks=included.map(i=>model.bricks[i]),newSet=new Set(model.steps[maxStep].indices),baseZ=Math.min(...bricks.map(b=>b.z)),height=Math.max(...bricks.map(b=>b.z+b.h));
 let co=Math.cos(angle),si=Math.sin(angle),pitch=viewPitch??(range?0.61:0.40),depth=(x,y,z)=>x*si+y*co+z*pitch*.57,raw=(x,y,z)=>[(model.W/2-x)*co+(y-model.D/2)*si,((x-model.W/2)*si+(y-model.D/2)*co)*pitch-(z-(height+baseZ)/2)*.4];
 let corners=[];for(let x of [0,model.W])for(let y of [0,detail?16:model.D])for(let z of [baseZ,detail?Math.min(height,62):height])corners.push(raw(x,y,z));
 let xx=corners.map(p=>p[0]),yy=corners.map(p=>p[1]),mnx=Math.min(...xx),mxx=Math.max(...xx),mny=Math.min(...yy),mxy=Math.max(...yy);
 let scale=Math.min((w-(thumbnail?4:44))/(mxx-mnx),(h-(thumbnail?4:58))/(mxy-mny)),project=(x,y,z)=>{let p=raw(x,y,z);return [w/2+(p[0]-(mnx+mxx)/2)*scale,(h-(thumbnail?0:20))/2+(p[1]-(mny+mxy)/2)*scale]};
 if(!highlight&&!thumbnail){ctx.save();ctx.fillStyle='#26332c15';ctx.beginPath();const outline=[[0,0],[model.W,0],[model.W,model.D],[0,model.D]];for(let j=0;j<outline.length;j++){let [px,py]=project(...outline[j],baseZ);j?ctx.lineTo(px+3,py+5):ctx.moveTo(px+3,py+5)}ctx.closePath();ctx.filter='blur(5px)';ctx.fill();ctx.restore()}
 let occ=new Set(),K=(x,y,z)=>x+','+y+','+z;for(const b of bricks)for(let x=b.x;x<b.x+b.dx;x++)for(let y=b.y;y<b.y+b.dy;y++)for(let z=b.z;z<b.z+b.h;z++)occ.add(K(x,y,z));
 let faces=[];
 const add=(points,color,studs=[],fresh=false,detail=null)=>{let d=points.reduce((sum,p)=>sum+depth(...p),0)/points.length;faces.push({points,color,d,studs,fresh,detail})};
 const box=(x,y,z,X,Y,Z,col,fresh,studs=[],masonry=false,force=false)=>{
  const front=(co<0?y:Y),side=si>0?X:x;
  if(force||!occ.has(K(si>0?X:x-1,Math.floor(y),Math.floor(z))))add([[side,y,z],[side,Y,z],[side,Y,Z],[side,y,Z]],shade(col,.76),[],fresh);
  if(force||!occ.has(K(Math.floor(x),co>0?Y:y-1,Math.floor(z))))add([[x,front,z],[X,front,z],[X,front,Z],[x,front,Z]],shade(col,.92),[],fresh,masonry?{x,X,front,z,Z}:null);
  if(force||studs.length)add([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],shade(col,1.13),studs,fresh);
 };
 for(let i of included){const b=model.bricks[i];let {x,y,z,dx,dy}=b,X=x+dx,Y=y+dy,Z=z+b.h,col=palette[b.color].hex,fresh=newSet.has(i);
 if(['window','window2','window3','doorframe','glass','glass2','glass3','door'].includes(b.part)){
  // Side-facing sash modules and their inserts use the same orientation.
  let side=dy>dx,len=side?dy:dx,bar=.15,rail=.76;
  const frameBox=(u,v,l,k,c)=>side?box(x,y+u,z+v,X,y+l,z+k,c,fresh,[],false,true):box(x+u,y,z+v,x+l,Y,z+k,c,fresh,[],false,true);
  const pane=(u,v,l,k,c,lift=0)=>{
   // lift nudges door lights toward the viewer so they never sort behind the door leaf.
   const mid=(side?x:y)+.50+lift*(side?(si>0?1:-1):(co>0?1:-1));
   add(side?[[mid,y+u,z+v],[mid,y+l,z+v],[mid,y+l,z+k],[mid,y+u,z+k]]:[[x+u,mid,z+v],[x+l,mid,z+v],[x+l,mid,z+k],[x+u,mid,z+k]],c,[],fresh);
  };
  if(b.part==='glass'||b.part==='glass2'||b.part==='glass3'){
   pane(bar,.75,len-bar,b.h-.75,'#9dbbc4');
   pane(bar+.08,b.h*.60,len-bar-.08,b.h-.86,'#cbdce0');
  }else if(b.part==='door'){
   pane(.27,.45,len-.27,b.h-.45,'#5c3b2f');
   for(let r=0;r<2;r++)for(let c=0;c<2;c++)pane(.42+c*(len-.84)/2,7+r*4.5,.42+(c+1)*(len-.84)/2-.19,11.1+r*4.5,'#a3babe',.30);
  }else{
   frameBox(0,0,bar,b.h,col);frameBox(len-bar,0,len,b.h,col);
   frameBox(bar,0,len-bar,rail,col);frameBox(bar,b.h-rail,len-bar,b.h,col);
  }continue;
 }
 if(b.part==='leaf'){
  const cx=x+dx/2,cy=y+dy/2;
  for(let [ux,uy] of [[-1,0],[-.65,-.70],[.15,-1],[.85,-.55],[1,.45],[.15,1],[-.8,.6]]){
   let ex=cx+ux*(dx/2-.10),ey=cy+uy*(dy/2-.10),vx=-uy*.34,vy=ux*.34,midX=(cx+ex)/2,midY=(cy+ey)/2;
   add([[cx,cy,Z],[midX+vx,midY+vy,Z+.04],[ex,ey,Z+.03],[midX-vx,midY-vy,Z+.04]],shade(col,.86+(ux+1)*.14),[],fresh);
  }continue;
 }
 if(b.part==='round2x2'){
  let cx=x+dx/2,cy=y+dy/2,n=18,r=.92,ring=Array.from({length:n},(_,j)=>[cx+Math.cos(j*2*Math.PI/n)*r,cy+Math.sin(j*2*Math.PI/n)*r]);
  for(let j=0;j<n;j++){let a=ring[j],c=ring[(j+1)%n];add([[...a,z],[...c,z],[...c,Z],[...a,Z]],shade(col,.70+.27*(Math.cos(j*2*Math.PI/n-angle)+1)/2),[],fresh)}
  add(ring.map(p=>[...p,Z]),shade(col,1.1),[],fresh);continue;
 }
 // Only draw fully exposed faces by stud strip, preserving actual seams.
 const streaks=(start,end,pred,emit)=>{let k=start;while(k<end){if(!pred(k)){k++;continue}let a=k;while(k<end&&pred(k))k++;emit(a,k)}};
 const exposed=(a,d)=>{for(let k=z;k<Z;k++)if(!occ.has(K(a,d,k)))return true;return false};
 const side=si>0?X:x,front=co>0?Y:y;
 streaks(y,Y,j=>exposed(si>0?X:x-1,j),(a,d)=>add([[side,a,z],[side,d,z],[side,d,Z],[side,a,Z]],shade(col,.76),[],fresh,b.part==='masonry'?{x:a,X:d,front:side,z,Z,side:true}:null));
 streaks(x,X,j=>exposed(j,co>0?Y:y-1),(a,d)=>add([[a,front,z],[d,front,z],[d,front,Z],[a,front,Z]],shade(col,.92),[],fresh,b.part==='masonry'?{x:a,X:d,front,z,Z}:null));
 let top=[];for(let a=x;a<X;a++)for(let d=y;d<Y;d++)if(!occ.has(K(a,d,Z)))top.push([a,d]);
 if(top.length===dx*dy)add([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],shade(col,1.12),(b.part.startsWith('tile')?[]:top.map(([a,d])=>[a+.5,d+.5,Z,col])),fresh);
 else for(let [a,d] of top)add([[a,d,Z],[a+1,d,Z],[a+1,d+1,Z],[a,d+1,Z]],shade(col,1.12),(b.part.startsWith('tile')?[]:[[a+.5,d+.5,Z,col]]),fresh);
 }
 faces.sort((a,b)=>a.d-b.d);
 for(const f of faces){ctx.beginPath();f.points.forEach((p,i)=>{let [x,y]=project(...p);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();ctx.fillStyle=f.color;ctx.fill();ctx.strokeStyle=highlight&&f.fresh?'#2a6e9e':'#20272255';ctx.lineWidth=highlight&&f.fresh?1.2:.45;ctx.stroke();
 if(f.detail){let d=f.detail,P=(u,v)=>d.side?project(d.front,u,v):project(u,d.front,v),L=P(d.x,(d.z+d.Z)/2),R=P(d.X,(d.z+d.Z)/2),C=P((d.x+d.X)/2,d.z),M=P((d.x+d.X)/2,(d.z+d.Z)/2);ctx.beginPath();ctx.moveTo(...L);ctx.lineTo(...R);ctx.moveTo(...C);ctx.lineTo(...M);ctx.strokeStyle='#d6b2a25e';ctx.lineWidth=.65;ctx.stroke()}
 for(let [x,y,z,col] of f.studs){let [px,py]=project(x,y,z+.10);ctx.fillStyle=shade(col,.72);ctx.beginPath();ctx.ellipse(px,py+scale*.05,scale*.29,scale*.15,0,0,7);ctx.fill();ctx.fillStyle=shade(col,1.22);ctx.beginPath();ctx.ellipse(px,py-scale*.05,scale*.27,scale*.13,0,0,7);ctx.fill()}}
}
function layer(ctx,w,h,i){const {W,D}=model,s=Math.min((w-26)/W,(h-35)/D),ox=(w-W*s)/2,oy=(h-D*s)/2-5;ctx.clearRect(0,0,w,h);const prior=model.steps.slice(0,i).flatMap(s=>s.indices).map(j=>model.bricks[j]);ctx.fillStyle='#d8ddd6';for(let b of prior)ctx.fillRect(ox+b.x*s,oy+(D-b.y-b.dy)*s,b.dx*s,b.dy*s);for(const b of stepBricks(i)){let x=ox+b.x*s,y=oy+(D-b.y-b.dy)*s;ctx.fillStyle=palette[b.color].hex;ctx.fillRect(x+.65,y+.65,b.dx*s-1.3,b.dy*s-1.3);ctx.strokeStyle='#16221a80';ctx.strokeRect(x+.65,y+.65,b.dx*s-1.3,b.dy*s-1.3);for(let a=0;a<b.dx;a++)for(let j=0;j<b.dy;j++){ctx.beginPath();ctx.arc(x+(a+.5)*s,y+(j+.5)*s,s*.18,0,7);ctx.strokeStyle='#ffffff65';ctx.stroke()}}ctx.fillStyle='#536159';ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillText('STREET / FRONT',w/2,oy+D*s+18)}
function stepName(i){return model.steps[i].name}
function setupChapters(){
 let sections=[['Foundation',/^(Display plinth|Foundation)/],['First story',/^First story/],['Second story',/^Second story/],['Third story',/^Third story/],['Roof',/^Closed flat roof|^Roof ·|^Roof parapet/],['Exterior finish',/^Entry planters|^Front sidewalk/]];
 let select=$('chapters');select.replaceChildren();
 for(let [name,re] of sections){let i=model.steps.findIndex(s=>re.test(s.name));if(i>=0){let option=document.createElement('option');option.value=i+1;option.textContent=name+' · step '+(i+1);select.append(option)}}
 if(!select.options.length){let option=document.createElement('option');option.value=1;option.textContent='Start';select.append(option)}
}
$('chapters').onchange=e=>{step=Number(e.target.value);stepRender()};
function stepRender(){let options=[...$('chapters').options];let active=options.filter(o=>+o.value<=step).at(-1);if(active)$('chapters').value=active.value;let info=canvasContext($('layerCanvas'));if(info)layer(info.ctx,info.w,info.h,step-1);let v=canvasContext($('stepCanvas'));if(v)drawModel(v.ctx,v.w,v.h,step-1,stepName(step-1).includes('furnishings')?.27:2.75,true);let p=inventory(stepBricks(step-1));$('stepLabel').textContent='Step '+step+' of '+model.steps.length;$('stepText').textContent=stepName(step-1);$('stepParts').innerHTML='<div class="partchips">'+p.map(x=>'<span class="partchip"><span class="colorchip" style="background:'+x.hex+'"></span>'+x.part+' · '+x.quantity+'×</span>').join('')+'</div>';$('prev').disabled=step===1;$('next').disabled=step===model.steps.length;$('stepRange').max=model.steps.length;$('stepRange').value=step}
function drawRoof(ctx,w,h){
 ctx.clearRect(0,0,w,h);let scale=Math.min((w-70)/model.W,(h-65)/model.D),ox=(w-model.W*scale)/2,oy=(h-model.D*scale)/2;
 let pix=(x,y)=>[ox+x*scale,oy+(model.D-y)*scale];
 const ordered=[...model.bricks].filter(b=>b.attachment===undefined).sort((a,b)=>a.z+a.h-b.z-b.h);
 for(let b of ordered){let [x,y]=pix(b.x,b.y+b.dy);ctx.fillStyle=b.z<2?'#dce0dc':b.component.includes('roof')||b.component.includes('slab')?'#626d70':palette[b.color].hex;ctx.fillRect(x,y,b.dx*scale,b.dy*scale);ctx.strokeStyle='#ffffff20';ctx.lineWidth=.6;ctx.strokeRect(x,y,b.dx*scale,b.dy*scale)}
 ctx.font='12px system-ui';ctx.textAlign='center';ctx.fillStyle='#536159';ctx.fillText('STREET / FRONT',w/2,oy+model.D*scale+18);
}
function update(preserveView=false){
 model=variantModel(settings.variant);step=1;if(!preserveView){viewMode='model';angle=2.65}
 $('modelTitle').textContent=title;
 const v=validate(model);
 $('sourceDetails').innerHTML='<div class=sourcefact><strong>Model notes</strong><span>Inspired by historic Chicago brick architecture and exterior photographs. The facade is shared between all three formats. Side and rear windows, roof finishes and heights are approximate. Stepped brick geometry approximates the angled bays. No imagined interiors.</span></div><div class=sourcefact>'+(!v.overlap&&!v.unsupported&&v.connected?'Digital checks: 0 collisions, 0 unsupported pieces, connected assembly. Physical build and live stock not verified.':'Design needs connection review')+'</div>';
 $('count').textContent=model.bricks.length.toLocaleString();$('price').textContent=currency(model);$('dims').textContent=model.W+' × '+model.D;$('sizeInches').textContent=(model.W*8/25.4).toFixed(1)+' × '+(model.D*8/25.4).toFixed(1)+' × '+(model.H*3.2/25.4).toFixed(1)+' in (W × D × H)';$('inventory').innerHTML=inventory(model.bricks).map(p=>'<tr><td><span class="colorchip" style="background:'+p.hex+'"></span>'+p.part+' · '+p.name+'</td><td>'+p.id+'</td><td>'+p.quantity+'</td></tr>').join('');$('variantDescription').textContent=DISPLAY_VARIANTS[model.variant].description;$('fileVariant').textContent=DISPLAY_VARIANTS[model.variant].label+' · '+model.steps.length+' steps';setupChapters();if(stage)showStage();else fullView(angle,viewMode);stepRender();renderVariantThumbnails()}
/* document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('active',b===x));for(let id of ['parts','instructions','model'])$(id).classList.toggle('hidden',id!==tab);if(tab==='instructions')stepRender()}); */
function fullView(a,v='model'){viewMode=v;angle=a;for(let [id,mode] of [['reset','model'],['frontView','front'],['rearView','rear'],['roofView','roof'],['detailView','detail']])$(id).setAttribute('aria-pressed',String(v===mode));render()}
 $('left').onclick=()=>fullView(angle-Math.PI/4);$('right').onclick=()=>fullView(angle+Math.PI/4);
 $('reset').onclick=()=>fullView(2.65);$('frontView').onclick=()=>fullView(Math.PI,'front');$('rearView').onclick=()=>fullView(0,'rear');$('roofView').onclick=()=>fullView(0,'roof');$('detailView').onclick=()=>fullView(2.96,'detail');
 let down=null;$('modelCanvas').onpointerdown=e=>{if(viewMode==='roof')return;down=e.clientX;$('modelCanvas').setPointerCapture(e.pointerId)};$('modelCanvas').onpointermove=e=>{if(down===null)return;angle+=(e.clientX-down)*.012;down=e.clientX;viewMode='model';render()};$('modelCanvas').onpointerup=$('modelCanvas').onpointercancel=()=>down=null;
$('prev').onclick=()=>{if(step>1)step--;stepRender()};$('next').onclick=()=>{if(step<model.steps.length)step++;stepRender()};$('stepRange').oninput=e=>{step=+e.target.value;stepRender()};
function save(data,name,type){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)}
$('csv').onclick=()=>save(exportCSV(model.bricks),fileStem()+'-pick-a-brick.csv','text/csv');$('json').onclick=()=>save(exportJSON(model.bricks),fileStem()+'-pick-a-brick.json','application/json');$('ldr').onclick=()=>save(exportLDraw(model),fileStem()+'.ldr','text/plain');$('bricklink').onclick=()=>save(exportBrickLink(model.bricks),fileStem()+'-wanted-list.xml','application/xml');$('engineReport').onclick=()=>save(JSON.stringify({engine:model.engine||'legacy-footprint',recipe:model.recipe||null,validation:validate(model),catalogDimensionErrors:model.engine?validateCatalogGeometry(model.bricks):null,pieces:model.bricks.length,steps:model.steps.length,parts:inventory(model.bricks)},null,2),fileStem()+'-engine-report.json','application/json');
function esc(str){return str.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
// Rasterized instruction pages, generated directly from the same brick geometry.
function pageCanvas(){let c=document.createElement('canvas');c.width=1400;c.height=1000;let ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);return {c,ctx}}
function label(ctx,text,x,y,size=24,color='#253532',weight=500){ctx.font=weight+' '+size+'px system-ui';ctx.fillStyle=color;ctx.textAlign='left';ctx.fillText(text,x,y)}
function drawTo(ctx,x,y,w,h,z,a,highlight){let c=document.createElement('canvas');c.width=w;c.height=h;drawModel(c.getContext('2d'),w,h,z,a,highlight);ctx.drawImage(c,x,y)}
function piece(ctx,p,x,y){
 let special={'2x2x3':[2,2,3],'1x2x3':[2,1,3],window3:[3,1,3],glass3:[3,1,3],window:[2,1,3],window2:[2,1,2],glass:[2,1,3],glass2:[2,1,2],door:[4,1,6],doorframe:[4,1,6],masonry:[2,1,1],round2x2:[2,2,1],leaf:[4,3,.3]};
 let spec=special[p.shape];if(!spec){let [a,b]=p.shape.replace(/^(p|tile)/,'').split('x').map(Number);spec=[b,a,/^(p|tile)/.test(p.shape)?1/3:1]}
 let [l,d,t]=spec,u=Math.min(15,76/(l+d*.55),39/(d*.38+t*1.2)),W=l*u,D=d*u*.52,H=t*u*.92,col=p.hex;
 let A=[0,D*.52],B=[W,D*.52],C=[W+D,0],E=[D,0];let poly=(pts,c)=>{ctx.beginPath();pts.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='#26332f55';ctx.lineWidth=.8;ctx.stroke()};
 ctx.save();ctx.translate(x,y);
 poly([A,B,[B[0],B[1]+H],[A[0],A[1]+H]],shade(col,.85));poly([B,C,[C[0],C[1]+H],[B[0],B[1]+H]],shade(col,.65));poly([A,B,C,E],shade(col,1.10));
 if(['window','window2','window3','doorframe'].includes(p.shape)){ctx.fillStyle='#ffffff';ctx.fillRect(u*.14,A[1]+H*.12,W-u*.28,H*.76)}
 if(!p.shape.startsWith('tile')&&!['glass','glass2','glass3','door','leaf'].includes(p.shape))for(let i=0;i<l;i++)for(let j=0;j<d;j++){ctx.beginPath();ctx.ellipse((i+.5)*u+(j+.5)*u*.52,D*.52-(j+.5)*u*.52*.52,Math.max(1,u*.25),Math.max(.8,u*.14),0,0,7);ctx.fillStyle=shade(col,1.20);ctx.fill();ctx.strokeStyle='#26332f55';ctx.stroke()}
 ctx.restore();
 label(ctx,p.quantity+'×',x+W+D+8,y+19,19,'#26332f',700);
}
function footer(ctx,n){label(ctx,'BRICK MY BLOCK  /  '+$('modelTitle').textContent,50,962,18,'#727b74');label(ctx,String(n),1330,962,18,'#727b74')}
function makePDF(pages){const enc=new TextEncoder(),chunks=[],offsets=[0];let length=0;function add(x){let u=typeof x==='string'?enc.encode(x):x;chunks.push(u);length+=u.length}function obj(n,v){offsets[n]=length;add(n+' 0 obj\n');add(v);add('\nendobj\n')}add('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] >>');for(let [i,bytes] of pages.entries()){let n=3+i*3;obj(n,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 840 600] /Resources << /XObject << /Im0 '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>');offsets[n+1]=length;add((n+1)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width 1400 /Height 1000 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n');add(bytes);add('\nendstream\nendobj\n');let cmd='q 840 0 0 600 0 0 cm /Im0 Do Q';obj(n+2,'<< /Length '+cmd.length+' >>\nstream\n'+cmd+'\nendstream')}let start=length;add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');for(let i=1;i<offsets.length;i++)add(String(offsets[i]).padStart(10,'0')+' 00000 n \n');add('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF');return new Blob(chunks,{type:'application/pdf'})}
$('guide').onclick=async()=>{let b=$('guide');if(printing)return;printing=true;variantButtons.forEach(x=>x.disabled=true);b.disabled=true;b.textContent='Creating booklet…';try{let pages=[];const capture=async c=>{let blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.91));pages.push(new Uint8Array(await blob.arrayBuffer()))};let {c,ctx}=pageCanvas();label(ctx,'BRICK MY BLOCK',50,70,24,'#447364',700);label(ctx,$('modelTitle').textContent,50,145,48,'#20302a',750);label(ctx,(model.label||'Footprint model')+'  ·  '+model.bricks.length+' pieces  ·  '+model.W+' × '+model.D+' studs  ·  '+model.steps.length+' steps',50,194,26,'#536159');drawTo(ctx,30,250,670,610,model.steps.length-1,2.86,false);drawTo(ctx,700,250,670,610,model.steps.length-1,.27,false);label(ctx,'Front',60,235,22,'#536159',650);label(ctx,model.variant==='facade'?'Back / support structure':'Rear elevation',730,235,22,'#536159',650);footer(ctx,1);await capture(c);
({c,ctx}=pageCanvas());label(ctx,'Parts inventory',50,82,48,'#20302a',750);label(ctx,'Sort the bricks by color and size before building.',50,124,24,'#536159');let all=inventory(model.bricks);for(let start=0;start<all.length;start+=20){if(start){({c,ctx}=pageCanvas());label(ctx,'Parts inventory (continued)',50,82,44,'#20302a',750)}for(let [i,p] of all.slice(start,start+20).entries()){let x=65+(i%4)*335,y=190+Math.floor(i/4)*140;piece(ctx,p,x,y);label(ctx,p.name+' · '+p.part,x,y+67,17);label(ctx,String(p.id),x,y+95,17,'#6e7970')}footer(ctx,pages.length+1);await capture(c)}
for(let z=0;z<model.steps.length;z++){b.textContent='Building PDF · '+(z+1)+' / '+model.steps.length;({c,ctx}=pageCanvas());label(ctx,String(z+1),50,84,57,'#20302a',750);label(ctx,stepName(z),132,76,30);ctx.strokeStyle='#d6dcd3';ctx.strokeRect(50,116,1300,140);let parts=inventory(stepBricks(z));for(let [i,p] of parts.entries())piece(ctx,p,75+(i%8)*158,142+Math.floor(i/8)*57);label(ctx,'Assembly view',55,303,22,'#5e6b61');drawTo(ctx,45,320,800,565,z,stepName(z).includes('furnishings')?.27:2.75,true);label(ctx,'Placement · front at bottom',880,303,22,'#5e6b61');let layerC=document.createElement('canvas');layerC.width=450;layerC.height=435;layer(layerC.getContext('2d'),450,435,z);ctx.drawImage(layerC,880,355);label(ctx,'Add the pictured pieces to this course.',880,838,18,'#727b74');footer(ctx,pages.length+1);await capture(c)}
let pdf=makePDF(pages),a=document.createElement('a');a.href=URL.createObjectURL(pdf);a.download=fileStem()+'-instructions.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}finally{printing=false;variantButtons.forEach(x=>x.disabled=false);b.disabled=false;b.textContent='Download instructions (PDF)'}};
// The flat drawing shows at once and stays as the fallback. The 3D viewer takes over when it is ready.
function showStage(){
 const T=window.THREE;if(!groups.has(model.variant))groups.set(model.variant,buildBricks(T,model));
 const {W,D}=model;stage.show(groups.get(model.variant),new T.Box3(new T.Vector3(8-W/2,0,D/2-16),new T.Vector3(W/2-8,25,D/2)));
}
async function startStage(){
 const T=await loadThree();
 $('brickCanvas').hidden=$('brickZoom').hidden=$('brickHint').hidden=false;
 try{stage=createViewer(T,{canvas:$('brickCanvas'),size:88,tools:$('brickTools'),hint:$('brickHint'),onView:m=>press($('brickTools'),m)})}catch(e){$('brickCanvas').hidden=$('brickZoom').hidden=$('brickHint').hidden=true;throw e}
 const canvas=$('modelCanvas');canvas.style.visibility='hidden';
 showStage();wire($('bricksMode'),stage);window.brickViewer=stage;
}
window.addEventListener('resize',()=>{render();stepRender();renderVariantThumbnails()});update();
startStage().catch(e=>console.warn('3D viewer unavailable, using the flat drawing',e));
