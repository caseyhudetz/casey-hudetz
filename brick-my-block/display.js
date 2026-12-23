// V10: three independently compiled, closed architectural displays. Based on a Chicago three-flat exterior.
// Brick-grid approximation: 40 studs across ~49 feet, 77 studs deep ~94 feet.
// Rear listing exterior shows a central muted-green stair enclosure and stacked side decks.
export const DISPLAY_PARTS={
 'sandgreen:p1x4':{id:6100234,file:'3710.dat',ld:378,price:.12},
 'sandgreen:p1x2':{id:4655080,file:'3023.dat',ld:378,price:.08},
 'black:window3':{id:6424625,file:'51239.dat',ld:0,price:.58},
 'clear:glass3':{id:6581839,file:'51266.dat',ld:47,price:.20},
 'darktan:1x1':{id:6001824,file:'3005.dat',ld:28,price:.10},
 'darktan:1x2':{id:4521914,file:'3004.dat',ld:28,price:.13},
 'darktan:1x4':{id:6001822,file:'3010.dat',ld:28,price:.23},
 'darktan:masonry':{id:4646577,file:'98283.dat',ld:28,price:.17},
 'tan:p1x3':{id:4121921,file:'3623.dat',ld:19,price:.09},
 'tan:p2x2':{id:4114084,file:'3022.dat',ld:19,price:.12},
 'tan:p2x3':{id:4118790,file:'3021.dat',ld:19,price:.14},
 'tan:tile1x1':{id:4125253,file:'3070b.dat',ld:19,price:.07},
 'tan:tile1x2':{id:4114026,file:'3069b.dat',ld:19,price:.09},
 'darktan:tile1x1':{id:6055172,file:'3070b.dat',ld:28,price:.07},
 'darktan:tile1x2':{id:4496699,file:'3069b.dat',ld:28,price:.09},
 'gray:tile6x6':{id:6147337,file:'10202.dat',ld:72,price:1.28},
 'gray:tile2x4':{id:4560184,file:'87079.dat',ld:72,price:.27},
 'gray:tile1x4':{id:4211053,file:'2431.dat',ld:72,price:.13},
 'gray:tile1x2':{id:4211052,file:'3069b.dat',ld:72,price:.08},
 'gray:tile1x1':{id:4210848,file:'3070b.dat',ld:72,price:.06},
 'lightgray:tile2x4':{id:4560183,file:'87079.dat',ld:71,price:.27},
 'lightgray:tile1x4':{id:4211356,file:'2431.dat',ld:71,price:.13},
 'lightgray:tile1x2':{id:4211414,file:'3069b.dat',ld:71,price:.08},
 'lightgray:tile1x1':{id:4211415,file:'3070b.dat',ld:71,price:.06},
 'black:tile1x4':{id:243126,file:'2431.dat',ld:0,price:.11},
 'black:tile1x2':{id:306926,file:'3069b.dat',ld:0,price:.08},
 'black:tile1x1':{id:307026,file:'3070b.dat',ld:0,price:.06},

 'black:2x2x3':{id:4113241,file:'30145.dat',ld:0,price:.32},
 'black:1x2x3':{id:6228588,file:'22886.dat',ld:0,price:.25},
 'sandgreen:1x1':{id:4521948,file:'3005.dat',ld:378,price:.09},
 'sandgreen:1x4':{id:4521947,file:'3010.dat',ld:378,price:.19},
 'gray:p8x16':{id:4654613,file:'92438.dat',ld:72,price:1.40},
 'gray:p1x4':{id:4211001,file:'3710.dat',ld:72,price:.11},
 'gray:p1x2':{id:4211063,file:'3023.dat',ld:72,price:.08},
 'black:p1x1':{id:302426,file:'3024.dat',ld:0,price:.06},
 'brown:1x8':{id:4263776,file:'3008.dat',ld:70,price:.26},
 'brown:1x12':{id:4222627,file:'6112.dat',ld:70,price:.42},
};
const k=(x,y)=>x+','+y,K=(x,y,z)=>x+','+y+','+z,parse=s=>s.split(',').map(Number);
const rect=(x,y,dx,dy)=>Array.from({length:dx*dy},(_,i)=>k(x+i%dx,y+Math.floor(i/dx)));
const dims=(dx,dy)=>Math.min(dx,dy)+'x'+Math.max(dx,dy);
export const DISPLAY_VARIANTS={
 facade:{label:'Facade',description:'Detailed street-facing elevation with shallow returns, a plain back and a narrow display base.',D:20,shoulderEnd:15,wallEnd:15,deckEnd:15,towerEnd:15},
 compact:{label:'Compact',description:'Full facade, shortened side walls and the rear stair tower and balconies. Depth compressed for display.',D:48,shoulderEnd:17,wallEnd:29,deckEnd:35,towerEnd:41},
 full:{label:'Full building',description:'Full-depth footprint, sides, rear decks and stair enclosure. Closest to the measured building proportions.',D:88,shoulderEnd:29,wallEnd:59,deckEnd:67,towerEnd:80}
};
export function compileDisplay(catalog,variant='full'){
 if(!DISPLAY_VARIANTS[variant])throw Error('Unknown display format');
 const spec=DISPLAY_VARIANTS[variant],{D,shoulderEnd,wallEnd,deckEnd,towerEnd}=spec,isFacade=variant==='facade',W=48,bricks=[],steps=[],occ=new Map();
 const mask=new Set(),shell=new Set(),walls=new Set(),backDeck=new Set(),tower=new Set();
 const band=(y,a,b,target=mask)=>{for(let x=a;x<=b;x++)target.add(k(x,y))};
 // Snapped polygon with front bays, side setbacks and narrow rear stair projection.
 for(let y=4;y<=towerEnd;y++){
  if(y<=5){band(y,13,17);band(y,30,34)}
  else if(y<=7){band(y,11,19);band(y,28,36)}
  else if(y<=10)band(y,11,36);
  else if(y<=shoulderEnd)band(y,4,43);
  else if(y<=deckEnd)band(y,10,37); // everything mirrors about x = 24, the front door
  else band(y,21,28);
 }
 for(let q of mask){let [x,y]=parse(q);
  if(y<=wallEnd)shell.add(q);
  else if(x>=21&&x<=28)tower.add(q);
  else backDeck.add(q);
 }
 // Rear stair tower and brick envelope have separate walls. Balcony slabs remain accessible as exterior recesses.
 for(let q of shell){let [x,y]=parse(q);if([[1,0],[-1,0],[0,1],[0,-1],[-1,-1],[1,-1],[-1,1],[1,1]].some(([a,b])=>!shell.has(k(x+a,y+b))))walls.add(q)}
 for(let q of tower){let [x,y]=parse(q);if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>!tower.has(k(x+a,y+b))))walls.add(q)}
 const bay=(x,y)=>y<11&&((x>=11&&x<=19)||(x>=28&&x<=36));
 const front=(x,y)=>y<=11;
 const contact=(x,y,z)=>occ.get(K(x,y,z-1));
 function add(x,y,z,dx,dy,h,color,part,component){
   if(!catalog[color+':'+part])throw Error('Unknown '+color+':'+part);
   let supports=new Set(),contacts=0;for(let a=x;a<x+dx;a++)for(let b=y;b<y+dy;b++){
    let s=contact(a,b,z);if(s!==undefined){supports.add(s);contacts++}
    for(let v=z;v<z+h;v++)if(occ.has(K(a,b,v)))throw Error('Collision '+K(a,b,v)+' '+component);
   }
   if(z&&!contacts)throw Error('Floating '+K(x,y,z)+' '+part+' '+component);
   if(z&&dx*dy>2&&contacts<2)throw Error('Weak '+K(x,y,z)+' '+part+' '+component);
   let i=bricks.length; bricks.push({x,y,z,dx,dy,h,color,part,component,contacts,supports:[...supports]});
   for(let a=x;a<x+dx;a++)for(let b=y;b<y+dy;b++)for(let v=z;v<z+h;v++)occ.set(K(a,b,v),i);return i;
 }
 function attachment(p,color,part){bricks.push({...bricks[p],color,part,attachment:p,contacts:0,supports:[p]})}
 function stage(name,fn){let s=bricks.length;fn();let n=bricks.length-s;for(let a=0;a<n;a+=22)steps.push({name:name+(n>22?' · '+(a/22+1):''),indices:Array.from({length:Math.min(22,n-a)},(_,i)=>s+a+i)})}
 // Pack each plate layer into large, real catalog plates. For interior areas, add hidden columns under planned slabs.
 function pack(set,shapes,reverse=false){
  let todo=new Set(set),out=[],coords=[...todo].map(parse).sort((a,b)=>reverse?b[0]-a[0]||b[1]-a[1]:a[1]-b[1]||a[0]-b[0]);
  for(let [a,b] of coords){if(!todo.has(k(a,b)))continue;
   for(let [dx,dy] of shapes){let x=reverse?a-dx+1:a,y=reverse?b-dy+1:b,cells=rect(x,y,dx,dy);
    if(cells.every(q=>todo.has(q))){out.push({x,y,dx,dy,cells});cells.forEach(q=>todo.delete(q));break}
   }
  }
  if(todo.size)throw Error('Unpacked plate cell');return out;
 }
 const shapes=[[16,8],[8,16],[8,4],[4,8],[8,2],[2,8],[4,2],[2,4],[4,1],[1,4],[2,1],[1,2],[1,1]];
 const crossPlan=pack(mask,shapes),stoneRim=new Set([...walls].filter(q=>bay(...parse(q))));
 const deckPlan=[...pack(new Set([...mask].filter(q=>!stoneRim.has(q))),[[8,16],[16,8],[4,8],[8,4],[2,8],[8,2],[2,4],[4,2],[1,4],[4,1],[1,2],[2,1],[1,1]],true),...pack(stoneRim,[[4,2],[2,4],[2,2],[4,1],[1,4],[3,1],[1,3],[2,1],[1,2],[1,1]]).map(p=>({...p,color:'tan'}))];
 const pillarCells=new Set(),pillars=[];
 function pillar(x,y,dx,dy,color='black'){
   if(!catalog[color+':'+dims(dx,dy)])color='black';let cells=rect(x,y,dx,dy);if(cells.some(q=>walls.has(q)||pillarCells.has(q)||!mask.has(q)))return false;
   cells.forEach(q=>pillarCells.add(q));pillars.push({x,y,dx,dy,color});return true;
 }
 // Visible deck posts mark the two outer balcony corners and central enclosure edge.
 if(!isFacade)for(let p of [[10,deckEnd],[37,deckEnd],[20,deckEnd],[29,deckEnd]])pillar(...p,1,1,'sandgreen');
 // Every plate receives at least two contact studs, preferably a hidden 2×2 interior column.
 for(let p of deckPlan){
   let count=p.cells.filter(q=>walls.has(q)||pillarCells.has(q)).length;
   if(count>=Math.min(2,p.cells.length))continue;
   let coords=p.cells.map(parse).sort((a,b)=>Math.abs(a[0]-(p.x+p.dx/2))+Math.abs(a[1]-(p.y+p.dy/2))-Math.abs(b[0]-(p.x+p.dx/2))-Math.abs(b[1]-(p.y+p.dy/2)));
   for(let [dx,dy] of [[2,2],[2,1],[1,2],[1,1]]){
    for(let [x,y] of coords){if(rect(x,y,dx,dy).every(q=>p.cells.includes(q))&&pillar(x,y,dx,dy,backDeck.has(k(x,y))?'gray':'black')){count+=dx*dy;if(count>=Math.min(2,p.cells.length))break}}
    if(count>=Math.min(2,p.cells.length))break;
   }
 }
 function plates(z,plan,component){for(let p of plan){let part='p'+dims(p.dx,p.dy),color=p.color||(catalog['gray:'+part]?'gray':'black');add(p.x,p.y,z,p.dx,p.dy,1,color,part,component)}}
 function base(z,cross=false){let b=new Set();for(let y=0;y<D;y++)band(y,0,W-1,b);plates(z,pack(b,cross?[[8,16],[16,8],[4,8],[8,4],[2,4],[4,2],[1,1]]:shapes,cross),'bonded display base')}
 function course(z,m,component){
  const reverse=Math.floor(z/3)%2===1;
  let coords=[...m.keys()].map(parse).sort((a,b)=>reverse?b[1]-a[1]||b[0]-a[0]:a[1]-b[1]||a[0]-b[0]);
  for(let [a,b] of coords){let color=m.get(k(a,b));if(!color)continue;
   let options=color==='red'?[[2,1],[1,2],[4,1],[1,4],[1,1]]:color==='brown'?[[8,1],[1,8],[4,1],[1,4],[2,1],[1,2],[1,1]]:[[4,1],[1,4],[2,1],[1,2],[1,1]];
   let placed=false;for(let [dx,dy] of options){let x=reverse?a-dx+1:a,y=reverse?b-dy+1:b,cells=rect(x,y,dx,dy),part=dims(dx,dy);
    if((color==='red'||color==='brown'||color==='darktan')&&part==='1x2'&&(color==='red'||(a+b+z)%3!==0))part='masonry';
    if(!catalog[color+':'+part])continue;
    if(!cells.every(q=>m.get(q)===color)||cells.filter(q=>{let [i,j]=parse(q);return contact(i,j,z)!==undefined}).length<Math.min(2,cells.length))continue;
    let shade=color==='red'&&part==='masonry'&&(x*3+y*5+z)%9<2?'brown':color==='darktan'&&part==='masonry'&&(x*3+y*5+z)%11<2?'brown':color;
    add(x,y,z,dx,dy,3,shade,part,component);cells.forEach(q=>m.delete(q));placed=true;break;
   }
   if(!placed)throw Error('Unbuilt wall '+a+','+b+' z='+z+' '+color);
  }
 }
 function supports(z,t=-1){for(let {x,y,dx,dy,color} of pillars){let part=dims(dx,dy),tall=color==='black'&&catalog[color+':'+part+'x3'];if(tall&&t>=0&&t<6){if(t%3===0)add(x,y,z,dx,dy,9,color,part+'x3','internal structural pier / deck support')}else add(x,y,z,dx,dy,3,color,part,'internal structural pier / deck support')}}
 const windows=[];
 function window(x,y,dx=2,dy=1,component='front sash'){let cells=rect(x,y,dx,dy);if(!cells.every(q=>walls.has(q)))throw Error('Window not on wall '+x+','+y);windows.push({x,y,dx,dy,cells,component})}
 // Paired outer windows, broad single bay sashes and narrower side returns.
 for(let x of [5,8,38,41])window(x,11);
 for(let x of [14,31])window(x,4,3,1,'wide bay sash');
 for(let x of [11,19,28,36])window(x,6,1,2,'bay return sash');
 // Less visible side/rear fenestration is an approximation, not a surveyed elevation.
 if(!isFacade){for(let x of [10,37])for(let y of (variant==='full'?[36,48,54]:[20,24]))window(x,y,1,2,'inferred side sash');
 for(let x of [13,16,31,34])window(x,wallEnd,2,1,'recessed rear sash');}
 const center={x:23,y:8,dx:2,dy:1,cells:rect(23,8,2,1),component:'central stair sash'};
 function wallMap(f,t,foundation=false){
  let m=new Map();
  for(let q of walls){let [x,y]=parse(q),col=tower.has(q)?'gray':front(x,y)?'red':y<wallEnd?'darktan':'brown';
   if(y>11&&y<=shoulderEnd&&(x===4||x===43))col=y<15?'red':'darktan';
   if(tower.has(q)&&y>wallEnd)col='sandgreen'; // muted vertical cladding, alternating courses via brick seams
   if(col==='sandgreen'&&!catalog['sandgreen:1x1'])col='gray';
   if(bay(x,y)){col=foundation||t===0||t===7||f===0||[13,17,30,34].includes(x)&&y<=5||y>=6&&([11,19,28,36].includes(x)||y===8)?'tan':'red'}
   if(!foundation&&f>0&&y===8&&x>=22&&x<=25&&(t===0||t===7))col='tan';
   m.set(q,col);
  }
  if(foundation){if(t===1)for(let x of [14,15,32,33])m.set(k(x,4),'clear');if(t===1)for(let x of [5,6,8,9,38,39,41,42])m.set(k(x,11),'clear')}
  else {
   if(t>=1&&t<=6){for(let w of windows)w.cells.forEach(q=>m.delete(q));if(f>0)center.cells.forEach(q=>m.delete(q))}
   // The door, its two sidelights and the stone header fill the whole recess between the bays.
   if(f===0&&t<7)for(let q of rect(20,8,8,1))m.delete(q);
   // Integrate projecting sills and heads into the load-bearing stone courses, not floating decoration.
   if(t===0||t===7)for(let w of frontTrim(f))for(let q of w.cells)m.delete(q);
  }
  return m;
 }
 function frontTrim(f){return [...windows.filter(w=>w.y<=11),...(f>0?[center]:[])]}
 function trim(z,w,head=false){
   let {x,y,dx,dy}=w,len=Math.max(dx,dy),slim='p1x'+len,wide='p2x'+len,vertical=dy>dx;
   if(vertical&&(x===19||x===28)){for(let d=0;d<3;d++)add(x,y,z+d,dx,dy,1,'tan',slim,head?'limestone head course':'limestone sill course');return}
   let u=vertical&&x===11?x-1:x,v=vertical?y:y-1;
   const out=()=>add(u,v,z+(head?0:2),vertical?2:len,vertical?len:2,1,'tan',wide,head?'projecting limestone lintel':'projecting limestone sill');
   const two=head?[1,2]:[0,1];if(head)out();for(let d of two)add(x,y,z+d,dx,dy,1,'tan',slim,head?'limestone head course':'limestone sill course');if(!head)out();
 }
 function sash(z,w,upper=false){
   let wide=Math.max(w.dx,w.dy)===3;
   let p=add(w.x,w.y,z,w.dx,w.dy,9,'black',wide?'window3':'window',w.component);
   attachment(p,'clear',wide?'glass3':'glass')
 }
 function rails(z){
  function rail(a,b,xy){
   for(let i=a;i<=b;i+=2){let [x,y]=xy(i);if(!pillarCells.has(k(x,y))){add(x,y,z,1,1,3,'sandgreen','1x1','deck baluster');add(x,y,z+3,1,1,3,'sandgreen','1x1','deck baluster')}}
   for(let i=a;i<=b;){let [x,y]=xy(i);if(pillarCells.has(k(x,y))){i++;continue}
    let placed=false;for(let n of [4,2,1]){if(i+n-1>b)continue;let cells=Array.from({length:n},(_,j)=>xy(i+j));
     if(cells.some(([u,v])=>pillarCells.has(k(u,v))))continue;
     let c=cells.filter(([u,v])=>contact(u,v,z+6)!==undefined).length;if(c<Math.min(n,n>2?2:1))continue;
     let dx=xy(i+1)[0]!==x?n:1,dy=dx===n?1:n;
     add(x,y,z+6,dx,dy,1,n===1?'black':'sandgreen','p1x'+n,'rear deck railing cap');i+=n;placed=true;break;
    }if(!placed)i++;
   }
  }
  rail(11,19,x=>[x,deckEnd]);rail(30,36,x=>[x,deckEnd]);
  rail(wallEnd+2,deckEnd-1,y=>[10,y]);rail(wallEnd+2,deckEnd-1,y=>[37,y]);
 }
 stage('Display plinth · first plate layer',()=>base(0));
 stage('Display plinth · cross-bonded plate layer',()=>base(1,true));
 for(let t=0;t<2;t++)stage('Raised limestone and brick foundation · course '+(t+1),()=>{supports(2+t*3);course(2+t*3,wallMap(0,t,true),'raised basement wall')});
 stage('Ground-floor structural deck',()=>plates(8,deckPlan,'raised floor deck'));
 stage('Entrance stair and stone footings',()=>{
  add(22,4,2,4,2,3,'gray','2x4','stoop base');add(22,4,5,4,2,1,'tan','p2x4','limestone step');
  add(22,6,2,4,2,3,'gray','2x4','stoop base');add(22,6,5,4,2,3,'gray','2x4','stoop base');add(22,6,8,4,2,1,'tan','p2x4','limestone landing');
  // Low stone blocks beside the steps carry the planters.
  for(let x of [20,26])for(let d=0;d<3;d++)add(x,4,2+d,2,3,1,'tan','p2x3','planter block');
  for(let x of [20,27]){add(x,7,2,1,1,3,'tan','1x1','door jamb foundation');add(x,7,5,1,1,3,'tan','1x1','door jamb foundation');add(x,7,8,1,1,1,'tan','p1x1','door jamb foundation')}
 });
 let z=9;
 for(let f=0;f<3;f++){
  let name=['First','Second','Third'][f]+' story';
  for(let t=0;t<8;t++)stage(name+' · '+(t===1?'lower sash frames':t===4?'upper sash frames':'brick course '+(t+1)),()=>{
   let zz=z+t*3,m=wallMap(f,t);supports(zz,t);
   if(f===0&&t===0){let p=add(22,8,z,4,1,18,'brown','doorframe','glazed central entry');attachment(p,'brown','door')}
   // Two-stud windows whose outer half sits behind the stone jamb read as slim sidelights.
   if(f===0&&(t===0||t===3))for(let x of [20,26])attachment(add(x,8,zz,2,1,9,'black','window','door sidelight'),'clear','glass');
   if(t===0||t===7)for(let w of frontTrim(f))trim(zz,w,t===7);
   if(t===1||t===4){for(let w of windows)sash(zz,w,t===4);if(f>0)sash(zz,center,t===4)}
   if(f===0&&t<6)for(let x of [20,27])add(x,7,zz,1,1,3,'tan','1x1','projecting stone jamb');
   if(f===0&&t===6)for(let d=0;d<3;d++){
    if(d===1){add(20,7,zz+d,2,2,1,'tan','p2x2','stone header');add(22,7,zz+d,4,2,1,'tan','p2x4','stone header');add(26,7,zz+d,2,2,1,'tan','p2x2','stone header')}
    else for(let x of [20,24])add(x,7,zz+d,4,2,1,'tan','p2x4','stone header');
   }
   course(zz,m,name+' exterior masonry');
  });
  if(f===0)stage('Stepped carved entrance crown',()=>{for(let x of [21,24])add(x,7,z+21,3,1,1,'tan','p1x3','entry crown');add(22,7,z+22,4,1,1,'tan','p1x4','entry crown');add(23,7,z+23,2,1,1,'tan','p1x2','entry crown')});
  if(!isFacade)stage(name+' · rear balcony rails',()=>rails(z));
  z+=24;stage(f===2?'Closed flat roof · structural slab':name+' · interlocking floor slab',()=>plates(z,deckPlan,'floor / roof slab'));z++;
 }
 stage('Roof · cross-bonded cap',()=>plates(z,crossPlan,'roof cap'));z++;
 stage('Flat roof membrane · smooth tiles',()=>{
   const surface=new Set([...mask].filter(q=>!walls.has(q)||parse(q)[1]>wallEnd));
   for(let p of pack(surface,[[6,6],[4,2],[2,4],[4,1],[1,4],[2,1],[1,2],[1,1]]))add(p.x,p.y,z,p.dx,p.dy,1,'gray','tile'+dims(p.dx,p.dy),'smooth roof membrane');
 });
 // Only masonry envelope is crenellated; porch roof and tower remain flat.
 let parapet=new Map();for(let q of walls){let [x,y]=parse(q);if(y<=wallEnd)parapet.set(q,front(x,y)?'red':'brown')}
 stage('Brick roof parapet',()=>course(z,new Map(parapet),'parapet'));
 stage('Raised canted-bay roofline',()=>{let m=new Map([...parapet].filter(([q])=>{let [x,y]=parse(q);return y<=11&&!(y===4&&[14,15,16,31,32,33].includes(x))&&!(y===8&&[23,24].includes(x))}));course(z+3,m,'stepped brick pediment')});
 stage('Smooth limestone parapet caps',()=>{
  for(let h of [z+3,z+6]){
   let cells=new Set([...parapet.keys()].filter(q=>{let [x,y]=parse(q);return (contact(x,y,z+6)!==undefined?z+6:z+3)===h}));
   for(let p of pack(cells,[[4,1],[1,4],[2,1],[1,2],[1,1]]))add(p.x,p.y,h,p.dx,p.dy,1,'tan','tile'+dims(p.dx,p.dy),'stone cap');
  }
 });
 stage('Entry planters',()=>{for(let [x,l] of [[20,18],[26,26]]){add(x,4,5,2,2,3,'brown','round2x2','entry urn');for(let d of [0,1])add(l,3,8+d,4,3,1,'sandgreen','leaf','fern')}});
 stage('Front sidewalk and stone path',()=>{
  const cells=new Set();
  for(let y=1;y<=10;y++)for(let x=1;x<W-1;x++){
   if(y>3&&!(x>=20&&x<=27&&y<8))continue;
   if(!occ.has(K(x,y,2)))cells.add(k(x,y));
  }
  for(let p of pack(cells,[[4,2],[2,4],[4,1],[1,4],[2,1],[1,2],[1,1]]))add(p.x,p.y,2,p.dx,p.dy,1,'lightgray','tile'+dims(p.dx,p.dy),'paved front walk');
 });
 stage('Tiled black display perimeter',()=>{
  const cells=new Set();for(let y=0;y<D;y++)for(let x=0;x<W;x++)if(x===0||x===W-1||y===0||y===D-1)cells.add(k(x,y));
  for(let p of pack(cells,[[4,1],[1,4],[2,1],[1,2],[1,1]]))add(p.x,p.y,2,p.dx,p.dy,1,'black','tile'+dims(p.dx,p.dy),'display plinth edge');
 });
 return {W,D,H:Math.max(...bricks.map(b=>b.z+b.h)),bricks,steps,floors:3,cutaway:false,engine:'display-v10',variant,label:spec.label,recipe:{name:'A Chicago Three-Flat',variant,bodyWidth:40,bodyDepth:towerEnd-3,source:'Exterior reference photographs and approximate building proportions',rear:isFacade?'Plain brick backing, no reconstructed rear':variant==='compact'?'Depth-compressed brick envelope with stacked rear decks and central stair enclosure':'Closed brick envelope with stacked rear decks and central stair enclosure',roof:'closed, smooth-tiled flat roof; surface finish inferred',scale:variant==='full'?'approximately 1:47':'facade approximately 1:47; depth intentionally shortened',interior:'structural columns only',facade:'mirrored bays, door with sidelights and stepped crown, planters on stone blocks, single wide sash panels, projecting stone sills and lintels, buff common brick side elevation, smooth coping, sidewalk and display border'}};
}
