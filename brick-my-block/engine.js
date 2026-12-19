import {DISPLAY_PARTS} from './display.js';
import {PLAYHOUSE_PARTS} from './playhouse.js';
// Brick My Block architectural compiler v1.
// Geometry is in studs horizontally and plates (3.2 mm) vertically.
// Catalog entries encode concrete part/color combinations. Recipes are not brick placements.
export const catalog={
 ...PLAYHOUSE_PARTS,
 ...DISPLAY_PARTS,
 'red:1x1':{id:4541376,file:'3005.dat',ld:320,price:.07},
 'red:1x2':{id:4539102,file:'3004.dat',ld:320,price:.10},
 'red:1x4':{id:6052777,file:'3010.dat',ld:320,price:.15},
 'red:masonry':{id:6093908,file:'98283.dat',ld:320,price:.16},
 'tan:1x1':{id:4113915,file:'3005.dat',ld:19,price:.07},
 'tan:1x2':{id:4109995,file:'3004.dat',ld:19,price:.10},
 'tan:1x4':{id:4113916,file:'3010.dat',ld:19,price:.15},
 'tan:p1x2':{id:4113917,file:'3023.dat',ld:19,price:.08},
 'tan:p1x4':{id:4113233,file:'3710.dat',ld:19,price:.12},
 'brown:1x1':{id:4211242,file:'3005.dat',ld:70,price:.10},
 'brown:1x2':{id:4211149,file:'3004.dat',ld:70,price:.12},
 'gray:1x1':{id:4211098,file:'3005.dat',ld:72,price:.07},
 'gray:1x2':{id:4211088,file:'3004.dat',ld:72,price:.10},
 'gray:2x4':{id:4211085,file:'3001.dat',ld:72,price:.21},
 'gray:p2x4':{id:4211065,file:'3020.dat',ld:72,price:.15},
 'black:1x1':{id:300526,file:'3005.dat',ld:0,price:.07},
 'black:1x2':{id:300426,file:'3004.dat',ld:0,price:.10},
 'black:1x4':{id:301026,file:'3010.dat',ld:0,price:.15},
 'black:2x2':{id:300326,file:'3003.dat',ld:0,price:.14},
 'black:2x4':{id:300126,file:'3001.dat',ld:0,price:.21},
 'black:p2x4':{id:302026,file:'3020.dat',ld:0,price:.15},
 'black:window':{id:6468344,file:'60593.dat',ld:0,price:.45},
 'green:1x2':{id:4107736,file:'3004.dat',ld:2,price:.10},
};
export const CHICAGO={
 name:'Chicago three-flat',bodyWidth:24,bodyDepth:12,stories:3,
 wall:'red',trim:'tan',windows:'black',entry:'brown',bayDepth:2,
 bays:[{offset:1,width:8,windows:[1,4]},{offset:15,width:8,windows:[1,4]}],
 centerWindows:[10,12],entrance:{offset:10,width:4},frontY:5,margin:4,
 roof:'flat-open',landscape:true,source:'Manually interpreted exterior reference; compressed display depth and illustrative interior.'
};
const K=(x,y,z)=>[x,y,z].join(',');
const shape=(dx,dy)=>Math.min(dx,dy)+'x'+Math.max(dx,dy);
export function compileArchitecture(recipe) {
 const {bodyWidth:B,bodyDepth:L,stories:F,frontY:Y,margin:X,bays=[],entrance,wall='red',trim='tan',windows='black',entry='brown',roof}=recipe;
 if(B%4||L%4||B<12||L<8||F<1||F>6||X<2||Y<3||roof!=='flat-open')throw Error('Recipe outside supported modular geometry.');
 const W=B+2*X,D=Y+L+3,bricks=[],occ=new Map(),surface=new Map(),steps=[],components=[];
 if(W%4||D%4)throw Error('Base must align with 2x4 plates.');
 function add({x,y,z,dx,dy,h=3,color,part,component}){
  const meta=catalog[color+':'+part];if(!meta)throw Error('Unknown catalog part '+color+':'+part);
  if(x<0||y<0||x+dx>W||y+dy>D||z<0)throw Error('Outside base: '+component);
  let contacts=0;const supports=new Set();
  for(let a=x;a<x+dx;a++)for(let b=y;b<y+dy;b++){
   const below=occ.get(K(a,b,z-1));if(below!==undefined&&bricks[below].z+bricks[below].h===z){contacts++;supports.add(below)}
   for(let c=z;c<z+h;c++)if(occ.has(K(a,b,c)))throw Error('Collision at '+K(a,b,c)+' '+component);
  }
  if(z>0&&!contacts)throw Error('Floating '+part+' '+component+' at '+K(x,y,z));
  const i=bricks.length,brick={x,y,z,dx,dy,h,color,part,component,contacts,supports:[...supports]};bricks.push(brick);
  for(let a=x;a<x+dx;a++)for(let b=y;b<y+dy;b++){for(let c=z;c<z+h;c++)occ.set(K(a,b,c),i);surface.set(K(a,b,z+h),i)}
 }
 function stage(name,fn){const start=bricks.length;fn();if(bricks.length>start)steps.push({name,indices:Array.from({length:bricks.length-start},(_,i)=>start+i)});}
 function rect(x,y,w,d,z,h,color,part,rot,component){
  const [a,b]=rot?[4,2]:[2,4];if(w%a||d%b)throw Error('Module requires divisible dimensions');
  for(let i=x;i<x+w;i+=a)for(let j=y;j<y+d;j+=b)add({x:i,y:j,z,dx:a,dy:b,h,color,part,component})
 }
 function course(z,cells,component,plates=false){
  let reverse=Math.floor(z/3)%2===1,coords=[...cells.keys()].map(k=>k.split(',').map(Number)).sort((a,b)=>reverse?b[1]-a[1]||b[0]-a[0]:a[1]-b[1]||a[0]-b[0]);
  for(let [ix,iy] of coords){let color=cells.get(ix+','+iy);if(!color)continue;
   let shapes=plates?[[4,1],[1,4],[2,1],[1,2]]:color==='red'&&iy===Y?[[2,1],[4,1],[1,2],[1,4],[1,1]]:[[4,2],[2,4],[4,1],[1,4],[2,1],[1,2],[1,1]],best=null;
   for(let [dx,dy] of shapes){let x=reverse?ix-dx+1:ix,y=reverse?iy-dy+1:iy,part=(plates?'p':'')+shape(dx,dy);
    if(color==='red'&&dx===2&&dy===1&&(x+z)%3!==0)part='masonry';
    if(!catalog[color+':'+part])continue;let ok=true,contact=z===0;
    for(let a=x;a<x+dx;a++)for(let b=y;b<y+dy;b++){if(cells.get(a+','+b)!==color)ok=false;if(surface.has(K(a,b,z)))contact=true}
    if(ok&&contact){best={x,y,z,dx,dy,h:plates?1:3,color,part,component};break}
   }
   if(!best)throw Error('Unbuildable course '+component+' at '+K(ix,iy,z)+' '+color);
   add(best);for(let x=best.x;x<best.x+best.dx;x++)for(let y=best.y;y<best.y+best.dy;y++)cells.delete(x+','+y)
  }
 }
 const newCells=()=>new Map(),put=(m,x,y,c)=>m.set(x+','+y,c),line=(m,x,y,w,c)=>{for(let i=x;i<x+w;i++)put(m,i,y,c)};
 const wallCells=(m,t,f)=>{
  for(let y=Y;y<Y+L;y++){put(m,X,y,wall);put(m,X+B-1,y,wall);if(t!==3){put(m,X+B/2-1,y,trim);put(m,X+B/2,y,trim)}else{put(m,X+B/2-1,y,trim);put(m,X+B/2,y,trim)}}
  // Beams at the top course; posts on every fourth stud rather than solid interior walls.
  for(let y=Y+4;y<Y+L;y+=4){
   if(t===3)line(m,X+1,y,B-2,trim);
   else for(let x=X+1;x<X+B-1;x+=4){put(m,x,y,trim);put(m,x+1,y,trim)}
  }
  // Main wall: the bays replace portions of this wall, preserving a hollow sunroom.
  for(let x=X;x<X+B;x++)if(!bays.some(b=>x>=X+b.offset&&x<X+b.offset+b.width))put(m,x,Y,wall);
  for(let b of bays){
   let bx=X+b.offset,by=Y-recipe.bayDepth;
   for(let x=bx;x<bx+b.width;x++)put(m,x,by,trim);
   for(let y=by+1;y<=Y;y++){put(m,bx,y,trim);put(m,bx+b.width-1,y,trim)}
   line(m,bx,Y,b.width,trim);if(t===3)line(m,bx,by+1,b.width,trim);else for(let xx=bx;xx<bx+b.width;xx+=2)put(m,xx,by+1,trim);
   if(t<3)for(let wx of b.windows)for(let x=bx+wx;x<bx+wx+2;x++)m.delete(x+','+by)
  }
  if(f===0&&entrance){
   let e=X+entrance.offset;
   if(t<3)for(let x=e;x<e+entrance.width;x++)put(m,x,Y,entry);
   if(t===3)for(let x=e-1;x<=e+entrance.width;x++)put(m,x,Y,trim);
  }else if(t<3)for(let w of recipe.centerWindows||[])for(let x=X+w;x<X+w+2;x++)m.delete(x+','+Y);
 };
 function windowModules(z,f){
  for(let b of bays){let bx=X+b.offset,by=Y-recipe.bayDepth;for(let w of b.windows)add({x:bx+w,y:by,z,dx:2,dy:1,h:9,color:windows,part:'window',component:'bay window'})}
  if(f>0||!entrance)for(let w of recipe.centerWindows||[])add({x:X+w,y:Y,z,dx:2,dy:1,h:9,color:windows,part:'window',component:'center window'})
 }
 function bayDeck(z,part='p1x2'){
  for(let b of bays){let bx=X+b.offset,by=Y-recipe.bayDepth;for(let x=bx;x<bx+b.width;x+=2)for(let y=by;y<Y;y++)add({x,y,z,dx:2,dy:1,h:1,color:trim,part,component:'limestone band'})}
 }
 // Footing uses perpendicular brick courses to interlock the base.
 stage('Foundation · first course',()=>rect(0,0,W,D,0,3,'black','2x4',false,'foundation'));
 stage('Foundation · interlocking course',()=>rect(0,0,W,D,3,3,'black','2x4',true,'foundation'));
 stage('Street and garden base',()=>rect(0,0,W,D,6,1,'gray','p2x4',false,'sidewalk'));
 // All ground deck is supported by base. Bay deck is a trim extension.
 stage('Ground floor deck',()=>{rect(X,Y,B,L,7,1,'gray','p2x4',false,'ground floor');bayDeck(7)});
 const base=8,storyHeight=14;
 for(let f=0;f<F;f++){
  let z=base+f*storyHeight,ordinal=['Ground','Second','Third','Fourth','Fifth','Sixth'][f];
  for(let t=0;t<4;t++){
   stage(ordinal+' floor · '+['window frames and lower walls','jambs and wall courses','upper walls','lintels and beams'][t],()=>{
    let m=newCells();wallCells(m,t,f);
    if(t===0)windowModules(z,f);
    course(z+t*3,m,ordinal+' floor walls');
   });
  }
  stage(ordinal+' floor · deck and stone band',()=>{
   rect(X,Y,B,L,z+12,1,'gray','p2x4',false,'floor deck');bayDeck(z+12);
  });
  stage(ordinal+' floor · cross-bonded deck',()=>{
   rect(X,Y,B,L,z+13,1,f===F-1?'black':'gray','p2x4',true,'floor deck');bayDeck(z+13);
  });
 }
 // Top parapet and decorative cornice; roof center stays open.
 let z=base+F*storyHeight;
 stage('Roof parapet',()=>{let m=newCells();for(let x=X;x<X+B;x++)if(!bays.some(b=>x>=X+b.offset&&x<X+b.offset+b.width))put(m,x,Y,wall);for(let b of bays){line(m,X+b.offset,Y-recipe.bayDepth,b.width,trim);for(let y=Y-recipe.bayDepth+1;y<=Y;y++){put(m,X+b.offset,y,trim);put(m,X+b.offset+b.width-1,y,trim)}}for(let y=Y;y<Y+L;y++){put(m,X,y,wall);put(m,X+B-1,y,wall)}course(z,m,'roof parapet')});
 stage('Projecting limestone cornice',()=>{for(let x=X;x<X+B;x++){let bay=bays.find(b=>x>=X+b.offset&&x<X+b.offset+b.width),front=bay?Y-recipe.bayDepth:Y;add({x,y:front-1,z:z+3,dx:1,dy:2,h:1,color:trim,part:'p1x2',component:'cornice'})}});
 // Door stoop on the ground surface; finish at ground floor height.
 // These additions are independent from upper structure and appear at the end of the booklet.
 if(entrance)stage('Front stoop and entrance detail',()=>{
  let x=X+entrance.offset;for(let a=x;a<x+entrance.width;a+=4)add({x:a,y:Y-2,z:7,dx:4,dy:2,h:1,color:'gray',part:'p2x4',component:'stoop'});
 });
 if(recipe.landscape)stage('Garden planting',()=>{
  for(let b of bays){let x=X+b.offset;for(let a=x;a<x+b.width;a+=2){add({x:a,y:Y-recipe.bayDepth-1,z:7,dx:2,dy:1,h:3,color:'green',part:'1x2',component:'planting'});if((a-x)%4===0)add({x:a,y:Y-recipe.bayDepth-1,z:10,dx:2,dy:1,h:3,color:'green',part:'1x2',component:'planting'})}}
 });
 // The top deck is shallow: open rear faces reveal a suggested interior layout, not actual rooms.
 const H=Math.max(...bricks.map(b=>b.z+b.h)),model={W,D,H,bricks,steps,floors:F,cutaway:true,recipe,engine:'architectural-compiler-v1'};
 return model;
}
export function validateArchitecture(model){
 let occ=new Map(),overlap=0,unsupported=0,unknown=0,stepErrors=0,weakConnections=0,connected=new Set();
 let membership=new Set();
 for(let [step,s] of model.steps.entries())for(let i of s.indices){if(membership.has(i)||i<0||i>=model.bricks.length)stepErrors++;membership.add(i)}
 if(membership.size!==model.bricks.length)stepErrors++;
 const order=model.steps.flatMap(s=>s.indices);
 for(let i of order){let b=model.bricks[i];if(!b)continue;let contacts=0,supported=b.z===0;
  if(!catalog[b.color+':'+b.part])unknown++;
  if(b.attachment!==undefined){let parent=model.bricks[b.attachment];if(connected.has(b.attachment)&&parent&&((parent.part==='window'&&b.part==='glass')||(parent.part==='window2'&&b.part==='glass2')||(parent.part==='window3'&&b.part==='glass3')||(parent.part==='doorframe'&&b.part==='door'))&&parent.x===b.x&&parent.y===b.y&&parent.z===b.z&&parent.dx===b.dx&&parent.dy===b.dy&&parent.h===b.h){connected.add(i)}else unsupported++;continue;}
  for(let x=b.x;x<b.x+b.dx;x++)for(let y=b.y;y<b.y+b.dy;y++){
   let j=occ.get(K(x,y,b.z-1));if(j!==undefined&&model.bricks[j].z+model.bricks[j].h===b.z){contacts++;if(connected.has(j))supported=true}
   for(let z=b.z;z<b.z+b.h;z++){let k=K(x,y,z);if(occ.has(k))overlap++;occ.set(k,i)}
  }
  if(!supported)unsupported++;else connected.add(i);if(b.z>0&&contacts===1&&b.dx*b.dy>2)weakConnections++;
 }
 return {overlap,unsupported,unknown,stepErrors,weakConnections,connected:connected.size===model.bricks.length,componentsMissing:model.bricks.length-connected.size};
}
