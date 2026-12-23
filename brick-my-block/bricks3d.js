// Turns a compiled brick model into a three.js group. One unit is one stud; a plate is 0.4 studs high.
import {palette} from './model.js';
const P=.4,GLASS=['window','window2','window3','doorframe','glass','glass2','glass3','door'];
export function buildBricks(T,model){
 const {W,D,bricks}=model,occ=new Set(),K=(x,y,z)=>(x+2)+(y+2)*64+(z+2)*8192;
 for(const b of bricks)for(let x=b.x;x<b.x+b.dx;x++)for(let y=b.y;y<b.y+b.dy;y++)for(let z=b.z;z<b.z+b.h;z++)occ.add(K(x,y,z));
 const faces=new Map(),lines=[],mortar=[],studs=new Map();
 // Street is y = 0 in the brick grid and faces the viewer here, with x running left to right.
 const at=(x,y,z)=>[x-W/2,z*P,D/2-y];
 const poly=(color,pts,edge=true)=>{
  let list=faces.get(color);if(!list)faces.set(color,list=[]);const q=pts.map(p=>at(...p));
  for(let i=1;i<q.length-1;i++)list.push(...q[0],...q[i],...q[i+1]);
  if(edge)q.forEach((p,i)=>lines.push(...p,...q[(i+1)%q.length]));
 };
 const box=(c,x,y,z,X,Y,Z)=>{
  poly(c,[[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]]);poly(c,[[X,Y,z],[x,Y,z],[x,Y,Z],[X,Y,Z]]);
  poly(c,[[x,Y,z],[x,y,z],[x,y,Z],[x,Y,Z]]);poly(c,[[X,y,z],[X,Y,z],[X,Y,Z],[X,y,Z]]);
  poly(c,[[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]]);poly(c,[[x,Y,z],[X,Y,z],[X,y,z],[x,y,z]]);
 };
 const runs=(a,b,test,emit)=>{let k=a;while(k<b){if(!test(k)){k++;continue}const s=k;while(k<b&&test(k))k++;emit(s,k)}};
 for(const b of bricks){
  const {x,y,z,dx,dy,h,part}=b,X=x+dx,Y=y+dy,Z=z+h,hex=palette[b.color].hex;
  if(GLASS.includes(part)){
   const side=dy>dx,len=side?dy:dx,put=(u,v,d,U,V,E,c)=>side?box(c,x+d,y+u,z+v,x+E,y+U,z+V):box(c,x+u,y+d,z+v,x+U,y+E,z+V);
   if(part.startsWith('glass')){put(.15,.75,.46,len-.15,h-.75,.54,'#9dbbc4');put(.23,h*.6,.44,len-.23,h-.86,.56,'#cbdce0')}
   else if(part==='door'){put(.27,.45,.42,len-.27,h-.45,.58,'#5c3b2f');for(let r=0;r<2;r++)for(let c=0;c<2;c++)put(.42+c*(len-.84)/2,7+r*4.5,.38,.42+(c+1)*(len-.84)/2-.19,11.1+r*4.5,.62,'#a3babe')}
   else{put(0,0,0,.15,h,1,hex);put(len-.15,0,0,len,h,1,hex);put(.15,0,0,len-.15,.76,1,hex);put(.15,h-.76,0,len-.15,h,1,hex)}
   continue;
  }
  if(part==='leaf'){
   const cx=x+dx/2,cy=y+dy/2;
   for(const [i,[ux,uy]] of [[-1,0],[-.65,-.7],[.15,-1],[.85,-.55],[1,.45],[.15,1],[-.8,.6]].entries()){
    const ex=cx+ux*(dx/2-.1),ey=cy+uy*(dy/2-.1),wx=-uy*.36,wy=ux*.36,mx=(cx+ex)/2,my=(cy+ey)/2,rise=z+1.5+(i%2)*.6;
    poly(hex,[[cx,cy,z+.4],[mx+wx,my+wy,rise],[ex,ey,z+.7],[mx-wx,my-wy,rise]],false);
   }
   continue;
  }
  if(part==='round2x2'){
   const n=20,ring=Array.from({length:n},(_,i)=>[x+1+Math.cos(i*2*Math.PI/n)*.97,y+1+Math.sin(i*2*Math.PI/n)*.97]);
   ring.forEach((p,i)=>{const q=ring[(i+1)%n];poly(hex,[[...p,z],[...q,z],[...q,Z],[...p,Z]],false)});poly(hex,ring.map(p=>[...p,Z]),false);continue;
  }
  const open=(a,d)=>{for(let k=z;k<Z;k++)if(!occ.has(K(a,d,k)))return true;return false},bond=part==='masonry';
  // Half-brick pattern on the masonry bricks.
  const seam=(p,q)=>mortar.push(...at(...p),...at(...q)),m=(z+Z)/2,e=.012;
  runs(x,X,i=>open(i,y-1),(a,c)=>{poly(hex,[[a,y,z],[c,y,z],[c,y,Z],[a,y,Z]]);if(bond){seam([a,y-e,m],[c,y-e,m]);seam([(a+c)/2,y-e,z],[(a+c)/2,y-e,m])}});
  runs(x,X,i=>open(i,Y),(a,c)=>{poly(hex,[[c,Y,z],[a,Y,z],[a,Y,Z],[c,Y,Z]]);if(bond){seam([a,Y+e,m],[c,Y+e,m]);seam([(a+c)/2,Y+e,z],[(a+c)/2,Y+e,m])}});
  runs(y,Y,i=>open(x-1,i),(a,c)=>{poly(hex,[[x,c,z],[x,a,z],[x,a,Z],[x,c,Z]]);if(bond){seam([x-e,a,m],[x-e,c,m]);seam([x-e,(a+c)/2,z],[x-e,(a+c)/2,m])}});
  runs(y,Y,i=>open(X,i),(a,c)=>{poly(hex,[[X,a,z],[X,c,z],[X,c,Z],[X,a,Z]]);if(bond){seam([X+e,a,m],[X+e,c,m]);seam([X+e,(a+c)/2,z],[X+e,(a+c)/2,m])}});
  const bare=[];for(let i=x;i<X;i++)for(let j=y;j<Y;j++)if(!occ.has(K(i,j,Z)))bare.push([i,j]);
  if(bare.length===dx*dy)poly(hex,[[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]]);else for(const [i,j] of bare)poly(hex,[[i,j,Z],[i+1,j,Z],[i+1,j+1,Z],[i,j+1,Z]],false);
  if(!part.startsWith('tile')){let s=studs.get(hex);if(!s)studs.set(hex,s=[]);for(const [i,j] of bare)s.push(at(i+.5,j+.5,Z))}
  if(z>0){const below=[];for(let i=x;i<X;i++)for(let j=y;j<Y;j++)if(!occ.has(K(i,j,z-1)))below.push([i,j]);for(const [i,j] of below)poly(hex,[[i,j+1,z],[i+1,j+1,z],[i+1,j,z],[i,j,z]],false)}
 }
 const group=new T.Group(),paint=hex=>new T.MeshPhongMaterial({color:new T.Color(hex).convertSRGBToLinear(),flatShading:true,shininess:0,specular:'#000000',side:T.DoubleSide});
 const strokes=(list,color,opacity)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(list),3));group.add(new T.LineSegments(g,new T.LineBasicMaterial({color,transparent:true,opacity})))};
 for(const [hex,list] of faces){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(list),3));g.computeVertexNormals();const m=new T.Mesh(g,Object.assign(paint(hex),{polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}));m.castShadow=m.receiveShadow=true;group.add(m)}
 const stud=new T.CylinderGeometry(.3,.3,.21,14),M=new T.Matrix4();stud.translate(0,.105,0);
 for(const [hex,list] of studs){const mat=paint(hex);mat.flatShading=false;const m=new T.InstancedMesh(stud,mat,list.length);list.forEach((p,i)=>m.setMatrixAt(i,M.makeTranslation(...p)));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;group.add(m)}
 strokes(lines,'#1c1a18',.26);if(mortar.length)strokes(mortar,'#e8cbbd',.30);
 return group;
}
