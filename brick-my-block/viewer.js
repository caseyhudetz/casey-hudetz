// One 3D viewer for both versions: drag to turn, pinch or scroll to zoom, two fingers to move, double-tap for a closer look.
const THREE_URL='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
let library=null;
export function loadThree(){
 if(window.THREE)return Promise.resolve(window.THREE);
 return library??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=THREE_URL;s.onload=()=>ok(window.THREE);s.onerror=()=>{library=null;s.remove();no(Error('three.js did not load'))};document.head.append(s)});
}
export const VIEWS={model:[-.62,.34],front:[0,.05],detail:[-.34,.10],rear:[Math.PI,.12],roof:[0,1.5]};
const LOW=-.06,HIGH=1.5,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

// size: rough model size in scene units. tools: toolbar laid over the bottom of the canvas, which framing avoids. hint: element that fades after the first touch. onView: called with the view name, or 'free'. pageScroll: up and down swipes and the wheel always move the page.
export function createViewer(T,{canvas,size,tools,hint,pageScroll=false,onView=()=>{}}){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputEncoding=T.sRGBEncoding;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(24,1,1,1000),calm=matchMedia('(prefers-reduced-motion: reduce)');
 scene.add(new T.HemisphereLight('#ffffff','#b9b0a2',.72));
 const sun=new T.DirectionalLight('#fff4e2',.78),reach=size*.85;sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=size*.0016;
 Object.assign(sun.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:size*.1,far:size*4});scene.add(sun,sun.target);
 const floor=new T.Mesh(new T.PlaneGeometry(size*12,size*12),new T.ShadowMaterial({opacity:.14}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 let object=null,box=new T.Box3(),detailBox=null,mode='model',frame=0,last=0,fit=1,holding=false;
 const goal={yaw:VIEWS.model[0],pitch:VIEWS.model[1],dist:1,at:new T.Vector3()},now={yaw:0,pitch:0,dist:1,at:new T.Vector3()};
 const dir=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3(),v=new T.Vector3(),middle=new T.Vector3();
 // Share of the canvas height that the toolbar covers.
 const covered=()=>{const h=canvas.clientHeight;return h&&tools?clamp((canvas.getBoundingClientRect().bottom-tools.getBoundingClientRect().top)/h,0,.4):0};
 const slope=()=>Math.tan(camera.fov*Math.PI/360);
 function axes(yaw,pitch){dir.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));right.set(Math.cos(yaw),0,-Math.sin(yaw));up.crossVectors(dir,right)}
 // Distance at which a box just fits, seen from this angle.
 function fitting(b,yaw,pitch){
  axes(yaw,pitch);b.getCenter(middle);const ty=slope()*.9*(1-covered()),tx=slope()*.9*camera.aspect;let far=0;
  for(let i=0;i<8;i++){v.set(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).sub(middle);const d=v.dot(dir);far=Math.max(far,d+Math.abs(v.dot(right))/tx,d+Math.abs(v.dot(up))/ty)}
  return far;
 }
 const framed=()=>mode==='detail'&&detailBox?detailBox:box;
 function measure(){box.setFromObject(object);floor.position.y=box.min.y-size*.001;fit=fitting(box,...VIEWS.model)}
 function snap(){Object.assign(now,{yaw:goal.yaw,pitch:goal.pitch,dist:goal.dist});now.at.copy(goal.at)}
 function tidy(){
  goal.pitch=clamp(goal.pitch,LOW,HIGH);goal.dist=clamp(goal.dist,fit*.07,fit*1.5);
  goal.at.clamp(box.min,box.max);
  wake();
 }
 function wake(){if(calm.matches)snap();if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}}
 function tick(t){
  frame=0;const w=canvas.clientWidth,h=canvas.clientHeight;if(!object||!w||!h)return;
  // Frame-rate independent easing: tight under the finger, softer when gliding to a view.
  const step=1-Math.exp(-Math.min(.05,Math.max(.001,(t-last)/1000))*(holding?26:9));last=t;
  now.yaw+=(goal.yaw-now.yaw)*step;now.pitch+=(goal.pitch-now.pitch)*step;now.at.lerp(goal.at,step);now.dist*=Math.pow(goal.dist/now.dist,step);
  const left=Math.abs(goal.yaw-now.yaw)+Math.abs(goal.pitch-now.pitch)+Math.abs(Math.log(goal.dist/now.dist))+now.at.distanceTo(goal.at)/now.dist;
  if(left<.0004)snap();
  draw(w,h);if(left>=.0004)frame=requestAnimationFrame(tick);
 }
 function draw(w,h){
  const ratio=renderer.getPixelRatio();if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))renderer.setSize(w,h,false);
  camera.aspect=w/h;camera.near=now.dist*.02;camera.far=now.dist+size*6;camera.setViewOffset(w,h,0,h*covered()/2,w,h);
  axes(now.yaw,now.pitch);camera.position.copy(now.at).addScaledVector(dir,now.dist);camera.up.set(0,1,0);camera.lookAt(now.at);
  floor.visible=now.pitch>.005;
  // The lamp stays over the viewer's left shoulder, as if the model sat on a turntable.
  box.getCenter(middle);sun.position.copy(middle).add(v.set(Math.sin(now.yaw-.75)*size,size*1.02,Math.cos(now.yaw-.75)*size));sun.target.position.copy(middle);
  renderer.render(scene,camera);
 }
 const name=m=>{if(mode!==m){mode=m;onView(m)}};
 function touched(){hint?.classList.add('gone')}
 setTimeout(touched,7000);
 function frameIt(){const b=framed();goal.dist=fitting(b,goal.yaw,goal.pitch);b.getCenter(goal.at);wake()}
 function view(m){
  mode=m;onView(m);const [yaw,pitch]=VIEWS[m];
  goal.yaw=yaw+Math.round((now.yaw-yaw)/(2*Math.PI))*2*Math.PI;goal.pitch=pitch;frameIt(); // the short way round
 }
 function turn(a){goal.yaw+=a;if(goal.pitch>1.2)goal.pitch=VIEWS.model[1];name('free');wake()}
 const place=e=>{const r=canvas.getBoundingClientRect();return [((e.clientX-r.left)/r.width*2-1)*camera.aspect,1-(e.clientY-r.top)/r.height*2-covered()]};
 // Zoom about a screen point, so what is under the finger or cursor stays there.
 function zoom(k,spot=[0,0]){
  const before=goal.dist;goal.dist=clamp(goal.dist*k,fit*.07,fit*1.5);axes(goal.yaw,goal.pitch);
  const d=(before-goal.dist)*slope();goal.at.addScaledVector(right,spot[0]*d).addScaledVector(up,spot[1]*d);name('free');tidy();
 }
 function pan(dx,dy){axes(goal.yaw,goal.pitch);const u=2*goal.dist*slope()/canvas.clientHeight;goal.at.addScaledVector(right,-dx*u).addScaledVector(up,dy*u);name('free');tidy()}
 function closer(e){
  if(goal.dist<fit*.55){view('model');return}
  const [x,y]=place(e),ray=new T.Raycaster();ray.setFromCamera({x:x/camera.aspect,y:y+covered()},camera);
  const hit=ray.intersectObject(object,true).find(h=>h.object.isMesh);
  if(!hit){zoom(.5,[x,y]);return}
  goal.at.copy(hit.point);goal.dist=fit*.32;name('free');tidy();
 }
 const fingers=new Map();let speed=[0,0],stamp=0,start=null,tap=null,spread=0,centre=null;
 const pair=()=>{const [a,b]=[...fingers.values()];return {d:Math.hypot(a[0]-b[0],a[1]-b[1]),c:[(a[0]+b[0])/2,(a[1]+b[1])/2]}};
 canvas.addEventListener('pointerdown',e=>{
  canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true});touched();fingers.set(e.pointerId,[e.clientX,e.clientY]);
  holding=true;speed=[0,0];stamp=e.timeStamp;start=fingers.size===1?[e.clientX,e.clientY,e.timeStamp]:null;
  if(fingers.size===1){goal.yaw=now.yaw;goal.pitch=now.pitch}else if(fingers.size===2)({d:spread,c:centre}=pair());
 });
 canvas.addEventListener('pointermove',e=>{
  const was=fingers.get(e.pointerId);if(!was)return;const dx=e.clientX-was[0],dy=e.clientY-was[1];if(!dx&&!dy)return;
  fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>8)start=null;
  if(fingers.size===2){const p=pair();if(spread>0)zoom(spread/Math.max(1,p.d),place({clientX:p.c[0],clientY:p.c[1]}));pan(p.c[0]-centre[0],p.c[1]-centre[1]);spread=p.d;centre=p.c;return}
  if(fingers.size>2||(start&&e.pointerType==='touch'))return;
  if(e.shiftKey||e.buttons&6){pan(dx,dy);return}
  // Turn more gently when zoomed in.
  const k=.0085*clamp(goal.dist/fit,.3,1),dt=Math.max(1,e.timeStamp-stamp);stamp=e.timeStamp;
  goal.yaw-=dx*k;goal.pitch=clamp(goal.pitch+dy*k*.8,LOW,HIGH);speed=[speed[0]*.6-dx*k/dt*.4,speed[1]*.6+dy*k*.8/dt*.4];name('free');wake();
 });
 function lift(e){
  if(!fingers.delete(e.pointerId))return;
  if(fingers.size){start=null;speed=[0,0];spread=0;return}
  holding=false;
  if(e.type==='pointerup'&&start&&e.timeStamp-start[2]<350){
   if(tap&&e.timeStamp-tap[2]<380&&Math.hypot(e.clientX-tap[0],e.clientY-tap[1])<32){tap=null;closer(e)}else tap=[e.clientX,e.clientY,e.timeStamp];
  }else if(e.type==='pointerup'&&e.timeStamp-stamp<70&&!calm.matches){
   // A flick keeps gliding, then settles.
   goal.yaw+=clamp(speed[0]*230,-1.6,1.6);goal.pitch=clamp(goal.pitch+clamp(speed[1]*150,-.4,.4),LOW,HIGH);
  }
  start=null;speed=[0,0];wake();
 }
 canvas.addEventListener('pointerup',lift);canvas.addEventListener('pointercancel',lift);
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!fingers.size&&document.activeElement===canvas)canvas.blur()});
 // Plain scrolling moves the page until someone clicks the model. A trackpad pinch always zooms.
 canvas.addEventListener('wheel',e=>{
  if(!e.ctrlKey&&!e.metaKey&&(pageScroll||document.activeElement!==canvas))return;e.preventDefault();touched();
  zoom(Math.exp(clamp(e.deltaY*(e.deltaMode?16:1),-120,120)*(e.ctrlKey?.010:.0022)),place(e));
 },{passive:false});
 canvas.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const go={ArrowLeft:()=>turn(-.2),ArrowRight:()=>turn(.2),ArrowUp:()=>{goal.pitch+=.12;name('free');tidy()},ArrowDown:()=>{goal.pitch-=.12;name('free');tidy()},'+':()=>zoom(.8),'=':()=>zoom(.8),'-':()=>zoom(1.25),'0':()=>view('model')}[e.key];
  if(go){e.preventDefault();touched();go()}
 });
 let seen='';
 new ResizeObserver(()=>{const w=canvas.clientWidth,h=canvas.clientHeight,key=w+'x'+h;if(!w||!h||key===seen)return;const first=!seen;seen=key;camera.aspect=w/h;if(!object)return;const share=goal.dist/fit;fit=fitting(box,...VIEWS.model);if(mode==='free')goal.dist=share*fit;else frameIt();if(first)snap();snap();wake()}).observe(canvas);
 return {
  view:m=>{touched();view(m)},turn:a=>{touched();turn(a)},zoom:k=>{touched();zoom(k)},
  // Swap the model. The angle stays, so two editions can be compared.
  show(next,detail=null){
   const first=!object;if(object)scene.remove(object);object=next;detailBox=detail;scene.add(object);
   if(canvas.clientHeight)camera.aspect=canvas.clientWidth/canvas.clientHeight;
   const share=goal.dist/fit;measure();
   if(first){view(mode);snap()}else if(mode==='free'){goal.dist=share*fit;box.getCenter(goal.at);tidy();snap()}else{frameIt();snap()}
   wake();
  },
  // Call after moving pieces: keeps the zoom level relative to the new size.
  moved(){const share=goal.dist/fit,old=box.getCenter(new T.Vector3());measure();if(mode!=='free'&&mode!=='detail')frameIt();else{goal.dist=share*fit;goal.at.add(box.getCenter(v)).sub(old);tidy()}},
  // Turn a little without counting as the visitor taking over.
  drift(a){goal.yaw+=a;wake()},
  state:()=>({yaw:now.yaw,pitch:now.pitch,zoom:fit/now.dist,mode}),
 };
}
// Wire a toolbar's data-view, data-turn and data-zoom buttons to a viewer.
export function wire(root,viewer){
 for(const b of root.querySelectorAll('[data-view]'))b.onclick=()=>viewer.view(b.dataset.view);
 for(const b of root.querySelectorAll('[data-turn]'))b.onclick=()=>viewer.turn(b.dataset.turn*Math.PI/4);
 for(const b of root.querySelectorAll('[data-zoom]'))b.onclick=()=>viewer.zoom(b.dataset.zoom==='in'?.68:1/.68);
}
export const press=(root,mode)=>root.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===mode)));
