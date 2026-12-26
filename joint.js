/* Runs the 3D joint pages. Each joint supplies window.JOINT (knee.js, shoulder.js, hip.js) and a data file with its meshes.
   A joint may have several sets (hip joint, pelvis): each has its own parts, slider, stories and panels. With clin on, wording may be a [client, clinician] pair. */
(function(){
'use strict';
const J=window.JOINT,SETS=J.sets||null,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const V='?v=10',LAYERS=J.layers,S=J.parts;
let setKey=SETS?(SETS[location.hash.slice(1)]?location.hash.slice(1):Object.keys(SETS)[0]):'',A=SETS?Object.assign({},J,SETS[setKey]):J,M=0;
const wordOf=()=>A.word||A.site,tx=v=>Array.isArray(v)?v[M]:v;
/* listeners live on the document, so the panels can be redrawn */
const on=(sel,type,fn)=>document.addEventListener(type,e=>{if(e.target.closest&&e.target.closest(sel))fn(e);});
function readStore(){try{return JSON.parse(localStorage.getItem('pace-pain-v1')||'{}')||{};}catch(e){return {};}}
function writeStore(st){try{localStorage.setItem('pace-pain-v1',JSON.stringify(st));}catch(e){}}
if(J.clin)M=readStore().mode?1:0;
const reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,phone=()=>matchMedia('(max-width:820px)').matches;
const LIVE=/github\.io$|^localhost$|^127\./.test(location.hostname)?'':'https://banananadia13.github.io/pace-pain-sandbox/',APP=LIVE||'./';
if(LIVE)$$('[data-app]').forEach(a=>{a.href=LIVE+a.getAttribute('href').replace('./','');a.target='_blank';a.rel='noopener';});
const out=LIVE?' target="_blank" rel="noopener"':'';
function store(k,v){try{if(v===undefined)return localStorage.getItem(J.store+k);localStorage.setItem(J.store+k,v);}catch(e){return null;}}

/* ---------- page ---------- */
let tab='parts',big=false,opt=false;
function drawPage(){const word=wordOf(),mv=A.move,O=id=>{const e=$('#'+id);return e?e.checked:id!=='optNerve'&&!(J.solid&&id==='optGhost');},ck=id=>O(id)?' checked':'';
$('#stagebar').innerHTML=`<div class="mv-row${mv.big||mv.toggle?' long':''}"><label for="flex">${mv.label}</label><input type="range" id="flex" min="${mv.min||0}" max="${mv.max}" value="${theta}" step="${mv.step||1}"${ready?'':' disabled'}><output id="flexo" for="flex">${deg(theta)}</output>${mv.big?`<button type="button" class="btn sm" id="big" aria-pressed="${big}">${mv.big}</button>`:''}${mv.toggle?`<button type="button" class="btn sm" id="opt" aria-pressed="${opt}">${mv.toggle}</button>`:''}</div>${mv.extra||''}
<div class="seg dark full" role="group" aria-label="Camera views">${A.viewList.map(([k,l,a])=>`<button type="button" data-view="${k}" aria-label="${a}" title="${a}" aria-pressed="${k===view}">${l}</button>`).join('')}</div>`;
if(SETS)$('#sets').innerHTML=Object.keys(SETS).map(k=>`<button type="button" data-set="${k}" aria-pressed="${k===setKey}">${SETS[k].tab}</button>`).join('');
const p=`<div class="jhead"><div><small>Look inside</small><h2>${J.title||`The ${word} in 3D`}</h2></div>${J.clin?`<div class="mode" role="group" aria-label="Language"><button type="button" data-m="0" aria-pressed="${!M}">Client</button><button type="button" data-m="1" aria-pressed="${!!M}">Clinician</button></div>`:''}</div>
<div class="seg full" id="jtabs" role="group" aria-label="Panel"><button type="button" data-p="parts">The parts</button><button type="button" data-p="pain">The pain</button></div>
<div id="p-parts" class="jp">${A.quick?`<div class="quick"><p class="small muted" id="qk">Show me</p><div class="chips" role="group" aria-labelledby="qk">${A.quick.map(q=>`<button type="button" class="chip" data-q="${q[0]}" aria-pressed="${q[0]===quick}">${tx(q[1])}</button>`).join('')}</div></div>`:''}<div class="card part" id="part" aria-live="polite"></div>${mv.note?`<p class="small sent">${mv.note}</p>`:''}
 <div class="card"><h3>Layers</h3><div id="layers"><p class="muted small">Loading…</p></div></div>
 <div class="card opts"><label class="switch"><input type="checkbox" id="optNerve"${ck('optNerve')}><i></i><span>Nerve map<small>Shows which parts have nerves</small></span></label><label class="switch"><input type="checkbox" id="optLabels"${ck('optLabels')}><i></i><span>Show labels</span></label><label class="switch"><input type="checkbox" id="optGhost"${ck('optGhost')}><i></i><span>${J.ghosts}</span></label></div></div>
<div id="p-pain" class="jp"><div><h3>Same ${word}, different pain</h3><p class="muted small">${tx([`Pick a story, then move the sliders. The ${word} doesn’t change. The pain can.`,'Hold tissue state constant and vary context. Pick a scenario, then adjust the parameters.'])}</p></div>
 <div class="chips" id="kscn" role="group" aria-label="Stories">${A.stories.map(p=>`<button type="button" class="chip" data-k="${p.id}" aria-pressed="false">${tx(p.name)}</button>`).join('')}</div><p class="storytext" id="kstory"></p>
 <div class="card result" id="kout"><div class="meters"><div class="meter m-damage"><div class="mt"><span class="ml">${tx([`Signals from the ${word}`,'Nociceptive drive'])}</span><span class="mv"><b id="vN"></b><small>/10</small></span></div><div class="track"><div class="fill" id="bN"></div></div></div><div class="meter m-pain"><div class="mt"><span class="ml">${tx(['Pain I feel','Pain intensity (NRS)'])}</span><span class="mv"><b id="vP"></b><small>/10</small></span></div><div class="track"><div class="fill" id="bP"></div></div></div></div>
  <div class="prot"><span><small>${tx(['Protection level','Protective output'])}</small><strong id="fname"></strong></span><span class="pb" id="fbar"></span></div></div>
 <p class="small sent" id="sent" role="status">${hint()}</p>
 <div class="card sl" id="ksl">${A.sliders.map(([k,l,sub])=>`<div class="ctl"><div class="lab2"><label for="ks-${k}">${tx(l)}</label><output id="ko-${k}"></output></div><input type="range" id="ks-${k}" min="0" max="10" step="0.5" value="${PS[k]}" aria-describedby="kd-${k}"><small id="kd-${k}">${tx(sub)}</small></div>`).join('')}</div>
 <label class="switch" id="planrow" hidden><input type="checkbox" id="useplan"><i></i><span>Include my saved plan choices</span></label>
 <div class="acts"><a class="btn sm" id="toExplore" href="#"${out}>See it in Explore</a><a class="btn sm" href="${APP}#my-plan"${out}>What can I do?</a></div></div>`;
$('#panel').innerHTML=p;
const sc=A.scan,sw=A.scanWords;
$('#more').innerHTML=`<div class="jgrid${sw?'':' one'}"><section class="card"><h3>${sc.t}</h3><p class="muted small">${sc.p}</p>${sc.ages?`<div class="agebar"><div class="lab2"><label for="age">Age</label><output id="ageo"></output></div><input type="range" id="age" min="0" max="${sc.ages.length-1}" step="1" value="${age==null?sc.start:age}"></div><div class="scan" id="agerows" aria-live="polite"></div><p class="tiny" id="agenote"></p>`:`<div class="scan">${sc.rows.map(r=>`<div><div class="lab2"><span>${r[0]}${r[1]?` <small>${r[1]}</small>`:''}</span><span>${r[2]}%</span></div><div class="track"><div class="fill" style="width:${r[2]}%"></div></div></div>`).join('')}</div>`}${sc.ask?`<p class="nv n1 ask"><strong>${sc.ask}</strong></p>`:''}<p class="tiny">Source: ${sc.src}</p></section>
${sw?`<section class="card"><h3>Scan words, in plain English</h3><div class="folds">${sw.map(w=>`<details class="fold"><summary>${w[0]}</summary><p>${w[1]}</p></details>`).join('')}</div></section>`:''}
<section class="card wide"><h3>Things you might hear</h3><p class="muted small">Words can press the accelerator. Swap them for something closer to the evidence.</p><ul class="hear" id="kdims"></ul></section>
${J.flags?`<section class="card wide flags" id="flags"><h3>${tx(['See your doctor if','Signs that need medical review'])}</h3><ul>${J.flags.map(f=>`<li>${f[0]?`<strong>${f[0]}:</strong> `:''}${f[1]}.${M?` <span class="muted">${f[2]}.</span>`:''}</li>`).join('')}</ul><p class="tiny">These need a medical check, not a different exercise.</p></section>`:''}</div>`;
drawAges();setTab(tab);renderWords();renderPain();renderPart();}
const deg=v=>A.move.format?A.move.format(v):(A.move.step?v.toFixed(1):Math.round(v))+'°',hint=()=>`${A.move.adds} Tap any part to send a signal from it.`;
let age=null;
function drawAges(){const sc=A.scan;if(!sc.ages)return;const i=+$('#age').value;age=i;$('#ageo').textContent=sc.ages[i];
 $('#agerows').innerHTML=sc.rows.map(r=>{const x=r[2][i];return `<div><div class="lab2"><span>${tx(r[0])}</span><span>${x==null?'<small>not enough data</small>':x+'%'}</span></div><div class="track"><div class="fill" style="width:${x||0}%"></div></div></div>`;}).join('');$('#agenote').textContent=sc.ages[i]>=70?'Based on small numbers.':'';}
on('#age','input',drawAges);
let quick=A.quick?A.quick[0][0]:'',ready=false,view=A.viewList[0][0];
const press=(sel,key,v)=>$$(sel).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[key]===v)));
function setTab(t){tab=t;press('#jtabs button','p',t);$('#p-parts').hidden=t!=='parts';$('#p-pain').hidden=t!=='pain';$('#live').hidden=t!=='pain';if(t==='pain')$('#hint').hidden=true;}
on('#jtabs','click',e=>{const b=e.target.closest('[data-p]');if(b){setTab(b.dataset.p);toTop();}});
/* On a phone the model stays pinned, so bring the panel up to sit just under it. */
function toTop(){if(!phone())return;const edge=$('.ex-stage').getBoundingClientRect().bottom,y=$('#jtabs').getBoundingClientRect().top;if(y<edge)scrollBy({top:y-edge-12,behavior:reduced?'auto':'smooth'});}
new ResizeObserver(()=>document.documentElement.style.setProperty('--hh',$('.top').offsetHeight+'px')).observe($('.top'));

/* ---------- pain model, copied unchanged from the app ---------- */
const CONFIG={sensorScale:0.4,loadWeight:0.8,inflamGain:0.06,alarmGain:0.15,gate:1,
  brakeBase:0.43,brakeSafe:0.74,brakeThreat:0.03,brakeAlarm:0.01,brakeExercise:0.2,accelThreat:0.6,
  gateBrake:1.25,gateAccel:0.3,dialAccel:0.64,dialBrake:1.14,
  touchAlarm:0.72,touchAccel:0.21,touchBase:0.5,touchScale:0.6,
  predictionGain:5.5,predictionStart:0.4,exerciseAlarm:0.46,
  threat:{worst:0.07,stress:0.05,focus:0.04,understanding:0.06,chip:0.08}};
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function threatScore(s){const t=CONFIG.threat;
  return clamp(t.worst*(s.worst-3)+t.stress*(s.stress-3)+t.focus*(s.focus-5)-t.understanding*(s.understanding-5)+t.chip*(s.dims-s.sims),-1,1);}
function painModel(s){const C=CONFIG,th=threatScore(s),ex=s.ex||0;
  const alarm=Math.max(0,s.alarm-C.exerciseAlarm*ex);
  const N=C.sensorScale*(s.damage+C.loadWeight*s.load)*(1+C.inflamGain*s.inflam);
  const S=1+C.alarmGain*alarm;
  const b=clamp(C.brakeBase+C.brakeSafe*Math.max(0,-th)-C.brakeThreat*Math.max(0,th)-C.brakeAlarm*alarm+C.brakeExercise*ex,0,1);
  const a=clamp(C.accelThreat*Math.max(0,th),0,1);
  const G=C.gate*(1+C.gateBrake*(b-C.brakeBase)-C.gateAccel*a);
  const D=1+C.dialAccel*a-C.dialBrake*(b-C.brakeBase);
  const w=clamp(C.touchAlarm*alarm/10+C.touchAccel*a-C.touchBase,0,1);
  const M=C.touchScale*((s.load||0)+(s.touch||0));
  const NS=(N+w*M)*S, T=Math.max(0,NS-G), pred=C.predictionGain*Math.max(0,th-C.predictionStart);
  return {N,S,th,alarm,P:Math.min(10,T*D+pred)};}
const FIRE=[['No rating','Baseline'],['Moderate','Mildly raised'],['High','Raised'],['Extreme','Marked'],['Catastrophic','Maximal']];
function fireLevel(m){const sc=clamp(0.5*m.P/10+0.3*(m.th+1)/2+0.2*m.alarm/10,0,1);return sc<0.25?0:sc<0.45?1:sc<0.65?2:sc<0.82?3:4;}

/* ---------- saved state, shared with the app ---------- */
const states={};
function stateFor(a){const key=setKey+a.site;if(states[key])return states[key];const o=Object.assign({presetId:a.stories[0].id,site:a.site},a.stories[0].v,{time:a.stories[0].time||400});
 try{const q=JSON.parse(localStorage.getItem('pace-pain-state')||'null');const twin=SETS&&Object.keys(SETS).filter(k=>SETS[k].site===a.site),mine=q&&(a.stories.some(s=>s.id===q.presetId)||(!q.presetId&&(!twin||twin[0]===setKey)));if(q&&q.site===a.site&&mine){for(const k in q)if(q[k]!=null)o[k]=q[k];o.presetId=q.presetId;}}catch(e){}return states[key]=o;}
let PS=stateFor(A);
function savePS(){try{localStorage.setItem('pace-pain-state',JSON.stringify(PS));}catch(e){}}
function chipCounts(){const st=readStore(),ty={};(st.custom||[]).forEach(c=>ty[c.id]=c.type);let d=0,s=0;
  (st.chips||[]).forEach(id=>{const t=ty[id]||(id.indexOf('d:')===0?'dim':'sim');if(t==='dim')d++;else s++;});return {d,s};}
/* A story starts from its own values. Saved plan choices count only when switched on, as in Explore. */
let theta=0,usePlan=false,PM;
function curState(){const c=usePlan?chipCounts():{d:0,s:0};return Object.assign({},PS,{load:Math.min(10,PS.load+Math.max(0,theta)/A.move.max*(A.move.load==null?3:A.move.load)),dims:c.d,sims:c.s},A.move.effect?A.move.effect(theta,PS):null);}
const fmt=v=>{const t=v.toFixed(1);return t.endsWith('.0')?t.slice(0,-2):t;};
function renderPain(){PM=painModel(curState());const m=PM,n=Math.min(10,m.N);
  $('#bN').style.width=n*10+'%';$('#vN').textContent=fmt(n);$('#bP').style.width=m.P*10+'%';$('#vP').textContent=fmt(m.P);
  $('#live').innerHTML=`<span>Signals <b>${fmt(n)}</b></span><span>Pain <b>${fmt(m.P)}</b></span>`;
  const f=fireLevel(m);$('#fname').textContent=tx(FIRE[f]);$('#fbar').innerHTML=FIRE.map((x,i)=>`<u class="${i<=f?'l'+f:''}"></u>`).join('');
  const p=A.stories.find(x=>x.id===PS.presetId);$('#kstory').textContent=p?tx(p.story):'Your own settings. Pick a story to load one.';if(p&&p.flags)$('#kstory').insertAdjacentHTML('beforeend',' <button type="button" class="link inline" data-flags>Check the signs that need a doctor</button>');
  press('#kscn button','k',PS.presetId);
  A.sliders.forEach(([k])=>{const i=$('#ks-'+k);if(+i.value!==PS[k])i.value=PS[k];$('#ko-'+k).textContent=PS[k];});
  const c=chipCounts();$('#planrow').hidden=!(c.d+c.s);$('#useplan').checked=usePlan;
  $('#toExplore').href=APP+'?restore=1&plan='+(usePlan?1:0)+'#explore';
  const now=$('#pnow');if(now)now.textContent=fmt(m.P);}
on('#kscn','click',e=>{const b=e.target.closest('[data-k]');if(!b)return;const p=A.stories.find(x=>x.id===b.dataset.k);Object.assign(PS,p.v);if(p.time)PS.time=p.time;PS.presetId=p.id;savePS();renderPain();});
on('#ksl','input',e=>{PS[e.target.id.replace('ks-','')]=+e.target.value;PS.presetId=null;savePS();renderPain();});
on('#useplan','change',e=>{usePlan=e.target.checked;renderPain();});

/* words that worry → reframes, saved into the app's plan */
function inPlan(label){const st=readStore();return (st.custom||[]).some(c=>c.label===label&&(st.chips||[]).indexOf(c.id)>=0);}
function renderWords(){$('#kdims').innerHTML=A.words.map((d,i)=>{const on=inPlan(d[1]);
  return `<li><p class="dimw">“${d[0]}”</p><p class="simw">${d[1]}</p><button type="button" class="link" data-kd="${i}" aria-pressed="${on}">${on?'In your plan ✓':'Add to my plan'}</button></li>`;}).join('');}
on('#kdims','click',e=>{const b=e.target.closest('[data-kd]');if(!b)return;const i=b.dataset.kd,label=A.words[+i][1],st=readStore();st.custom=st.custom||[];st.chips=st.chips||[];
  let c=st.custom.find(x=>x.label===label);
  if(c&&st.chips.indexOf(c.id)>=0)st.chips=st.chips.filter(id=>id!==c.id);
  else{if(!c){c={id:J.cid+Date.now().toString(36),label,type:'sim',cat:'think'};st.custom.push(c);}st.chips.push(c.id);}
  writeStore(st);renderWords();renderPain();$(`[data-kd="${i}"]`).focus({preventScroll:true});});

/* ---------- part card ---------- */
let selected=null,isolate=false;
on('[data-m]','click',e=>{M=+e.target.closest('[data-m]').dataset.m;const st=readStore();st.mode=M;writeStore(st);drawPage();if(redraw)redraw();$(`[data-m="${M}"]`).focus({preventScroll:true});});
let redraw=null,showLengths=()=>{};
const swatch=(lay,id)=>`<span class="sw" style="background:${J.tint[id]||LAYERS[lay].color}"></span>`;
function renderPart(){const el=$('#part'),q=A.quick&&A.quick.find(x=>x[0]===quick);
 if(!selected&&q&&q[2].length){const ks=q[2],ids=Object.keys(S).filter(i=>ks.includes(S[i][1])&&A.show.has(i)&&!(J.quiet&&J.quiet.has(i)));
  el.innerHTML=`<h3>${tx(q[1])}</h3>${ks.length===1?`<p>${tx(LAYERS[ks[0]].about)}</p>`:''}<p class="small muted">Tap a muscle here or on the model to read about it.</p><div class="chips">${ids.map(i=>`<button type="button" class="chip" data-pick="${i}">${S[i][0]}${A.lengths?` <small data-len="${i}"></small>`:''}</button>`).join('')}</div>`;showLengths();return;}
 if(!selected){el.innerHTML=`<h3>${tx(A.intro.t)}</h3><p>${tx(A.intro.p)}</p><p class="say">${tx(A.intro.q)}</p>`;return;}
 const u=selected.userData,s=S[u.id],inn=J.nerves(u),P=`<b id="pnow">${fmt(PM.P)}</b>/10`;
 const nerve=inn===0?'<strong>No nerves.</strong> '+(J.noNerve?J.noNerve(u):'Cartilage can’t send a danger signal itself.'):J.isNerve&&J.isNerve(u)?`<strong>This is a nerve.</strong> It carries signals to and from your legs. Pain right now: about ${P}.`:inn<1?`<strong>${J.partNerve}</strong> A signal was sent from the outer edge. Pain right now: about ${P}.`:`<strong>Has nerves.</strong> Tapping sent a danger signal. How much it hurts depends on the settings under “The pain”: right now about ${P}.`;
 el.innerHTML=`<button type="button" class="xbtn" id="desel" aria-label="Clear selection">×</button><p class="ly">${swatch(u.layer,u.id)}${tx(LAYERS[u.layer].name)}</p><h3>${s[0]}</h3>${u.len&&A.lengths&&!['lig','cap','lab'].includes(u.layer)?`<p class="small muted">Right now: <span data-len="${u.id}"></span> compared with standing (model estimate)</p>`:''}<p>${tx(s[2])}</p><p class="nv n${inn?1:0}">${nerve}</p>${s[3]?(s[3][0]==='<'?s[3].replace('class="oa"','class="say"'):`<p class="say">${s[3]}</p>`):''}<p class="ad"><strong>How it adapts:</strong> ${J.adapt[u.layer]||''} <a href="${APP}#healing"${out}>Healing over time</a></p><div class="acts"><button type="button" class="btn sm" id="iso" aria-pressed="${isolate}">${isolate?'Show everything':'Isolate'}</button><button type="button" class="btn sm" id="hide">Hide this</button></div>`;showLengths();}
drawPage();

/* ---------- load the 3D parts after the page is up ---------- */
const load=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error(src));document.body.append(s);});
Promise.all([load('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js').then(()=>load('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js')),load(J.data+V)])
 .then(start,()=>{$('#load').textContent='The 3D model did not load. Check your connection and refresh.';});

function start(){
const stage=$('#stage'),cv=$('#cv');let renderer;
try{renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});}
catch(e){$('#load').textContent='This device could not start 3D graphics (WebGL).';return;}
renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.outputEncoding=THREE.sRGBEncoding;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(30,1,1,800),controls=new THREE.OrbitControls(camera,cv);
/* Scrolling over the model scrolls the page. Pinch (or Ctrl and scroll) zooms. */
cv.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)e.stopImmediatePropagation();},{capture:true});
controls.enablePan=false;controls.enableDamping=!reduced;controls.dampingFactor=.09;controls.minDistance=J.zoom[0];controls.maxDistance=J.zoom[1];controls.rotateSpeed=.8;
/* warm key, cool sky fill and a blue rim, to sit with the Blender scenes */
scene.add(new THREE.HemisphereLight(0xeaf0ff,0x4a4f8a,.46));
const key=new THREE.DirectionalLight(0xfff3e4,.86*(J.light||1));key.position.set(50,70,60);scene.add(key);
const rim=new THREE.DirectionalLight(0x8fa0ff,.75);rim.position.set(-60,20,-50);scene.add(rim);
const camLight=new THREE.DirectionalLight(0xffffff,.36*(J.light||1));scene.add(camLight);

function b64(s,T){const bin=atob(s),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new T(u.buffer);}
const milli=s=>{const q=b64(s,Int16Array),f=new Float32Array(q.length);for(let i=0;i<q.length;i++)f[i]=q[i]/1000;return f;};
const meshes=[],byId={},R=J.rig(meshes,byId),ghostOn=()=>$('#optGhost').checked,solidLayer=l=>l==='bone'||l==='ctx';
function makeMat(lay,id){const L=LAYERS[lay],m=new THREE.MeshStandardMaterial({color:new THREE.Color(J.tint[id]||L.color).convertSRGBToLinear(),roughness:L.rough,metalness:0,side:THREE.DoubleSide});
 if(!solidLayer(lay))m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(!gl_FrontFacing) diffuseColor.rgb*=0.5;');};
 if(lay==='cart'){m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-2;}return m;}
for(const d of JOINT_DATA.meshes){const base=milli(d.pos),g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(base.slice(),3));g.setIndex(new THREE.BufferAttribute(b64(d.idx,d.i32?Uint32Array:Uint16Array),1));g.computeVertexNormals();
 const lay=d.id==='fatpad'?'bur':d.layer,mat=makeMat(lay,d.id),mesh=new THREE.Mesh(g,mat);
 const u=mesh.userData={id:d.id,layer:lay,base,bn:g.attributes.normal.array.slice(),n:base.length/3,moving:false,anc:d.anc?milli(d.anc):null,pseg:d.pseg,dseg:d.dseg,col:mat.color.clone()};
 R.skin(u,d,b64);mesh.renderOrder=lay==='cart'?1:(LAYERS[lay].ghost?3:0);scene.add(mesh);meshes.push(mesh);byId[d.id]=mesh;}
if(R.ready)R.ready();
$('#load').hidden=true;ready=true;$('#flex').disabled=false;

/* ---------- movement ---------- */
function pose(m){const u=m.userData,k=setKey+(opt?'o':'')+(big?theta*10:theta);if(u.at===k)return false;u.at=k;R.apply(big?theta*10:theta,setKey,m,opt);return true;}
/* With each on, only the parts on show are reshaped, and the rest catch up when they appear. */
function move(d){theta=d;if(!J.each)R.apply(big?d*10:d,setKey);
 for(const m of meshes)if(m.userData.moving&&(!J.each||(m.visible&&pose(m)))){const g=m.geometry;g.attributes.position.needsUpdate=true;g.attributes.normal.needsUpdate=true;g.computeBoundingSphere();g.boundingBox=null;}
 $('#flexo').textContent=deg(d);keepUp();if(A.move.over){const t=$('#bigtag');t.textContent=A.move.over;t.hidden=!(theta>0);if(theta>0)$('#hint').hidden=true;}tones();dirty=true;labelsDirty=true;clearTimeout(settle);settle=setTimeout(()=>{labelsDirty='force';},240);renderPain();}
let settle=0,shift=[0,0,0];
/* keep a big movement in the middle of the picture */
const followed=()=>A.follow?A.follow(theta,view,opt):[0,0,0];
function keepUp(){if(!A.follow&&!shift.some(x=>x))return;const f=followed(),d=f.map((x,i)=>x-shift[i]);shift=f;const w=new THREE.Vector3(...d);camera.position.add(w);controls.target.add(w);if(anim){anim.p1.add(w);anim.q1.add(w);anim.p0.add(w);anim.q0.add(w);}}
on('#opt','click',()=>{opt=!opt;$('#opt').setAttribute('aria-pressed',opt);move(theta);});
on('[data-flags]','click',()=>$('#flags').scrollIntoView({behavior:reduced?'auto':'smooth'}));
/* muscles deepen in colour as they shorten and go paler as they lengthen */
const DEEP=new THREE.Color('#B3121C').convertSRGBToLinear(),PALE=new THREE.Color('#F3D9CF').convertSRGBToLinear();
const isMuscle=u=>!!u.len&&!['lig','cap','lab'].includes(u.layer),lengthOf=m=>isMuscle(m.userData)&&A.lengths?m.userData.len(theta)-1:0;
function toned(m){if(!isMuscle(m.userData)||nerve)return;const x=clamp(lengthOf(m)*1.7,-.62,.5);m.material.color.lerp(x<0?DEEP:PALE,Math.abs(x));}
const TINT=new THREE.Color();
function looked(m){const l=J.look&&!nerve&&J.look(m.userData,theta,setKey);if(l)m.material.color.lerp(TINT.set(l[0]).convertSRGBToLinear(),l[1]);return !!l;}
function tones(){if(!J.each)return;if(J.look)for(const m of meshes)if(m.visible&&m!==selected&&J.look(m.userData,theta,setKey)){m.material.color.copy(m.userData.col);nerveColour(m);looked(m);}
 for(const m of meshes)if(m.visible&&m!==selected&&!nerve&&isMuscle(m.userData)){m.material.color.copy(m.userData.col);toned(m);}
 $$('[data-len]').forEach(e=>{const x=lengthOf(byId[e.dataset.len]),p=Math.round(Math.abs(x)*100);e.className='len '+(p<3?'':x<0?'short':'long');const w=x<0?'shorter':'longer';e.textContent=p<3?'same length':M&&p<=60?p+'% '+w:p<12?'a little '+w:p<30?w:'much '+w;});}
on('#flex','input',e=>move(+e.target.value));
function setBig(v){big=v;const b=$('#big'),t=$('#bigtag');if(b)b.setAttribute('aria-pressed',v);if(t){t.hidden=!v;t.textContent=A.move.tag||'';}$('#hint').hidden=$('#hint').hidden||v;}
on('#big','click',()=>{setBig(!big);if(big&&!theta){$('#flex').value=A.move.max;theta=A.move.max;}move(theta);});
/* hip joint or pelvis: parts, slider, stories and panels change together */
on('[data-set]','click',e=>{const k=e.target.closest('[data-set]').dataset.set;if(k!==setKey)useSet(k);});
function useSet(k){move(0);setBig(false);opt=false;selected=null;isolate=false;hovered=null;setKey=k;A=Object.assign({},J,SETS[k]);PS=stateFor(A);view=A.viewList[0][0];quick=A.quick?A.quick[0][0]:'';loadLayers();drawPage();savePS();setView(view);try{history.replaceState(null,'','#'+k);}catch(e){}}
addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(SETS&&SETS[k]&&k!==setKey)useSet(k);});
redraw=()=>refresh();showLengths=()=>tones();

/* ---------- visibility, ghosting, selection ---------- */
const layerOn={},LK=k=>'L-'+(setKey?setKey+'-':'')+k;/* Pages with "Show me" buttons always open on the same clear picture; the others remember their layers. */
function loadLayers(){for(const k in LAYERS){const s=store(LK(k));layerOn[k]=A.quick||s===null?defaultOn(k):s==='1';}}
function defaultOn(k){return A.layerOn&&k in A.layerOn?A.layerOn[k]:LAYERS[k].on;}
function turnOn(k){layerOn[k]=true;((A.link||{})[k]||[]).forEach(j=>{layerOn[j]=true;});}
loadLayers();
const hiddenIds=new Set(),openLists=new Set();let override=null,hovered=null;
const visibleMesh=m=>{const u=m.userData;return !(A.show&&!A.show.has(u.id))&&!(override&&override.has(u.id))&&layerOn[u.layer]&&!hiddenIds.has(u.id);};
const inSet=m=>(!A.show||A.show.has(m.userData.id))&&!(J.quiet&&J.quiet.has(m.userData.id))&&!(override&&override.has(m.userData.id)&&J.quiet);
const isGhost=m=>ghostOn()&&!!LAYERS[m.userData.layer].ghost&&m!==selected;
const SEL=new THREE.Color('#D8FF6A'),SELL=SEL.clone().convertSRGBToLinear(),HOV=new THREE.Color('#ffffff');
function refresh(){for(const m of meshes){const u=m.userData,mat=m.material;m.visible=visibleMesh(m);if(J.each&&m.visible&&pose(m)){const g=m.geometry;g.attributes.position.needsUpdate=true;g.attributes.normal.needsUpdate=true;g.computeBoundingSphere();}
  let op=1;if(isGhost(m))op=LAYERS[u.layer].ghost;if(isolate&&selected&&m!==selected)op=Math.min(op,.12);
  mat.transparent=op<1;mat.opacity=op;mat.depthWrite=op>=.6;mat.color.copy(u.col);nerveColour(m);if(J.each){toned(m);looked(m);}
  if(m===selected){mat.color.lerp(SELL,.6);mat.emissive.copy(SEL);mat.emissiveIntensity=.1;}
  else if(m===hovered){mat.emissive.copy(HOV);mat.emissiveIntensity=.14;}else mat.emissiveIntensity=0;}
 dirty=true;labelsDirty=true;renderLayers();}
function setQuick(id){quick=id;press('[data-q]','q',id);}
on('[data-q]','click',e=>{const q=A.quick.find(x=>x[0]===e.target.closest('[data-q]').dataset.q);for(const k in LAYERS)layerOn[k]=defaultOn(k);q[2].forEach(turnOn);hiddenIds.clear();isolate=false;selected=null;setView(q[3]);setQuick(q[0]);select(q[4]?byId[q[4]]:null);});
function select(m){selected=m;if(!m)isolate=false;else if(!m.visible){layerOn[m.userData.layer]=true;hiddenIds.delete(m.userData.id);}refresh();renderPart();}
on('#part','click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.pick){hiddenIds.delete(b.dataset.pick);select(byId[b.dataset.pick]);if(phone())tapped0();}else if(b.id==='iso'){isolate=!isolate;refresh();renderPart();$('#iso').focus();}else if(b.id==='hide'){hiddenIds.add(selected.userData.id);select(null);}else select(null);});
/* A tap on the model or a label. On the pain tab the reader stays there and sees the signal land. */
function tapped(m,pt){if(m&&m!==selected&&pt)sendSignal(m,pt);select(m===selected?null:m);
 if(tab==='pain'){const el=$('#sent');if(!selected){el.textContent=hint();return;}const inn=J.nerves(selected.userData);
  el.innerHTML=(inn?`Signal sent from: <b>${S[selected.userData.id][0]}</b>.`:`<b>${S[selected.userData.id][0]}</b> has no nerves, so no signal was sent.`)+' <button type="button" class="link" id="readpart">Read about it</button>';return;}
 if(selected&&phone()){const edge=$('.ex-stage').getBoundingClientRect().bottom,y=$('#part').getBoundingClientRect().top;if(y<edge||y>innerHeight-190)scrollBy({top:y-edge-12,behavior:reduced?'auto':'smooth'});}}
on('#sent','click',e=>{if(e.target.id==='readpart'){setTab('parts');toTop();}});
function renderLayers(){const keep=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset:{},fk=keep.layer?`[data-layer="${keep.layer}"]`:keep.list?`[data-list="${keep.list}"]`:keep.sel?`[data-sel="${keep.sel}"]`:null;
 $('#layers').innerHTML=Object.keys(LAYERS).filter(k=>meshes.some(m=>m.userData.layer===k&&inSet(m))).map(k=>{const L=LAYERS[k],items=meshes.filter(m=>m.userData.layer===k&&inSet(m)),hid=items.filter(m=>hiddenIds.has(m.userData.id)).length,o=openLists.has(k);
  return `<div class="layer"><div class="lrow">${swatch(k)}<button type="button" class="lname" data-list="${k}" aria-expanded="${o}"><b>${tx(L.name)}</b><small>${items.length} ${items.length===1?'part':'parts'}${L.note?', '+L.note+' for teaching':''}${hid?`, ${hid} hidden`:''}</small></button><label class="switch"><input type="checkbox" data-layer="${k}" aria-label="Show ${tx(L.name).toLowerCase()}" ${layerOn[k]?'checked':''}><i></i></label></div>${o?`<div class="chips">${items.map(m=>`<button type="button" class="chip" data-sel="${m.userData.id}" aria-pressed="${m===selected}">${S[m.userData.id][0]}${hiddenIds.has(m.userData.id)?' (hidden)':''}</button>`).join('')}</div>`:''}</div>`;}).join('');
 if(fk){const f=$('#layers '+fk);if(f)f.focus({preventScroll:true});}}
on('#layers','change',e=>{const k=e.target.dataset.layer;if(!k)return;const tall=layerOn.ctx;if(e.target.checked)turnOn(k);else layerOn[k]=false;setQuick('');if(!!tall!==!!layerOn.ctx&&A.quick)setView(view);if(!A.quick)store(LK(k),e.target.checked?'1':'0');
 if(e.target.checked)for(const m of meshes)if(m.userData.layer===k)hiddenIds.delete(m.userData.id);
 if(selected&&!visibleMesh(selected)){selected=null;isolate=false;renderPart();}refresh();});
on('#layers','click',e=>{const l=e.target.closest('[data-list]');if(l){const k=l.dataset.list;openLists.has(k)?openLists.delete(k):openLists.add(k);renderLayers();return;}
 const b=e.target.closest('[data-sel]');if(b){hiddenIds.delete(b.dataset.sel);select(byId[b.dataset.sel]);if(!phone())$('#part').scrollIntoView({block:'nearest',behavior:reduced?'auto':'smooth'});else tapped0();}});
function tapped0(){const edge=$('.ex-stage').getBoundingClientRect().bottom,y=$('#part').getBoundingClientRect().top;scrollBy({top:y-edge-12,behavior:reduced?'auto':'smooth'});}
on('#optGhost','change',()=>refresh());on('#optLabels','change',()=>{labelsDirty=true;});

/* ---------- picking ---------- */
const ray=new THREE.Raycaster(),ptr=new THREE.Vector2();
function pickHit(cx,cy){const r=cv.getBoundingClientRect();ptr.set((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1);ray.setFromCamera(ptr,camera);
 const hits=ray.intersectObjects(meshes.filter(m=>m.visible&&!(isolate&&selected&&m!==selected)),false);const seen=renderer.clippingPlanes.length?hits.filter(h=>renderer.clippingPlanes[0].distanceToPoint(h.point)>=0):hits;return seen.find(h=>!isGhost(h.object))||seen[0]||null;}
let down=null,hovQ=null;
cv.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY};$('#hint').hidden=true;});
cv.addEventListener('pointerup',e=>{if(!down)return;const d=Math.hypot(e.clientX-down.x,e.clientY-down.y);down=null;if(d<6){const h=pickHit(e.clientX,e.clientY);tapped(h?h.object:null,h&&h.point);}});
cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!e.buttons)hovQ=[e.clientX,e.clientY];});
cv.addEventListener('pointerleave',()=>{hovQ=null;if(hovered){hovered=null;refresh();}cv.classList.remove('hov');});

/* ---------- views ---------- */
let anim=null;
function fitDist(v){const t=Math.tan(15*Math.PI/180),asp=Math.max(.3,stage.clientWidth/Math.max(1,stage.clientHeight)),[H,W]=A.fit(v,layerOn);return Math.min(J.zoom[1],Math.max(H/(2*t),W/(2*t*asp)));}
function goal(v){const q=new THREE.Vector3(...A.target(v,layerOn));shift=followed();q.add(new THREE.Vector3(...shift));return [q.clone().add(new THREE.Vector3(...A.views[v]).normalize().multiplyScalar(fitDist(v))),q];}
function fly(p,q){if(reduced){camera.position.copy(p);controls.target.copy(q);controls.update();}else anim={t0:performance.now(),p0:camera.position.clone(),q0:controls.target.clone(),p1:p,q1:q};}
function setClip(){const c=A.clip&&A.clip[view];renderer.clippingPlanes=c?[new THREE.Plane(new THREE.Vector3(...c[0]).normalize(),c[1])]:[];}
function setView(v){view=v;setClip();press('[data-view]','view',v);override=A.hide[v]||null;if(A.flatten.includes(v)&&theta>0){$('#flex').value=0;move(0);}
 fly(...goal(v));if(selected&&!visibleMesh(selected)){selected=null;isolate=false;renderPart();}refresh();}
on('#stagebar','click',e=>{const b=e.target.closest('[data-view]');if(b)setView(b.dataset.view);});
$('#zoom').addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(!b)return;const q=controls.target,d=camera.position.clone().sub(q);d.setLength(clamp(d.length()*(b.dataset.z==='1'?.78:1.28),J.zoom[0],J.zoom[1]));fly(q.clone().add(d),q.clone());});

/* ---------- labels ---------- */
const LABS=[];
for(const id in J.labels){const m=byId[id];if(!m)continue;const u=m.userData,L=J.labels[id],B=u.base,dir=new THREE.Vector3(...L[1]).normalize();
 let cx=0,cy=0,cz=0;for(let i=0;i<u.n;i++){cx+=B[3*i];cy+=B[3*i+1];cz+=B[3*i+2];}cx/=u.n;cy/=u.n;cz/=u.n;
 const yr=L.length>2?L.slice(2):[-1e9,1e9];let best=0,bv=-1e9;for(let i=0;i<u.n;i++){const yy=B[3*i+1];if(yy<yr[0]||yy>yr[1])continue;const v=(B[3*i]-cx)*dir.x+(yy-cy)*dir.y+(B[3*i+2]-cz)*dir.z;if(v>bv){bv=v;best=i;}}
 if(J.inner.includes(id)){let bd=1e9;for(let i=0;i<u.n;i++){const d=(B[3*i]-cx)**2+(B[3*i+1]-cy)**2+(B[3*i+2]-cz)**2;if(d<bd){bd=d;best=i;}}}
 const el=document.createElement('div');el.className='jl';el.innerHTML=`<span>${L[0]}</span><i></i><b></b>`;el.addEventListener('click',()=>tapped(m,new THREE.Vector3().fromArray(m.geometry.attributes.position.array,3*best)));
 $('#labels').append(el);LABS.push({id,m,i:best,el,occ:false});}
let labelsDirty=true,lastOcc=0;const tmp=new THREE.Vector3();
function updateLabels(force){const show=$('#optLabels').checked,W=stage.clientWidth,H=stage.clientHeight,now=performance.now(),doOcc=force||now-lastOcc>220;if(doOcc)lastOcc=now;
 const placed=[],vis=doOcc?meshes.filter(m=>m.visible&&!isGhost(m)&&!(isolate&&selected&&m!==selected)):null;
 for(const L of [...LABS].sort((p,q)=>(q.m===selected)-(p.m===selected))){const m=L.m;
  if(!show||!m.visible||(A.mute&&A.mute.has(L.id)&&m!==selected)||(isolate&&selected&&m!==selected)){L.el.hidden=true;continue;}
  const P=m.geometry.attributes.position.array;tmp.set(P[3*L.i],P[3*L.i+1],P[3*L.i+2]);
  if(doOcc){const d=tmp.distanceTo(camera.position);ray.set(camera.position,tmp.clone().sub(camera.position).normalize());ray.far=d-0.4;L.occ=ray.intersectObjects(vis,false).some(x=>x.object!==m);ray.far=Infinity;}
  tmp.project(camera);if(tmp.z>1){L.el.hidden=true;continue;}
  let forced=false;if(J.note){const t=J.note(L.id,theta);if(t!==null){forced=!!t;L.el.classList.toggle('note',forced);L.el.firstChild.textContent=t||J.labels[L.id][0];}}
  const sx=(tmp.x+1)/2*W,sy=(1-tmp.y)/2*H,w=L.el.firstChild.textContent.length*6.9+24,off=sy<(SETS?112:50)||sy>H-8||sx<w/2+4||sx>W-w/2-4||(sx+w/2>W-62&&sy<150)||(nerve&&sx-w/2<290&&sy<(SETS?190:130));let hide=L.occ||off;
  if(!hide){const r=[sx-w/2,sy-46,sx+w/2,sy-14];if(placed.some(q=>r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1])&&m!==selected&&!forced)hide=true;else placed.push(r);}
  L.el.hidden=hide;L.el.classList.toggle('on',m===selected);L.el.style.transform=`translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) translate(-50%,-100%)`;}}

/* ---------- nerve map and signals ---------- */
const AMBER='#FFC24A',AMB=new THREE.Color('#F2A818').convertSRGBToLinear(),GRY=new THREE.Color('#8E99A6').convertSRGBToLinear();let nerve=false;
for(const id of J.rims){const u=byId[id].userData,B=u.base;let cx=0,cz=0,mr=0;for(let i=0;i<u.n;i++){cx+=B[3*i];cz+=B[3*i+2];}cx/=u.n;cz/=u.n;const r=new Float32Array(u.n);for(let i=0;i<u.n;i++){r[i]=Math.hypot(B[3*i]-cx,B[3*i+2]-cz);mr=Math.max(mr,r[i]);}u.rim=r.map(x=>x/mr);}
function nerveColour(m){const u=m.userData,mat=m.material;
 if(u.rim){if(nerve){if(!u.vc){const C=new Float32Array(u.n*3),hot=u.col.clone().lerp(AMB,.6);for(let i=0;i<u.n;i++){const c=u.rim[i]>.68?hot:GRY;C[3*i]=c.r;C[3*i+1]=c.g;C[3*i+2]=c.b;}m.geometry.setAttribute('color',new THREE.BufferAttribute(C,3));u.vc=true;}
   if(!mat.vertexColors){mat.vertexColors=true;mat.needsUpdate=true;}mat.color.set(0xffffff);}
  else if(mat.vertexColors){mat.vertexColors=false;mat.needsUpdate=true;}return;}
 if(!nerve)return;if(J.nerves(u)===0)mat.color.copy(GRY);else mat.color.lerp(AMB,solidLayer(u.layer)?.22:(u.layer==='lab'||u.layer==='disc')?.35:.55);}
on('#optNerve','change',e=>{nerve=e.target.checked;$('#nlegend').hidden=!nerve;refresh();});
const pulses=[],pulseGeo=new THREE.SphereGeometry(1,12,8),TOPC=new THREE.Vector3(...J.spine);let flash=0,tPrev=0;
function sendSignal(m,pt){if(!J.nerves(m.userData))return;const top=A.spineAt?new THREE.Vector3(...A.spineAt(theta,opt)):TOPC,n=Math.round(3+Math.min(6,PM.N*PM.S*.8)),r=.22+.05*Math.min(6,PM.N*PM.S);
 for(let i=0;i<n;i++){const s=new THREE.Mesh(pulseGeo,new THREE.MeshBasicMaterial({color:new THREE.Color(AMBER),transparent:true,opacity:0,depthTest:false,depthWrite:false}));s.scale.setScalar(r);s.renderOrder=30;scene.add(s);
  pulses.push({s,top,a:pt.clone(),c:new THREE.Vector3((pt.x+top.x)/2,(pt.y+top.y)/2,Math.min(pt.z,top.z)-(A.spineAt?.4:2.5)),t:-i*.12,dur:1.25});}
 flash=1.6+n*.12;}
function stepPain(now){const dt=Math.min(.05,(now-(tPrev||now))/1000);tPrev=now;let busy=false;
 for(let i=pulses.length-1;i>=0;i--){const p=pulses[i];p.t+=dt;const k=clamp(p.t/p.dur,0,1),q=1-k,a=p.a,c=p.c;
  p.s.position.set(q*q*a.x+2*q*k*c.x+k*k*p.top.x,q*q*a.y+2*q*k*c.y+k*k*p.top.y,q*q*a.z+2*q*k*c.z+k*k*p.top.z);
  p.s.material.opacity=p.t<0?0:Math.min(1,k*8)*(1-Math.max(0,k-.85)/.15);
  if(p.t>=p.dur){scene.remove(p.s);p.s.material.dispose();pulses.splice(i,1);}busy=true;}
 if(flash>0){flash-=dt;const on=flash>0&&flash<1.2;$('#kout').classList.toggle('flash',on);$('#live').classList.toggle('flash',on);}
 if(nerve&&!reduced){const a=PS.alarm/10,I=(.04+.22*a)*(.5+.5*Math.sin(now/1000*(2+5*a)));
  for(const m of meshes){const l=m.userData.layer;if(m===selected||m===hovered||J.nerves(m.userData)===0)continue;m.material.emissive.copy(AMB);m.material.emissiveIntensity=I*(solidLayer(l)?.5:1);}busy=true;}
 return busy;}

/* ---------- loop ---------- */
let dirty=true;
function resize(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();draw();labelsDirty='force';}
function draw(){camLight.position.copy(camera.position);renderer.render(scene,camera);dirty=false;} // resizing wipes the canvas, so redraw at once
addEventListener('visibilitychange',()=>{dirty=true;});
new ResizeObserver(resize).observe(stage);resize();
controls.addEventListener('change',()=>{dirty=true;labelsDirty=labelsDirty||true;});controls.addEventListener('end',()=>{setTimeout(()=>{labelsDirty='force';},60);});
function frame(now){
 if(anim){const k=clamp((now-anim.t0)/650,0,1),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;camera.position.lerpVectors(anim.p0,anim.p1,e);controls.target.lerpVectors(anim.q0,anim.q1,e);dirty=true;labelsDirty=true;if(k>=1){anim=null;labelsDirty='force';}}
 controls.update();
 if(hovQ){const h=pickHit(hovQ[0],hovQ[1]),m=h?h.object:null;hovQ=null;cv.classList.toggle('hov',!!m);if(m!==hovered){hovered=m;refresh();}}
 if(stepPain(now))dirty=true;
 if(dirty)draw();
 if(labelsDirty){updateLabels(labelsDirty==='force');labelsDirty=false;}
 requestAnimationFrame(frame);}
{const v=view,[p,q]=goal(v);override=A.hide[v]||null;camera.position.copy(p);controls.target.copy(q);controls.update();}
setClip();if(J.each)move(theta);refresh();renderPart();requestAnimationFrame(frame);
window.__joint={move:d=>{$('#flex').value=d;move(d);},set:useSet,big:v=>{setBig(v);move(theta);},setView:v=>{setView(v);if(anim)anim.t0=-1e9;},tap:id=>{const m=byId[id];tapped(m,new THREE.Vector3().fromArray(m.geometry.attributes.position.array,0));},layer:(k,v)=>{layerOn[k]=v;refresh();},ids:()=>meshes.map(m=>m.userData.id),tab:setTab,gap:R.gap,
 check:()=>meshes.map(m=>{const P=m.geometry.attributes.position.array;let s=0;for(let i=0;i<P.length;i++)s+=P[i]*((i%7)+1);return s;})};
}
})();
