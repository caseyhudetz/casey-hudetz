// The 3D printed version of the same building. Loads its model only when someone opens it.
import {loadThree,createViewer,wire} from './viewer.js?v=13';
const $=id=>document.getElementById(id);
const bricks=$('bricksMode'),printed=$('printedMode'),tabs=[...document.querySelectorAll('[data-mode]')];
const badge={bricks:'Architectural study · Three display editions',printed:'Architectural study · 3D printed, 1:100 scale'};
// Where each piece goes when the model is pulled apart, in mm (x right, y back, z up).
const APART={plinth_front:[0,0,-38],plinth_rear:[0,40,-38],core:[0,0,0],glass_right:[22,-52,0],glass_left:[-22,-52,0],bay_right:[42,-105,0],bay_left:[-42,-105,0],
 front:[0,-34,0],entry:[0,-165,0],rear:[0,62,0],porch:[0,125,0],roof:[0,20,52],coping:[0,20,92]};
// When each piece leaves, as a start and end share of the scroll. Outer pieces go first so nothing passes through its neighbor.
const WHEN={coping:[.04,.3],roof:[.1,.36],porch:[.28,.54],rear:[.36,.62],entry:[.32,.58],bay_right:[.44,.7],bay_left:[.44,.7],glass_right:[.52,.78],glass_left:[.52,.78],front:[.6,.82],plinth_front:[.72,.94],plinth_rear:[.72,.94]};
const STORY=[[0,'Scroll to take it apart'],[.05,'The stone coping and roof lift off'],[.3,'The porches, rear walls and entry slide away'],[.48,'The bays and their windows come forward'],[.64,'The red brick front pulls clear'],[.76,'The base drops and splits in two'],[.94,'All 13 pieces']];
const TURN=-.42; // how far the model turns over the whole scroll, in radians
const still=matchMedia('(prefers-reduced-motion: reduce), (max-height: 479px)'); // these visitors get the slider without the pinned scroll
let started=false,loading=null;

function setMode(mode,push=true){
 const isPrinted=mode==='printed';
 bricks.hidden=isPrinted;printed.hidden=!isPrinted;$('modelBadge').textContent=badge[mode];
 for(const b of tabs)b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
 if(push)history.replaceState(null,'',isPrinted?'#printed':location.pathname+location.search);
 if(!isPrinted){window.dispatchEvent(new Event('resize'));return}
 if(started)return;
 loading??=start().catch(e=>{loading=null;console.error(e);$('printedStatus').textContent='The 3D view could not load. Check your connection, then switch back and try again.'});
}
tabs.forEach(b=>b.onclick=()=>setMode(b.dataset.mode));

async function start(){
 $('printedStatus').textContent='Loading the model…';
 const [data]=await Promise.all([fetch('./printed.bin').then(r=>{if(!r.ok)throw Error('Model '+r.status);return r.arrayBuffer()}),loadThree()]);
 const T=window.THREE,n=new Uint32Array(data,0,1)[0],head=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,n)));
 const pos=new Uint16Array(data,4+n,head.verts*3),index=new Uint16Array(data,4+n+head.verts*6);
 const world=new T.Group(),pieces=[];
 const paint=head.palette.map(c=>new T.MeshPhongMaterial({color:new T.Color(c).convertSRGBToLinear(),flatShading:true,shininess:0,specular:'#000000'}));
 const line=new T.LineBasicMaterial({color:'#2a2320',transparent:true,opacity:.16});
 for(const p of head.parts){
  const [a,count]=p.v,xyz=new Float32Array(count*3);
  // Model axes are x right, y back, z up. Three.js wants y up.
  for(let i=0;i<count;i++){const q=(a+i)*3,x=pos[q]*head.scale+head.min[0],y=pos[q+1]*head.scale+head.min[1],z=pos[q+2]*head.scale+head.min[2];xyz[i*3]=x;xyz[i*3+1]=z;xyz[i*3+2]=130-y}
  const g=new T.BufferGeometry(),from=p.g[0][1],size=p.g.reduce((s,q)=>s+q[2],0);
  g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setIndex(new T.BufferAttribute(index.slice(from,from+size),1));
  p.g.forEach(([c,at,len],m)=>g.addGroup(at-from,len,m));
  const mesh=new T.Mesh(g,p.g.map(([c])=>paint[c]));mesh.castShadow=mesh.receiveShadow=true;
  mesh.add(new T.LineSegments(new T.EdgesGeometry(g,35),line));world.add(mesh);pieces.push([mesh,APART[p.name]||[0,0,0],WHEN[p.name]||[0,1]]);
 }
 const viewer=createViewer(T,{canvas:$('printedCanvas'),size:330,hint:$('printedHint'),tools:$('apartStory'),pageScroll:true});
 viewer.show(world,new T.Box3(new T.Vector3(-78,0,110),new T.Vector3(78,86,150)));wire(printed,viewer);window.printedViewer=viewer;
 const track=$('apartTrack'),stage=$('apartStage'),slider=$('apart'),story=$('apartStory');let shown=0;
 const ease=t=>t*t*(3-2*t);
 function pose(p){
  if(p===shown)return;
  for(const [m,[x,y,z],[from,to]] of pieces){const k=ease(Math.min(1,Math.max(0,(p-from)/(to-from))));m.position.set(x*k,z*k,-y*k)}
  viewer.drift((p-shown)*TURN);viewer.moved();shown=p;slider.value=p*100;
  const text=still.matches&&!p?'Use the slider to take it apart':STORY.filter(s=>p>=s[0]).pop()[1];if(story.textContent!==text)story.textContent=text;
 }
 // The stage stays pinned while the taller track scrolls past it. How far it has traveled is how far apart the model is.
 const pin=()=>parseFloat(getComputedStyle(stage).top)||0,room=()=>track.offsetHeight-stage.offsetHeight;
 function follow(){if(still.matches||printed.hidden||room()<=0)return;pose(Math.min(1,Math.max(0,(pin()-track.getBoundingClientRect().top)/room())))}
 addEventListener('scroll',follow,{passive:true});addEventListener('resize',follow);
 still.addEventListener('change',follow);
 slider.disabled=false;
 // The slider moves the page, so the two can never disagree.
 slider.oninput=()=>{const p=slider.value/100;if(still.matches)pose(p);else scrollTo({top:scrollY+track.getBoundingClientRect().top-pin()+p*room(),behavior:'instant'})};
 if(still.matches){story.textContent='Use the slider to take it apart';$('printedHint').textContent='Drag to turn, double-tap for a closer look'}
 follow();
 started=true;$('printedStatus').textContent='';
}
if(location.hash==='#printed')setMode('printed',false);
