'use strict';
/* Pain model, healing curves and charts, carried over unchanged from the live app. */
const CONFIG={sensorScale:0.4,loadWeight:0.8,inflamGain:0.06,alarmGain:0.15,gate:1,
  brakeBase:0.43,brakeSafe:0.74,brakeThreat:0.03,brakeAlarm:0.01,brakeExercise:0.2,accelThreat:0.6,
  gateBrake:1.25,gateAccel:0.3,dialAccel:0.64,dialBrake:1.14,
  touchAlarm:0.72,touchAccel:0.21,touchBase:0.5,touchScale:0.6,
  predictionGain:5.5,predictionStart:0.4,exerciseAlarm:0.46,
  threat:{worst:0.07,stress:0.05,focus:0.04,understanding:0.06,chip:0.08}};
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function setSize(x){return x?(x.size!==undefined?x.size:x.length):0;}
function threatScore(s){const t=CONFIG.threat;
  const raw=t.worst*(s.worst-3)+t.stress*(s.stress-3)+t.focus*(s.focus-5)-t.understanding*(s.understanding-5)+t.chip*(setSize(s.dims)-setSize(s.sims));
  return clamp(raw,-1,1);}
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
  return {N,M,w,S,NS,G,T,th,a,b,D,pred,alarm,P:Math.min(10,T*D+pred)};}
function guardLevel(s){const g=0.7*s.inflam+0.3*s.damage;return g<2?0:g<4?1:g<6.5?2:3;}
const PRESETS=[
  {id:'everyday',v:{damage:0,load:2,touch:2,inflam:0,alarm:1,worst:3,stress:3,focus:5,understanding:5}},
  {id:'doms',t:3.4,v:{damage:1,load:6,touch:3,inflam:6,alarm:2,worst:4,stress:4,focus:5,understanding:5}},
  {id:'sprain1',t:8.1,v:{damage:7,load:4,touch:2,inflam:8,alarm:3,worst:3,stress:3,focus:5,understanding:5}},
  {id:'sprainworst',t:10,v:{damage:7,load:4,touch:2,inflam:8,alarm:3,worst:10,stress:7,focus:8,understanding:5}},
  {id:'sprain3',t:3.2,v:{damage:3,load:5,touch:2,inflam:2,alarm:2,worst:3,stress:3,focus:5,understanding:5}},
  {id:'midgame',t:1.5,v:{damage:6,load:6,touch:4,inflam:3,alarm:1,worst:0,stress:0,focus:0,understanding:9}},
  {id:'tendon',t:4.4,v:{damage:1,load:6,touch:3,inflam:4,alarm:4,worst:6,stress:4,focus:6,understanding:5}},
  {id:'persistent',t:7.0,v:{damage:1,load:4,touch:3,inflam:1,alarm:7,worst:8,stress:7,focus:8,understanding:4}},
  {id:'touch',t:4.7,v:{damage:0,load:1,touch:6,inflam:1,alarm:9,worst:7,stress:7,focus:8,understanding:4}},
  {id:'kneeoa',site:'knee',t:2.2,v:{damage:2,load:4,touch:2,inflam:2,alarm:3,worst:3,stress:3,focus:4,understanding:6}},
  {id:'kneebone',site:'knee',t:5.5,v:{damage:2,load:3,touch:2,inflam:2,alarm:5,worst:8,stress:6,focus:8,understanding:3}},
  {id:'kneeflare',site:'knee',t:5.6,v:{damage:2,load:6,touch:3,inflam:6,alarm:4,worst:5,stress:4,focus:6,understanding:6}},
  {id:'kneestrong',site:'knee',t:1.1,v:{damage:2,load:5,touch:2,inflam:1,alarm:2,worst:1,stress:2,focus:3,understanding:9}},
  {id:'shoulderache',site:'shoulder',t:2.3,v:{damage:1,load:4,touch:2,inflam:2,alarm:4,worst:4,stress:4,focus:5,understanding:5}},
  {id:'shouldertear',site:'shoulder',t:5.0,v:{damage:1,load:3,touch:2,inflam:2,alarm:6,worst:8,stress:6,focus:8,understanding:3}},
  {id:'frozen',site:'shoulder',t:4.6,v:{damage:2,load:3,touch:4,inflam:5,alarm:6,worst:6,stress:6,focus:7,understanding:5}},
  {id:'shoulderstrong',site:'shoulder',t:0.8,v:{damage:1,load:5,touch:2,inflam:1,alarm:2,worst:1,stress:2,focus:3,understanding:9}},
  {id:'hipache',site:'hip',t:2.2,v:{damage:2,load:4,touch:2,inflam:2,alarm:3,worst:3,stress:3,focus:4,understanding:6}},
  {id:'hipscan',site:'hip',t:5.5,v:{damage:2,load:3,touch:2,inflam:2,alarm:5,worst:8,stress:6,focus:8,understanding:3}},
  {id:'hipside',site:'hip',t:3.6,v:{damage:1,load:5,touch:4,inflam:2,alarm:5,worst:5,stress:5,focus:6,understanding:5}},
  {id:'hipstrong',site:'hip',t:1.1,v:{damage:2,load:5,touch:2,inflam:1,alarm:2,worst:1,stress:2,focus:3,understanding:9}},
  {id:'sijache',site:'sij',t:2.3,v:{damage:1,load:4,touch:2,inflam:2,alarm:4,worst:4,stress:4,focus:5,understanding:5}},
  {id:'sijout',site:'sij',t:5.0,v:{damage:1,load:3,touch:2,inflam:2,alarm:6,worst:8,stress:6,focus:8,understanding:3}},
  {id:'pgp',site:'sij',t:3.9,v:{damage:1,load:5,touch:3,inflam:3,alarm:5,worst:5,stress:6,focus:6,understanding:5}},
  {id:'sijstrong',site:'sij',t:0.8,v:{damage:1,load:5,touch:2,inflam:1,alarm:2,worst:1,stress:2,focus:3,understanding:9}},
  {id:'backache',site:'lumbar',t:2.2,v:{damage:2,load:4,touch:2,inflam:2,alarm:3,worst:3,stress:3,focus:4,understanding:6}},
  {id:'backscan',site:'lumbar',t:5.5,v:{damage:2,load:3,touch:2,inflam:2,alarm:5,worst:8,stress:6,focus:8,understanding:3}},
  {id:'backlock',site:'lumbar',t:5.7,v:{damage:2,load:5,touch:3,inflam:6,alarm:5,worst:5,stress:5,focus:6,understanding:5}},
  {id:'backbend',site:'lumbar',t:4.0,v:{damage:1,load:3,touch:2,inflam:1,alarm:7,worst:7,stress:5,focus:7,understanding:4}},
  {id:'backleg',site:'lumbar',t:6.7,v:{damage:4,load:4,touch:3,inflam:5,alarm:5,worst:5,stress:5,focus:6,understanding:5}},
  {id:'backstrong',site:'lumbar',t:1.1,v:{damage:2,load:5,touch:2,inflam:1,alarm:2,worst:1,stress:2,focus:3,understanding:9}},
  {id:'fear',t:2.8,v:{damage:0,load:1,touch:6,inflam:0,alarm:1,worst:10,stress:8,focus:9,understanding:5}}
];
const PRESET_DAYS={backache:400,backscan:400,backlock:3,backbend:400,backleg:21,backstrong:480,hipache:400,hipscan:400,hipside:120,hipstrong:480,sijache:120,sijout:120,pgp:60,sijstrong:200,kneeoa:400,kneebone:400,kneeflare:400,kneestrong:480,shoulderache:120,shouldertear:120,frozen:150,shoulderstrong:200,doms:2,sprain1:0.5,sprainworst:0.5,sprain3:21,midgame:0.05,tendon:3,persistent:200,touch:300};
PRESETS.forEach(p=>{if(PRESET_DAYS[p.id]!=null)p.v.time=PRESET_DAYS[p.id];});

const presetById=id=>PRESETS.find(p=>p.id===id);
const SITES={ankle:{word:'ankle',Word:'Ankle'},knee:{word:'knee',Word:'Knee'},shoulder:{word:'shoulder',Word:'Shoulder'},hip:{word:'hip',Word:'Hip'},sij:{word:'pelvis',Word:'Pelvis'},lumbar:{word:'low back',Word:'Low back'}};
const SITE_DEFAULT={ankle:'sprain1',knee:'kneeoa',shoulder:'shoulderache',hip:'hipache',sij:'sijache',lumbar:'backache'};
const siteOf=s=>(s&&SITES[s.site])?s.site:'ankle';
const TISSUES={muscle:{label:'Muscle',days:32},bone:{label:'Bone',days:49},connective:{label:'Ligament, tendon, disc',days:456}};
const smooth=(e0,e1,x)=>{const t=clamp((x-e0)/(e1-e0),0,1);return t*t*(3-2*t);};
/* ---------- Healing ---------- */
function healingAt(t,st=hs){const Td=TISSUES[st.tissue].days,u=t/Td;
  const damage=7*Math.pow(Math.max(0,1-u),1.4);
  const inflam=8*Math.exp(-t/4)+(st.path==='persistent'?0.5:0);
  let alarm;
  if(st.path==='normal')alarm=1+2.5*Math.exp(-t/(0.3*Td));
  else alarm=3+4*smooth(0,0.8,u)-(st.graded?3.5*smooth(0.7,1.4,u):0);
  const r=v=>Math.round(clamp(v,0,10)*2)/2;
  return {damage:r(damage),inflam:r(inflam),alarm:r(alarm)};}
function tolAt(u){return u<0?80:45+35*smooth(0,1,u);}
function thrAt(u,st=hs){if(u<0)return 72;
  if(st.path==='normal')return 22+52*smooth(0.1,1.1,u);
  let v=22+16*smooth(0.05,1.2,u);
  if(st.graded)v+=26*Math.floor(smooth(0.6,1.4,u)*5)/5;
  return v;}
function phaseAt(t,st=hs){const Td=TISSUES[st.tissue].days;
  if(t<5)return 'Inflammation phase: immune cells clean up debris';
  if(t<21)return 'Proliferation phase: collagen laid down, new blood vessels form';
  if(t<Td)return 'Remodelling phase: collagen fibres cross-link and realign';
  return 'Tissue has healed';}
function fmtTime(d){d=Math.round(d);if(d<14)return d===1?'Day 1':`Day ${d}`;if(d<120)return `Week ${Math.round(d/7)}`;return `Month ${Math.round(d/30.4)}`;}
const timeMax=()=>TISSUES[hs.tissue].days*1.4;
function fireLevel(m){const sc=clamp(0.5*m.P/10+0.3*(m.th+1)/2+0.2*m.alarm/10,0,1);return {sc,lvl:sc<0.25?0:sc<0.45?1:sc<0.65?2:sc<0.82?3:4};}
function immuneMix(days){const d=Math.max(0,days==null?1:days);
  return {neut:Math.exp(-d/1.5),mast:0.35*Math.exp(-d/2)+0.08,mac:(d/2.5)*Math.exp(1-d/2.5)+0.1,t:0.6*(d/6)*Math.exp(1-d/6)+0.05};}
function immuneOrder(n,days){const w=immuneMix(days),keys=Object.keys(w),sum=keys.reduce((a,k)=>a+w[k],0);
  const exact=keys.map(k=>({k,v:n*w[k]/sum})),cnt={};let used=0;exact.forEach(e=>{cnt[e.k]=Math.floor(e.v);used+=cnt[e.k];});
  exact.sort((a,b)=>(b.v%1)-(a.v%1)).slice(0,n-used).forEach(e=>cnt[e.k]++);
  const order=[];const ks=keys.slice().sort((a,b)=>cnt[b]-cnt[a]);while(order.length<n){for(const k of ks){if(cnt[k]>0&&order.length<n){order.push(k);cnt[k]--;}}}return order;}
/* ---------- Twin Peaks chart ---------- */
function renderPeaks(){const svg=$('#peaks');const W=680,H=380,L=46,R=118,T=34,B=56,pw=W-L-R,ph=H-T-B;
  const Td=TISSUES[hs.tissue].days,u0=-0.2,u1=1.4;
  const X=u=>L+(u-u0)/(u1-u0)*pw, Y=v=>T+ph-(v/100)*ph, Xd=d=>X(d/Td);
  const us=[];for(let i=0;i<=240;i++)us.push(u0+(u1-u0)*i/240);us.push(-1e-6);us.sort((a,b)=>a-b);
  const tol=us.map(u=>[X(u),Y(tolAt(u))]),thr=us.map(u=>[X(u),Y(thrAt(u))]);
  const line=pts=>'M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L');
  const zone=line(tol)+'L'+thr.slice().reverse().map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z';
  const bands=[[0,5],[5,21],[21,Td*u1]].map(([a,b],i)=>{const x0=Math.max(Xd(a),X(0)),x1=Math.min(Xd(b),X(u1));if(x1<=x0)return '';
    const name=['Inflammation','Proliferation','Remodelling'][i];const w=x1-x0;
    return `<rect class="peaks-band-${i}" x="${x0.toFixed(1)}" y="${T}" width="${w.toFixed(1)}" height="${ph}"/>${w>78?`<text class="svg-small" x="${(x0+4).toFixed(1)}" y="${T+14}">${name}</text>`:''}`;}).join('');
  const monthly=hs.tissue==='connective',unit=monthly?30.4:7,stepU=monthly?3:1;const ticks=[];
  for(let k=0;k*unit<=Td*u1+0.1;k+=stepU)ticks.push(k);
  const tickSvg=ticks.map(k=>{const x=Xd(k*unit);return `<line class="peaks-grid" x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${T+ph}" y2="${T+ph+5}"/><text class="svg-small" x="${x.toFixed(1)}" y="${T+ph+19}" text-anchor="middle">${k}</text>`;}).join('');
  const uEnd=u1,tolEnd=Y(tolAt(uEnd)),thrEnd=Y(thrAt(uEnd)),dailyY=Y(40);
  let ends=[{y:tolEnd,cls:'lab-tol',t:'Tissue tolerance'},{y:thrEnd,cls:'lab-thr',t:'Pain threshold'},{y:dailyY,cls:'svg-sub',t:'Daily activities'}].sort((a,b)=>a.y-b.y);
  for(let i=1;i<ends.length;i++)if(ends[i].y-ends[i-1].y<17)ends[i].y=ends[i-1].y+17;
  const un=hs.time/Td,xn=X(un),thrNow=thrAt(un),tolNow=tolAt(un);
  const below=thrNow<40;
  const call=below?`<g><rect class="callout-box" x="${(X(0)+8).toFixed(1)}" y="${T+24}" width="236" height="44" rx="8"/><text class="svg-label" x="${(X(0)+18).toFixed(1)}" y="${T+42}" style="font-size:13px">Everyday activities can hurt</text><text class="svg-sub" x="${(X(0)+18).toFixed(1)}" y="${T+58}">even though they are safe</text></g>`:'';
  svg.innerHTML=`${bands}
   <line class="peaks-axis" x1="${L}" x2="${L}" y1="${T}" y2="${T+ph}"/><line class="peaks-axis" x1="${L}" x2="${L+pw}" y1="${T+ph}" y2="${T+ph}"/>
   ${tickSvg}
   <text class="svg-sub" x="${L}" y="${T-14}">Load and stress tolerance</text>
   <text class="svg-sub" x="${(L+pw/2).toFixed(1)}" y="${H-10}" text-anchor="middle">Time since injury (${monthly?'months':'weeks'})</text>
   <path class="peaks-zone" d="${zone}"/>
   <line class="peaks-daily" x1="${L}" x2="${L+pw}" y1="${dailyY}" y2="${dailyY}"/>
   <path class="peaks-tol" d="${line(tol)}"/><path class="peaks-thr" d="${line(thr)}"/>
   <line class="peaks-injury" x1="${X(0)}" x2="${X(0)}" y1="${T}" y2="${T+ph}"/><text class="svg-small" x="${X(0)-4}" y="${T+ph-6}" text-anchor="end">Injury</text>
   <line class="peaks-now" x1="${xn.toFixed(1)}" x2="${xn.toFixed(1)}" y1="${T}" y2="${T+ph}"/>
   <circle class="dot-tol" cx="${xn.toFixed(1)}" cy="${Y(tolNow).toFixed(1)}" r="5"/><circle class="dot-thr" cx="${xn.toFixed(1)}" cy="${Y(thrNow).toFixed(1)}" r="5"/>
   ${call}
   ${ends.map(e=>`<text class="${e.cls}" x="${L+pw+8}" y="${(e.y+4).toFixed(1)}">${e.t}</text>`).join('')}`;
}
const DOMS={neut:t=>(t/12)*Math.exp(1-t/12),mac:t=>Math.pow(t/48,2)*Math.exp(2-2*t/48),stem:t=>Math.pow(t/84,2)*Math.exp(2-2*t/84),
  sore:t=>t<=0?0:3.5*Math.exp(-Math.pow(Math.log(t/48),2)/0.72),dmg:t=>1.5*Math.exp(-t/72)};
const DOMS_STAGES=[{a:0,b:5,when:'0–5 h'},{a:6,b:20,when:'6–20 h'},{a:21,b:72,when:'1–3 days'},{a:73,b:108,when:'3–4½ days'},{a:109,b:120,when:'5 days +'}];
let domsT=48;
const domsStage=t=>DOMS_STAGES.find(st=>t>=st.a&&t<=st.b)||DOMS_STAGES[DOMS_STAGES.length-1];
function domsInputs(t){return {damage:Math.round(DOMS.dmg(t)*2)/2,inflam:Math.round(Math.min(10,6*DOMS.mac(t)+2*DOMS.neut(t))*2)/2};}
function renderDomsChart(){const svg=$('#doms-chart');const W=680,H=350,L=46,R=112,T=34,B=48,pw=W-L-R,ph=H-T-B,ymax=6;
  const X=t=>L+t/120*pw,Y=v=>T+ph-(v/ymax)*ph;const ts=[];for(let i=0;i<=240;i++)ts.push(i/2);
  const line=f=>'M'+ts.map(t=>X(t).toFixed(1)+' '+Y(f(t)).toFixed(1)).join('L');
  const area=f=>line(f)+`L${X(120).toFixed(1)} ${Y(0)}L${X(0)} ${Y(0)}Z`;
  const ticks=[0,24,48,72,96,120].map(t=>`<line class="peaks-grid" x1="${X(t)}" x2="${X(t)}" y1="${T}" y2="${T+ph}"/><text class="svg-small" x="${X(t)}" y="${T+ph+18}" text-anchor="middle">${t} h</text>`).join('');
  const yt=[0,2,4,6].map(v=>`<text class="svg-small" x="${L-8}" y="${Y(v)+4}" text-anchor="end">${v}</text>`).join('');
  const st=domsStage(domsT),xn=X(domsT);
  svg.innerHTML=`${ticks}${yt}
   <path class="dc-neut" d="${area(t=>5.2*DOMS.neut(t))}"/><path class="dc-mac" d="${area(t=>5.2*DOMS.mac(t))}"/><path class="dc-stem" d="${area(t=>2.8*DOMS.stem(t))}"/>
   <line class="peaks-axis" x1="${L}" x2="${L}" y1="${T}" y2="${T+ph}"/><line class="peaks-axis" x1="${L}" x2="${L+pw}" y1="${T+ph}" y2="${T+ph}"/>
   <text class="svg-sub" x="${L}" y="${T-14}">${tx('dm.sore')} (0–10). Shaded areas show cell activity</text>
   <text class="svg-sub" x="${(L+pw/2).toFixed(1)}" y="${H-8}" text-anchor="middle">Hours after the workout</text>
   <line class="peaks-injury" x1="${X(48)}" x2="${X(48)}" y1="${T}" y2="${T+ph}"/><text class="svg-small" x="${X(48)+4}" y="${T+12}">peak ≈ 48 h</text>
   <path class="dc-dmg" d="${line(DOMS.dmg)}"/><path class="dc-sore" d="${line(DOMS.sore)}"/>
   <line class="peaks-now" x1="${xn.toFixed(1)}" x2="${xn.toFixed(1)}" y1="${T}" y2="${T+ph}"/>
   <circle style="fill:var(--pain)" cx="${xn.toFixed(1)}" cy="${Y(DOMS.sore(domsT)).toFixed(1)}" r="5"/><circle style="fill:var(--damage)" cx="${xn.toFixed(1)}" cy="${Y(DOMS.dmg(domsT)).toFixed(1)}" r="5"/>
   <text class="svg-label" style="fill:var(--pain);font-size:13px" x="${L+pw+8}" y="${Y(DOMS.sore(120))-2}">${lastWord('dm.sore')}</text>
   <text class="svg-label" style="fill:var(--damage);font-size:13px" x="${L+pw+8}" y="${Y(DOMS.dmg(120))+16}">${lastWord('dm.dmg')}</text>`;}
const TEN={B:(t,m)=>t<0?0:m*1.15*(t/10)*Math.exp(1-t/10),S:t=>t<0?0:0.8*(t/24)*Math.exp(1-t/24),
  pain:(t,dose)=>{if(t<0)return 0;if(dose==='ok')return t<1?1-0.6*t:0.6*Math.exp(-(t-1)/6);
    if(t<1)return 2-t;const x=(t-1)/21;return 5*Math.pow(x,1.6)*Math.exp(1.6*(1-x))+Math.exp(-(t-1)/3);}};
const TEN_BASE=1;let tenDose='much',tenAgain=0,tenT=24;
const tenSessions=()=>tenAgain?[0,tenAgain]:[0];
const tenM=()=>tenDose==='much'?1.3:1;
const tenStack=s=>s<36?1.35:s<60?1.1:1;
function tenPain(t,only1){let p=TEN_BASE;(only1?[0]:tenSessions()).forEach((s,i)=>{p+=(i&&tenDose==='much'?tenStack(s):1)*TEN.pain(t-s,tenDose);});return Math.min(10,p);}
const tenB=t=>tenSessions().reduce((a,s)=>a+TEN.B(t-s,tenM()),0);
const tenS=t=>tenSessions().reduce((a,s)=>a+TEN.S(t-s),0);
function tenCum(t,only1){let c=0;const ss=only1?[0]:tenSessions();for(let x=0.5;x<=t;x+=0.5)c+=ss.reduce((a,s)=>a+TEN.S(x-s)-TEN.B(x-s,tenM()),0)*0.5;return c;}
/* what the 3D tendon shows at each hour: 0 to 1 for each part of the picture. Shapes are illustrative, timing follows the curves above */
function tenLife(t){const ss=tenSessions().filter(s=>s<=t),dt=t-ss[ss.length-1],loading=dt<1,much=tenDose==='much';
  const react=Math.min(1,ss.reduce((a,s,i)=>{const x=(t-s)/30;return a+(much?.95*(i?tenStack(s):1):.12)*x*Math.exp(1-x);},0));
  return {loading,react,build:clamp(tenS(t)/.95,0,1),brk:clamp(tenB(t)/1.7,0,1),signal:loading?1:.12+.55*Math.exp(-dt/16)+.25*react,nerve:clamp((tenPain(t)-1)/6,0,1)};}
const TEN_PHASES=[{a:0,b:1},{a:1,b:12},{a:12,b:30},{a:30,b:72},{a:72,b:999}];
function tenPhase(t){const ss=tenSessions().filter(s=>s<=t),last=ss[ss.length-1],dt=t-last;return TEN_PHASES.find(p=>dt>=p.a&&dt<p.b)||TEN_PHASES[TEN_PHASES.length-1];}
function tenChecks(){let during=0,after=0;for(let t=0;t<=1;t+=0.1)during=Math.max(during,tenPain(t,true));for(let t=1;t<=12;t+=0.5)after=Math.max(after,tenPain(t,true));
  const morning=tenPain(22,true),dm=morning-TEN_BASE;
  const c1=during<=5?'g':'r',c2=after<=5?'g':'a',c3=dm<=1?'g':dm<=2?'a':'r';
  return {during,after,morning,dm,c:[c1,c2,c3],verdict:[c1,c2,c3].includes('r')?'r':[c1,c2,c3].includes('a')?'a':'g'};}
function renderTenChart(){const svg=$('#ten-chart');const W=680,L=52,R=118,pw=W-L-R,X=t=>L+t/120*pw;
  const pT=36,pH=150,Yp=v=>pT+pH-(v/10)*pH; const cT=246,cH=150,cMax=2,Yc=v=>cT+cH/2-(v/cMax)*(cH/2);
  const ts=[];for(let i=0;i<=240;i++)ts.push(i/2);
  const path=(f,Y)=>'M'+ts.map(t=>X(t).toFixed(1)+' '+Y(f(t)).toFixed(1)).join('L');
  const areaUp=f=>path(f,Yc)+`L${X(120).toFixed(1)} ${Yc(0).toFixed(1)}L${X(0)} ${Yc(0).toFixed(1)}Z`;
  const ticks=[0,24,48,72,96,120].map(t=>`<line class="peaks-grid" x1="${X(t)}" x2="${X(t)}" y1="${pT}" y2="${cT+cH}"/><text class="svg-small" x="${X(t)}" y="${cT+cH+18}" text-anchor="middle">${t} h</text>`).join('');
  const morn=tenSessions().map(s=>s+20<=120?`<rect class="ten-morn" x="${X(s+18).toFixed(1)}" y="${pT}" width="${(X(s+28)-X(s+18)).toFixed(1)}" height="${pH}"/><text class="svg-small" x="${X(s+23).toFixed(1)}" y="${pT+12}" text-anchor="middle">next morning</text>`:'').join('');
  const sess=tenSessions().map((s,i)=>`<line class="ten-sess" x1="${X(s).toFixed(1)}" x2="${X(s).toFixed(1)}" y1="${pT}" y2="${cT+cH}"/><text class="svg-small" x="${(X(s)+5).toFixed(1)}" y="${pT+12}" font-weight="700">Session ${i+1}</text>`).join('');
  const yp=[0,5,10].map(v=>`<text class="svg-small" x="${L-8}" y="${Yp(v)+4}" text-anchor="end">${v}</text>`).join('');
  const cumScale=12,xn=X(tenT);
  svg.innerHTML=`${morn}${ticks}${yp}
   <line class="ten-five" x1="${L}" x2="${L+pw}" y1="${Yp(5)}" y2="${Yp(5)}"/><text class="svg-small" x="${L+pw+6}" y="${Yp(5)+4}">5/10 limit</text>
   <text class="svg-sub" x="${L-40}" y="${pT-14}">Tendon pain (0–10)</text>
   <path class="dc-sore" d="${path(t=>tenPain(t),Yp)}"/>
   <line class="peaks-axis" x1="${L}" x2="${L}" y1="${pT}" y2="${pT+pH}"/><line class="peaks-axis" x1="${L}" x2="${L+pw}" y1="${pT+pH}" y2="${pT+pH}"/>
   <text class="svg-sub" x="${L-40}" y="${cT-12}">Collagen turnover in the tendon</text>
   <path class="ten-build" d="${areaUp(tenS)}"/><path class="ten-break" d="${areaUp(t=>-tenB(t))}"/>
   <line class="peaks-axis" x1="${L}" x2="${L+pw}" y1="${Yc(0)}" y2="${Yc(0)}"/><line class="peaks-axis" x1="${L}" x2="${L}" y1="${cT}" y2="${cT+cH}"/>
   <path class="ten-net" d="${path(t=>tenS(t)-tenB(t),Yc)}"/>
   <path class="ten-cum" d="${path(t=>Math.max(-cMax,Math.min(cMax,tenCum(t)/cumScale)),Yc)}"/>
   <text class="svg-small" x="${L-8}" y="${Yc(1.3)+4}" text-anchor="end">build</text><text class="svg-small" x="${L-8}" y="${Yc(-1.3)+4}" text-anchor="end">break</text>
   ${sess}
   <line class="peaks-now" x1="${xn.toFixed(1)}" x2="${xn.toFixed(1)}" y1="${pT}" y2="${pT+pH}"/><line class="peaks-now" x1="${xn.toFixed(1)}" x2="${xn.toFixed(1)}" y1="${cT}" y2="${cT+cH}"/>
   <circle style="fill:var(--pain)" cx="${xn.toFixed(1)}" cy="${Yp(tenPain(tenT)).toFixed(1)}" r="5"/>
   <circle style="fill:var(--ink)" cx="${xn.toFixed(1)}" cy="${Yc(tenS(tenT)-tenB(tenT)).toFixed(1)}" r="4.5"/>
   <text class="svg-label" style="fill:var(--pain);font-size:13px" x="${L+pw+6}" y="${Yp(tenPain(120))-4}">Tendon pain</text>
   <text class="svg-label" style="font-size:13px" x="${L+pw+6}" y="${Yc(0)-6}">Net balance</text>
   <text class="svg-small" x="${L+pw+6}" y="${cT+14}">building ↑</text><text class="svg-small" x="${L+pw+6}" y="${cT+cH-4}">breakdown ↓</text>
   <text class="svg-sub" x="${(L+pw/2).toFixed(1)}" y="${cT+cH+38}" text-anchor="middle">Hours after the first session</text>`;}
