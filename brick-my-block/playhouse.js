// Chicago v6: architectural modular design from exterior reference photos.
// Rectilinear, stepped approximation to the canted polygonal bays. Rear is deliberately open.
export const PLAYHOUSE_PARTS={
 'black:window2':{id:6382697,file:'60592.dat',ld:0,price:.37},
 'clear:glass2':{id:4542078,file:'60601.dat',ld:47,price:.12},
 'brown:masonry':{id:6361793,file:'98283.dat',ld:70,price:.16},
 'brown:p1x2':{id:4211150,file:'3023.dat',ld:70,price:.08},
 'darktan:p4x8':{id:6006524,file:'3035.dat',ld:28,price:.48},
 'darktan:p2x4':{id:4267874,file:'3020.dat',ld:28,price:.15},
 'tan:p2x4':{id:4114309,file:'3020.dat',ld:19,price:.15},
 'tan:tile1x4':{id:4114025,file:'2431.dat',ld:19,price:.14},
 'sandgreen:1x2':{id:4642425,file:'3004.dat',ld:378,price:.12},
 'sandgreen:p2x4':{id:6249817,file:'3020.dat',ld:378,price:.18},
 'blue:p2x4':{id:6554194,file:'3020.dat',ld:272,price:.18},
 'white:1x2':{id:6548257,file:'3004.dat',ld:15,price:.10},
 'brown:round2x2':{id:4211166,file:'3941.dat',ld:70,price:.15},
 'sandgreen:leaf':{id:6328339,file:'2423.dat',ld:378,price:.24},
 'black:p1x4':{id:371026,file:'3710.dat',ld:0,price:.10},

 'tan:1x6':{id:4112982,file:'3009.dat',ld:19,price:.22},
 'tan:1x12':{id:6075179,file:'6112.dat',ld:19,price:.42},
 'tan:1x8':{id:4159774,file:'3008.dat',ld:19,price:.26},
 'tan:p1x1':{id:302405,file:'3024.dat',ld:19,price:.07},
 'gray:p4x8':{id:4211061,file:'3035.dat',ld:72,price:.48},
 'gray:p2x8':{id:4210997,file:'3034.dat',ld:72,price:.27},
 'brown:1x4':{id:4211225,file:'3010.dat',ld:70,price:.17},
 'brown:doorframe':{id:6262952,file:'60596.dat',ld:70,price:.64},
 'brown:door':{id:6103769,file:'60623.dat',ld:70,price:.65},
 'clear:1x2':{id:6244904,file:'3065.dat',ld:47,price:.15},
 'clear:glass':{id:6581359,file:'60602.dat',ld:47,price:.14},
};
export const CHICAGO_PLAY={name:'Chicago three-flat',bodyWidth:36,bodyDepth:16,stories:3,roof:'flat parapet roof',rear:'open',interior:'imagined play rooms',source:'Exterior reference photographs; rear intentionally open; stepped approximation of angled bays; interior is fictional.'};
const K=(x,y,z)=>[x,y,z].join(',');
export function compilePlayhouse(catalog){
 const W=44,D=28,X=4,E=40,Y=8,R=24,bricks=[],steps=[],occ=new Map(),bayStarts=[10,25],floorRanges=[];
 const below=(x,y,z)=>occ.get(K(x,y,z-1));
 function add(x,y,z,dx,dy,h,color,part,component){
  if(!catalog[color+':'+part])throw Error('Missing part '+color+':'+part);
  let supports=new Set(),contacts=0;
  for(let a=x;a<x+dx;a++)for(let b=y;b<y+dy;b++){
   let s=below(a,b,z);if(s!==undefined){contacts++;supports.add(s)}
   for(let v=z;v<z+h;v++)if(occ.has(K(a,b,v)))throw Error('Collision '+K(a,b,v)+' '+component+' '+part);
  }
  if(z&&!contacts)throw Error('Floating '+K(x,y,z)+' '+component+' '+part);
  const idx=bricks.length;const brick={x,y,z,dx,dy,h,color,part,component,contacts,supports:[...supports]};bricks.push(brick);
  for(let a=x;a<x+dx;a++)for(let b=y;b<y+dy;b++)for(let v=z;v<z+h;v++)occ.set(K(a,b,v),idx);
  return idx;
 }
 function attachment(parent,color,part){let b=bricks[parent];if(!catalog[color+':'+part])throw Error('Missing attachment');bricks.push({...b,color,part,attachment:parent,contacts:0,supports:[parent]})}
 function stage(name,fn){let start=bricks.length;fn();let end=bricks.length;for(let a=start;a<end;a+=18)steps.push({name: name+(end-start>18?' · '+(1+(a-start)/18):''),indices:Array.from({length:Math.min(18,end-a)},(_,i)=>a+i)})}
 function put(m,x,y,c){m.set(x+','+y,c)}
 function line(m,x,y,n,c){for(let a=x;a<x+n;a++)put(m,a,y,c)}
 function course(z,m,component){
  const flip=Math.floor(z/3)%2===1;
  const coords=[...m.keys()].map(s=>s.split(',').map(Number)).sort((a,b)=>flip?b[1]-a[1]||b[0]-a[0]:a[1]-b[1]||a[0]-b[0]);
  while(m.size){
   let progress=false;
   for(let [ix,iy] of coords){
    const color=m.get(ix+','+iy);if(!color)continue;
    let shapes=color==='red'?[[2,1],[1,2],[4,1],[1,4],[1,1]]:[[8,1],[1,8],[4,1],[1,4],[2,1],[1,2],[1,1]];
    for(let [dx,dy] of shapes){
     let x=flip?ix-dx+1:ix,y=flip?iy-dy+1:iy,part=Math.min(dx,dy)+'x'+Math.max(dx,dy);
     if(['red','brown'].includes(color)&&part==='1x2')part='masonry';
     if(!catalog[color+':'+part])continue;
     let ok=true,contact=z===0;
     for(let a=x;a<x+dx;a++)for(let b=y;b<y+dy;b++){if(m.get(a+','+b)!==color)ok=false;if(below(a,b,z)!==undefined)contact=true}
     if(!ok||!contact)continue;
     const actual=color==='red'&&part==='masonry'&&(x*3+y*5+z)%7<2?'brown':color;add(x,y,z,dx,dy,3,actual,part,component);for(let a=x;a<x+dx;a++)for(let b=y;b<y+dy;b++)m.delete(a+','+b);progress=true;break;
    }
   }
   if(!progress)throw Error('Unbuildable course '+z+' '+component+' '+[...m.keys()].slice(0,10));
  }
 }
 // Two perpendicular floor plate layers; longer plates span beam rows.
 function bodyDeck(z,component='floor deck'){
  for(let x=X;x<E;x+=4)for(let y=Y;y<R;y+=8)add(x,y,z,4,8,1,'gray','p4x8',component)
 }
 function bodyBond(z,component,color='darktan'){
  for(let y=Y;y<R;y+=4){for(let x=X;x<E-4;x+=8)add(x,y,z,8,4,1,color,'p4x8',component);add(E-4,y,z,4,2,1,color,'p2x4',component);add(E-4,y+2,z,4,2,1,color,'p2x4',component)}
 }
 function bayDeck(z,second=false,component='limestone floor band'){
  if(second){
   for(let b of bayStarts)for(let y=4;y<=7;y++){
    let x=b+(y===4?1:0),end=b+(y===4?8:9);
    while(x<end){let dx=end-x>=4?4:end-x>=2?2:1;add(x,y,z,dx,1,1,'tan','p1x'+dx,component);x+=dx}
   }return;
  }
  for(let b of bayStarts)for(let x=b;x<=b+8;x++){
   if(x===b||x===b+8){add(x,5,z,1,2,1,'tan','p1x2',component);add(x,7,z,1,1,1,'tan','p1x1',component)}
   else add(x,4,z,1,4,1,'tan','p1x4',component);
  }
 }
 // Window layout: outer pairs, projecting bay fronts and two side returns.
 const windows=[];
 for(let b of bayStarts){
  windows.push({x:b+2,y:4,dx:2,dy:1},{x:b+4,y:4,dx:2,dy:1},{x:b,y:6,dx:1,dy:2},{x:b+8,y:6,dx:1,dy:2});
 }
 for(let x of [5,7,35,37])windows.push({x,y:Y,dx:2,dy:1});
 function front(m,t,f,foundation=false){
  for(let x=X;x<E;x++)if(!bayStarts.some(b=>x>=b&&x<=b+8))put(m,x,Y,'red');
  for(let b of bayStarts){
   for(let x=b+1;x<b+8;x++)put(m,x,4,foundation?'tan':(x===b+1||x===b+7?'tan':'red'));
   for(let y=5;y<=Y;y++)for(let x of [b,b+8])put(m,x,y,foundation?'tan':(y===5||y===Y?'tan':'red'));
   put(m,b+1,5,'tan');put(m,b+7,5,'tan');
   put(m,b+1,7,'tan');put(m,b+7,7,'tan');
  }
  // Door limestone jambs and upper center sash surround.
  for(let x of [19,24])if(!foundation)put(m,x,Y,'tan');
  if(!foundation&&f===0&&t<6){for(let x=20;x<24;x++)m.delete(x+','+Y)}
  if(!foundation&&f===0&&t===6)for(let x=19;x<=24;x++)put(m,x,Y,'tan');
  if(!foundation&&f>0&&t>=1&&t<=5){m.delete('21,'+Y);m.delete('22,'+Y);}
  if(!foundation&&f>0&&(t===0||t===6)){for(let x=20;x<=23;x++)put(m,x,Y,'tan')}
  if(foundation)for(let b of bayStarts){for(let x=b+3;x<b+7;x++)put(m,x,4,'clear');}
  if(foundation){for(let x of [6,7,36,37])put(m,x,Y,'clear');for(let x of [19,24])put(m,x,7,'tan');}
  if(!foundation&&t>=1&&t<=5)for(let w of windows)for(let x=w.x;x<w.x+w.dx;x++)for(let y=w.y;y<w.y+w.dy;y++)m.delete(x+','+y);
 }
 function frame(z,w,component,upper=false){let p=add(w.x,w.y,z,w.dx,w.dy,upper?6:9,'black',upper?'window2':'window',component);attachment(p,'clear',upper?'glass2':'glass')}
 function walls(m,t,top=false){
  for(let y=Y;y<R;y++){put(m,X,y,'brown');put(m,E-1,y,'brown')}
  // Two internal beam rows, supported at ends and four spaced piers. Unobstructed rear edge.
  for(let y of [12,20]){
   if(top)line(m,X,y,E-X,'tan');
   else {for(let x of [15,16,27,28])put(m,x,y,'tan')}
  }
 }
 function roomBeams(z,m,component){
  for(let y of [12,20])for(let x=X;x<E;x+=12){for(let a=x;a<x+12;a++)m.delete(a+','+y);add(x,y,z,12,1,3,'tan','1x12',component)}
 }
 function bayBeams(z,m,component){
  for(let b of bayStarts){for(let x=b;x<b+8;x++)m.delete(x+',7');add(b,7,z,8,1,3,'tan','1x8',component)}
 }
 function basePlates(z,rot=false){
  if(!rot){for(let x=0;x<W;x+=4){for(let y=0;y<24;y+=8)add(x,y,z,4,8,1,'gray','p4x8','foundation');for(let y=24;y<D;y+=2)add(x,y,z,4,2,1,'gray','p2x4','foundation')}}
  else {for(let y=0;y<D;y+=4){for(let x=0;x<40;x+=8)add(x,y,z,8,4,1,'gray','p4x8','foundation');add(40,y,z,4,2,1,'gray','p2x4','foundation');add(40,y+2,z,4,2,1,'gray','p2x4','foundation')}}
 }
 stage('Base plates',()=>basePlates(0));stage('Cross-bond the base',()=>basePlates(1,true));
 for(let t=0;t<2;t++)stage('Raised stone foundation · course '+(t+1),()=>{let m=new Map();walls(m,t,t===1);front(m,t,0,true);if(t===1){roomBeams(2+t*3,m,'room floor beam');bayBeams(2+t*3,m,'bay floor beam');}course(2+t*3,m,'raised foundation')});
 stage('Ground floor plates',()=>{bodyDeck(8);bayDeck(8)});stage('Ground floor cross-bond',()=>{bodyBond(9,'ground floor');bayDeck(9,true)});
 stage('Entry stone pier footings',()=>{for(let x of [19,24]){add(x,7,8,1,1,1,'tan','p1x1','entry jamb');add(x,7,9,1,1,1,'tan','p1x1','entry jamb')}});
 stage('Entrance steps',()=>{
  add(20,4,2,4,2,1,'tan','p2x4','lowest tread');add(20,5,3,4,1,1,'tan','p1x4','lowest tread');
  add(20,6,2,4,2,3,'gray','2x4','entry stair foundation');
  add(20,6,5,4,1,1,'tan','p1x4','second tread');add(20,7,5,4,1,3,'tan','1x4','upper step');
  add(20,7,8,4,1,1,'tan','p1x4','upper tread');add(20,7,9,4,1,1,'tan','p1x4','upper tread');
 });
 let z=10;
 for(let f=0;f<3;f++){
  const levels=7,ordinal=['Ground','Second','Third'][f];
  for(let t=0;t<levels;t++){
   stage(ordinal+' floor · '+(t===0?'window sills and doorway':t===1?'black window frames':'brick and limestone course '+(t+1)),()=>{
    let m=new Map();walls(m,t,t===levels-1);front(m,t,f);
    if(f===0&&t===0){let i=add(20,Y,z,4,1,18,'brown','doorframe','glazed entry');attachment(i,'brown','door')}
    if(t===1||t===4){for(let w of windows)frame(z+t*3,w,t===1?'lower sash':'upper sash',t===4);if(f>0)frame(z+t*3,{x:21,y:Y,dx:2,dy:1},'central sash',t===4)}
    if(f===0&&t<6)for(let x of [19,24])add(x,7,z+t*3,1,1,3,'tan','1x1','projecting stone jamb');
    if(f===0&&t===6)add(19,7,z+t*3,6,1,3,'tan','1x6','projecting lintel');
    if(t===levels-1){roomBeams(z+t*3,m,'room ceiling beam');bayBeams(z+t*3,m,'bay floor beam');}course(z+t*3,m,ordinal+' wall');
   });
  }
  if(f===0)stage('Stepped limestone entry crown',()=>{add(20,7,z+21,4,1,1,'tan','p1x4','ornamental entry crown');add(21,7,z+22,2,1,1,'tan','p1x2','ornamental entry crown')});
  // Small room furnishings built before the next ceiling. Rear is fully open.
  stage(ordinal+' floor · furnishings',()=>{
   const sofa=(x,y,c='sandgreen')=>{
    // Four-stud upholstered sofa with seat, back and two armrests.
    add(x,y,z,4,2,1,'tan','p2x4','sofa plinth');
    for(let q of [0,2]){add(x+q,y,z+1,2,1,3,c,'1x2','sofa seat');add(x+q,y+1,z+1,2,1,3,c,'1x2','sofa seat');add(x+q,y,z+4,2,1,3,c,'1x2','sofa back')}
    add(x,y+1,z+4,1,2,3,c,'1x2','armrest');add(x+3,y+1,z+4,1,2,3,c,'1x2','armrest');
   };
   const chair=(x,y)=>{add(x,y,z,2,1,3,'brown','1x2','chair');add(x,y,z+3,2,1,3,'brown','1x2','chair back')};
   const table=(x,y)=>{add(x,y,z,2,2,3,'black','2x2','table pedestal');add(x,y-1,z+3,2,4,1,'tan','p2x4','table top')};
   const bed=(x,y,c)=>{for(let yy of [y,y+2,y+4])add(x,yy,z,2,2,3,'black','2x2','bed base');add(x,y,z+3,2,4,1,c,'p2x4','bed cover');add(x,y+4,z+3,2,1,3,'white','1x2','pillow');add(x,y+5,z+3,2,1,3,'brown','1x2','headboard')};
   if(f===0){
     sofa(7,21);sofa(20,21);
     table(34,21);chair(32,21);chair(36,21);
     for(let x of [30,32,34,36]){add(x,15,z,2,1,3,'white','1x2','kitchen cabinets');add(x,15,z+3,2,1,3,'brown','1x2','counter top')}
     add(30,15,z+6,2,1,3,'white','1x2','counter appliance');
   }
   if(f===1){
     bed(7,17,'blue');bed(20,17,'sandgreen');bed(34,17,'blue');
     for(let x of [11,24,31]){add(x,18,z,2,1,3,'brown','1x2','nightstand');add(x,18,z+3,2,1,1,'tan','p1x2','nightstand top')}
   }
   if(f===2){
     sofa(7,21);table(22,21);chair(20,21);chair(24,21);
     for(let x of [31,33,35,37]){add(x,16,z,2,1,3,'brown','1x2','bookcase');add(x,16,z+3,2,1,3,'tan','1x2','shelf');add(x,16,z+6,2,1,3,'brown','1x2','shelf');add(x,16,z+9,2,1,3,'sandgreen','1x2','books')}
   }
  });
  floorRanges.push({name:ordinal+' floor',bottom:z-2,top:z+levels*3});
  z+=levels*3;
  stage(ordinal+(f===2?' roof':' ceiling')+' · deck plates',()=>{bodyDeck(z);bayDeck(z)});
  stage('Cross-bond '+(f===2?'roof':'next floor'),()=>{bodyBond(z+1,'floor deck',f===2?'gray':'darktan');bayDeck(z+1,true)});
  z+=2;
 }
 // Brick parapet follows the projecting bay geometry. Upper course has small castellated notches.
 const parapet=new Map();front(parapet,4,2,true);parapet.delete('19,7');parapet.delete('24,7');for(let b of bayStarts){parapet.delete((b+1)+',7');parapet.delete((b+7)+',7');}
 for(let x=4;x<40;x++)if(!bayStarts.some(b=>x>=b&&x<=b+8))put(parapet,x,Y,'red');
 for(let b of bayStarts){for(let x=b+1;x<b+8;x++)put(parapet,x,4,'red');for(let y=5;y<=Y;y++){put(parapet,b,y,'red');put(parapet,b+8,y,'red')}put(parapet,b+1,5,'red');put(parapet,b+7,5,'red')}
 for(let y=Y;y<R;y++){put(parapet,X,y,'red');put(parapet,E-1,y,'red')}
 stage('Roofline · red brick parapet',()=>course(z,new Map(parapet),'parapet'));
 stage('Roofline · stepped pediments',()=>{let m=new Map(parapet);for(let b of bayStarts){m.delete((b+4)+',4');m.delete((b+5)+',4')}for(let x of [21,22])m.delete(x+','+Y);course(z+3,m,'stepped parapet')});
 stage('Limestone coping',()=>{let todo=new Set(parapet.keys());for(let key of todo){let [x,y]=key.split(',').map(Number),h=below(x,y,z+6)!==undefined?z+6:z+3;
   let match=(a,b)=>todo.has(a+','+b)&&(below(a,b,z+6)!==undefined?z+6:z+3)===h;
   let dir=[0,0];if([1,2,3].every(i=>match(x+i,y)))dir=[1,0];else if([1,2,3].every(i=>match(x,y+i)))dir=[0,1];
   if(dir[0]||dir[1]){add(x,y,h,dir[0]?4:1,dir[1]?4:1,1,'tan','tile1x4','smooth coping');for(let i=0;i<4;i++)todo.delete((x+i*dir[0])+','+(y+i*dir[1]));}
   else{add(x,y,h,1,1,1,'tan','p1x1','coping');todo.delete(key)}
  }});
 stage('Front planters',()=>{for(let x of [16,26]){add(x,2,2,2,2,3,'brown','round2x2','round planter');add(x-1,1,5,4,3,1,'sandgreen','leaf','foliage');add(x,0,6,3,4,1,'sandgreen','leaf','foliage')}});
 return {W,D,H:Math.max(...bricks.map(b=>b.z+b.h)),bricks,steps,floors:3,cutaway:true,recipe:CHICAGO_PLAY,floorRanges,engine:'playhouse-v6'};
}
