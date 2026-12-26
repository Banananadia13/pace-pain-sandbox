'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
/* M is the language mode: 0 client, 1 clinician */
let M=0;const pick=a=>Array.isArray(a)?a[M]:a,tx=k=>pick(COPY[k]);
const lastWord=k=>{const w=tx(k).split(' ').pop();return w[0].toUpperCase()+w.slice(1);};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const unesc=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&');
const fmt=v=>(Math.round(v*10)/10).toFixed(1).replace('.0','');
const press=(sel,k,v)=>$$(sel).forEach(b=>b.setAttribute('aria-pressed',b.dataset[k]===String(v)));

/* ---------- saved state ---------- */
/* Same keys as the 3D joint pages, so choices carry between them. */
const KEY='pace-pain-v1',SKEY='pace-pain-state',SITE_PAGE={knee:'knee.html',shoulder:'shoulder.html',hip:'hip.html',sij:'hip.html',lumbar:'spine.html'};
const LIVE=/github\.io$|^localhost$|^127\./.test(location.hostname)?'':'https://banananadia13.github.io/pace-pain-sandbox/';
if(LIVE)$$('[data-out]').forEach(a=>{a.href=LIVE+a.getAttribute('href');a.target='_blank';a.rel='noopener';});
const VK=['damage','load','touch','inflam','alarm','worst','stress','focus','understanding','time'],SK=[...VK,'presetId','site'];
/* The healing page keeps its own timeline, separate from the story on Explore. */
const hs={time:1,tissue:'connective',path:'normal',graded:false},LIG={tissue:'connective',path:'normal',graded:false},LMAX=TISSUES.connective.days*1.4;
const NONE=new Set(),plan={dims:new Set(),sims:new Set()};
const state={ex:0,dims:NONE,sims:NONE,time:1,site:'ankle'};
const store={mode:0,q1:'',q2:'',q3:'',r1:'',r2:'',chips:[],custom:[],toured:0};
const save=()=>{try{store.chips=[...plan.dims,...plan.sims];store.mode=M;localStorage.setItem(KEY,JSON.stringify(store));}catch(e){}};
const vals=o=>Object.fromEntries(VK.map(k=>[k,o[k]]));
function applyPreset(o,id){const p=presetById(id);Object.assign(o,p.v);o.presetId=id;o.site=p.site||'ankle';}
/* A story starts from its own values. Saved DIMs and SIMs only count when the person switches them on. */
let baseId='sprain1',base={},wi=new Set(),usePlan=false,from3d=null,domsAt=null,healAt=null;
function story(id){applyPreset(state,id);baseId=id;base=vals(state);wi.clear();state.ex=0;usePlan=false;from3d=domsAt=healAt=null;refresh();}
function edited(){base=vals(state);wi.clear();state.presetId=null;}
function setWhatIf(id){wi.has(id)?wi.delete(id):wi.add(id);if(id==='safe')wi.delete('worst');if(id==='worst')wi.delete('safe');Object.assign(state,base);state.ex=0;WHATIF.forEach(w=>{if(wi.has(w.id))Object.assign(state,w.f(state));});state.presetId=wi.size?null:baseId;refresh();}

const CATS=[
 {id:'sense',dim:['Looking at my x-ray','Sounds at the dentist'],sim:['Hearing my scan is all clear','A gentle massage']},
 {id:'do',dim:['Only taking pills','Staying home all the time'],sim:['Gentle exercise','Learning about pain']},
 {id:'say',dim:['“It’s just old age”','“Be careful of your back”'],sim:['“There is hope”','“I understand what is happening”']},
 {id:'think',dim:['Pain is forever','Hurt always means harm'],sim:['Broken bones can heal in 6 weeks','I believe in my health professional']},
 {id:'places',dim:['Hospital','Surgeon’s office'],sim:['Hospital','Dance class']},
 {id:'people',dim:['A nosey neighbour','An out-of-date health professional'],sim:['Friends who understand me','An up-to-date health professional']},
 {id:'body',dim:['Feeling low or anxious','Acute inflammation'],sim:['Feeling happy and optimistic','Acute inflammation']}];
const LABELS={};CATS.forEach(c=>{c.dim.forEach((l,i)=>LABELS[`d:${c.id}:${i}`]={l,type:'dim'});c.sim.forEach((l,i)=>LABELS[`s:${c.id}:${i}`]={l,type:'sim'});});
DIALTXT.forEach((d,i)=>LABELS['dial:'+i]={l:d[0],type:'sim',chem:d[1]});
const DIALIC=['moon','heart','brain','shoe','clock','compare','heart'];
try{Object.assign(store,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){}
store.custom.forEach(c=>LABELS[c.id]={l:esc(c.label),type:c.type});store.chips.forEach(id=>{const L=LABELS[id];if(L)(L.type==='dim'?plan.dims:plan.sims).add(id);});
M=store.mode?1:0;{const q=new URLSearchParams(location.search).get('mode');if(q)M=q==='clinician'?1:0;}
const planBase=()=>Object.assign({},state,base,{ex:0,dims:NONE,sims:NONE}),planState=()=>Object.assign(planBase(),plan);

/* ---------- meters ---------- */
const meters=[];
function makeMeters(host,keys=['damage','pain']){const o={host,keys,cur:{},to:{}};keys.forEach(k=>{o.cur[k]=0;o.to[k]=0;});
 o.build=()=>{host.innerHTML=keys.map(k=>`<div class="meter m-${k}"><div class="mt"><span class="ml">${tx('m.'+k)}</span><span class="mv"><b>0</b><small>/10</small></span></div><div class="track" role="meter" aria-valuemin="0" aria-valuemax="10" aria-label="${tx('m.'+k)}"><div class="fill"></div></div></div>`).join('');o.el=keys.map(k=>{const r=host.querySelector('.m-'+k);return [r.querySelector('.fill'),r.querySelector('b'),r.querySelector('.track')];});};
 o.set=(d,p)=>{if(keys.includes('damage'))o.to.damage=d;o.to.pain=p;};meters.push(o);return o;}
function stepMeters(dt){for(const o of meters)if(o.el&&o.host.offsetParent)o.keys.forEach((k,i)=>{const gap=o.to[k]-o.cur[k];o.cur[k]=Math.abs(gap)<.03?o.to[k]:o.cur[k]+gap*(reduceMotion?1:Math.min(1,dt*4.5));o.el[i][0].style.width=(o.cur[k]*10).toFixed(1)+'%';const v=fmt(o.cur[k]);if(o.el[i][1].textContent!==v)o.el[i][1].textContent=v;const t=fmt(o.to[k]);if(o.el[i][2].getAttribute('aria-valuenow')!==t)o.el[i][2].setAttribute('aria-valuenow',t);});}

/* ---------- the live explanation ---------- */
const join=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
function explain(s,m){const P=m.P,d=s.damage,W=k=>pick(WHY[k]).replace('SITE',SITES[siteOf(s)].word),ex=(s.ex||0)>.2?W('ex'):'',g=guardLevel(s);
 if(P<.5&&m.T<=0&&m.pred===0)return W('none')+ex;if(m.pred>.5&&m.T<.6)return W('pred');
 if(m.w>=.15&&((s.touch||0)+s.load)>=4&&d<=2)return W('touch')+ex;if(P<.6)return W('quiet')+ex;
 if(g>=2&&d<=2&&P>=d+1.5&&m.alarm<5&&m.a<.3)return W('dog')+ex;
 if(d>=4&&P<=d-2.5)return W('less').replace('X',m.b>.6?W('lessA'):W('lessB'))+ex;
 if(P>=d+2.5){const u=[];if(g>=2)u.push(W('up1'));if(m.alarm>=5)u.push(W('up2'));if(m.a>.2)u.push(W('up3'));if(m.b<.38)u.push(W('up4'));return W('more').replace(/\bL\b/,pick(LOW[d<=2?0:d<6?1:2])).replace(/\bX\b/,join(u.length?u:[W('up0')]))+ex;}
 if(d>=4)return W(m.a>.2?'both':'match')+ex;return W('low')+ex;}
const verdict=(s,m)=>{const d=s.damage,P=m.P;return P<.5?'none':d<.5?'noinj':P>=d+1.5?'more':P<=d-1.5?'less':'match';};

/* ---------- fine-tune sliders ---------- */
const GROUPS=[['body','var(--damage)',['damage','load','touch','inflam']],['ns','var(--teal)',['alarm','time']],['brain','var(--accent)',['worst','stress','understanding','focus']]];
let grp='brain';
function buildControls(){const row=k=>`<div class="ctl" data-k="${k}"><div class="lab2"><label for="c-${k}">${pick(CTL[k][0])}</label><output id="o-${k}"></output></div><input type="range" id="c-${k}" aria-describedby="n-${k}" ${k==='time'?'min="0" max="1000" step="1"':'min="0" max="10" step="0.5"'}><small id="n-${k}">${pick(CTL[k][1])}</small></div>`;
 $('#controls').innerHTML=`<div class="seg full" id="grp" role="group" aria-label="Slider group">${GROUPS.map(([g])=>`<button type="button" data-g="${g}">${pick({body:['Body','Peripheral'],ns:['Nerves','Spinal'],brain:['Mind','Contextual']}[g])}</button>`).join('')}</div>${GROUPS.map(([g,,ks])=>`<div class="group" data-gr="${g}">${ks.map(row).join('')}</div>`).join('')}`;
 GROUPS.forEach(([,,ks])=>ks.forEach(k=>$('#c-'+k).addEventListener('input',e=>{if(k==='time'){state.time=+e.target.value/1000*LMAX;Object.assign(state,healingAt(state.time,LIG));edited();return refresh();}state[k]=+e.target.value;edited();refresh();})));
 $('#grp').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b){grp=b.dataset.g;showGrp();}});showGrp();}
function showGrp(){press('#grp button','g',grp);$$('[data-gr]').forEach(d=>d.hidden=d.dataset.gr!==grp);}
function setTime(d){hs.time=clamp(d,0,timeMax());refresh();}
const healState=()=>Object.assign({dims:NONE,sims:NONE,ex:0},presetById('sprain1').v,healingAt(hs.time,hs),{time:hs.time},hs.path==='persistent'&&hs.time>90?(hs.graded?{worst:4,stress:4,focus:5}:{worst:6,stress:5,focus:7}):{});
function toast(s){$$('.toast').forEach(t=>t.remove());const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.textContent=s;document.body.append(t);setTimeout(()=>t.remove(),2600);}

const FACTS=[['guard',(s,m)=>[guardLevel(s),['','','part','louder'][guardLevel(s)]]],['gate',(s,m)=>m.T<=0?[0,'']:m.T<1.5?[1,'part']:[2,'part']],['alarm',(s,m)=>m.alarm<3?[0,'']:m.alarm<6?[1,'part']:[2,'louder']],['touch',(s,m)=>m.w<=0?[0,'']:m.w<.15?[1,'part']:[2,'louder']],['brake',(s,m)=>m.b>.6?[0,'quieter']:m.b>=.38?[1,'']:[2,'louder']],['accel',(s,m)=>m.a<.05?[0,'']:m.a<.35?[1,'part']:[2,'louder']]];
const factOf=(k,s,m)=>{const [i,c]=FACTS.find(f=>f[0]===k)[1](s,m);return [pick(LV[k][i]),c];};
const factRow=(k,s,m)=>{const [v,c]=factOf(k,s,m);return `<div class="fact"><span>${tx('r.'+k)}</span><span class="pill ${c}">${v}</span></div>`;};
const setHTML=(el,h)=>{if(el._h!==h){el._h=h;el.innerHTML=h;}};

/* ---------- scenes ---------- */
const DIAL='<b></b><svg viewBox="0 0 120 66" aria-hidden="true"><path d="M14 60A46 46 0 0 1 58.5 14" fill="none" stroke="#5CB0FF" stroke-width="8" stroke-linecap="round"/><path d="M61.5 14A46 46 0 0 1 106 60" fill="none" stroke="#FF8150" stroke-width="8" stroke-linecap="round"/><g class="needle" style="transform-origin:60px 60px"><path d="M60 60V26" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="60" r="6" fill="#fff"/></g></svg><div class="ends"><span></span><span></span></div>';
$('#dial').innerHTML=$('#tdial').innerHTML=DIAL;
const needle=sel=>{const n=$(sel+' .needle');return d=>n.style.transform=`rotate(${(d.net*105).toFixed(1)}deg)`;};
const mEx=makeMeters($('#m-ex')),mHeal=makeMeters($('#m-heal')),mPlan=makeMeters($('#m-plan'),['pain']),mDoms=makeMeters($('#m-doms')),mTen=makeMeters($('#m-ten'),['pain']),mTour=makeMeters($('#m-tour'));
const S0=()=>state,tap=()=>figs[view].poke();
const figs={body:new Stage($('#s-body'),'body',S0,{onStep:needle('#dial'),onTap:tap}),tissue:new Stage($('#s-tissue'),'tissue',S0,{onTap:tap}),gate:new Stage($('#s-gate'),'gate',S0,{onTap:tap})};
const figT=new Stage($('#s-tendon'),'tendon',S0,{zoom:1.08});
const heroState={dims:NONE,sims:NONE,ex:0};applyPreset(heroState,'sprain1');const ts={dims:NONE,sims:NONE,ex:0};applyPreset(ts,'everyday');const TS=()=>ts;
const tfigs={body:new Stage($('#ts-body'),'body',TS,{only:1,onStep:needle('#tdial')}),tissue:new Stage($('#ts-tissue'),'tissue',TS,{only:1}),gate:new Stage($('#ts-gate'),'gate',TS,{only:1})};
const cmp=[{dims:NONE,sims:NONE},{dims:NONE,sims:NONE}];applyPreset(cmp[0],'sprain1');applyPreset(cmp[1],'midgame');
const cmpUI=[0,1].map(i=>{const h=$('#cmp-'+i);h.innerHTML=`<label class="csel"><span></span><select aria-label="Story ${i?'B':'A'}"></select></label><div class="fg"></div><div class="meters"></div><p class="cmp-story"></p><p class="muted small cmp-why"></p>`;h.querySelector('select').addEventListener('change',e=>{applyPreset(cmp[i],e.target.value);refresh();});return {h,m:makeMeters(h.querySelector('.meters')),s:new Stage(h.querySelector('.fg'),'body',()=>cmp[i],{compact:1})};});
const scenes=[...Object.values(figs),...Object.values(tfigs),...cmpUI.map(u=>u.s),new Stage($('#start-scene'),'body',()=>heroState,{compact:1}),new Stage($('#s-muscle'),'muscle',S0,{compact:1,zoom:1.1}),figT];
let view='body';
function setView(v){view=v;Object.keys(figs).forEach(k=>$('#s-'+k).hidden=k!==v);$('#dial').hidden=v!=='body';press('#views button','v',v);$('#live').dataset.v=v;closeInfo();}
$('#views').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b)setView(b.dataset.v);});
const NEXT={gate:'gate',sensor:'tissue',dog:'tissue'};
const hl=p=>Object.values(figs).forEach(f=>f.highlight(p));
function openInfo(p){const P=PARTS[p],I=$('#info'),nx=NEXT[p]&&NEXT[p]!==view?NEXT[p]:null;I.innerHTML=`<h3 id="info-t">${pick(P.t)}</h3><p>${pick(P.x)}</p>${M?`<p class="say"><b>In client words:</b> ${P.x[0]}</p>`:''}${nx?`<button type="button" class="btn sm" data-go="${nx}">Look closer</button>`:''}<button type="button" class="xbtn" aria-label="Close">×</button>`;I.hidden=false;I.dataset.p=p;hl(p);}
function closeInfo(){$('#info').hidden=true;hl(null);}
$('.stagebox').addEventListener('click',e=>{const l=e.target.closest('.lab');if(l)return $('#info').dataset.p===l.dataset.part&&!$('#info').hidden?closeInfo():openInfo(l.dataset.part);if(e.target.closest('.info .xbtn'))closeInfo();const g=e.target.closest('[data-go]');if(g)setView(g.dataset.go);});
$('#poke').addEventListener('click',()=>figs[view].poke());

/* ---------- explore panel ---------- */
let tab='guide',open=null;
function setTab(t){tab=t;['guide','if','fine'].forEach(k=>$('#p-'+k).hidden=k!==t);press('#ptabs button','p',t);}
$('#ptabs').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b)setTab(b.dataset.p);});
const stopLevel={tissue:s=>guardLevel(s),gate:(s,m)=>m.T<=0?0:m.T<1.5?1:2,brain:(s,m)=>m.b>.6?0:m.a>.05?2:1};
function renderStops(m){const w=SITES[siteOf(state)].word;setHTML($('#stops'),Object.entries(STOPS).map(([k,S],i)=>{const l=stopLevel[k](state,m),dog=k==='tissue'&&!M;
 const [pv,pc]=k==='tissue'?factOf('guard',state,m):k==='gate'?factOf('gate',state,m):[pick(S.s[l]),['quieter','','louder'][l]];let x=pick(S.l[l]);if(k==='gate'){if(m.alarm>=6)x+=pick(S.alarm);if(m.w>=.15)x+=pick(S.touch);}
 const P=PARTS[S.part],on=open===k;return `<div class="stop${on?' on':''}"><button type="button" data-stop="${k}" aria-expanded="${on}"><img src="img/icons/${dog?'dog':S.icon}.webp" alt="" width="56" height="56"><span class="st"><span class="sh"><b>${pick(S.n).replace('SITE',w)}</b><span class="pill ${pc}">${pv}</span></span><span class="sx">${x}</span></span></button>${on?`<div class="sd"><p>${pick(P.x)}</p>${M?`<p class="say"><b>In client words:</b> ${P.x[0]}</p>`:''}</div>`:''}</div>`;}).join(''));
 setHTML($('#facts'),M?`<div class="card facts">${FACTS.map(f=>factRow(f[0],state,m)).join('')}${state.ex?`<div class="fact"><span>${tx('r.ex')}</span><span class="pill quieter">Active</span></div>`:''}</div>`:'');
 const {lvl}=fireLevel(m);$('#facts').insertAdjacentHTML('beforeend','');setHTML($('#prot')||$('#facts').appendChild(Object.assign(document.createElement('div'),{id:'prot',className:'prot'})),`<span><small>${tx('prot.h')}</small><b>${pick(LV.fire[lvl][0])}</b></span><i class="pb" aria-hidden="true">${[0,1,2,3,4].map(i=>`<u class="${i<=lvl?'l'+i:''}"></u>`).join('')}</i><p>${pick(LV.fire[lvl][1])}</p>`);}
$('#stops').addEventListener('click',e=>{const b=e.target.closest('[data-stop]');if(!b)return;const k=b.dataset.stop;open=open===k?null:k;setView(open==='brain'||!open?'body':open);if(open)hl(STOPS[k].part==='dog'&&M?'sensor':STOPS[k].part);refresh();$(`[data-stop="${k}"]`).focus({preventScroll:true});});
function renderIfs(m){setHTML($('#ifs'),WHATIF.filter(w=>!w.show||w.show(base)).map(w=>`<button type="button" class="ifb" data-if="${w.id}" aria-pressed="${wi.has(w.id)}"><img src="img/icons/${w.icon}.webp" alt="" width="52" height="52"><span>${pick(w.n)}</span></button>`).join(''));
 const b=painModel(Object.assign({},state,base,{ex:0})),D=$('#delta');if(!wi.size){D.textContent='';return;}
 const a=fmt(b.P),c=fmt(m.P),same=fmt(base.damage)===fmt(state.damage);D.innerHTML=(a===c?`Pain stayed at <b>${c}</b>.`:`Pain went from <b>${a}</b> to <b>${c}</b>.`)+' '+(same?`The injury stayed at ${fmt(state.damage)}.`:`The injury went from ${fmt(base.damage)} to ${fmt(state.damage)}.`);}
$('#ifs').addEventListener('click',e=>{const b=e.target.closest('[data-if]');if(b){const id=b.dataset.if;setWhatIf(id);const n=$(`[data-if="${id}"]`);if(n)n.focus({preventScroll:true});}});
$('#reset').addEventListener('click',()=>story(baseId));
$('#useplan').addEventListener('change',e=>{usePlan=e.target.checked;refresh();});
/* story picker */
const SD=$('#stories');let sdSite='ankle';
function drawStories(){press('#region button','region',sdSite);$('#presets').innerHTML=PRESETS.filter(p=>(p.site||'ankle')===sdSite).map(p=>`<button type="button" class="sdi" data-p="${p.id}" aria-pressed="${p.id===baseId}"><b>${pick(STORY[p.id].n)}</b><small>${pick(STORY[p.id].s)}</small></button>`).join('');}
$('#storybtn').addEventListener('click',()=>{sdSite=siteOf(state);drawStories();SD.showModal();const c=$('#presets [aria-pressed=true]');if(c)c.scrollIntoView({block:'nearest'});const g=$('#region [aria-pressed=true]');if(g)g.parentNode.scrollLeft=g.offsetLeft-40;});
$('#region').addEventListener('click',e=>{const b=e.target.closest('[data-region]');if(b){sdSite=b.dataset.region;drawStories();$('#presets').scrollTop=0;}});
SD.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b){open=null;story(b.dataset.p);setView('body');setTab('guide');SD.close();$('#storybtn').focus({preventScroll:true});}else if(e.target===SD||e.target.closest('[data-close]'))SD.close();});

/* ---------- plan ---------- */
const CHEM_ON={down:[s=>s.ex>.05||s.sims.has('dial:3'),s=>s.ex>.05||s.sims.has('dial:3'),s=>['dial:6','s:people:0','s:people:1'].some(k=>s.sims.has(k)),(s,m)=>m.b>.55],up:[(s,m)=>m.th>.3,s=>s.stress>=6&&!s.sims.has('dial:1'),(s,m)=>m.b<.38,(s,m)=>s.inflam>=5||m.alarm>=5]};
const chip=id=>`<button type="button" class="chip ${LABELS[id].type}" data-chip="${id}" aria-pressed="false">${pick(LABELS[id].l)}</button>`;
let pstep=1;
function buildPlan(){[['1','dim'],['2','sim']].forEach(([n,t])=>{const own=store.custom.filter(x=>x.type===t);$('#ps-'+n).innerHTML=CATS.map(c=>`<div class="cat"><h4>${pick(CATN[c.id])}</h4><div class="chips">${c[t].map((_,i)=>chip(`${t[0]}:${c.id}:${i}`)).join('')}</div></div>`).join('')+(own.length?`<div class="cat"><h4>${M?'Added cues':'My own'}</h4><div class="chips">${own.map(x=>chip(x.id)).join('')}</div></div>`:'');});
 $('#dials').innerHTML=DIALTXT.map((d,i)=>`<button type="button" class="ifb" data-chip="dial:${i}" aria-pressed="false"><img src="img/icons/${DIALIC[i]}.webp" alt="" width="52" height="52"><span>${pick(d[0])}<small>${pick(d[1])}</small></span></button>`).join('');
 $('#lp-f').innerHTML=LOOPS.fear.map(x=>`<span>${pick(x)}</span>`).join('<i>→</i>')+'<i>↺ more pain</i>';$('#lp-c').innerHTML=LOOPS.cur.map(x=>`<span>${pick(x)}</span>`).join('<i>→</i>');
 $('#revisit').innerHTML=[1,2,3].map(i=>`<p><b>${tx('start.q'+i).replace(/^\d\. /,'')}</b><br>${tx('pl.a'+i)}</p>`).join('');showStep(pstep);}
function showStep(n){pstep=n;press('#psteps button','s',n);[1,2,3,4].forEach(i=>$('#ps-'+i).hidden=i!==n);$('#ps-t').textContent=tx('pl.t'+n);$('#ps-x').textContent=tx('pl.x'+n);$('#addown').hidden=n>2;$('#own').placeholder=tx('pl.own');$('#p-back').disabled=n===1;$('#p-next').hidden=n===4;}
$('#psteps').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b){showStep(+b.dataset.s);refresh();}});
const stepTo=n=>{showStep(n);refresh();$('#pmain').scrollIntoView({block:'start',behavior:reduceMotion?'auto':'smooth'});};
$('#p-next').addEventListener('click',()=>stepTo(pstep+1));$('#p-back').addEventListener('click',()=>stepTo(pstep-1));
document.addEventListener('click',e=>{const b=e.target.closest('[data-chip]');if(!b)return;const id=b.dataset.chip,S=LABELS[id].type==='dim'?plan.dims:plan.sims;S.has(id)?S.delete(id):S.add(id);save();refresh();});
$('#addown').addEventListener('submit',e=>{e.preventDefault();const v=$('#own').value.trim(),type=pstep===1?'dim':'sim';if(!v)return;const id='c:'+Date.now().toString(36);store.custom.push({id,label:v,type,cat:'own'});LABELS[id]={l:esc(v),type};(type==='dim'?plan.dims:plan.sims).add(id);$('#own').value='';save();buildPlan();refresh();});
['q2','q3','r1','r2'].forEach(k=>{const el=$('#'+k);el.value=store[k]||'';el.addEventListener('input',()=>{store[k]=el.value;save();});});
const names=S=>[...S].map(i=>pick(LABELS[i].l));
function summary(){const s=planState(),m=painModel(s),ls=S=>names(S).map(x=>'- '+unesc(x)).join('\n')||'- none chosen';
 return `${M?'DIMs and SIMs map':'My pain plan'} (PACE Health, Understanding Pain)\n\nDIMs (Danger In Me):\n${ls(plan.dims)}\n\nSIMs (Safety In Me):\n${ls(plan.sims)}\n\n${tx('pl.r1')} ${store.r1||'-'}\n${tx('pl.r2')} ${store.r2||'-'}\n\n${tx('start.q1').slice(3)} ${store.q1||'-'}\n${tx('start.q2').slice(3)} ${store.q2||'-'}\n${tx('start.q3').slice(3)} ${store.q3||'-'}\n\n${tx('r.brake')}: ${factOf('brake',s,m)[0]}. ${tx('r.accel')}: ${factOf('accel',s,m)[0]}.`;}
$('#copy').addEventListener('click',()=>{const t=summary(),F=$('#fallback'),bad=()=>{F.hidden=false;F.value=t;F.focus();F.select();toast('Select all and copy the text below');};try{navigator.clipboard.writeText(t).then(()=>{F.hidden=true;toast('Summary copied');},bad);}catch(e){bad();}});

/* ---------- healing ---------- */
let heal='injury';
function setHeal(m){heal=m;['injury','doms','tendon'].forEach(k=>$('#h-'+k).hidden=k!==m);press('#heal-mode button','hm',m);renderHeal();}
function renderHeal(){if($('#view-healing').hidden)return;if(heal==='injury')renderPeaks();else if(heal==='doms')renderDoms();else renderTendon();}
$('#heal-mode').addEventListener('click',e=>{const b=e.target.closest('[data-hm]');if(b)setHeal(b.dataset.hm);});
const segBind=(id,k,fn)=>$(id).addEventListener('click',e=>{const b=e.target.closest(`[data-${k}]`);if(b)fn(b.dataset[k]);});
segBind('#tissue','tissue',v=>{const f=hs.time/timeMax();hs.tissue=v;setTime(f*timeMax());});segBind('#path','path',v=>{hs.path=v;setTime(hs.time);});
$('#graded').addEventListener('change',e=>{hs.graded=e.target.checked;if(hs.graded)hs.path='persistent';setTime(hs.time);});$('#h-time').addEventListener('input',e=>setTime(+e.target.value/1000*timeMax()));
function renderDoms(){const t=domsT,st=domsStage(t),i=DOMS_STAGES.indexOf(st),n=domsInputs(t),g=guardLevel({inflam:n.inflam,damage:n.damage}),D=DOMSTXT[i];$('#d-time').value=t;$('#d-out').textContent=t<24?`${t} h`:`${t} h (day ${Math.floor(t/24)})`;mDoms.set(DOMS.dmg(t),DOMS.sore(t));const p=$('#d-guard');p.textContent=pick(LV.guard[g]);p.className='pill '+['','','part','louder'][g];
 $('#d-t').textContent=`${st.when}: ${pick(D[0])}`;$('#d-x').textContent=pick(D[1]);setHTML($('#d-stages'),DOMS_STAGES.map((s,k)=>`<button type="button" class="stg" data-s="${k}" aria-pressed="${k===i}"><span>${s.when}</span><strong>${pick(DOMSTXT[k][0])}</strong></button>`).join(''));renderDomsChart();}
$('#d-stages').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b){const i=+b.dataset.s,s=DOMS_STAGES[i];domsT=i===2?48:Math.round((s.a+s.b)/2);renderDoms();$(`#d-stages [data-s="${i}"]`).focus({preventScroll:true});}});
$('#d-time').addEventListener('input',e=>{domsT=+e.target.value;renderDoms();});
$('#h-body').addEventListener('click',()=>{const h=healState();story('sprain1');Object.assign(state,vals(h));edited();healAt=fmtTime(hs.time)+(hs.path==='persistent'?(M?' of persistent pain':', persistent pain'):' after an injury');go('explore');setView('body');});
$('#d-body').addEventListener('click',()=>{story('doms');Object.assign(state,domsInputs(domsT));state.time=domsT/24;edited();domsAt=domsT;go('explore');setView('tissue');});
/* tendon close-up */
const ECO=['tcell','tfib','tbund','twater','tsheath','tves','tnerve','tnew','tenz'],ECOIMG={tcell:'cell',tfib:'fibre',tbund:'bundle',twater:'water',tsheath:'sheath',tves:'vessel',tnerve:'nerve',tnew:'newcol',tenz:'enzyme'};
let tenPart=null,tenRun=0;
function tenInfo(p){tenPart=tenPart===p?null:p;const I=$('#t-info');I.hidden=!tenPart;figT.highlight(tenPart);if(tenPart){const P=PARTS[tenPart];I.innerHTML=`<h3>${pick(P.t)}</h3><p>${pick(P.x)}</p>${M?`<p class="say"><b>In client words:</b> ${P.x[0]}</p>`:''}<button type="button" class="xbtn" aria-label="Close">×</button>`;}}
$('.tenbox').addEventListener('click',e=>{const l=e.target.closest('.lab');if(l)tenInfo(l.dataset.part);else if(e.target.closest('.xbtn'))tenInfo(tenPart);});
function renderEco(){setHTML($('#t-eco'),ECO.map(k=>`<div class="ecoi"><img src="img/sprites/ten_${ECOIMG[k]}.webp" alt="" width="64" height="64" loading="lazy"><div><strong>${pick(PARTS[k].t)}</strong><p>${pick(PARTS[k].x)}</p></div></div>`).join(''));}
function tenStop(){clearInterval(tenRun);tenRun=0;$('#t-play').textContent=tx('tn.play');}
$('#t-play').addEventListener('click',()=>{if(tenRun)return tenStop();if(tenPart)tenInfo(tenPart);tenT=0;let hold=22;renderTendon();$('#t-play').textContent='Stop';
 tenRun=setInterval(()=>{if($('#h-tendon').hidden||$('#view-healing').hidden)return tenStop();if(hold-->0)return;if(tenT>=120)return tenStop();tenT++;if(tenAgain&&tenT===tenAgain)hold=22;renderTendon();},150);});
function renderTendon(){const t=tenT;renderEco();if(tenPart){const p=tenPart;tenPart=null;tenInfo(p);}{const z=tenLife(t),p=$('#t-pill');p.hidden=!z.loading;p.textContent=tenAgain&&t>=tenAgain?'Loading: session 2':'Loading: session 1';}$('#t-time').value=t;$('#t-out').textContent=t<24?`${t} h`:`${t} h (day ${Math.floor(t/24)+1})`;press('#t-dose button','dose',tenDose);press('#t-again button','again',tenAgain);mTen.set(0,tenPain(t));
 const net=tenS(t)-tenB(t),cum=tenCum(t),pl=(s,x,c)=>{const e=$(s);e.textContent=x;e.className='pill '+c;};pl('#t-now',t===0?'Resting':net<0?'Breaking down':'Building',net<0?'louder':'quieter');pl('#t-bal',cum<0?'Behind':'Caught up',cum<0?'part':'quieter');
 const ph=TENTXT[TEN_PHASES.indexOf(tenPhase(t))];$('#t-t').textContent=pick(ph[0]);$('#t-x').textContent=pick(ph[1]);
 const k=tenChecks(),r=(i,h,x)=>`<div class="pmm"><span class="tl tl-${k.c[i]}"></span><span><strong>${h}:</strong> ${x}</span></div>`,V={g:'<strong>Keep going.</strong> This dose suits the tendon right now. Repeat it, then progress slowly.',a:'<strong>Modify.</strong> Keep loading, and hold the dose steady before progressing.',r:'<strong>Ease off.</strong> The next-morning check says the dose was too much. Lower the load next session, then build again.'}[k.verdict];
 $('#t-pmm').innerHTML=r(0,'During',`peaks at ${fmt(k.during)}/10 ${k.during<=5?'(below 5, fine)':'(above 5)'}`)+r(1,'After',`up to ${fmt(k.after)}/10 ${k.after<=5?'(fine if settled by morning)':'(too high)'}`)+r(2,'Next morning',`${fmt(k.morning)}/10, usual is ${TEN_BASE}/10 ${k.dm<=1?'(settled)':k.dm<=2?'(a little worse)':'(worse than usual)'}`)+`<p class="verd v-${k.verdict}">${V}</p>`;
 $('#t-catch').textContent=!tenAgain?'One session. Choose when the next heavy or springy session happens to see whether building has caught up.':tenCum(tenAgain,true)>=0?`Loading again at ${tenAgain} h: building has repaid the breakdown, so the next session starts ahead.`:`Loading again at ${tenAgain} h: the tendon is still behind, so breakdown from the next session stacks on top${tenDose==='much'?' and next-morning pain stacks too':''}.`;renderTenChart();}
segBind('#t-dose','dose',v=>{tenDose=v;renderTendon();});segBind('#t-again','again',v=>{tenAgain=+v;renderTendon();});$('#t-time').addEventListener('input',e=>{tenStop();tenT=+e.target.value;renderTendon();});

/* ---------- refresh everything that depends on state ---------- */
function refresh(){const has=plan.dims.size+plan.sims.size;if(!has)usePlan=false;state.dims=usePlan?plan.dims:NONE;state.sims=usePlan?plan.sims:NONE;
 const m=painModel(state),site=siteOf(state),Y=STORY[baseId],changed=!state.presetId,W=SITES[site].Word;
 $('[data-v="tissue"]').textContent=W;$('#st-a').textContent=(M?'Scenario':'Story')+' · '+W+(changed&&!from3d&&domsAt==null&&!healAt?' · '+tx('x.edited'):'');
 $('#st-n').textContent=from3d?(M?`Parameters from the 3D ${from3d}`:`Your settings from the 3D ${from3d}`):domsAt!=null?`${M?'DOMS':'Muscle soreness'}, ${domsAt} h`:healAt?healAt:pick(Y.n);
 $('#st-s').textContent=from3d?(M?'Adjust any parameter to see its effect.':'Change anything below to see how it affects the pain.'):domsAt!=null?pick(DOMSTXT[DOMS_STAGES.indexOf(domsStage(domsAt))][1]):healAt?(M?'Carried over from the healing timeline.':'This is the point you chose on the healing timeline.'):pick(Y.s);
 mEx.set(state.damage,m.P);$('#live').innerHTML=`<span>${M?'Injury':'Injury'} <b>${fmt(state.damage)}</b></span><span>Pain <b>${fmt(m.P)}</b></span>`;const v=verdict(state,m);$('#verd').textContent=pick(VERD[v]);$('#verd').dataset.v=v;
 const w=!changed&&!usePlan&&domsAt==null?pick(Y.k):explain(state,m);if($('#why').textContent!==w)$('#why').textContent=w;
 renderStops(m);renderIfs(m);$('#reset').hidden=!changed&&!usePlan;$('#planrow').hidden=!has;$('#useplan').checked=usePlan;
 GROUPS.forEach(([,,ks])=>ks.forEach(k=>{const i=$('#c-'+k),q=k==='time'?Math.round(state.time/LMAX*1000):state[k];if(+i.value!==q)i.value=q;$('#o-'+k).textContent=k==='time'?fmtTime(state.time):fmt(state[k]);}));
 $('#h-time').value=Math.round(hs.time/timeMax()*1000);$('#h-out').textContent=fmtTime(hs.time);$('#h-phase').textContent=phaseAt(hs.time);press('#tissue button','tissue',hs.tissue);press('#path button','path',hs.path);$('#graded').checked=hs.graded;{const h=healState();mHeal.set(h.damage,painModel(h).P);}
 {const l=$('#st-l'),q=baseId==='doms'?['#doms',['Why soreness peaks at 48 hours','DOMS time course']]:baseId==='tendon'?['#tendon',['The 24-hour check for tendons','Tendon load response']]:SITE_PAGE[site]?[LIVE+SITE_PAGE[site]+'?from=app'+(site==='hip'||site==='sij'?'#'+site:site==='lumbar'?(baseId==='backleg'?'#disc':'#back'):''),[`Look inside this ${SITES[site].word} in 3D`,`Explore ${SITES[site].word} anatomy in 3D`]]:null;l.hidden=!q;if(q){l.href=q[0];l.textContent=pick(q[1])+' →';if(LIVE&&q[0][0]!=='#'){l.target='_blank';l.rel='noopener';}else l.removeAttribute('target');}}
 /* plan */
 $$('[data-chip]').forEach(b=>b.setAttribute('aria-pressed',plan.dims.has(b.dataset.chip)||plan.sims.has(b.dataset.chip)));
 {const p=planState(),q=painModel(p),b=painModel(planBase());mPlan.set(0,q.P);$('#p-scn').textContent=pick(Y.n);$('#p-x').textContent=!has?(M?'Select cues to see their modelled effect.':'Tap a few choices and watch this change.'):Math.abs(q.P-b.P)<.05?`Your choices leave it at ${fmt(q.P)}.`:`Without your choices it would be ${fmt(b.P)}.`;
  setHTML($('#p-facts'),factRow('brake',p,q)+factRow('accel',p,q));
  setHTML($('#recap'),[['pl.s1',plan.dims],['pl.s2',plan.sims]].map(([k,S])=>`<div><b>${tx(k)}</b>${S.size?`<ul>${names(S).map(x=>`<li>${x}</li>`).join('')}</ul>`:'<p class="muted small">Nothing chosen yet</p>'}</div>`).join(''));
  ['down','up'].forEach(k=>setHTML($('#ch-'+k),CHEMTXT[k].map((c,i)=>{const on=CHEM_ON[k][i](p,q);return `<li class="${on?'on':''}"><strong>${pick(c[0])}</strong>${on?'<em>Active now</em>':''}<br><span class="muted">${pick(c[1])}</span></li>`;}).join('')));}
 /* compare */
 {const R=cmpUI.map((u,i)=>{const s=cmp[i],q=painModel(s),y=STORY[s.presetId];u.h.querySelector('select').value=s.presetId;u.h.querySelector('.csel span').textContent=pick(y.n);u.h.querySelector('.cmp-story').textContent=pick(y.s);u.h.querySelector('.cmp-why').textContent=pick(y.k);u.m.set(s.damage,q.P);return [s.damage,q.P,pick(y.n)];}),dd=Math.abs(R[0][0]-R[1][0]),dp=Math.abs(R[0][1]-R[1][1]),hi=R[0][1]>=R[1][1]?0:1;
  $('#cmpv').textContent=(dd<.5?'The injury is the same in both. ':dd<=1.5?'The injuries are about the same size. ':`The injuries differ by ${fmt(dd)} points. `)+(dp<.5?'So is the pain.':`Pain is ${fmt(dp)} points higher in “${R[hi][2]}”.`).replace('So is the pain.',dd<=1.5?'So is the pain.':'The pain is about the same.')+(dp>=1.5&&dd<=1.5?(M?' The difference comes from modulation and sensitisation.':' The difference comes from how safe or threatened each person feels, and how sensitive their system is.'):'');}
 renderHeal();try{localStorage.setItem(SKEY,JSON.stringify(Object.fromEntries(SK.map(k=>[k,state[k]??null]))));}catch(e){}}

/* ---------- language mode ---------- */
function setMode(n){M=n;document.documentElement.dataset.mode=n?'clinician':'client';press('#mode button','m',n);$$('[data-t]').forEach(e=>{const v=tx(e.dataset.t);if(v!==undefined)e.textContent=v;else console.error('missing copy',e.dataset.t);});
 $$('.dial').forEach(d=>{d.querySelector('b').textContent=tx('dial.h');const s=d.querySelectorAll('.ends span');s[0].textContent=tx('dial.q');s[1].textContent=tx('dial.l');});
 $('#start-tour').textContent=tx(store.toured?'h.again':'h.tour');meters.forEach(o=>o.build());buildControls();buildPlan();$('#red').innerHTML=RED.map(r=>`<li>${pick(r)}</li>`).join('');$('#d-notes').innerHTML=DNOTES.map(r=>`<li>${pick(r)}</li>`).join('');$('#t-notes').innerHTML=TNOTES.map(r=>`<li>${pick(r)}</li>`).join('');$('#d-warn').innerHTML=pick(DWARN);
 $$('.cmp select').forEach(s=>s.innerHTML=PRESETS.map(p=>`<option value="${p.id}">${pick(STORY[p.id].n)}</option>`).join(''));$('#deep').open=!!n;if(!$('#info').hidden)openInfo($('#info').dataset.p);scenes.forEach(s=>s.relabel());save();refresh();}
$('#mode').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b)setMode(+b.dataset.m);});

/* ---------- guided tour ---------- */
let tour=-1,did=false,mix=new Set(),lastFocus=null;
const tset=(id,extra)=>{applyPreset(ts,id);ts.ex=0;if(extra)Object.assign(ts,extra);tourMeters();};
function tourMeters(){const m=painModel(ts);mTour.set(ts.damage,m.P);}
function showTour(i){if(tour<0){lastFocus=document.activeElement;$('main').inert=$('.top').inert=$('.tabbar').inert=true;document.documentElement.style.overflow='hidden';}
 tour=i;did=false;mix.clear();const s=TOURX[i],T=$('#tour');T.hidden=false;tset(s.set);['body','tissue','gate'].forEach(k=>$('#ts-'+k).hidden=k!==s.v);Object.values(tfigs).forEach(f=>f.highlight(s.h||null));$('#tdial').hidden=!s.dial;$('#m-tour').hidden=!s.m;
 $('#tour-p').innerHTML=TOURX.map((_,k)=>`<i class="${k<i?'d':k===i?'n':''}"></i>`).join('');$('#tour-n').textContent=`Step ${i+1} of ${TOURX.length}`;$('#tour-t').textContent=pick(s.t);$('#tour-x').textContent=s.x?pick(s.x):'';$('#tour-r').textContent='';
 const D=$('#tour-do');D.innerHTML=s.ask?`<p class="tr-q">${pick(s.ask.q)}</p><div class="tr-o">${s.ask.o.map(o=>`<button type="button" class="opt" data-o="${o[0]}" aria-pressed="false">${pick(o[1])}</button>`).join('')}</div>`
  :s.act?`<button type="button" class="btn big act" data-act>${pick(s.act.b)}</button>`:s.mix?`<div class="ifs">${s.mix.map((x,k)=>`<button type="button" class="ifb" data-mix="${k}" aria-pressed="false"><img src="img/icons/${x[0]}.webp" alt="" width="48" height="48"><span>${pick(x[1])}</span></button>`).join('')}</div>`
  :s.li?`<ol class="tr-l">${s.li.map(l=>`<li>${pick(l)}</li>`).join('')}</ol>${store.q1?`<p class="tr-a">${M?'Your first answer':'At the start you said'}: “${pick(TOURX[0].ask.o.find(o=>o[0]===store.q1)?.[1]||[store.q1,store.q1])}”. ${tx('h.rec')}</p>`:''}<div class="acts"><button type="button" class="btn act" data-end="explore">${tx('h.ex')}</button><button type="button" class="btn" data-end="my-plan">${tx('h.c4')}</button></div>`:'';
 $('#tour-b').style.visibility=i?'visible':'hidden';$('#tour-f').textContent=s.end?'Finish':'Next';$('#tour-f').classList.toggle('lime',!(s.act||s.ask||s.mix));$('#tour-txt').scrollTop=0;$('#tour-t').focus({preventScroll:true});if(s.end){store.toured=1;$('#start-tour').textContent=tx('h.again');save();}}
function done(t){did=true;$('#tour-r').textContent=t;$('#tour-f').classList.add('lime');requestAnimationFrame(()=>$('#tour-r').scrollIntoView({block:'nearest',behavior:reduceMotion?'auto':'smooth'}));}
$('#tour-do').addEventListener('click',e=>{const s=TOURX[tour],o=e.target.closest('[data-o]'),a=e.target.closest('[data-act]'),x=e.target.closest('[data-mix]'),n=e.target.closest('[data-end]');
 if(o){press('#tour-do .opt','o',o.dataset.o);if(s.ask.store){store['q'+s.ask.store]=o.dataset.o;save();done(pick(s.ask.r));}else{$$('#tour-do .opt').forEach(b=>b.classList.toggle('ok',b.dataset.o===s.ask.ok));tset(s.ask.to);done(pick(o.dataset.o===s.ask.ok?s.ask.y:s.ask.n)+pick(s.ask.r));}}
 if(a){if(s.act.poke)tfigs[s.v].poke();if(s.act.to){tset(s.act.to);a.hidden=true;}done(pick(s.act.r));}
 if(x){const k=+x.dataset.mix;mix.has(k)?mix.delete(k):mix.add(k);x.setAttribute('aria-pressed',mix.has(k));tset(s.set,Object.assign({},...[...mix].map(q=>s.mix[q][2]())));if(mix.size)done(pick(s.r));else $('#tour-r').textContent='';}
 if(n){const v=n.dataset.end;endTour();go(v);}});
function endTour(){tour=-1;$('#tour').hidden=true;$('main').inert=$('.top').inert=$('.tabbar').inert=false;document.documentElement.style.overflow='';if(lastFocus)lastFocus.focus({preventScroll:true});}
$('#start-tour').addEventListener('click',()=>showTour(0));$('#tour-f').addEventListener('click',()=>tour>=TOURX.length-1?endTour():showTour(tour+1));$('#tour-b').addEventListener('click',()=>tour>0&&showTour(tour-1));$('#tour-c').addEventListener('click',endTour);
addEventListener('keydown',e=>{if(tour>=0){if(e.key==='Escape')endTour();else if(e.key==='ArrowRight')$('#tour-f').click();else if(e.key==='ArrowLeft')$('#tour-b').click();else if(e.key==='Tab'){const f=$$('#tour button').filter(b=>b.offsetParent&&!b.disabled),a=document.activeElement;if(e.shiftKey&&(a===f[0]||a===$('#tour-t'))){e.preventDefault();f[f.length-1].focus();}else if(!e.shiftKey&&a===f[f.length-1]){e.preventDefault();f[0].focus();}}}else if(e.key==='Escape')closeInfo();});

/* ---------- routing and loop ---------- */
const VIEWS=['start','explore','compare','healing','my-plan'];
function route(){let v=location.hash.slice(1);if(v==='doms'||v==='tendon'){setHeal(v);v='healing';}if(!VIEWS.includes(v))v='start';const was=VIEWS.find(n=>!$('#view-'+n).hidden);VIEWS.forEach(n=>$('#view-'+n).hidden=n!==v);$$('.nav a,.tabbar a').forEach(a=>a.getAttribute('href')==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));if(was!==v)scrollTo(0,0);refresh();}
function go(v){if(location.hash!=='#'+v)location.hash=v;route();}
addEventListener('hashchange',route);
applyPreset(state,'sprain1');base=vals(state);
{const q=new URLSearchParams(location.search),pid=q.get('preset');if(q.get('restore')){try{const o=JSON.parse(localStorage.getItem(SKEY)||'null');if(o){const s=siteOf(o);baseId=presetById(o.presetId)?o.presetId:SITE_DEFAULT[s];applyPreset(state,baseId);if(!presetById(o.presetId)){VK.forEach(k=>{if(o[k]!=null)state[k]=o[k];});state.presetId=null;from3d=s;}base=vals(state);usePlan=q.get('plan')!=='0'&&plan.dims.size+plan.sims.size>0;}}catch(e){}}else if(presetById(pid)){baseId=pid;applyPreset(state,pid);base=vals(state);}}
setMode(M);setView('body');setTab('guide');setHeal('injury');route();if(document.fonts)document.fonts.ready.then(()=>scenes.forEach(s=>s.relabel()));
new ResizeObserver(()=>document.documentElement.style.setProperty('--hh',$('.top').offsetHeight+'px')).observe($('.top'));
let last=performance.now();
(function frame(now){const dt=clamp((now-last)/1000,0,.05);last=now;for(const s of scenes)if(s.visible()&&(tour<0||s.o.only))s.step(dt);stepMeters(dt);requestAnimationFrame(frame);})(last);
