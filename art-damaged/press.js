// ---- real pictures inside the reenactment ----
// Every print hangs where it lines up with the thing in the room: on the same wall as a painting, or seen from the spot where the photographer stood.
// wall: [work, centre across, centre down, height, turn], as fractions of the painting. cam: [work, x, y, z, yaw, pitch, turn, lens, distance]. inside: [print, across, down, height].
const PRINTS={
 press1:{a:439/397,cap:"Saint Peter's, 21 May 1972",cam:["pieta",2.0078,.5957,6.7898,-.18166,-.03638,0,.90676,6.6]},
 press2:{a:516/600,cap:"After the attack, 1972",cam:["pieta",2.1739,.75,1.0602,-.9774,.1311,0,.62,2.2]},
 venus_dmg:{a:1100/736,cap:"Press photograph, 1914",wall:["venus",.5,.4995,.9453,-.0033]},
 beltrame:{a:500/695,cap:"An Italian magazine, 1914",wall:["venus",.412,1.357,3.506,0]},
 geo:{a:750/800,cap:"A painter's version, about 1859",cam:["george",-5.3,-.49,1.69,Math.PI/2,0,0,-.584,5.3]},
 thinker_ph:{a:825/1100,cap:"Cleveland, still damaged today",cam:["thinker",-.9244,.1434,4.905,.1567,.2008,.0647,.5415,5]},
 ivan_dmg:{a:409/556,cap:"The faces, 1913",wall:["ivan",.4952,.3974,.2253,-.0261]},
 ivan_2018:{a:825/1100,cap:"The new tears, 2018",wall:["ivan",.5152,.4606,.4009,-.0278]},
 nw_anefo:{a:1100/730,cap:"After the attack, 1975",wall:["nw",.4291,.5318,1.2272,-.0259]},
 lundens:{a:1280/1002,cap:"An early copy, before the trim",wall:["nw",.4512,.4662,1.085,0]},
 david_foot:{a:1200/800,cap:"The toe today, repaired",cam:["david",1.191,.287,1.154,-.489,-.056,-.127,.487,1.1]},
 delen:{a:1100/822,cap:"Dirck van Delen, 1630",free:["utrecht",.9]},
 bam_before2:{a:789/1100,cap:"About 1933",cam:["bam",0,0,0,0,0,0,0,0]},
 port_doub:{a:1076/1200,cap:"John Doubleday and the vase, 1845",cam:["vase",4,-.44,.153,-Math.PI/2,0,0,.089,4]},
 port_frag:{a:756/1200,cap:"The pieces, painted in 1845",inside:["port_doub",.248,.419,.4483]},
 flood1:{a:1100/767,cap:"Florence, November 1966",free:["cim",.9]},
 bazzechi:{a:500/632,cap:"The crucifix after the flood, 1966",wall:["cim",.39,.229,.502,0]},
 ven_franck:{a:1400/1078,cap:"The square, May 1871",cam:["vend",-7.7,12.1,90,1.6242,-.1201,0,.5026,6.5]},
 ven_a:{a:1700/1218,cap:"The wreck, May 1871",cam:["vend",-7.7,12.1,90,1.6242,-.1201,0,1.7,6.5]},
 courb2:{a:785/1100,cap:"Gustave Courbet",cam:["vend",-7.7,12.1,90,1.6242,-.1201,0,1.7,6.5]},
 s_courb:{a:785/1100,cap:"Gustave Courbet, 1860s",free:["vend"]},
 s_wspu:{a:1100/896,cap:"Suffragettes in London, 1909",free:["venus"]},
 s_parr:{a:825/1100,cap:"Emmeline Pankhurst, arrested, 1914",free:["venus"]},
 rich:{a:250/366,cap:"Mary Richardson, police photo",free:["venus"]},
 s_decl:{a:749/1100,cap:"Reading the Declaration, drawn in 1901",free:["george"]},
 s_cma:{a:1100/963,cap:"The Cleveland Museum of Art",free:["thinker"]},
 s_balash:{a:250/352,cap:"Abram Balashov, 1913",free:["ivan"]},
 s_repin:{a:1100/1039,cap:"Ilya Repin, 1914",free:["ivan"]},
 s_nave:{a:869/1100,cap:"Saint Peter's Basilica",free:["pieta"]},
 s_herm:{a:1100/729,cap:"The Hermitage today",free:["danae"]},
 s_acc:{a:1100/950,cap:"The Accademia, Florence, today",free:["david"]},
 s_broth:{a:705/1100,cap:"Caracalla, above, and Geta",free:["tondo"]},
 s_refec:{a:1100/757,cap:"The same wall today",free:["supper"]},
 s_bmnew:{a:825/1100,cap:"The British Museum, 1810",free:["vase"]},
 s_hat:{a:871/1100,cap:"Another self-portrait, 1887",free:["vg"]},
 s_merk:{a:1100/868,cap:"A German salt mine, April 1945",free:["vg"]},
 vg:{a:1078/1200,cap:"Color photograph, 1930s",wall:["vg",.5,.5,1.0,0]},
 s_klimt:{a:922/663,cap:"Gustav Klimt, about 1910",free:["klimt"]},
 s_immen:{a:1100/803,cap:"Schloss Immendorf in 1672",free:["klimt"]},
 hyg:{a:500/744,cap:"The one detail in color",wall:["med",.4803,.7807,.4335,.0188]}
};
const Press=(()=>{ const P={on:false}, TX={}; let veil=null,L=[],top=0;
 const file=id=>"img/"+({geo:"geo_c",courb2:"s_courb",lundens:"s_lund"}[id]||id)+".jpg";
 P.load=(...ids)=>Promise.all(ids.map(id=>TX[id]||(TX[id]=new Promise(ok=>{ const t=new T.TextureLoader().load(file(id),()=>{t.encoding=T.sRGBEncoding;t.anisotropy=4;R.initTexture(t);dirty.n=9;ok(t)},undefined,()=>ok(null)) }))));
 // where a print hangs: its centre c, its axes X and U, its height hh, and where to see it from
 const spot=id=>{ const q=PRINTS[id]; if(q.w3)return q.w3;
  if(q.inside){ const [k,u,v,h]=q.inside,m=spot(k),A=PRINTS[k].a; return{...m,c:m.c.clone().addScaledVector(m.X,(u-.5)*A*m.hh).addScaledVector(m.U,(.5-v)*m.hh),hh:m.hh*h} }
  const turn=(X,U,r)=>[X.clone().multiplyScalar(Math.cos(r)).addScaledVector(U,Math.sin(r)),U.clone().multiplyScalar(Math.cos(r)).addScaledVector(X,-Math.sin(r))];
  if(q.wall){ const [k,u,v,h,r]=q.wall,o=O[k],N=out(o),up=V3(0,1,0),[X,U]=turn(up.clone().cross(N),up,r); return{c:spotUV(o,u,v,.16),X,U,hh:h*o.h,N} }
  let p,yw,pt,r=0,lf,D; if(q.free){ const s=shotOf(STOPS.find(s=>s.id==q.free[0])),d=s.at.clone().sub(s.p); p=s.p.clone(); yw=Math.atan2(d.x,-d.z); pt=Math.atan2(d.y,Math.hypot(d.x,d.z)); lf=q.free[1]; D=3; if(lf==null){ const A=q.a,fw=Math.max(.35,(W-px-10)/W),fh=Math.max(.34,(H-py-60)/H); lf=Math.log(D/(Math.tan(s.F*Math.PI/360)*D*.94/Math.max(1.08*A/2/(fw*W/H),1.16/2/fh))) } }
  else{ const [k,x,y,z,a,b,c,l,e]=q.cam,o=O[k]; if(k=="vend"){ p=Giant.at(x,y,z);yw=a;pt=b;r=c;lf=l;D=e } else if(k=="bam"){ p=V3(-233,2,o.z+3.2);yw=Math.PI/2;pt=.0295;lf=.186;D=271 } else{ p=V3((o.x||0)+x,o.base+y,o.z+z);yw=a;pt=b;r=c;lf=l;D=e } }
  const F=V3(Math.sin(yw)*Math.cos(pt),Math.sin(pt),-Math.cos(yw)*Math.cos(pt)),X0=F.clone().cross(V3(0,1,0)).normalize(),[X,U]=turn(X0,X0.clone().cross(F),r),m={c:p.clone().addScaledVector(F,D),X,U,hh:D/Math.exp(lf),p}; if(q.free)q.w3=m; return m };
 P.spot=spot;
 // look at part of a print: centre u,v and how much of its width and height has to show
 P.view=(id,u=.5,v=.53,w,h=1.16)=>{ const q=spot(id); w=w||1.08+1.5*Math.abs(q.X.y); const A=PRINTS[id].a,c=q.c.clone().addScaledVector(q.X,(u-.5)*A*q.hh).addScaledVector(q.U,(.5-v)*q.hh),head=60,fw=Math.max(.35,(W-px-10)/W),fh=Math.max(.34,(H-py-head)/H),need=Math.max(w*A*q.hh/2/(fw*W/H),h*q.hh/2/fh); let p,d; if(q.p){ p=q.p; d=c.distanceTo(p) } else{ d=clamp(need/.5,1.5,9.2); p=c.clone().addScaledVector(q.N,d); p.y=clamp(p.y,1,3.4); p.x=clamp(p.x,-5.3,5.3) } const t=need/d; const at=c.addScaledVector(V3(0,1,0),t*d*head/H); if(q.p)at.sub(p).normalize().multiplyScalar(Math.max(6.5,d)).add(p); return{p:p.clone(),at,F:Math.min(120,Math.atan(t)*360/Math.PI)} };
 const mat=(o={})=>new T.MeshBasicMaterial({transparent:true,opacity:0,depthTest:false,depthWrite:false,side:2,...o});
 const layer=()=>{ const g=new T.Group(),mk=m=>{const q=new T.Mesh(new T.PlaneGeometry(1,1),m);q.frustumCulled=false;g.add(q);return q},l={g,paper:mk(mat({color:lin("#e9e4d8")})),pic:mk(mat()),cap:mk(mat()),a:0,id:null}; g.visible=false; S.add(g); return l };
 const words=(t,A)=>tex((c,w,h)=>{ c.fillStyle="#2a2621"; let s=54; const f=()=>{c.font="600 "+s+"px Archivo, Arial, sans-serif"}; f(); while(c.measureText(t).width>w-20&&s>20){s-=2;f()} c.textBaseline="middle"; c.fillText(t,4,h/2+2); },1400,84);
 const setup=()=>{ if(veil)return; veil=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{a:{value:0}},vertexShader:"void main(){gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:"uniform float a;void main(){gl_FragColor=vec4(.012,.010,.010,a);}"})); veil.frustumCulled=false; veil.renderOrder=40; veil.visible=false; S.add(veil); L=[layer(),layer()] };
 const hang=(l,id,t)=>{ const q=spot(id),A=PRINTS[id].a,m=.022*Math.max(1,A),k=A*.085; l.id=id; l.g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(q.X,q.U,q.X.clone().cross(q.U))); l.g.position.copy(q.c); l.g.scale.setScalar(q.hh); l.pic.scale.set(A,1,1); l.pic.material.map=t; l.pic.material.needsUpdate=true; l.paper.scale.set(A+m*2,1+m+k,1); l.paper.position.y=(m-k)/2; if(l.cap.material.map)l.cap.material.map.dispose(); l.cap.material.map=words(PRINTS[id].cap,A); l.cap.material.needsUpdate=true; l.cap.scale.set(A,A*.06,1); l.cap.position.y=-.5-k*.5; };
 const ord=(l,n)=>{ l.paper.renderOrder=n;l.pic.renderOrder=n+1;l.cap.renderOrder=n+2 };
 const op=(l,a)=>{ l.a=a; l.g.visible=a>0; [l.paper,l.pic,l.cap].forEach(m=>{m.material.opacity=a}); dirty.n=3 }, dark=a=>{ veil.material.uniforms.a.value=a; veil.visible=a>0; dirty.n=3 };
 const click=()=>{ const c=Snd.ctx; if(!c||!Snd.on)return; [0,.085].forEach((d,i)=>{ const n=c.sampleRate*.035|0,b=c.createBuffer(1,n,c.sampleRate),x=b.getChannelData(0); for(let k=0;k<n;k++)x[k]=(Math.random()*2-1)*Math.exp(-k/n*7); const s=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain(); f.type="bandpass"; f.frequency.value=i?1900:3100; f.Q.value=.8; v.gain.value=1.5; s.buffer=b; s.connect(f);f.connect(v);v.connect(Snd.out); s.start(c.currentTime+d) }) };
 // bring a print in: with a camera flash, by dissolving, or after a cut in the dark to another spot
 P.in=async(id,tok,q={})=>{ setup(); const [t]=await Promise.race([P.load(id),new Promise(r=>setTimeout(()=>r([null]),4000))]); if(tok.dead)throw"stop"; if(!t)return; document.body.classList.add("print"); Lab.tags(false); const old=L[top],l=L[top^=1],V=q.veil??.82,v0=veil.material.uniforms.a.value,a0=old.a; ord(old,41); ord(l,45);
  if(q.cut&&P.on){ await FX.tween(.4,x=>dark(mix(v0,1,x)),tok); await FX.tween(.45,x=>op(old,a0*(1-x)),tok); hang(l,id,t); Cam.go(q.cut===1?P.view(id):q.cut,{cut:1}); await FX.tween(.8,x=>{op(l,x);dark(mix(1,V,x))},tok); return }
  P.on=true; hang(l,id,t); if(q.snap){ click(); flash(.95,1); op(l,1); op(old,0); dark(V); await FX.wait(.05,tok); return }
  await FX.tween(q.t||.9,x=>{ op(l,smooth(x)); if(x>.6)op(old,a0*(1-(x-.6)/.4)); dark(mix(v0,V,x)) },tok); op(old,0) };
 P.out=async(tok,t=1.4)=>{ if(!P.on)return; const l=L[top],v0=veil.material.uniforms.a.value; await FX.tween(t,x=>{op(l,1-smooth(x));dark(v0*(1-x))},tok); P.hide() };
 P.hide=()=>{ P.on=false; document.body.classList.remove("print"); if(veil){ L.forEach(l=>op(l,0)); dark(0) } };
 P.off=()=>{ P.hide(); P.untrim(); for(const k in TX){ TX[k].then(t=>t&&t.dispose()); delete TX[k] } for(const k in PRINTS)delete PRINTS[k].w3 };
 // cut a print down to the size of the work on the wall behind it
 let TR=null; const cutG=(P_,A)=>{ const g=new T.BufferGeometry(),p=[],uv=[],ix=[]; P_.forEach(([x,y])=>{p.push(x,y,0);uv.push(x/A+.5,y+.5)}); for(let i=1;i<P_.length-1;i++)ix.push(0,i,i+1); g.setAttribute("position",new T.Float32BufferAttribute(p,3)); g.setAttribute("uv",new T.Float32BufferAttribute(uv,2)); g.setIndex(ix); return g };
 P.trim=async(id,o,tok)=>{ if(!P.on||L[top].id!=id)return; const l=L[top],q=spot(id),A=PRINTS[id].a,map=l.pic.material.map,lo=(u,v)=>{const d=spotUV(o,u,v,.16).sub(q.c);return[d.dot(q.X)/q.hh,d.dot(q.U)/q.hh]},a=lo(0,0),b=lo(1,0),c=lo(1,1),d=lo(0,1),X=(p,r,y)=>p[0]+(r[0]-p[0])*(y-p[1])/(r[1]-p[1]),Y=(p,r,x)=>p[1]+(r[1]-p[1])*(x-p[0])/(r[0]-p[0]),h=A/2; P.untrim(); const G=new T.Group(); l.g.add(G); TR={G,l,s:[],w:[]};
  const xl=Math.max(-h,a[0]),xr=Math.min(h,b[0]),mk=(pts,n,k)=>{ const m=new T.Mesh(cutG(pts,A),mat({map,opacity:1})); m.frustumCulled=false; m.renderOrder=46+n; m.position.z=.0004*n; G.add(m); if(k){ m.userData=k; TR.s.push(m) } return m }, line=(p,r)=>{ const m=new T.Mesh(new T.PlaneGeometry(1,.007),mat({color:lin("#ffd21f"),opacity:1})),v=[r[0]-p[0],r[1]-p[1]],n=Math.hypot(...v); m.rotation.z=Math.atan2(v[1],v[0]); m.renderOrder=50; m.scale.x=.0001; m.frustumCulled=false; G.add(m); TR.w.push(t=>{ m.scale.x=Math.max(.0001,n*t); m.position.set(p[0]+v[0]*t/2,p[1]+v[1]*t/2,.003) }); m.position.set(p[0],p[1],.003); TR.lines=(TR.lines||[]).concat(m) };
  const yt=Math.min(.5,(a[1]+b[1])/2),yb=Math.max(-.5,(c[1]+d[1])/2); TR.mid=mk([[xl,yt],[xr,yt],[xr,yb],[xl,yb]],0);
  if(a[0]>-h+.006){ mk([[-h,.5],[X(a,d,.5),.5],[X(a,d,-.5),-.5],[-h,-.5]],1,{x:-.10,r:.32}); line([X(a,d,.5),.5],[X(a,d,-.5),-.5]) }
  if(yt<.494){ mk([[xl,.5],[xr,.5],[xr,Y(a,b,xr)],[xl,Y(a,b,xl)]],1,{x:.04,r:-.10}); line([xl,Y(a,b,xl)],[xr,Y(a,b,xr)]) }
  if(b[0]<h-.006){ mk([[X(b,c,.5),.5],[h,.5],[h,-.5],[X(b,c,-.5),-.5]],1,{x:.10,r:-.3}); line([X(b,c,.5),.5],[X(b,c,-.5),-.5]) }
  if(yb>-.494){ mk([[xl,Y(d,c,xl)],[xr,Y(d,c,xr)],[xr,-.5],[xl,-.5]],1,{x:-.03,r:.08}); line([xl,Y(d,c,xl)],[xr,Y(d,c,xr)]) }
  l.pic.visible=false; FX.tween(.5,t=>{l.paper.material.opacity=l.cap.material.opacity=1-t},tok).catch(()=>{}); for(let i=0;i<TR.w.length;i++){ Snd.play("slash"+i%3,.7,.75); await FX.tween(.8,t=>TR.w[i](smooth(t)),tok) } };
 P.drop=async tok=>{ if(!TR)return; const {s,lines}=TR; Snd.play("swing",.8,.7); (lines||[]).forEach(m=>FX.tween(.5,t=>{m.material.opacity=1-t},tok).catch(()=>{})); await Promise.all(s.map((m,i)=>FX.wait(i*.35,tok).then(()=>{ m.geometry.computeBoundingBox(); const c=m.geometry.boundingBox.getCenter(V3()),k=m.userData; m.geometry.translate(-c.x,-c.y,0); m.position.set(c.x,c.y,.0005); return FX.tween(2.1,t=>{ const f=t*t; m.position.set(c.x+k.x*t,c.y-1.05*f,.0005+.05*t); m.rotation.z=k.r*f*2.2; m.rotation.y=.5*f; m.material.opacity=1-smooth(clamp((t-.6)/.4,0,1)) },tok) }))); Snd.play("thud",.5,.8) };
 P.reveal=async(tok,d=1.7)=>{ if(!P.on)return; const v0=veil.material.uniforms.a.value,m=TR&&TR.mid; await FX.tween(d,t=>{ if(m)m.material.opacity=1-smooth(t); dark(v0*(1-t)) },tok); P.hide(); P.untrim() };
 P.untrim=()=>{ L.forEach(l=>{l.pic.visible=true}); if(TR){ TR.l.g.remove(TR.G); TR.G.traverse(m=>{if(m.geometry){m.geometry.dispose();m.material.dispose()}}); TR=null } };
 P.mute=b=>{ if(!veil)return; if(b){P.vv=veil.visible;veil.visible=false}else veil.visible=P.vv };
 P.start=()=>P.view("press1");
 P.shoot=async tok=>{ await P.in("press1",tok,{snap:1}); await FX.wait(1.45,tok) };
 return P; })();
const go_=async(tok,v,T)=>{ await Cam.go(v,{T,slide:1}); if(tok.dead)throw"stop" }, tall_=()=>W<H;
// what the pictures do while the guide talks. 0 runs before the act, 1 after it. cue waits for the words.
// setup pictures: hung in front of the visitor while the guide sets the scene. [print, on which words, centre across, centre down, how close it drifts]. No print means back to the room.
const settle_=async tok=>{ while(Cam.trip)await FX.wait(.05,tok) };
const intro=(...L)=>async(tok,cue)=>{ const s=STOPS[Tour.i]; for(const [id,w,u=.5,v=.5,k=.88] of L){ if(w)await cue(w); else await FX.wait(.2,tok); if(!Press.on)await settle_(tok); if(!id){ Cam.go(shotOf(s),{T:1.8}); await Press.out(tok,1.2); continue } Cam.go(Press.view(id),{T:.9}); await Press.in(id,tok,{t:.95,veil:.86}); Cam.go(Press.view(id,u,v,1.08*k,1.16*k),{T:7}) } };
const SHOW={
 pieta:{pics:["press1","press2","s_nave"],0:intro(["s_nave","",.55,.62,.8],[0,"He climbs"])},
 venus:{pics:["s_wspu","s_parr","rich","venus_dmg","beltrame"],quick:1,0:intro(["s_wspu","Women in Britain",.45,.58,.72],["s_parr","Yesterday the police",.55,.36,.72],["rich","This morning Mary",.5,.42,.86],[0,"walks into the National"]),1:async(tok,cue)=>{ await go_(tok,Press.view("venus_dmg"),1.7); await Press.in("venus_dmg",tok,{snap:1}); FX.wait(1.6,tok).then(()=>Cam.go(tall_()?Press.view("venus_dmg",.58,.55,.62,.5):Press.view("venus_dmg",.56,.55,.7,.72),{T:8})).catch(()=>{}); await cue("The papers covered"); Cam.go(Press.view("beltrame",.55,.27,.8,.42),{T:2}); await Press.in("beltrame",tok,{t:1.1}); await FX.wait(.9,tok); Cam.go(Press.view("beltrame"),{T:3}); await cue(); await FX.wait(3.4,tok); Cam.go(Press.view("beltrame",.55,.27,.8,.42),{T:1.9}); await FX.wait(1.5,tok); await Press.out(tok) }},
 george:{pics:["geo","s_decl"],0:async(tok,cue)=>{ await intro(["s_decl","The Declaration of",.5,.42,.78],[0,"At the bottom of"])(tok,cue); await FX.wait(.4,tok); await go_(tok,Press.view("geo"),2.6); await cue("Somebody has brought"); await Press.in("geo",tok,{t:1}); await cue(); await FX.wait(2.4,tok); await Press.out(tok,1.2) }},
 vend:{pics:["s_courb","ven_franck","ven_a","courb2"],0:async(tok,cue)=>{ await cue("The painter Gustave"); while(!(Giant.on&&Giant.e>=1))await FX.wait(.1,tok); await settle_(tok); await Press.in("s_courb",tok,{t:.95,veil:.8}); Cam.go(Press.view("s_courb",.5,.45,.95,1.0),{T:6}); await cue("On the sixteenth"); Cam.go(Giant.view(),{T:2}); await Press.out(tok,1.3) },
  1:async(tok,cue)=>{ await Press.in("ven_franck",tok,{t:2.6,veil:.9}); Cam.go(Press.view("ven_franck"),{T:4.5}); await cue("and people went"); Cam.go(Press.view("ven_a",.55,.6,.8,.86),{T:1.4}); await Press.in("ven_a",tok,{t:1.1,veil:.9}); Cam.go(Press.view("ven_a",.76,.78,.5,.5),{T:7}); await cue("and it picked"); Cam.go(Press.view("courb2"),{T:1.4}); await Press.in("courb2",tok,{t:1.1,veil:.9}); Cam.go(Press.view("courb2",.5,.42,.86,.9),{T:9}); await cue(); await FX.wait(1.2,tok); Cam.go(Giant.view("after"),{T:2.6,air:1}); await Press.out(tok,1.8) }},
 thinker:{pics:["thinker_ph","s_cma"],0:intro(["s_cma","The Thinker has sat",.35,.35,.72],[0,"Tonight someone"]),1:async(tok,cue)=>{ await cue("The museum chose"); await go_(tok,Press.view("thinker_ph"),2.4); await cue("He went back"); await Press.in("thinker_ph",tok,{t:1.2}); await cue(); Cam.go(Press.view("thinker_ph",.5,.72,.9,.62),{T:3.6}); await FX.wait(3.6,tok); Cam.go(Press.view("thinker_ph"),{T:1.9}); await FX.wait(1.5,tok); await Press.out(tok) }},
 ivan:{pics:["ivan_dmg","ivan_2018","s_balash","s_repin"],quick:1,0:intro(["s_balash","A young man named",.5,.45,.85],[0,"reportedly"]),1:async(tok,cue)=>{ await go_(tok,Press.view("ivan_dmg"),1.7); await Press.in("ivan_dmg",tok,{snap:1}); await cue("Repin, nearly"); Cam.go(Press.view("s_repin"),{T:1.3}); await Press.in("s_repin",tok,{t:1}); Cam.go(Press.view("s_repin",.42,.5,.72,.78),{T:5}); await cue("Then in 2018"); Cam.go(Press.view("ivan_2018"),{T:2}); await Press.in("ivan_2018",tok,{t:1.1}); FX.wait(1.2,tok).then(()=>Cam.go(Press.view("ivan_2018",.5,.72,.9,.62),{T:5})).catch(()=>{}); await cue(); await FX.wait(1.6,tok); Cam.go(Press.view("ivan_2018"),{T:1.8}); await FX.wait(1.3,tok); await Press.out(tok) }},
nw:{pics:["lundens","nw_anefo"],quick:1,
  0:async(tok,cue)=>{ const s=STOPS[Tour.i]; await cue("This early copy"); await settle_(tok); Cam.go(Press.view("lundens"),{T:2.2}); await Press.in("lundens",tok,{t:1.5,veil:.72}); await cue("where it had to fit"); await Press.trim("lundens",O.nw,tok); await cue("So they trimmed"); await Press.drop(tok); Cam.go(shotOf(s),{T:2.4}); await Press.reveal(tok) },
  1:async(tok,cue)=>{ await go_(tok,Press.view("nw_anefo"),1.9); await Press.in("nw_anefo",tok,{snap:1}); FX.wait(1.6,tok).then(()=>Cam.go(Press.view("nw_anefo",.57,.62,.44,.44),{T:4.5})).catch(()=>{}); await cue(); Cam.go(Press.view("nw_anefo"),{T:1.8}); await FX.wait(1.4,tok); await Press.out(tok) }},
 danae:{pics:["s_herm"],0:intro(["s_herm","",.42,.55,.72],[0,"throws sulfuric"])},
 tondo:{pics:["s_broth"],0:intro(["s_broth","The emperor, his wife",.5,.5,.86],[0,"When their father"])},
 supper:{pics:["s_refec"],0:intro(["s_refec","Leonardo painted",.5,.52,.62],[0,"The friars"])},
 vg:{pics:["s_hat","s_merk","vg"],0:intro(["s_hat","",.5,.45,.85],[0,"walking to work"],["s_merk","To keep the picture",.5,.5,.72],[0,"In April 1945"]),1:async(tok,cue)=>{ await cue("What is left"); await go_(tok,Press.view("vg"),1.8); await Press.in("vg",tok,{t:1.4,veil:.7}); await cue(); await FX.wait(1.8,tok); await Press.out(tok) }},
 david:{pics:["david_foot","s_acc"],0:intro(["s_acc","",.5,.5,.62],[0,"The hammer is"]),1:async(tok,cue)=>{ await cue("The chips turned out"); await go_(tok,Press.view("david_foot"),2.6); await Press.in("david_foot",tok,{t:1.2}); FX.wait(.6,tok).then(()=>Cam.go(Press.view("david_foot",.44,.6,.5,.6),{T:7})).catch(()=>{}); await cue(); await FX.wait(1.6,tok); Cam.go(Press.view("david_foot"),{T:1.8}); await FX.wait(1.4,tok); await Press.out(tok) }},
 utrecht:{pics:["delen"],0:async(tok,cue)=>{ await cue("Protestant crowds"); Cam.go(Press.view("delen"),{T:1.8}); await Press.in("delen",tok,{t:1.2}); Cam.go(Press.view("delen",.66,.55,.62,.8),{T:6}); await cue(); await FX.wait(2.4,tok); Cam.go(shotOf(STOPS[Tour.i]),{T:1.8}); await Press.out(tok) }},
 bam:{pics:["bam_before2"],1:async(tok,cue)=>{ await go_(tok,Press.view("bam_before2"),3.6); await Press.in("bam_before2",tok,{t:1.4,veil:.75}); Cam.go(Press.view("bam_before2",.48,.42,.7,.6),{T:4}); await FX.wait(2.8,tok); await cue("What is left"); await Press.out(tok,2.2); await cue(); await FX.wait(1.2,tok); Cam.go(Giant.view(),{T:5}) }},
 vase:{pics:["port_frag","port_doub","s_bmnew"],quick:1,0:intro(["s_bmnew","",.5,.55,.72],[0,"William Lloyd"]),1:async(tok,cue)=>{ Cam.go(Press.view("port_frag"),{T:1.8,slide:1}); await FX.wait(.5,tok); await Press.in("port_frag",tok,{t:.9}); await cue("The museum glued"); setState(O.vase,1); await Press.in("port_doub",tok,{t:1.4}); Cam.go(Press.view("port_doub"),{T:3}); await cue(); await FX.wait(2.6,tok); Cam.go(Press.view("port_doub",.547,.30,.36,.30),{T:2.2}); await FX.wait(2,tok); await Press.out(tok) }},
 cim:{pics:["flood1","bazzechi"],0:async(tok,cue)=>{ await cue("It has rained"); Cam.go(Press.view("flood1"),{T:1.8}); await Press.in("flood1",tok,{t:1.1}); await cue("This crucifix"); Cam.go(shotOf(STOPS[Tour.i]),{T:1.8}); await Press.out(tok) },
  1:async(tok,cue)=>{ await cue("Conservators worked"); await go_(tok,Press.view("bazzechi"),2.2); await Press.in("bazzechi",tok,{t:1.1}); await cue("The bare patches"); Cam.go(Press.view("bazzechi",.63,.61,.62,.5),{T:2.6}); await cue(); await FX.wait(1.3,tok); await Press.out(tok,1.8) }},
 klimt:{pics:["hyg","s_klimt","s_immen"],0:intro(["s_klimt","",.55,.42,.7],[0,"He gave them"],["s_immen","In May 1945",.5,.55,.8],[0,"By most accounts"]),1:async(tok,cue)=>{ await cue("Along with some"); await go_(tok,Press.view("hyg"),2.4); await Press.in("hyg",tok,{t:1.4}); await cue(); await FX.wait(2.8,tok); await Press.out(tok,1.8) }}
};
// the pictures run beside the voice, and the story waits for both. With no voice they keep their own time.
async function narrate(s,j,tok,mute){ const f=SHOW[s.id]&&SHOW[s.id][j],t=s.say[j]; let done=false; const cue=mute?()=>FX.wait(3,tok):async w=>{ const k=w?Math.max(0,t.indexOf(w))/t.length:2; await FX.wait(.05,tok); while(!done&&!(Snd.say&&Snd.say.at()/Snd.say.len>=k))await FX.wait(.06,tok) }; const run=f?f(tok,cue).then(()=>true,e=>{ if(e!="stop"){console.warn(e);Press.hide()} return !tok.dead }):true; const ok=mute?true:await speak(s.id,j,t,tok); done=true; await run; return ok&&!tok.dead; }
Press.story=async(tok,say)=>{ const tall=tall_(); if(!Press.on){ Cam.go(Press.start(),{cut:1}); await Press.in("press1",tok,{t:.6}) } FX.wait(1.2,tok).then(()=>Cam.go(tall?Press.view("press1",.70,.54,.60,.60):Press.view("press1",.68,.52,.66,.66),{T:8})).catch(()=>{}); await say(1); if(tok.dead)throw"stop"; await FX.wait(.4,tok); await Press.in("press2",tok,{cut:1,veil:.86}); FX.wait(.8,tok).then(()=>Cam.go(Press.view("press2",.56,.38,.86,.70),{T:9})).catch(()=>{}); await say(2); if(tok.dead)throw"stop"; await FX.wait(.3,tok); Cam.go(Press.view("press2"),{T:1.7}); await FX.wait(1.5,tok); await Press.out(tok,1.7); Cam.go(shotOf(STOPS[Tour.i],1),{T:3.4}); await FX.wait(.8,tok) };
