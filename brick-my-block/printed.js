// The 3D printed version of the same building. Loads its model and three.js only when someone opens it.
const $=id=>document.getElementById(id);
const bricks=$('bricksMode'),printed=$('printedMode'),tabs=[...document.querySelectorAll('[data-mode]')];
const badge={bricks:'Architectural study · Three display editions',printed:'Architectural study · 3D printed, 1:100 scale'};
const THREE_URL='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
// Where each piece goes when the model is pulled apart, in mm (x right, y back, z up).
const APART={plinth_front:[0,0,-38],plinth_rear:[0,40,-38],core:[0,0,0],glass_right:[22,-52,0],glass_left:[-22,-52,0],bay_right:[42,-105,0],bay_left:[-42,-105,0],
 front:[0,-34,0],entry:[0,-165,0],rear:[0,62,0],porch:[0,125,0],roof:[0,20,52],coping:[0,20,92]};
const VIEWS={model:[-.62,.34],front:[0,.05],detail:[-.34,.10],rear:[Math.PI,.12],roof:[0,1.5]};
let view=null,loading=null;

function setMode(mode,push=true){
 const isPrinted=mode==='printed';
 bricks.hidden=isPrinted;printed.hidden=!isPrinted;$('modelBadge').textContent=badge[mode];
 for(const b of tabs)b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
 if(push)history.replaceState(null,'',isPrinted?'#printed':location.pathname+location.search);
 if(!isPrinted){window.dispatchEvent(new Event('resize'));return}
 if(view){view.resize();return}
 loading??=start().catch(e=>{loading=null;console.error(e);$('printedStatus').textContent='The 3D view could not load. Check your connection, then switch back and try again.'});
}
tabs.forEach(b=>b.onclick=()=>setMode(b.dataset.mode));

function script(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(Error('Could not load '+src));document.head.append(s)})}

async function start(){
 $('printedStatus').textContent='Loading the model…';
 const [data]=await Promise.all([fetch('./printed.bin').then(r=>{if(!r.ok)throw Error('Model '+r.status);return r.arrayBuffer()}),window.THREE||script(THREE_URL)]);
 const T=window.THREE,n=new Uint32Array(data,0,1)[0],head=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,n)));
 const pos=new Uint16Array(data,4+n,head.verts*3),index=new Uint16Array(data,4+n+head.verts*6);
 const canvas=$('printedCanvas'),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputEncoding=T.sRGBEncoding;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(24,1,50,4000),world=new T.Group(),pieces=[];
 scene.add(world,new T.HemisphereLight('#ffffff','#b9b0a2',.72));
 const sun=new T.DirectionalLight('#fff4e2',.78);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.5;
 Object.assign(sun.shadow.camera,{left:-260,right:260,top:260,bottom:-260,near:50,far:1200});scene.add(sun,sun.target);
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
  mesh.add(new T.LineSegments(new T.EdgesGeometry(g,35),line));world.add(mesh);pieces.push([mesh,APART[p.name]||[0,0,0]]);
 }
 const floor=new T.Mesh(new T.PlaneGeometry(3000,3000),new T.ShadowMaterial({opacity:.14}));floor.rotation.x=-Math.PI/2;floor.position.y=-5.2;floor.receiveShadow=true;scene.add(floor);
 let [yaw,pitch]=VIEWS.model,mode='model',apart=0,zoom=1,queued=false;
 const target=new T.Vector3(),box=new T.Box3(),v=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3(),dir=new T.Vector3();
 function draw(){
  queued=false;const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  for(const [m,[x,y,z]] of pieces)m.position.set(x*apart,z*apart,-y*apart);
  floor.visible=pitch>0;floor.position.y=-5.2-38*apart;
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  dir.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
  world.updateMatrixWorld(true);box.setFromObject(world);
  if(mode==='detail'&&!apart){box.min.set(-78,0,110);box.max.set(78,86,150)}
  box.getCenter(target);
  camera.up.set(0,1,0);camera.position.copy(target).add(dir);camera.lookAt(target);camera.updateMatrixWorld();
  right.setFromMatrixColumn(camera.matrixWorld,0);up.setFromMatrixColumn(camera.matrixWorld,1);
  // Back away until every corner of the box fits.
  const ty=Math.tan(camera.fov*Math.PI/360)*.90,tx=ty*camera.aspect;let far=0;
  for(let i=0;i<8;i++){v.set(i&1?box.max.x:box.min.x,i&2?box.max.y:box.min.y,i&4?box.max.z:box.min.z).sub(target);const d=v.dot(dir);far=Math.max(far,d+Math.abs(v.dot(right))/tx,d+Math.abs(v.dot(up))/ty)}
  camera.position.copy(target).addScaledVector(dir,far/zoom);
  // The sun stays over the viewer's left shoulder, so no side is ever black.
  sun.position.copy(target).add(v.set(Math.sin(yaw-.75)*420,430,Math.cos(yaw-.75)*420));sun.target.position.copy(target);sun.target.updateMatrixWorld();
  renderer.render(scene,camera);
 }
 const render=()=>{if(!queued){queued=true;requestAnimationFrame(draw)}};
 const buttons=[...printed.querySelectorAll('[data-view]')];
 const mark=()=>buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===mode)));
 buttons.forEach(b=>b.onclick=()=>{mode=b.dataset.view;[yaw,pitch]=VIEWS[mode];zoom=1;mark();render()});
 const turn=a=>{yaw+=a;if(mode==='roof')pitch=VIEWS.model[1];mode='free';mark();render()};
 $('printedLeft').onclick=()=>turn(-Math.PI/4);$('printedRight').onclick=()=>turn(Math.PI/4);
 $('apart').disabled=false;$('apart').oninput=e=>{apart=e.target.value/100;render()};
 const fingers=new Map();let pinch=0;
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);pinch=0};
 canvas.onpointermove=e=>{
  const was=fingers.get(e.pointerId);if(!was)return;fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(fingers.size===2){const [a,b]=[...fingers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom=Math.min(5,Math.max(.6,zoom*d/pinch));pinch=d;render();return}
  if(mode==='detail'){zoom=1}
  yaw-=(e.clientX-was[0])*.009;pitch=Math.min(1.5,Math.max(-.1,pitch+(e.clientY-was[1])*.007));mode='free';mark();render();
 };
 canvas.onpointerup=canvas.onpointercancel=e=>{fingers.delete(e.pointerId);pinch=0};
 canvas.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();zoom=Math.min(5,Math.max(.6,zoom*Math.exp(-e.deltaY*.004)));render()},{passive:false});
 canvas.onkeydown=e=>{const k={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(!k)return;e.preventDefault();yaw+=k[0];pitch=Math.min(1.5,Math.max(-.1,pitch+k[1]));mode='free';mark();render()};
 view={resize:render};window.addEventListener('resize',()=>{if(!printed.hidden)render()});
 $('printedStatus').textContent='';mark();draw();
}
if(location.hash==='#printed')setMode('printed',false);
