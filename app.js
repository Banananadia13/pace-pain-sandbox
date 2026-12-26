'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
/* M is the language mode: 0 client, 1 clinician */
let M=0;const pick=a=>Array.isArray(a)?a[M]:a,tx=k=>pick(COPY[k]);
const lastWord=k=>{const w=tx(k).split(' ').pop();return w[0].toUpperCase()+w.slice(1);};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=v=>(Math.round(v*10)/10).toFixed(1).replace('.0','');

/* ---------- saved state ---------- */
/* Same keys as the knee and shoulder pages, so choices carry between them. */
const KEY='pace-pain-v1',SKEY='pace-pain-state',SITE_PAGE={knee:'knee.html',shoulder:'shoulder.html'};
const LIVE=/github\.io$|^localhost$|^127\./.test(location.hostname)?'':'https://banananadia13.github.io/pace-pain-sandbox/';
if(LIVE)$$('[data-out]').forEach(a=>{a.href=LIVE+a.getAttribute('href');a.target='_blank';a.rel='noopener';});
const SK=['damage','load','touch','inflam','alarm','worst','stress','focus','understanding','time','presetId','site'];
function restoreState(){try{const o=JSON.parse(localStorage.getItem(SKEY)||'null');if(!o)return;SK.forEach(k=>{if(o[k]!==undefined)state[k]=o[k];});if(state.presetId&&!presetById(state.presetId))state.presetId=null;if(!state.presetId)state.from3d=siteOf(state);}catch(e){}}
const state={damage:7,load:4,touch:2,ex:0,inflam:8,alarm:3,worst:3,stress:3,focus:5,understanding:5,dims:new Set(),sims:new Set(),time:1,tissue:'connective',path:'normal',graded:false,presetId:'sprain1',site:'ankle'};
const store={mode:0,q1:'',q2:'',q3:'',r1:'',r2:'',chips:[],custom:[]};
const save=()=>{try{store.chips=[...state.dims,...state.sims];store.mode=M;localStorage.setItem(KEY,JSON.stringify(store));}catch(e){}};
function applyPreset(o,id){const p=presetById(id);Object.assign(o,p.v);o.presetId=id;o.over=null;o.from3d=null;o.site=p.site||'ankle';}

const CATS=[
 {id:'sense',dim:['Looking at my x-ray','Sounds at the dentist'],sim:['Hearing my scan is all clear','A gentle massage']},
 {id:'do',dim:['Only taking pills','Staying home all the time'],sim:['Gentle exercise','Learning about pain']},
 {id:'say',dim:['“It’s just old age”','“Be careful of your back”'],sim:['“There is hope”','“I understand what is happening”']},
 {id:'think',dim:['Pain is forever','Hurt always means harm'],sim:['Broken bones can heal in 6 weeks','I believe in my health professional']},
 {id:'places',dim:['Hospital','Surgeon’s office'],sim:['Hospital','Dance class']},
 {id:'people',dim:['A nosey neighbour','An out-of-date health professional'],sim:['Friends who understand me','An up-to-date health professional']},
 {id:'body',dim:['Feeling low or anxious','Acute inflammation'],sim:['Feeling happy and optimistic','Acute inflammation']}];
const QUICK=['d:sense:0','d:say:1','d:think:1','s:sense:0','s:do:0','s:people:0'],LABELS={};
CATS.forEach(c=>{c.dim.forEach((l,i)=>LABELS[`d:${c.id}:${i}`]={l,type:'dim'});c.sim.forEach((l,i)=>LABELS[`s:${c.id}:${i}`]={l,type:'sim'});});
DIALTXT.forEach((d,i)=>LABELS['dial:'+i]={l:d[0],type:'sim',chem:d[1]});
try{Object.assign(store,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){}
store.custom.forEach(c=>LABELS[c.id]={l:esc(c.label),type:c.type});store.chips.forEach(id=>{const L=LABELS[id];if(L)(L.type==='dim'?state.dims:state.sims).add(id);});
M=store.mode?1:0;{const q=new URLSearchParams(location.search).get('mode');if(q)M=q==='clinician'?1:0;}

/* ---------- meters ---------- */
const meters=[];
function makeMeters(host,keys=['damage','pain']){const o={host,keys,cur:{},to:{}};keys.forEach(k=>{o.cur[k]=0;o.to[k]=0;});
 o.build=()=>{host.innerHTML=keys.map(k=>`<div class="meter m-${k}"><div class="mt"><div>${tx('m.'+k)}</div><div><span>0</span><small>/10</small></div></div><div class="track" role="meter" aria-valuemin="0" aria-valuemax="10" aria-label="${tx('m.'+k)}"><div class="fill"></div></div></div>`).join('');o.el=keys.map(k=>{const r=host.querySelector('.m-'+k);return [r.querySelector('.fill'),r.querySelector('.mt span'),r.querySelector('.track')];});};
 o.set=(d,p)=>{if(keys.includes('damage'))o.to.damage=d;o.to.pain=p;};meters.push(o);return o;}
function stepMeters(dt){for(const o of meters)if(o.el&&o.host.offsetParent)o.keys.forEach((k,i)=>{o.cur[k]+=(o.to[k]-o.cur[k])*(reduceMotion?1:Math.min(1,dt*5));o.el[i][0].style.width=(o.cur[k]*10).toFixed(1)+'%';const v=fmt(o.to[k]);if(o.el[i][1].textContent!==v){o.el[i][1].textContent=v;o.el[i][2].setAttribute('aria-valuenow',v);}});}

/* ---------- the live explanation ---------- */
const join=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
function explain(s,m){const P=m.P,d=s.damage,W=k=>pick(WHY[k]).replace('SITE',SITES[siteOf(s)].word),ex=(s.ex||0)>.2?W('ex'):'',g=guardLevel(s);
 if(P<.5&&m.T<=0&&m.pred===0)return W('none')+ex;if(m.pred>.5&&m.T<.6)return W('pred');
 if(m.w>=.15&&((s.touch||0)+s.load)>=4&&d<=2)return W('touch')+ex;if(P<.6)return W('quiet')+ex;
 if(g>=2&&d<=2&&P>=d+1.5&&m.alarm<5&&m.a<.3)return W('dog')+ex;
 if(d>=4&&P<=d-2.5)return W('less').replace('X',m.b>.6?W('lessA'):W('lessB'))+ex;
 if(P>=d+2.5){const u=[];if(g>=2)u.push(W('up1'));if(m.alarm>=5)u.push(W('up2'));if(m.a>.2)u.push(W('up3'));if(m.b<.38)u.push(W('up4'));return W('more').replace(/\bL\b/,pick(LOW[d<=2?0:d<6?1:2])).replace(/\bX\b/,join(u.length?u:[W('up0')]))+ex;}
 if(d>=4)return W(m.a>.2?'both':'match')+ex;return W('low')+ex;}

/* ---------- controls ---------- */
const GROUPS=[['body','var(--damage)',['damage','load','touch','inflam']],['ns','var(--teal)',['alarm','time']],['brain','var(--accent)',['worst','stress','understanding','focus']]];
function buildControls(){const row=k=>`<div class="ctl" data-k="${k}"><div class="ctl-top"><label for="c-${k}">${pick(CTL[k][0])}</label><output id="o-${k}"></output></div><input type="range" id="c-${k}" ${k==='time'?'min="0" max="1000" step="1"':'min="0" max="10" step="0.5"'}></div>`;
 $('#controls').innerHTML=`<div class="panel">${GROUPS.map(([g,c,ks])=>`<div class="group"><h3><i style="background:${c}"></i>${pick(CTL.g[g])}</h3>${ks.map(row).join('')}</div>`).join('')}<p class="hintbox" id="hint">${tx('ctl.hint')}</p><details${$('#quick')?.open?' open':''} id="quick"><summary>${tx('quick.h')} <span class="cnt" id="qc"></span></summary><div class="chips">${QUICK.map(chip).join('')}</div><p style="margin-top:8px"><a href="#my-plan" class="small">${tx('quick.all')}</a></p></details></div>`;
 GROUPS.forEach(([,,ks])=>ks.forEach(k=>$('#c-'+k).addEventListener('input',e=>{if(k==='time')return setTime(+e.target.value/1000*timeMax());state[k]=+e.target.value;state.presetId=null;state.over=null;state.from3d=null;refresh();})));
 const hint=e=>{const c=e.target.closest('.ctl');if(c)$('#hint').innerHTML=`<b>${pick(CTL[c.dataset.k][0])}.</b> ${pick(CTL[c.dataset.k][1])}`;};['focusin','pointerdown','input'].forEach(n=>$('#controls').addEventListener(n,hint));}
const chip=id=>{const L=LABELS[id];return `<button type="button" class="chip ${L.type}" data-chip="${id}" aria-pressed="false">${id.startsWith('dial')?'':`<span class="tag">${L.type.toUpperCase()}</span>`}${pick(L.l)}${L.chem?`<span class="chem">${pick(L.chem)}</span>`:''}</button>`;};
document.addEventListener('click',e=>{const b=e.target.closest('[data-chip]');if(b){const id=b.dataset.chip,S=LABELS[id].type==='dim'?state.dims:state.sims;S.has(id)?S.delete(id):S.add(id);save();refresh();}
 if(e.target.closest('[data-exercise]')){state.ex=1;toast(M?'Hypoalgesic effect active. It fades over about 40 seconds.':'Exercise effect on. It fades over about 40 seconds.');refresh();}});
function setTime(d){state.time=clamp(d,0,timeMax());const h=healingAt(state.time);Object.assign(state,h);state.presetId=null;state.over=null;state.from3d=null;refresh();}

const FACTS=[['guard',(s,m)=>[guardLevel(s),['','','part','louder'][guardLevel(s)]]],['gate',(s,m)=>m.T<=0?[0,'']:m.T<1.5?[1,'part']:[2,'open']],['alarm',(s,m)=>m.alarm<3?[0,'']:m.alarm<6?[1,'part']:[2,'louder']],['touch',(s,m)=>m.w<=0?[0,'']:m.w<.15?[1,'part']:[2,'louder']],['brake',(s,m)=>m.b>.6?[0,'quieter']:m.b>=.38?[1,'']:[2,'louder']],['accel',(s,m)=>m.a<.05?[0,'']:m.a<.35?[1,'part']:[2,'louder']]];
const factRow=k=>`<div class="fact"><span>${tx('r.'+k)}</span><span class="pill" data-f="${k}"></span></div>`,exRow=()=>`<div class="fact" data-exrow hidden><span>${tx('r.ex')}</span><span class="pill quieter" data-exv></span></div>`;
const FIRE=['#8A93B8','#3FA653','#E8B400','#E46F1B','#B3261C'];
function buildFacts(){const pt=(r,a)=>[(60+r*Math.cos(a*Math.PI/180)).toFixed(1),(58+r*Math.sin(a*Math.PI/180)).toFixed(1)].join(' ');
 $('#facts').innerHTML=FACTS.map(f=>factRow(f[0])).join('')+exRow()+`<div class="gauge"><svg viewBox="0 0 120 66" aria-hidden="true">${FIRE.map((c,i)=>{const a=181+36*i,b=179+36*(i+1);return `<path class="gs" fill="${c}" d="M${pt(52,a)}A52 52 0 0 1 ${pt(52,b)}L${pt(35,b)}A35 35 0 0 0 ${pt(35,a)}Z"/>`;}).join('')}<g class="g-needle" id="gn" style="transform-origin:60px 58px"><path d="M60 58H16" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><circle cx="60" cy="58" r="5" fill="currentColor"/></g></svg><div><span class="cap">${tx('prot.h')}</span><strong id="g-n"></strong></div></div><p class="small muted" id="g-t" style="margin-top:6px"></p><p class="tiny">${tx('prot.note')}</p>`;
 $('#p-facts').innerHTML=factRow('brake')+factRow('accel')+exRow()+`<div class="fact"><span>DIMs</span><span class="pill" id="p-d"></span></div><div class="fact"><span>SIMs</span><span class="pill" id="p-s"></span></div>`;}

/* ---------- plan ---------- */
const CHEM_ON={down:[s=>s.ex>.05||s.sims.has('dial:3'),s=>s.ex>.05||s.sims.has('dial:3'),s=>['dial:6','s:people:0','s:people:1'].some(k=>s.sims.has(k)),(s,m)=>m.b>.55],up:[(s,m)=>m.th>.3,s=>s.stress>=6&&!s.sims.has('dial:1'),(s,m)=>m.b<.38,(s,m)=>s.inflam>=5||m.alarm>=5]};
function buildPlan(){$('#cats').innerHTML=CATS.map(c=>`<div class="cat"><h3>${pick(CATN[c.id])}</h3><div><div class="chips">${['dim','sim'].map(t=>c[t].map((_,i)=>chip(`${t[0]}:${c.id}:${i}`)).join('')).join('')}${store.custom.filter(x=>x.cat===c.id).map(x=>chip(x.id)).join('')}</div><form class="add" data-add="${c.id}"><label class="vh" for="add-${c.id}">Add your own</label><input class="txt" id="add-${c.id}" placeholder="${M?'Add another (no client details)':'Add your own'}" maxlength="60"><button class="btn sm" data-ty="dim">Add as DIM</button><button class="btn sm" data-ty="sim">Add as SIM</button></form></div></div>`).join('');
 $('#dials').innerHTML=DIALTXT.map((_,i)=>chip('dial:'+i)).join('');
 $('#lp-f').innerHTML=LOOPS.fear.map(x=>`<span>${pick(x)}</span>`).join('<i>→</i>')+'<i>↺ more pain</i>';$('#lp-c').innerHTML=LOOPS.cur.map(x=>`<span>${pick(x)}</span>`).join('<i>→</i>');
 $('#revisit').innerHTML=[1,2,3].map(i=>`<div><strong>${tx('start.q'+i).replace(/^\d\. /,'')}</strong><p class="small muted" id="rv${i}"></p><details><summary>${tx('pl.says')}</summary><p>${tx('pl.a'+i)}</p></details></div>`).join('');}
$('#cats').addEventListener('submit',e=>{e.preventDefault();const f=e.target,i=f.querySelector('input'),v=i.value.trim(),type=(e.submitter&&e.submitter.dataset.ty)||'dim';if(!v)return;const id='c:'+Date.now().toString(36);store.custom.push({id,label:v,type,cat:f.dataset.add});LABELS[id]={l:esc(v),type};(type==='dim'?state.dims:state.sims).add(id);i.value='';save();buildPlan();syncQ();refresh();});
function syncQ(){$('#q1').innerHTML=(M?[['Always','Closely'],['Sometimes','Loosely'],['Never','Not at all'],['Not sure','Not sure']]:[['Always','Always'],['Sometimes','Sometimes'],['Never','Never'],['Not sure','Not sure']]).map(([v,l])=>`<button type="button" class="chip" data-q1="${v}" aria-pressed="${store.q1===v}">${l}</button>`).join('');
 [1,2,3].forEach(i=>{const el=$('#rv'+i),v=store['q'+i];if(el)el.textContent=v?`Your first answer: ${v}`:'You did not answer at the start.';});}
$('#q1').addEventListener('click',e=>{const b=e.target.closest('[data-q1]');if(b){store.q1=b.dataset.q1;save();syncQ();}});
['q2','q3','r1','r2'].forEach(k=>{const el=$('#'+k);el.value=store[k]||'';el.addEventListener('input',()=>{store[k]=el.value;save();if(k[0]==='q')syncQ();});});
function summary(){const m=painModel(state),ls=S=>[...S].map(i=>'- '+pick(LABELS[i].l).replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"')).join('\n')||'- none chosen',f=k=>pick(LV[k][FACTS.find(x=>x[0]===k)[1](state,m)[0]]);
 return `${M?'DIMs and SIMs map':'My pain plan'} (PACE Health, Understanding Pain)\n\n${tx('start.q1').slice(3)} ${store.q1||'not answered'}\n${tx('start.q2').slice(3)} ${store.q2||'-'}\n${tx('start.q3').slice(3)} ${store.q3||'-'}\n\nDIMs (Danger In Me):\n${ls(state.dims)}\n\nSIMs (Safety In Me):\n${ls(state.sims)}\n\n${tx('pl.r1')} ${store.r1||'-'}\n${tx('pl.r2')} ${store.r2||'-'}\n\n${tx('r.brake')}: ${f('brake')}. ${tx('r.accel')}: ${f('accel')}.`;}
$('#copy').addEventListener('click',()=>{const t=summary(),F=$('#fallback'),bad=()=>{F.hidden=false;F.value=t;F.focus();F.select();toast('Select all and copy the text below');};try{navigator.clipboard.writeText(t).then(()=>{F.hidden=true;toast('Summary copied');},bad);}catch(e){bad();}});
function toast(s){$$('.toast').forEach(t=>t.remove());const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.textContent=s;document.body.append(t);setTimeout(()=>t.remove(),2600);}

/* ---------- scenes ---------- */
const mEx=makeMeters($('#m-ex')),mHeal=makeMeters($('#m-heal')),mPlan=makeMeters($('#m-plan')),mDoms=makeMeters($('#m-doms')),mTen=makeMeters($('#m-ten'),['pain']);
const S0=()=>state,onStep=d=>{$('#needle').style.transform=`rotate(${(d.net*105).toFixed(1)}deg)`;$('#bb').style.width=(d.b*100).toFixed(0)+'%';$('#ba').style.width=(d.a*100).toFixed(0)+'%';};
const tap=()=>fig().poke();
const figs={body:new Stage($('#s-body'),'body',S0,{onStep,onTap:tap}),tissue:new Stage($('#s-tissue'),'tissue',S0,{onTap:tap}),gate:new Stage($('#s-gate'),'gate',S0,{onTap:tap})};
const cmp=[{},{}];applyPreset(cmp[0],'sprain1');applyPreset(cmp[1],'midgame');const cmpUI=[0,1].map(i=>{const h=$('#cmp-'+i);h.innerHTML=`<select aria-label="Story ${i?'B':'A'}"></select><p class="muted cmp-story"></p><div class="meters"></div><div class="fg"></div><p class="take"></p><p class="muted small cmp-why"></p>`;
 h.querySelector('select').addEventListener('change',e=>{applyPreset(cmp[i],e.target.value);refresh();});return {h,m:makeMeters(h.querySelector('.meters')),s:new Stage(h.querySelector('.fg'),'body',()=>cmp[i],{compact:1})};});
const scenes=[...Object.values(figs),...cmpUI.map(u=>u.s),new Stage($('#start-scene'),'body',S0,{}),new Stage($('#s-muscle'),'muscle',S0,{compact:1,zoom:1.1})];
let view='body';const fig=()=>figs[view];
function setView(v){view=v;Object.keys(figs).forEach(k=>$('#s-'+k).hidden=k!==v);$('#dial').hidden=v!=='body';$$('#views button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));closeInfo();refresh();}
$('#views').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b)setView(b.dataset.v);});
const NEXT={gate:'gate',sensor:'tissue',dog:'tissue'};
function openInfo(p){const P=PARTS[p],I=$('#info'),nx=NEXT[p]&&NEXT[p]!==view?NEXT[p]:null;I.innerHTML=`<h3 id="info-t">${pick(P.t)}</h3><p>${pick(P.x)}</p>${M?`<p class="say"><strong>In client words, ${P.t[0].toLowerCase()}:</strong> ${P.x[0]}</p>`:''}${nx?`<button type="button" class="btn sm" data-go="${nx}">Look closer</button>`:''}<button type="button" class="x" aria-label="Close">×</button>`;I.hidden=false;I.dataset.p=p;Object.values(figs).forEach(f=>f.highlight(p));}
function closeInfo(){if($('#info').hidden)return;$('#info').hidden=true;if(tour<0)Object.values(figs).forEach(f=>f.highlight(null));}
$('.stagebox').addEventListener('click',e=>{const l=e.target.closest('.lab');if(l)return $('#info').dataset.p===l.dataset.part&&!$('#info').hidden?closeInfo():openInfo(l.dataset.part);if(e.target.closest('.info .x'))closeInfo();const g=e.target.closest('[data-go]');if(g)setView(g.dataset.go);});
$('#start-scene').addEventListener('click',e=>{const l=e.target.closest('.lab');if(l){go('explore');setView('body');openInfo(l.dataset.part);}});
addEventListener('keydown',e=>{if(e.key==='Escape')closeInfo();});
$('#poke').addEventListener('click',()=>fig().poke());$('#reset').addEventListener('click',()=>{applyPreset(state,SITE_DEFAULT[siteOf(state)]);state.ex=0;setView('body');});

/* ---------- healing ---------- */
let heal='injury';
function setHeal(m){heal=m;['injury','doms','tendon'].forEach(k=>$('#h-'+k).hidden=k!==m);$$('#heal-mode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.hm===m));renderHeal();}
function renderHeal(){if($('#view-healing').hidden)return;if(heal==='injury')renderPeaks();else if(heal==='doms')renderDoms();else renderTendon();}
$('#heal-mode').addEventListener('click',e=>{const b=e.target.closest('[data-hm]');if(b)setHeal(b.dataset.hm);});
const segBind=(id,k,fn)=>$(id).addEventListener('click',e=>{const b=e.target.closest(`[data-${k}]`);if(b)fn(b.dataset[k]);}),segSet=(id,k,v)=>$$(`${id} button`).forEach(b=>b.setAttribute('aria-pressed',b.dataset[k]===String(v)));
segBind('#tissue','tissue',v=>{const f=state.time/timeMax();state.tissue=v;setTime(f*timeMax());});segBind('#path','path',v=>{state.path=v;setTime(state.time);});
$('#graded').addEventListener('change',e=>{state.graded=e.target.checked;setTime(state.time);});$('#h-time').addEventListener('input',e=>setTime(+e.target.value/1000*timeMax()));
function renderDoms(){const t=domsT,st=domsStage(t),i=DOMS_STAGES.indexOf(st),n=domsInputs(t),g=guardLevel({inflam:n.inflam,damage:n.damage}),D=DOMSTXT[i];$('#d-time').value=t;$('#d-out').textContent=t<24?`${t} h`:`${t} h (day ${Math.floor(t/24)})`;mDoms.set(DOMS.dmg(t),DOMS.sore(t));const p=$('#d-guard');p.textContent=pick(LV.guard[g]);p.className='pill '+['','','part','louder'][g];
 $('#d-t').textContent=`${st.when}: ${pick(D[0])}`;$('#d-x').textContent=pick(D[1]);$('#d-stages').innerHTML=DOMS_STAGES.map((s,k)=>`<button type="button" class="stg" data-s="${k}" aria-pressed="${k===i}"><span>${s.when}</span><strong>${pick(DOMSTXT[k][0])}</strong></button>`).join('');renderDomsChart();}
$('#d-stages').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b){const i=+b.dataset.s,s=DOMS_STAGES[i];domsT=i===2?48:Math.round((s.a+s.b)/2);renderDoms();$(`#d-stages [data-s="${i}"]`).focus();}});
$('#d-time').addEventListener('input',e=>{domsT=+e.target.value;renderDoms();});
$('#d-body').addEventListener('click',()=>{const t=domsT;applyPreset(state,'doms');Object.assign(state,domsInputs(t));state.time=t/24;state.presetId=null;state.over=t;go('explore');setView('tissue');});
function renderTendon(){const t=tenT;$('#t-time').value=t;$('#t-out').textContent=t<24?`${t} h`:`${t} h (day ${Math.floor(t/24)+1})`;segSet('#t-dose','dose',tenDose);segSet('#t-again','again',tenAgain);mTen.set(0,tenPain(t));
 const net=tenS(t)-tenB(t),cum=tenCum(t),pl=(s,x,c)=>{const e=$(s);e.textContent=x;e.className='pill '+c;};pl('#t-now',t===0?'Resting':net<0?'Breaking down':'Building',net<0?'louder':'quieter');pl('#t-bal',cum<0?'Behind':'Caught up',cum<0?'part':'quieter');
 const ph=TENTXT[TEN_PHASES.indexOf(tenPhase(t))];$('#t-t').textContent=pick(ph[0]);$('#t-x').textContent=pick(ph[1]);
 const k=tenChecks(),r=(i,h,x)=>`<div class="pmm"><span class="tl tl-${k.c[i]}"></span><span><strong>${h}:</strong> ${x}</span></div>`,V={g:'<strong>Keep going.</strong> This dose suits the tendon right now. Repeat it, then progress slowly.',a:'<strong>Modify.</strong> Keep loading, and hold the dose steady before progressing.',r:'<strong>Ease off.</strong> The next-morning check says the dose was too much. Lower the load next session, then build again.'}[k.verdict];
 $('#t-pmm').innerHTML=r(0,'During',`peaks at ${fmt(k.during)}/10 ${k.during<=5?'(below 5, fine)':'(above 5)'}`)+r(1,'After',`up to ${fmt(k.after)}/10 ${k.after<=5?'(fine if settled by morning)':'(too high)'}`)+r(2,'Next morning',`${fmt(k.morning)}/10, usual is ${TEN_BASE}/10 ${k.dm<=1?'(settled)':k.dm<=2?'(a little worse)':'(worse than usual)'}`)+`<p class="verd v-${k.verdict}">${V}</p>`;
 $('#t-catch').textContent=!tenAgain?'One session. Choose when the next heavy or springy session happens to see whether building has caught up.':tenCum(tenAgain,true)>=0?`Loading again at ${tenAgain} h: building has repaid the breakdown, so the next session starts ahead.`:`Loading again at ${tenAgain} h: the tendon is still behind, so breakdown from the next session stacks on top${tenDose==='much'?' and next-morning pain stacks too':''}.`;renderTenChart();}
segBind('#t-dose','dose',v=>{tenDose=v;renderTendon();});segBind('#t-again','again',v=>{tenAgain=+v;renderTendon();});$('#t-time').addEventListener('input',e=>{tenT=+e.target.value;renderTendon();});

/* ---------- refresh everything that depends on state ---------- */
$('#region').addEventListener('click',e=>{const b=e.target.closest('[data-region]');if(b&&b.dataset.region!==siteOf(state)){applyPreset(state,SITE_DEFAULT[b.dataset.region]);refresh();$('#presets').scrollLeft=0;}});
$('#presets').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b){applyPreset(state,b.dataset.p);refresh();}});
let sig='';
function refresh(){const m=painModel(state),site=siteOf(state),sk=site+M;
 if(sig!==sk){sig=sk;$('#presets').innerHTML=PRESETS.filter(p=>(p.site||'ankle')===site).map(p=>`<button type="button" class="chip" data-p="${p.id}">${pick(STORY[p.id].n)}</button>`).join('');$$('#region button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.region===site));$('[data-v="tissue"]').textContent=M?`${SITES[site].Word} nociceptor`:SITES[site].Word;}
 $$('#presets [data-p]').forEach(b=>{const on=b.dataset.p===state.presetId;if(on&&b.getAttribute('aria-pressed')!=='true'){const h=$('#presets');h.scrollLeft=Math.max(0,b.offsetLeft-h.offsetLeft-(h.clientWidth-b.offsetWidth)/2);}b.setAttribute('aria-pressed',on);});
 GROUPS.forEach(([,,ks])=>ks.forEach(k=>{const i=$('#c-'+k),v=k==='time'?Math.round(state.time/timeMax()*1000):state[k];if(+i.value!==v)i.value=v;$('#o-'+k).textContent=k==='time'?fmtTime(state.time):fmt(state[k]);}));
 $('#h-time').value=Math.round(state.time/timeMax()*1000);$('#h-out').textContent=fmtTime(state.time);$('#h-phase').textContent=phaseAt(state.time);segSet('#tissue','tissue',state.tissue);segSet('#path','path',state.path);
 const Y=state.presetId?STORY[state.presetId]:state.from3d?{n:[`Your settings from the 3D ${state.from3d}`,`Parameters from the 3D ${state.from3d}`],s:['Move any slider to see how it changes the pain.','Adjust any parameter to see its effect.']}:SCN_OWN,dt=state.over;$('#st-n').textContent=dt!=null?`${M?'DOMS':'Muscle soreness'}, ${dt} h`:pick(Y.n);$('#st-s').textContent=dt!=null?pick(DOMSTXT[DOMS_STAGES.indexOf(domsStage(dt))][1]):pick(Y.s);$('#st-k').textContent=Y.k&&dt==null?pick(Y.k):'';
 {const l=$('#st-l'),q=state.presetId==='doms'?['#doms',['Why soreness peaks at 48 hours','DOMS time course']]:state.presetId==='tendon'?['#tendon',['The 24-hour check for tendons','Tendon load response']]:SITE_PAGE[site]?[LIVE+SITE_PAGE[site]+'?from=app',[`Look inside this ${site} in 3D`,`Explore ${site} anatomy in 3D`]]:null;l.hidden=!q;if(q){l.href=q[0];l.textContent=pick(q[1])+' →';}}
 $$('[data-chip]').forEach(b=>b.setAttribute('aria-pressed',state.dims.has(b.dataset.chip)||state.sims.has(b.dataset.chip)));{const n=QUICK.filter(i=>state.dims.has(i)||state.sims.has(i)).length;$('#qc').textContent=n?n+' on':'';}
 [mEx,mHeal,mPlan].forEach(o=>o.set(state.damage,m.P));const w=explain(state,m);if($('#why').textContent!==w)$('#why').textContent=w;
 FACTS.forEach(([k,f])=>{const [i,c]=f(state,m);$$(`[data-f="${k}"]`).forEach(e=>{const v=pick(LV[k][i]);if(e.textContent!==v)e.textContent=v;e.className='pill '+c;});});
 $$('[data-exrow]').forEach(e=>e.hidden=!state.ex);$$('[data-exv]').forEach(e=>e.textContent=`${Math.ceil(state.ex*40)} s left`);
 const {sc,lvl}=fireLevel(m);$('#gn').style.transform=`rotate(${(sc*180).toFixed(1)}deg)`;$$('.gs').forEach((g,i)=>g.classList.toggle('dimseg',i!==lvl));$('#g-n').textContent=pick(LV.fire[lvl][0]);$('#g-t').textContent=pick(LV.fire[lvl][1]);
 $('#p-d').textContent=state.dims.size;$('#p-s').textContent=state.sims.size;$('#p-scn').textContent=(M?'Scenario: ':'Based on: ')+pick(Y.n)+'.';
 ['down','up'].forEach(k=>{const h=CHEMTXT[k].map((c,i)=>{const on=CHEM_ON[k][i](state,m);return `<li class="${on?'on':''}"><strong>${pick(c[0])}</strong>${on?'<em>Active now</em>':''}<br><span class="muted">${pick(c[1])}</span></li>`;}).join(''),e=$('#ch-'+k);if(e._h!==h){e._h=h;e.innerHTML=h;}});
 cmpUI.forEach((u,i)=>{const s=cmp[i],q=painModel(s),y=STORY[s.presetId];u.h.querySelector('select').value=s.presetId;u.h.querySelector('.cmp-story').textContent=pick(y.s);u.h.querySelector('.take').textContent=pick(y.k);u.h.querySelector('.cmp-why').textContent=explain(s,q);u.m.set(s.damage,q.P);});
 renderHeal();try{localStorage.setItem(SKEY,JSON.stringify(Object.fromEntries(SK.map(k=>[k,state[k]]))));}catch(e){}}

/* ---------- language mode ---------- */
function setMode(n){M=n;document.documentElement.dataset.mode=n?'clinician':'client';$$('#mode button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.m===n));$$('[data-t]').forEach(e=>{const v=tx(e.dataset.t);if(v!==undefined)e.textContent=v;else console.error('missing copy',e.dataset.t);});
 meters.forEach(o=>o.build());buildControls();buildFacts();buildPlan();syncQ();$('#red').innerHTML=RED.map(r=>`<li>${pick(r)}</li>`).join('');$('#d-notes').innerHTML=DNOTES.map(r=>`<li>${pick(r)}</li>`).join('');$('#t-notes').innerHTML=TNOTES.map(r=>`<li>${pick(r)}</li>`).join('');$('#d-warn').innerHTML=pick(DWARN);
 $$('.cmp select').forEach(s=>s.innerHTML=PRESETS.map(p=>`<option value="${p.id}">${pick(STORY[p.id].n)}</option>`).join(''));if(tour>=0)showTour(tour,true);if(!$('#info').hidden)openInfo($('#info').dataset.p);scenes.forEach(s=>s.relabel());save();refresh();}
$('#mode').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b)setMode(+b.dataset.m);});

/* ---------- tour ---------- */
const TOUR=[{p:'everyday',v:'body',h:'sensor'},{p:'sprain1',v:'tissue',h:'dog'},{p:'everyday',v:'body',h:'gate'},{p:'sprain1',v:'body',h:'cord'},{p:'sprain1',v:'body',h:'brain'},{p:'sprainworst',v:'body'},{p:'touch',v:'gate',h:'alarm'},{r:'compare',c:['sprain1','midgame']},{r:'my-plan'}];
let tour=-1;
function showTour(i,same){tour=i;const s=TOUR[i],T=TOURTXT[i];$('#tour').hidden=false;$('#tour-n').textContent=`Step ${i+1} of ${TOUR.length}`;$('#tour-t').textContent=pick(T[0]);$('#tour-x').textContent=pick(T[1]);$('#tour-b').disabled=!i;$('#tour-f').textContent=i===TOUR.length-1?'Finish':'Next';if(same)return;
 if(s.p)applyPreset(state,s.p);if(s.c)s.c.forEach((c,k)=>applyPreset(cmp[k],c));go(s.r||'explore');if(s.v)setView(s.v);Object.values(figs).forEach(f=>{f.highlight(s.h||null);f.placed=null;});scrollTo(0,s.v&&innerWidth<=720?$('.stagebox').getBoundingClientRect().top+scrollY-$('.top').offsetHeight-8:0);refresh();}
function endTour(){tour=-1;$('#tour').hidden=true;Object.values(figs).forEach(f=>f.highlight(null));}
$('#start-tour').addEventListener('click',()=>showTour(0));$('#tour-f').addEventListener('click',()=>tour>=TOUR.length-1?endTour():showTour(tour+1));$('#tour-b').addEventListener('click',()=>tour>0&&showTour(tour-1));$('#tour-c').addEventListener('click',endTour);

/* ---------- routing and loop ---------- */
const VIEWS=['start','explore','compare','healing','my-plan'];
function route(){let v=location.hash.slice(1);if(v==='doms'||v==='tendon'){setHeal(v);v='healing';}if(!VIEWS.includes(v))v='start';const was=VIEWS.find(n=>!$('#view-'+n).hidden);VIEWS.forEach(n=>$('#view-'+n).hidden=n!==v);$$('.nav a').forEach(a=>a.getAttribute('href')==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));if(was!==v)scrollTo(0,0);refresh();}
function go(v){if(location.hash!=='#'+v)location.hash=v;route();}
addEventListener('hashchange',route);
applyPreset(state,'sprain1');{const q=new URLSearchParams(location.search);if(q.get('restore'))restoreState();else if(presetById(q.get('preset')))applyPreset(state,q.get('preset'));}setMode(M);setView('body');setHeal('injury');route();if(document.fonts)document.fonts.ready.then(()=>scenes.forEach(s=>s.relabel()));
new ResizeObserver(()=>document.documentElement.style.setProperty('--hh',$('.top').offsetHeight+'px')).observe($('.top'));
let last=performance.now(),et=0;
(function frame(now){const dt=clamp((now-last)/1000,0,.05);last=now;if(state.ex>0){state.ex=Math.max(0,state.ex-dt/40);et+=dt;if(et>.25||!state.ex){et=0;refresh();}}for(const s of scenes)if(s.visible())s.step(dt);stepMeters(dt);requestAnimationFrame(frame);})(last);
