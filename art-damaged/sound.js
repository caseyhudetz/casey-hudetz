// Sound: room beds, effects, footsteps and the audio guide.
const Snd={on:true,ctx:null,fx:null,beds:{},buf:{},say:null};
{
const get=async u=>(await fetch(u)).arrayBuffer(), dec=b=>new Promise((a,r)=>Snd.ctx.decodeAudioData(b,a,r));
Snd.start=()=>{ if(Snd.ctx){Snd.ctx.resume();return} const C=window.AudioContext||window.webkitAudioContext; if(!C)return; const c=Snd.ctx=new C(); Snd.master=c.createGain(); Snd.master.gain.value=Snd.on?1:0; const l=c.createDynamicsCompressor(); l.threshold.value=-10; l.ratio.value=4; Snd.master.connect(l); l.connect(c.destination); Snd.bed=c.createGain(); Snd.bed.connect(Snd.master); Snd.muffle=c.createBiquadFilter(); Snd.muffle.type="lowpass"; Snd.muffle.frequency.value=20000; Snd.muffle.connect(Snd.master); Snd.live=new Set(); Snd.out=c.createGain(); Snd.out.connect(Snd.muffle); c.resume();
 // a silent element keeps phones from treating this as ringer sound
 try{ const n=16000,w=new Uint8Array(44+n).fill(128),d=new DataView(w.buffer),t=(o,x)=>[...x].forEach((q,k)=>w[o+k]=q.charCodeAt(0)); t(0,"RIFF");d.setUint32(4,36+n,true);t(8,"WAVEfmt ");d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,8000,true);d.setUint32(28,8000,true);d.setUint16(32,1,true);d.setUint16(34,8,true);t(36,"data");d.setUint32(40,n,true); const a=Snd.quiet=new Audio(URL.createObjectURL(new Blob([w],{type:"audio/wav"}))); a.loop=true; a.setAttribute("playsinline",""); a.play().catch(()=>{}); }catch(e){}
 Snd.ready=get("audio/fx.mp3").then(dec).then(b=>{Snd.fx=b}).catch(()=>{}); if(Snd.want)Snd.room(Snd.want); };
Snd.set=on=>{ Snd.on=on; if(Snd.ctx){ if(on)Snd.ctx.resume(); Snd.master.gain.setTargetAtTime(on?1:0,Snd.ctx.currentTime,.08); } };
Snd.play=(k,g=1,rate=1,when=0,pan=0)=>{ if(!Snd.fx||!Snd.on)return; const p=SOUND.fx[k]; if(!p)return; const c=Snd.ctx,s=c.createBufferSource(),v=c.createGain(); s.buffer=Snd.fx; s.playbackRate.value=rate; v.gain.value=g; s.connect(v); let n=v; if(pan&&c.createStereoPanner){const q=c.createStereoPanner();q.pan.value=pan;v.connect(q);n=q} n.connect(Snd.out); Snd.live.add(s); s.onended=()=>Snd.live.delete(s); s.start(c.currentTime+when,p[0],p[1]); return s; };
const DROP=k=>{ const b=Snd.beds[k]; if(!b||b.v>0)return; try{b.s&&b.s.stop()}catch(e){} b.g.disconnect(); delete Snd.beds[k]; delete Snd.buf[k]; };
const loadBed=k=>Snd.buf[k]||(Snd.buf[k]=get("audio/"+k+".mp3").then(dec));
Snd.fade=(k,g,t=1.6)=>{ if(!Snd.ctx)return; let b=Snd.beds[k]; if(!b){ if(!g)return; b=Snd.beds[k]={g:Snd.ctx.createGain(),v:g}; b.g.gain.value=0; b.g.connect(k=="under"||k=="water"?Snd.master:Snd.bed); loadBed(k).then(buf=>{ const s=b.s=Snd.ctx.createBufferSource(); s.buffer=buf; s.loop=true; s.loopStart=.25; s.loopEnd=Math.min(buf.duration,.25+SOUND.loops[k]); s.connect(b.g); s.start(0,.25); b.g.gain.setTargetAtTime(b.v,Snd.ctx.currentTime,t/3); }).catch(()=>{}); return; } b.v=g; if(!g)setTimeout(()=>DROP(k),t*2500+500); b.g.gain.setTargetAtTime(g,Snd.ctx.currentTime,t/3); };
const MIX=[.8,.65,.5,.5,.5,.45]; let cur=-1;
Snd.room=i=>{ Snd.want=i; if(!Snd.ctx||cur==i)return; cur=i; Snd.fade("room",MIX[i],3); };
// when the story moves on, everything but the quiet of the room stops
Snd.hush=(t=.5)=>{ if(!Snd.ctx)return; const c=Snd.ctx,old=Snd.out; old.gain.cancelScheduledValues(c.currentTime); old.gain.setTargetAtTime(0,c.currentTime,t/4); const L=[...Snd.live]; Snd.live.clear(); setTimeout(()=>{L.forEach(s=>{try{s.stop()}catch(e){}});old.disconnect()},t*1500); Snd.out=c.createGain(); Snd.out.connect(Snd.muffle); for(const k of Object.keys(Snd.beds))if(k!="room")Snd.fade(k,0,t); Snd.muffle.frequency.setTargetAtTime(20000,c.currentTime,.1); };
Snd.duck=on=>{ if(Snd.ctx)Snd.bed.gain.setTargetAtTime(on?.42:1,Snd.ctx.currentTime,.35) };
// audio guide: one file per stop, cut into paragraphs
const guide={}, TAKE={intro:"intro11",nw:"nw10",supper:"supper10"}; const fetchGuide=id=>guide[id]||(guide[id]=get("audio/guide/"+(TAKE[id]||id)+".mp3").then(dec));
Snd.prep=id=>{ const ks=Object.keys(guide); if(ks.length>4)delete guide[ks[0]]; if(Snd.ctx&&id)fetchGuide(id).catch(()=>{delete guide[id]}) };
Snd.speak=async(id,j,tok)=>{ const seg=SOUND.guide[id][j]; const len=seg[1]-seg[0]; let at=0; Snd.duck(1);
 return new Promise(async(res)=>{ let src=null,t0=0,done=false,buf=null; const end=v=>{ if(done)return; done=true; clearInterval(iv); try{src&&src.stop()}catch(e){} if(Snd.say==me){Snd.duck(0);Snd.say=null} res(v) };
  const go=()=>{ t0=performance.now(); if(buf&&Snd.ctx){ src=Snd.ctx.createBufferSource(); src.buffer=buf; src.connect(Snd.master); src.start(0,seg[0]+at,len-at+.08); } };
  const hold=()=>{ at+=(performance.now()-t0)/1000; try{src&&src.stop()}catch(e){} src=null; };
  const me=Snd.say={paused:false,pause(p){ if(p==this.paused||done)return; this.paused=p; p?hold():go(); },at:()=>me.paused||!t0?at:at+(performance.now()-t0)/1000,len};
  if(Snd.ctx)try{ buf=await Promise.race([fetchGuide(id),new Promise(r=>setTimeout(()=>r(null),6000))]); }catch(e){}
  if(done)return; if(tok.dead)return end(false); t0=performance.now(); if(!me.paused)go();
  const iv2=()=>{ if(tok.dead)return end(false); if(me.paused)return; if(at+(performance.now()-t0)/1000>=len+.12)end(true); }; iv=setInterval(iv2,80);
 }); var iv; };
document.addEventListener("visibilitychange",()=>{ if(Snd.ctx){ if(document.hidden){ Snd.quiet&&Snd.quiet.pause(); if(Snd.say&&!Snd.say.paused){Snd.say.pause(true);Snd.held=Snd.say} Snd.ctx.suspend() }else{ Snd.ctx.resume(); Snd.quiet&&Snd.quiet.play().catch(()=>{}); if(Snd.held&&Snd.held==Snd.say)Snd.say.pause(false); Snd.held=null } } });
// newsreel sound, played beside the silent picture so that phones allow it
let reel=null; const reelBuf={};
Snd.reelLoad=n=>reelBuf[n]||(reelBuf[n]=get("audio/film_"+n+".mp3").then(dec));
Snd.reel=(n,at)=>{ Snd.reelStop(); if(!Snd.ctx)return; const me=reel={}; Snd.reelLoad(n).then(b=>{ if(reel!=me)return; const s=me.s=Snd.ctx.createBufferSource(),g=Snd.ctx.createGain(),f=Snd.ctx.createBiquadFilter(); f.type="highpass"; f.frequency.value=140; g.gain.value=.95; s.buffer=b; s.connect(f); f.connect(g); g.connect(Snd.master); s.start(0,Math.min(b.duration-.05,Math.max(0,at()))); }).catch(()=>{delete reelBuf[n]}); };
Snd.reelStop=()=>{ if(reel&&reel.s)try{reel.s.stop()}catch(e){} reel=null };
}
