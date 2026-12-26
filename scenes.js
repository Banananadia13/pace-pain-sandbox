'use strict';
/* 2.5D stage. Each scene is a Blender turntable: a set of frames rendered across a small arc,
   plus the projected position of every nerve path and landmark in each frame (data.js).
   The stage blends neighbouring frames, then draws signals, cells and glow on top. */
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const SETS={body:{n:25,arc:20},tissue:{n:17,arc:13,two:true},gate:{n:17,arc:13,two:true},muscle:{n:17,arc:13},tendon:{n:13,arc:13}};
const frameCache={};
function frames(kind,st){const k=kind+'_'+st;if(frameCache[k])return frameCache[k];
  const n=SETS[kind].n,mid=(n-1)>>1,arr=frameCache[k]={im:new Array(n)};
  const load=(i,src)=>new Promise(res=>{const im=new Image();im.onload=()=>{arr.im[i]=im;res();};im.onerror=()=>res();im.src=src;});
  /* the middle frame shows at once, the rest arrive as one bundle, middle outwards */
  load(mid,`img/${k}_mid.webp`).then(()=>fetch(`img/${k}.json`)).then(r=>r.json()).then(async f=>{const o=[...f.keys()].sort((a,b)=>Math.abs(a-mid)-Math.abs(b-mid));for(let i=1;i<n;i+=3)await Promise.all(o.slice(i,i+3).map(q=>load(q,'data:image/webp;base64,'+f[q])));}).catch(()=>{});return arr;}
const SPR={};for(const [k,f] of Object.entries({neut:'cell_neut',mast:'cell_mast',mac:'cell_mac',macr:'cell_macr',t:'cell_t',stem:'cell_stem',tear:'cell_tear',dog:'dog',gate:'gate',water:'ten_water',newcol:'ten_newcol',enzyme:'ten_enzyme',frag:'ten_frag'})){const i=new Image();i.src=`img/sprites/${f}.webp`;SPR[k]=i;}
const ready=i=>i.complete&&i.naturalWidth>0;
const COL={signal:'255,190,70',touch:'225,232,255',brake:'90,175,255',accel:'255,120,70',cyto:'255,95,110',np:'255,120,215',pain:'255,86,62',lime:'205,255,120',teal:'80,240,215'};
const glowCache={};
function glow(c){if(glowCache[c])return glowCache[c];const s=64,o=document.createElement('canvas');o.width=o.height=s;const g=o.getContext('2d'),r=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);
  r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.09,`rgba(255,255,255,.95)`);r.addColorStop(.2,`rgba(${COL[c]},1)`);r.addColorStop(.42,`rgba(${COL[c]},.38)`);r.addColorStop(1,`rgba(${COL[c]},0)`);g.fillStyle=r;g.fillRect(0,0,s,s);return glowCache[c]=o;}

/* label: part, anchor point, side, x% , y% of the stage */
const LAB={
 body:s=>{const sh=s==='shoulder',kn=s==='knee',hp={hip:[30,43,56],sij:[28,40,52],lumbar:[25,38,51]}[s];if(hp)return [['brain','brain','r',97,7],['gate','gateL','r',97,hp[0]],['nerve','@nerve','r',97,hp[1]],['sensor',s,'r',97,hp[2]],['cord','cord','l',3,58]];return [['brain','brain','r',97,7],['gate',sh?'gateN':'gateL','r',97,sh?18:38],['nerve','@nerve','r',97,sh?39:kn?52:58],['sensor',s,'r',97,sh?29:kn?66:76],['cord','cord','l',3,sh?60:58]];},
 tissue:()=>[['sensor','tip3','l',3,13],['nerve','@ax','r',97,17],['touch','touch','l',3,93]],
 gate:()=>[['alarm','ast','l',3,9],['pre','pre','l',3,40],['touch','touchL','l',3,93],['gate','syn','c',45,8],['cell','cell','c',58,93],['brake','brkL','r',97,14],['accel','accL','r',97,46],['micro','mic','r',97,93]],
 muscle:()=>[],
 tendon:()=>[['tnerve','nerve','r',97,9],['tbund','bund','r',97,27],['tves','ves','r',97,45],['tfib','fib','r',97,63],['tsheath','sheath','l',3,12],['tcell','cell','l',3,46],['twater','water','l',3,78]]};
SCENES.body.frames.forEach(f=>{const leg=f.paths.knee,cut=y=>leg.filter(p=>p[1]<y),mid=f.pts.cord[0];
 [['hip',.488,.02,.45],['sij',.437,.012,.415],['lumbar',.428,.03,.408]].forEach(([k,y,out,join])=>{const a=leg.reduce((b,p)=>Math.abs(p[1]-y)<Math.abs(b[1]-y)?p:b),s=[a[0]+out*Math.sign(a[0]-mid),y],r=cut(join);
  f.pts[k]=s;f.paths[k]=[s,...[.25,.5,.75].map(t=>[s[0]+(r[0][0]-s[0])*t,s[1]+(r[0][1]-s[1])*t]),...r];});});
const PATHSEC={ankle:1.5,knee:1.1,hip:.8,sij:.6,lumbar:.5,shoulder:.8,cordL:1.0,cordN:.55,ax:.9,touch:1.1,in:.9,up:.9,brake:1.0,accel:1.0,ves:3,nv:1.3,nb0:.45,nb1:.45,b0:.5,b1:.5,b2:.5,b3:.5,b4:.5};

class Stage{
  constructor(host,kind,getState,opts={}){this.host=host;this.kind=kind;this.get=getState;this.o=opts;this.meta=SCENES[kind];
    host.classList.add('stage','stage-'+kind);host.innerHTML='<canvas></canvas><div class="labs"></div>';
    this.cv=host.querySelector('canvas');this.g=this.cv.getContext('2d');this.labs=host.querySelector('.labs');this.buf=document.createElement('canvas');this.bg=this.buf.getContext('2d');
    this.cv.setAttribute('role','img');this.t=Math.random()*9;this.yaw=0;this.drag=0;this.vel=0;this.hold=0;this.items=[];this.acc={};this.flash=0;this.poked=0;
    this.d={net:0,b:CONFIG.brakeBase,a:0,P:0,gate:0,alarm:0,inflam:0,N:0};
    this.motes=[...Array(opts.compact?10:26)].map(()=>({x:Math.random(),y:Math.random(),r:.5+Math.random()*1.6,s:.004+Math.random()*.012,p:Math.random()*6}));
    this.lit=Array(11).fill(0);this.e=0;this.react=0;
    this.jit=[...Array(40)].map(()=>[Math.random()*2-1,Math.random()*2-1,Math.random()*6.28]);
    this.bind();new ResizeObserver(()=>this.size()).observe(host);this.size();}
  visible(){return this.host.offsetParent!==null;}
  size(){const w=this.host.clientWidth,h=this.host.clientHeight;if(!w||!h)return;const dpr=Math.min(2,devicePixelRatio||1);this.W=w;this.H=h;this.cv.width=w*dpr;this.cv.height=h*dpr;this.dpr=dpr;
    const m=this.meta,k=Math.min(w/m.w,h/m.h)*(this.kind==='body'?1:(this.o.zoom||1.0));this.k=k;this.iw=m.w*k;this.ih=m.h*k;this.ox=(w-this.iw)/2;this.oy=(h-this.ih)/2;
    const q=Math.min(m.w,Math.ceil(this.iw*dpr));this.buf.width=q;this.buf.height=Math.round(q*m.h/m.w);this.placed=null;}
  bind(){const c=this.cv;let x0=null,moved=0;c.addEventListener('pointerdown',e=>{x0=e.clientX;moved=0;try{c.setPointerCapture(e.pointerId);}catch(_){}});
    c.addEventListener('pointermove',e=>{if(x0===null)return;const dx=e.clientX-x0;x0=e.clientX;moved+=Math.abs(dx);this.drag=clamp(this.drag-dx/this.W*2.6,-1,1);this.hold=4;});
    const up=e=>{if(x0!==null&&moved<6&&this.o.onTap)this.o.onTap(e);x0=null;};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',()=>x0=null);}
  relabel(){this.placed=null;}
  place(site){const key=site+M+this.W+'x'+this.H+(this.o.only?this.hl:'');if(this.placed===key)return;this.placed=key;if(this.o.compact||!this.W){this.labs.innerHTML='';this.L=[];return;}
    this.L=LAB[this.kind](site);if(this.o.only)this.L=this.L.filter(l=>l[0]===this.hl);else if(this.kind==='body'&&(!M||this.W<480))this.L=this.L.filter(l=>l[0]!=='cord');if(this.kind==='tendon'&&this.W<560){const y={tnerve:8,tves:8,tfib:92,tcell:92};this.L=this.L.filter(l=>y[l[0]]);this.L.forEach(l=>{l[4]=y[l[0]];if(l[0]==='tnerve'){l[2]='l';l[3]=3;}});}if(this.kind==='gate'&&this.W<480&&!this.o.only){const y={alarm:8,pre:43,brake:8,accel:65,touch:92,cell:92,micro:92};this.L=this.L.filter(l=>l[0]!=='gate');this.L.forEach(l=>{l[4]=y[l[0]];});}if(this.kind==='tissue'&&(!this.o.only||this.hl==='dog'))this.L.push(['dog',M?'tip4':'@dog','r',97,M?90:62]);
    this.labs.innerHTML=this.L.map(([p,,s,x,y])=>`<button type="button" class="lab lab-${s}" data-part="${p}" style="${s==='r'?`right:${100-x}%`:`left:${x}%`};top:clamp(24px,${y}%,calc(100% - 24px))"><b>${pick(PARTS[p].t)}</b><small>${pick(PARTS[p].s)}</small></button>`).join('');
    this.els=[...this.labs.children];const R=this.host.getBoundingClientRect();this.box=this.els.map(e=>{const r=e.getBoundingClientRect();return {l:r.left-R.left,r:r.right-R.left,t:r.top-R.top,b:r.bottom-R.top};});
    this.cv.setAttribute('aria-label',pick({body:['3D figure showing a nerve running to the spinal cord and brain','3D neuraxis: primary afferent, spinal cord and brain'],tissue:['3D close-up of a nerve ending with immune cells','3D close-up of a nociceptor with immune cells'],gate:['3D close-up of the gate in the spinal cord','3D close-up of a dorsal horn synapse with glia'],muscle:['3D muscle fibres with immune cells','3D muscle fibres with immune cells'],tendon:['3D close-up inside a tendon: collagen fibres, tendon cells, a blood vessel and a nerve','3D close-up of a tendon: crimped collagen, tenocytes, interfascicular vessel and nerve']}[this.kind]));}
  highlight(p){this.hl=p;if(this.els)this.els.forEach(e=>e.classList.toggle('hl',e.dataset.part===p));}
  /* projected geometry at the current angle */
  P(n){const [a,b,f]=this.fr,m=this.meta.frames;let p=m[a].pts[n],q=m[b].pts[n];if(this.pull){const h=this.meta.pull,e=this.pull,x=(u,v)=>[u[0]+(v[0]-u[0])*e,this.lift(u[1]+(v[1]-u[1])*e),u[2]];p=x(p,h[a].pts[n]);q=x(q,h[b].pts[n]);}else if(this.swell){p=[p[0],this.lift(p[1])];q=[q[0],this.lift(q[1])];}return [this.ox+(p[0]+(q[0]-p[0])*f)*this.iw,this.oy+(p[1]+(q[1]-p[1])*f)*this.ih,p[2]||1];}
  /* a reactive tendon holds more water, so it is drawn a little thicker */
  lift(y){return .93-(.93-y)*(1+(this.swell||0));}
  at(n,u){const [a,b,f]=this.fr,m=this.kind==='tendon'&&this.pull>.5?this.meta.pull:this.meta.frames,A=m[a].paths[n],B=m[b].paths[n],x=clamp(u,0,1)*(A.length-1),i=Math.min(A.length-2,x|0),v=x-i;
    const X=A[i][0]+(A[i+1][0]-A[i][0])*v,Y=A[i][1]+(A[i+1][1]-A[i][1])*v,X2=B[i][0]+(B[i+1][0]-B[i][0])*v,Y2=B[i][1]+(B[i+1][1]-B[i][1])*v;
    const yy=Y+(Y2-Y)*f;return [this.ox+(X+(X2-X)*f)*this.iw,this.oy+(this.swell?this.lift(yy):yy)*this.ih];}
  dot(x,y,r,c,a=1){this.g.globalAlpha=a;this.g.drawImage(glow(c),x-r,y-r,r*2,r*2);}
  comet(path,u,r,c,rev){for(let i=0;i<5;i++){const v=u-i*.018;if(v<0)break;const [x,y]=this.at(path,rev?1-v:v);this.dot(x,y,r*(1-i*.13),c,(1-i*.2)*(i?.55:1));}}
  trace(path,w,c,a){const g=this.g;g.save();g.globalCompositeOperation='source-over';g.beginPath();for(let i=0;i<=26;i++){const [x,y]=this.at(path,i/26);i?g.lineTo(x,y):g.moveTo(x,y);}g.lineCap=g.lineJoin='round';g.globalAlpha=a*.35;g.lineWidth=w*3;g.strokeStyle=`rgba(${COL[c]},.5)`;g.stroke();g.globalAlpha=a;g.lineWidth=w;g.strokeStyle=`rgba(${COL[c]},.9)`;g.stroke();g.restore();}
  every(k,rate,dt,fn){this.acc[k]=(this.acc[k]??Math.random())+dt*rate;while(this.acc[k]>=1){this.acc[k]-=1;if(this.items.length<110)fn();}}
  go(path,o){this.items.push(Object.assign({path,u:0},o));}
  poke(){const m=painModel(this.get());this.flash=Math.min(1,this.flash+.3);if(reduceMotion)return;for(let i=0;i<6;i++)setTimeout(()=>this.fire((m.N*m.S+1.1)*(.75+.5*Math.random()),true),i*110);}
  fire(amp,big){const s=siteOf(this.get()),r=(big?1.25:1)*(4.6+3.4*Math.pow(Math.min(amp,3),.7));
    if(this.kind==='body')this.go(s,{c:'signal',r,amp,k:'pns'});else if(this.kind==='gate')this.go('in',{c:'signal',r:r*1.15,amp,k:'in'});else if(this.kind==='tissue')this.go('b'+(Math.random()*5|0),{c:'signal',r:r*1.2,amp,k:'br'});}

  step(dt){if(!this.W)return;const s=this.get(),m=painModel(s),d=this.d,K=Math.min(1,dt*4);this.t+=dt;this.place(siteOf(s));
    const net=clamp(m.a-(m.b-CONFIG.brakeBase),-1,1);d.net+=(net-d.net)*K;d.b+=(m.b-d.b)*K;d.a+=(m.a-d.a)*K;d.P+=(m.P-d.P)*Math.min(1,dt*3);d.gate+=(clamp(m.T/2.5,0,1)-d.gate)*K;d.alarm+=(m.alarm-d.alarm)*K;d.inflam+=(s.inflam-d.inflam)*K;d.N+=(m.N*m.S-d.N)*K;
    this.flash=Math.max(0,this.flash-dt*1.3);
    /* gentle idle sway, or wherever the person has dragged it */
    if(this.hold>0)this.hold-=dt;else this.drag*=1-Math.min(1,dt*.5);
    const sway=reduceMotion?-.35:Math.sin(this.t*.32)*.62*(1-Math.min(1,Math.abs(this.drag)*2));const goal=clamp(this.drag+sway*(this.hold>0?.25:1),-1,1);this.yaw+=(goal-this.yaw)*Math.min(1,dt*(this.hold>0?9:1.8));
    const n=SETS[this.kind].n,x=(this.yaw+1)/2*(n-1),a=Math.min(n-2,Math.max(0,Math.floor(x)));this.fr=[a,a+1,clamp(x-a,0,1)];
    if(!reduceMotion)this.sim(s,m,dt);else if(this.kind==='tendon'){const z=tenLife(tenT);this.e=this.pull=z.loading?1:0;this.react=z.react;this.swell=.055*z.react*(1-this.e);}this.draw(s,m,dt);}

  sim(s,m,dt){const site=siteOf(s),cord=site==='shoulder'?'cordN':'cordL';
    if(this.kind==='body'){this.every('n',.5+.75*m.N,dt,()=>this.fire(m.N*m.S*(.55+.9*Math.random())));this.every('t',.25+.2*m.M,dt,()=>this.go(site,{c:'touch',r:5,k:'pns',touch:1}));
      this.every('b',2.4*m.b,dt,()=>this.go(cord,{c:'brake',r:5.5,rev:1,k:'d',sl:1.7}));this.every('a',3.4*m.a,dt,()=>this.go(cord,{c:'accel',r:6,rev:1,k:'d',sl:1.7}));}
    if(this.kind==='gate'){this.every('n',.5+.75*m.N,dt,()=>this.fire(m.N*m.S*(.55+.9*Math.random())));this.every('t',.3+.25*m.M,dt,()=>this.go('touch',{c:'touch',r:9,k:'touch'}));
      this.every('b',2.6*m.b,dt,()=>this.go('brake',{c:'brake',r:9,k:'brake'}));this.every('a',3.6*m.a,dt,()=>this.go('accel',{c:'accel',r:9,k:'accel'}));}
    if(this.kind==='tissue'){this.every('n',.5+.8*m.N,dt,()=>this.fire(m.N*m.S*(.55+.9*Math.random())));this.every('t',.3+.25*m.M,dt,()=>this.go('touch',{c:'touch',r:8,k:'x'}));
      this.every('p',4*Math.max(0,m.N*m.S-1.2),dt,()=>{const i=Math.random()*5|0,an=Math.random()*6.28;this.items.push({nt:1,from:'tip'+i,dx:Math.cos(an)*42,dy:Math.sin(an)*42,life:1.7,u:0,c:'np',r:5});});}
    if(this.kind==='tendon'){const z=tenLife(tenT),n=this.meta.link.length;
      this.every('s',.5+7*z.signal,dt,()=>{const i=Math.random()*n|0;this.go('k'+i,{c:'signal',r:7,k:'x',rev:Math.random()<.5?1:0,cell:this.meta.link[i][0]});this.lit[this.meta.link[i][Math.random()*2|0]]=1;});
      this.every('p',.12+.75*Math.max(0,tenPain(tenT)-1),dt,()=>this.go(Math.random()<.5?'nb0':'nb1',{c:'signal',r:9,k:'tn'}));
      this.every('c',4*z.build,dt,()=>{const c='c'+(Math.random()*11|0),g='g'+(Math.random()*12|0);this.items.push({nt:1,from:c,to:g,jx:0,jy:-14,life:1.5,u:0,c:'lime',r:5});});
      for(let i=0;i<11;i++)this.lit[i]=Math.max(0,this.lit[i]-dt*1.4);
      const load=z.loading?.5-.5*Math.cos(this.t*2*Math.PI/2.2):0;this.e+=(load-this.e)*Math.min(1,dt*(z.loading?14:5));this.react+=(z.react-this.react)*Math.min(1,dt*3);this.pull=this.e;this.swell=.055*this.react*(1-this.e);}
    const keep=[],add=[],burst=(from,to,n,c,life,r)=>{for(let i=0;i<n;i++)add.push({nt:1,from,to,jx:(Math.random()-.5)*26,jy:(Math.random()-.5)*46,life:life*(.7+.6*Math.random()),u:0,c,r});};
    for(const p of this.items){
      if(p.nt){p.u+=dt/p.life;if(p.u<1)keep.push(p);continue;}
      if(p.dying!==undefined){p.dying+=dt/.5;if(p.dying<1)keep.push(p);continue;}
      p.u+=dt/(PATHSEC[p.path]*(p.sl||1));if(p.u<1){keep.push(p);continue;}
      const amp=p.amp||0;
      if(p.k==='pns'){let a2=-1;if(p.touch){if(m.T>0&&Math.random()<clamp(m.w*2.5,0,1))a2=Math.max(.3,(m.NS-m.G)*m.D*.6);}else if(amp>m.G)a2=(amp-m.G)*m.D;
        if(a2>0)add.push({path:cord,u:0,c:'signal',r:6+4*Math.sqrt(clamp(a2,.05,4)),k:'asc',amp:a2});else{p.u=1;p.dying=0;keep.push(p);}}
      else if(p.k==='asc')this.flash=Math.min(1,this.flash+.12+.08*amp);
      else if(p.k==='tn')add.push({path:'nv',u:p.path==='nb0'?.4:.62,c:'signal',r:8,k:'x'});
      else if(p.k==='br')add.push({path:'ax',u:0,c:'signal',r:p.r,k:'x'});
      else if(p.k==='in'){burst('pre','syn',Math.min(10,1+Math.round(amp*3)),'signal',.6,6);if(amp>m.G)add.push({path:'up',u:0,c:'signal',r:8+4.5*Math.sqrt(clamp((amp-m.G)*m.D,0,4)),k:'x'});}
      else if(p.k==='touch'){const cv=m.T>0&&Math.random()<clamp(m.w*2.5,0,1);burst('tb','cell',3,cv?'signal':'touch',.6,5);if(cv)add.push({path:'up',u:0,c:'signal',r:13,k:'x'});}
      else if(p.k==='brake')burst('brk','cell',4,'brake',.9,6);else if(p.k==='accel')burst('acc','cell',4,'accel',.9,6);}
    this.items=keep.concat(add);}

  blit(){/* exact blend of two angles (and of the calm and activated renders) */
    const g=this.bg,W=this.buf.width,H=this.buf.height,[a,b,f]=this.fr,two=SETS[this.kind].two;g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,W,H);g.globalCompositeOperation='lighter';
    const w=two?clamp((this.kind==='tissue'?this.d.inflam:this.d.alarm)/9,0,1):0,sets=two?[['a',Math.max(0,1-2*w)],['m',1-Math.abs(2*w-1)],['b',Math.max(0,2*w-1)]]:this.kind==='tendon'?this.tendonSets(a,b):[['a',1]];let ok=false;
    for(const [st,q] of sets){if(q<.004&&frameCache[this.kind+'_'+st])continue;const F=frames(this.kind,st).im;let A=F[a],B=F[b];if(!A||!B){const near=F.map((im,i)=>im?[Math.abs(i-a),im]:null).filter(Boolean).sort((x,y)=>x[0]-y[0])[0];if(!near)continue;A=A||near[1];B=B||near[1];}
      ok=true;g.globalAlpha=q*(1-f);g.drawImage(A,0,0,W,H);g.globalAlpha=q*f;g.drawImage(B,0,0,W,H);}
    if(ok){const k=1+(this.swell||0),h=this.ih*k;this.g.drawImage(this.buf,this.ox,this.oy+this.ih*.93-h*.93,this.iw,h);}return ok;}
  /* four steps of pull (a to d) and one of reactive cells (r). A step joins in once its frames have arrived */
  tendonSets(a,b){const got=s=>{const F=frames('tendon',s).im;return F[a]&&F[b];};if(!got('a'))return [['a',1]];if(!'bcdr'.split('').map(got).every(Boolean))return [['a',1]];
    const x=this.e*3,i=Math.min(2,x|0),f=x-i,r=this.react*Math.max(0,1-x);return [['abcd'[i],(1-f)*(i?1:1-r)],['abcd'[i+1],f],['r',i?0:(1-f)*r]];}
  sprite(k,x,y,w,a=1,rot=0){const im=SPR[k];if(!ready(im))return;const g=this.g;g.globalAlpha=a;if(rot){g.save();g.translate(x,y);g.rotate(rot);g.drawImage(im,-w/2,-w/2,w,w);g.restore();}else g.drawImage(im,x-w/2,y-w/2,w,w);}
  dog(x,y,w,lvl){const im=SPR.dog;if(!ready(im))return;const f=reduceMotion?2:Math.floor(this.t*(lvl===3?14:lvl===2?11:4))%10,fw=im.naturalWidth/10,fh=im.naturalHeight/4;this.g.globalAlpha=1;this.g.drawImage(im,f*fw,lvl*fh,fw,fh,x-w/2,y-w*fh/fw,w,w*fh/fw);this.dogAt=[x,y-w*.35];
    if(lvl===3&&!reduceMotion){const g=this.g,p=(this.t*1.4)%1;g.globalAlpha=(1-p)*.8;g.strokeStyle='#FF8A72';g.lineWidth=2;for(let i=0;i<3;i++){g.beginPath();g.arc(x-w*.25,y-w*.56,w*(.14+.1*i+.1*p),Math.PI*.86,Math.PI*1.14);g.stroke();}}
    if(lvl===0){const g=this.g,p=(this.t*.4)%1;g.globalAlpha=(1-p)*.8;g.fillStyle='#DDE4FF';g.font=`700 ${w*.075}px Satoshi,sans-serif`;g.fillText('z',x-w*.12+p*8,y-w*.42-p*w*.16);}}

  draw(s,m,dt){const g=this.g,d=this.d,W=this.W,H=this.H,T=this.t,unit=this.k*(this.kind==='body'?1:.78);g.setTransform(this.dpr,0,0,this.dpr,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,W,H);
    g.fillStyle='#B8C4FF';for(const p of this.motes){if(!reduceMotion){p.y-=p.s*dt;if(p.y<-.02)p.y=1.02;}g.globalAlpha=.10+.12*Math.sin(T+p.p);g.beginPath();g.arc((p.x+this.yaw*.02*p.r)*W,p.y*H,p.r,0,7);g.fill();}
    g.globalAlpha=1;const ok=this.blit();if(!ok)return;const pulse=reduceMotion?1:.86+.14*Math.sin(T*3.2);
    if(this.kind==='body'){const site=siteOf(s),sh=site==='shoulder',cord=sh?'cordN':'cordL',gp=this.P(sh?'gateN':'gateL'),sp=this.P(site),bp=this.P('brain');
      g.globalCompositeOperation='lighter';
      this.dot(bp[0],bp[1],150*unit,'pain',clamp(.05+.7*d.P/10+.35*this.flash,0,1)*pulse);
      if(d.inflam>.3)this.dot(sp[0],sp[1],(70+30*d.inflam/10)*unit,'pain',.75*d.inflam/10*pulse);
      this.trace(site,(2+1.6*Math.min(d.N,3))*unit,d.N>1.2?'signal':'teal',.35+.12*Math.min(d.N,3));
      if(d.gate>.03)this.trace(cord,(2+3*d.gate)*unit,'signal',.5*d.gate);
      if(d.alarm>1.5){const al=d.alarm/10;for(let i=0;i<3;i++){const p=reduceMotion?.4+i*.2:(T*.7+i/3)%1;g.globalAlpha=al*(1-p)*.8;g.strokeStyle='#FF8A4A';g.lineWidth=2.2*unit+.6;g.beginPath();g.arc(gp[0],gp[1],(34+62*p)*unit,0,7);g.stroke();}this.dot(gp[0],gp[1],78*unit,'accel',al*.5*pulse);}
      g.globalCompositeOperation='source-over';
      {const im=SPR.gate,w=78*unit;if(ready(im)){const fw=im.naturalWidth/9,f=Math.round(d.gate*8);g.globalAlpha=1;g.drawImage(im,f*fw,0,fw,fw,gp[0]-w/2,gp[1]-w/2,w,w);}}
      if(s.damage>=.5){const n=Math.round(s.damage*.6);for(let i=0;i<n;i++)this.sprite('tear',sp[0]+[-14,13,-8,16,1,-20][i]*unit*1.2,sp[1]+[-10,-14,12,9,-22,3][i]*unit*1.2,34*unit,.95,this.jit[i][2]*.2);}
      if(!M){const x=this.ox+this.iw*.715,y=this.oy+this.ih*.962;this.dog(x,y,(this.o.compact?215:225)*unit,guardLevel(s));}}
    if(this.kind==='gate'){const n=clamp(Math.round(m.alarm*2+s.inflam*.8),0,28);g.globalCompositeOperation='lighter';
      for(let i=0;i<n;i++){const c=this.P(['ast','mic','ast2'][i%3]),j=this.jit[i],a=j[2]+(reduceMotion?0:T*(.25+.2*j[0])),r=(80+60*Math.abs(j[1]))*unit;this.dot(c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r*.75,9*unit,'cyto',.75);}
      const c=this.P('cell');this.dot(c[0],c[1],130*unit,'signal',.35*d.gate*pulse);if(d.alarm>2){for(const k of ['ast','ast2','mic']){const p=this.P(k);this.dot(p[0],p[1],150*unit,'accel',.28*d.alarm/10*pulse);}}g.globalCompositeOperation='source-over';}
    if(this.kind==='tissue'){for(let i=0;i<Math.round(s.damage*.6);i++){const p=this.P('j'+i);this.sprite('tear',p[0],p[1],78*unit,1,(i%2?-.12:.1));}
      const n=clamp(Math.round(.9*s.inflam+.4*s.damage+1.2*Math.max(0,m.N*m.S-1.2)),0,12),key=n+'|'+Math.round((s.time??1)*4);if(key!==this.mix){this.mix=key;this.ord=immuneOrder(n,s.time);}
      g.globalCompositeOperation='lighter';const nc=clamp(Math.round(s.inflam*3),0,30);for(let i=0;i<nc;i++){const p=this.P('s'+(i%12)),j=this.jit[i];this.dot(p[0]+j[0]*60*unit+(reduceMotion?0:5*Math.sin(T*.8+j[2])),p[1]+j[1]*56*unit+(reduceMotion?0:5*Math.cos(T*.7+j[2])),9*unit,'signal',.8);}g.globalCompositeOperation='source-over';
      this.cells(this.ord,(s.time??1)>4,'s',116*unit);
      if(!M){this.dog(this.ox+this.iw*.83,this.oy+this.ih*.965,300*unit,guardLevel(s));}}
    if(this.kind==='muscle'){const t=domsT,dm=DOMS.dmg(t)/1.5;for(let i=0;i<6;i++)if(i<Math.round(dm*6+.2)){const p=this.P('j'+i);this.sprite('tear',p[0],p[1],84*unit,Math.min(1,dm*1.4));}
      const sv=DOMS.stem(t);for(let i=0;i<Math.round(sv*6+.3);i++){const p=this.P('c'+i);this.sprite('stem',p[0],p[1],120*unit,clamp(sv*1.2,0,1));}
      const nn=Math.round(DOMS.neut(t)*6),nm=Math.round(DOMS.mac(t)*6),l=[];for(let i=0;i<nn;i++)l.push('neut');for(let i=0;i<nm;i++)l.push('mac');this.cells(l.slice(0,10),t>=72,'s',128*unit);}
    if(this.kind==='tendon'){const z=tenLife(tenT),b=reduceMotion?0:1,wob=(i,a)=>b*a*unit*Math.sin(T*.9+i*1.7);
      for(let i=0;i<16;i++){const a=clamp(5+11*this.react-i,0,1)*(1-.45*this.e);if(a>.02){const p=this.P('w'+i);this.sprite('water',p[0]+wob(i,7),p[1]+wob(i+3,5),(46+22*((i*.37)%1))*unit*(1-.2*this.e),a*.92);}}
      for(let i=0;i<9;i++){const a=clamp(z.brk*9-i,0,1);if(a>.02){const p=this.P('z'+i),w=64*unit;this.sprite('frag',p[0]+w*.62+wob(i,4),p[1]-w*.12,w*.8,a,.3+.2*b*Math.sin(T+i));this.sprite('enzyme',p[0]+wob(i,6),p[1]+wob(i+2,3),w,a,.12*b*Math.sin(T*2+i));}}
      for(let i=0;i<12;i++){const a=clamp(z.build*12-i,0,1);if(a>.02){const p=this.P('g'+i);g.globalCompositeOperation='lighter';this.dot(p[0],p[1],44*unit,'lime',.3*a*pulse);g.globalCompositeOperation='source-over';this.sprite('newcol',p[0],p[1],86*unit,a);}}
      g.globalCompositeOperation='lighter';for(let i=0;i<11;i++)if(this.lit[i]>.02){const p=this.P('c'+i);this.dot(p[0],p[1],58*unit,'signal',.45*this.lit[i]);}
      for(let i=0;i<9;i++){const p=this.at('ves',((i/9)+(reduceMotion?0:T*.07))%1);this.dot(p[0],p[1],10*unit,'touch',.5);}
      if(z.nerve>.05)for(const k of ['nt0','nt1']){const p=this.P(k);this.dot(p[0],p[1],70*unit,'pain',.7*z.nerve*pulse);}g.globalCompositeOperation='source-over';
      if(z.loading){const L=this.P('endL'),Q=this.P('endR');g.strokeStyle='#E7FFA3';g.lineWidth=Math.max(3,8*unit);g.lineCap=g.lineJoin='round';for(const [p,d] of [[L,-1],[Q,1]])for(let i=0;i<2;i++){const x=p[0]+d*(34+30*i+22*this.e)*unit,h=20*unit;g.globalAlpha=(.35+.65*this.e)*(i?.6:1);g.beginPath();g.moveTo(x,p[1]-h);g.lineTo(x+d*h*.8,p[1]);g.lineTo(x,p[1]+h);g.stroke();}g.globalAlpha=1;}}
    /* signals */
    g.globalCompositeOperation='source-over';
    for(const p of this.items){
      if(p.nt){const a=this.P(p.from),b=p.to?this.P(p.to):[a[0]+p.dx*unit,a[1]+p.dy*unit],e=p.u;this.dot(a[0]+(b[0]-a[0])*e+(p.jx||0)*unit*Math.sin(e*3.1),a[1]+(b[1]-a[1])*e+(p.jy||0)*unit*(.4+e*.6),p.r*1.5*unit+1.5,p.c,(1-e*.7));continue;}
      if(p.dying!==undefined){const [x,y]=this.at(p.path,1);this.dot(x,y,p.r*(2.2+p.dying*2)*unit,p.c,1-p.dying);continue;}
      this.comet(p.path,p.u,p.r*2.3*unit+1.5,p.c,p.rev);}
    if(this.poked>0)this.poked-=dt;
    g.globalCompositeOperation='source-over';
    /* leaders */
    if(this.L&&this.L.length){g.lineWidth=1.2;this.L.forEach(([p,pt,side],i)=>{const b=this.box[i];let q;if(pt==='@nerve')q=this.at(siteOf(s),siteOf(s)==='shoulder'?.45:.5);else if(pt==='@ax')q=this.at('ax',.55);else if(pt==='@dog')q=this.dogAt||[0,0];else q=this.P(pt);
      const y=(b.t+b.b)/2,x=side==='r'?b.l-3:side==='l'?b.r+3:(b.l+b.r)/2,yy=side==='c'||(pt==='touch'||pt==='touchL'||p==='micro')?(q[1]<b.t?b.t-3:b.b+3):y,xx=(yy===y)?x:clamp(q[0],b.l+10,b.r-10);
      const on=this.hl===p;g.globalAlpha=on?1:.55;g.strokeStyle=on?'#E7FFA3':'#C9D3FF';g.beginPath();g.moveTo(xx,yy);g.lineTo(q[0],q[1]);g.stroke();g.globalAlpha=1;g.fillStyle=on?'#E7FFA3':'#fff';g.beginPath();g.arc(q[0],q[1],on?4.5:3,0,7);g.fill();
      if(on){const r=reduceMotion?18:14+8*((T*.9)%1);g.globalAlpha=.8;g.strokeStyle='#E7FFA3';g.lineWidth=2;g.beginPath();g.arc(q[0],q[1],r,0,7);g.stroke();g.lineWidth=1.2;}});g.globalAlpha=1;}
    const q=Math.round(this.yaw*50);if(this.o.onStep)this.o.onStep(d,q);}
  cells(list,repair,slot,w){list.forEach((k,i)=>{const p=this.P(slot+i),j=this.jit[i],b=reduceMotion?0:1;this.sprite(k==='mac'&&repair?'macr':k,p[0]+b*4*Math.sin(this.t*1.1+i),p[1]+b*4*Math.cos(this.t*.9+i*2),w*({neut:.8,mast:.95,mac:1.05,t:.78}[k]||1),1,b*.18*Math.sin(this.t*.6+j[2]));});}
}
