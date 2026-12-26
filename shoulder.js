/* The shoulder: wording, layers, views and how the arm lifts. joint.js runs the page. */
(function(){
'use strict';
const LAYERS={
 bone:{name:'Bones',color:'#E6D5B4',on:true,rough:.58},
 ctx:{name:'Ribs, sternum and spine',color:'#C4C0B8',on:true,rough:.7},
 cart:{name:'Articular cartilage',color:'#6FAEDF',on:true,rough:.28,note:'added'},
 lab:{name:'Labrum',color:'#CDBFEA',on:true,rough:.45},
 lig:{name:'Ligaments',color:'#4FA893',on:true,rough:.4},
 cap:{name:'Joint capsule',color:'#9DB5CE',on:false,rough:.5,ghost:.32},
 bur:{name:'Bursae',color:'#8F9BFF',on:true,rough:.4,ghost:.6},
 cuff:{name:'Rotator cuff',color:'#D9776B',on:true,rough:.5,ghost:.42},
 mus:{name:'Other muscles',color:'#B5473F',on:false,rough:.55,ghost:.3}
};
const OA='<p class="oa">';
const RIB=n=>[n+' rib','ctx','The ribs form the curved wall that the shoulder blade glides over as the arm moves.'];
const CC=n=>['Costal cartilage ('+n+' rib)','ctx','Cartilage joining the rib to the sternum, so the rib cage can move as you breathe.'];
const VT=n=>[n+' vertebra','ctx','An upper back vertebra. Trapezius and the rhomboids anchor the shoulder blade to the spine here.'];
const S={
 humerus:['Humerus','bone','The upper arm bone. Its rounded head sits against the shallow socket of the shoulder blade, like a golf ball on a tee. That shallow fit is why the shoulder moves more than any other joint.',OA+'The bump on the outer side of the head (the greater tuberosity) is where supraspinatus, infraspinatus and teres minor attach.</p>'],
 scapula:['Scapula (shoulder blade)','bone','A flat, triangular bone that glides over the back of the ribs. It carries the shoulder socket (the glenoid), the acromion on top and the coracoid at the front.',OA+'The shoulder blade turns upward as you lift your arm, roughly one degree for every two degrees of arm movement. Try the arm-lift slider.</p>'],
 clavicle:['Clavicle (collarbone)','bone','An S-shaped strut from the breastbone to the acromion. It holds the shoulder out to the side, and it lifts and rotates as the arm rises.'],
 manubrium:['Sternum (manubrium)','ctx','The top of the breastbone. The collarbone joins it at the sternoclavicular joint, the only bony link between the arm and the trunk.'],
 sternum:['Sternum (body)','ctx','The breastbone. The ribs join it through their costal cartilages.'],
 rib1:RIB('First'),rib2:RIB('Second'),rib3:RIB('Third'),rib4:RIB('Fourth'),rib5:RIB('Fifth'),
 cc1:CC('first'),cc2:CC('second'),cc3:CC('third'),cc4:CC('fourth'),cc5:CC('fifth'),
 c7:['C7 vertebra','ctx','The lowest neck vertebra, the bump at the base of your neck.',OA+'Neck problems can refer pain into the shoulder and arm. Pain that changes with neck movement, or tingling down the arm, is worth checking.</p>'],
 t1:VT('T1'),t2:VT('T2'),t3:VT('T3'),t4:VT('T4'),
 hcart:['Humeral head cartilage','cart','A smooth layer of articular cartilage over the humeral head. It has no nerves and no blood supply: joint fluid feeds it as you move.',OA+'Because cartilage has no nerves, it can’t send danger signals itself.</p>'],
 gcart:['Glenoid cartilage','cart','Articular cartilage lining the glenoid, the shallow socket on the shoulder blade. It is thicker at the edges than in the middle, which helps cup the humeral head.'],
 labrum:['Glenoid labrum','lab','A ring of fibrocartilage around the rim of the socket. It deepens the socket and anchors the long head of biceps at the top.',OA+'Labral changes are common on MRI in middle-aged people with no shoulder pain.</p>'],
 capsule:['Joint capsule','cap','A loose sleeve around the shoulder joint. It is roomy so the arm can move a long way, with a fold underneath that unfolds as you lift.',OA+'In frozen shoulder the capsule becomes inflamed, thick and tight. It usually loosens again, slowly, over months.</p>'],
 sghl:['Superior glenohumeral ligament','lig','A thickening at the front of the capsule. It tightens when the arm hangs by your side.'],
 mghl:['Middle glenohumeral ligament','lig','A thickening at the front of the capsule. It limits turning the arm outward.'],
 ighl:['Inferior glenohumeral ligament','lig','The strongest capsule ligament. It forms a hammock under the humeral head and tightens as you lift your arm high.'],
 chl:['Coracohumeral ligament','lig','Runs from the coracoid to the top of the humerus, bridging the gap between supraspinatus and subscapularis.',OA+'It thickens and tightens in frozen shoulder, one reason turning the arm outward is lost early.</p>'],
 thl:['Transverse humeral ligament','lig','A band across the groove at the front of the humerus. It holds the long head of biceps tendon in place.'],
 acl:['Acromioclavicular ligament','lig','Strengthens the top of the AC joint, where the collarbone meets the acromion.'],
 accap:['AC joint capsule','lig','Encloses the small joint between the collarbone and the acromion.',OA+'Arthritis changes in the AC joint are very common on scans after middle age, often with no pain.</p>'],
 acdisc:['AC joint disc','lig','A small wedge of fibrocartilage inside the AC joint. It often thins with age.'],
 conoid:['Conoid ligament','lig','Part of the coracoclavicular ligament. With the trapezoid ligament it hangs the shoulder blade from the collarbone.'],
 trapezoid:['Trapezoid ligament','lig','The outer part of the coracoclavicular ligament. It stops the collarbone riding up over the acromion.'],
 sab:['Subacromial bursa','bur','A thin, slippery sac under the acromion. It lets the cuff tendons glide under the bone as you lift your arm. It has a rich nerve supply, so when irritated it can be sensitive.',OA+'The space under the acromion narrows in everyone as the arm lifts. Shaving bone off here did no better than a placebo operation (CSAW trial).</p>'],
 sdb:['Subdeltoid bursa','bur','Continues on from the subacromial bursa under the deltoid, so the deltoid slides smoothly over the cuff.'],
 scab:['Subcutaneous acromial bursa','bur','A small sac that lets the skin glide over the acromion.'],
 cbb:['Coracobrachial bursa','bur','A small sac between the subscapularis tendon and the muscles that start at the coracoid.'],
 isb:['Infraspinatus bursa','bur','A small sac under the infraspinatus tendon near the back of the joint.'],
 ssp:['Supraspinatus','cuff','A rotator cuff muscle above the spine of the shoulder blade. Its tendon runs under the acromion to the top of the humerus and helps lift the arm.',OA+'This is the tendon where changes are most often seen on scans, including in shoulders that don’t hurt. Tendons get stronger with load built up gradually.</p>'],
 isp:['Infraspinatus','cuff','A rotator cuff muscle covering most of the back of the shoulder blade. It turns the arm outward and keeps the humeral head centred in the socket.'],
 ssc:['Subscapularis','cuff','The largest rotator cuff muscle, on the front of the shoulder blade against the ribs. It turns the arm inward and guards the front of the joint.'],
 tmin:['Teres minor','cuff','A small rotator cuff muscle below infraspinatus. It helps turn the arm outward.'],
 deltm:['Deltoid (middle)','mus','The middle of the deltoid. It lifts the arm out to the side, working with supraspinatus.'],
 delta:['Deltoid (front)','mus','Starts on the collarbone and lifts the arm forward.'],
 deltp:['Deltoid (back)','mus','Starts on the spine of the shoulder blade and takes the arm backward.'],
 lhb:['Biceps (long head)','mus','Its tendon starts at the top of the socket, runs through the joint and down the groove at the front of the humerus.',OA+'A common source of pain at the front of the shoulder. Like other tendons, it responds to gradual loading.</p>'],
 shb:['Biceps (short head)','mus','Starts at the coracoid and joins the long head to bend the elbow.'],
 cbr:['Coracobrachialis','mus','A small muscle from the coracoid to the inner humerus. It helps bring the arm forward and in.'],
 tri:['Triceps (long head)','mus','Starts just below the socket, so it crosses the shoulder as well as the elbow.'],
 tmaj:['Teres major','mus','Runs from the lower corner of the shoulder blade to the front of the humerus. It pulls the arm down and in.'],
 pmc:['Pectoralis major (upper)','mus','The collarbone part of the chest muscle. It brings the arm forward and across.'],
 pms:['Pectoralis major (lower)','mus','The large breastbone part of the chest muscle. It pulls the arm down and across the body.'],
 pmin:['Pectoralis minor','mus','A small muscle under pec major, from the ribs to the coracoid. It tilts the shoulder blade forward.'],
 lev:['Levator scapulae','mus','Runs from the upper neck to the top inner corner of the shoulder blade. It lifts the blade, and it is often where neck and shoulder tension is felt.'],
 trapd:['Trapezius (upper)','mus','Runs from the skull and neck to the collarbone and acromion. With serratus anterior it turns the shoulder blade upward as you lift your arm.'],
 trapt:['Trapezius (middle)','mus','Draws the shoulder blade back toward the spine.'],
 trapa:['Trapezius (lower)','mus','Draws the shoulder blade down and helps turn it upward.'],
 rhmaj:['Rhomboid major','mus','Joins the inner border of the shoulder blade to the upper back and draws the blade in.'],
 rhmin:['Rhomboid minor','mus','A smaller rhomboid, just above rhomboid major.'],
 serr:['Serratus anterior','mus','Wraps around the ribs from the inner border of the shoulder blade. It holds the blade against the ribs and turns it upward as you lift.'],
 lat:['Latissimus dorsi','mus','The broad back muscle. It pulls the arm down and back, as in climbing or rowing.']
};
const LBL={humerus:['Humerus',[-1,0,.3],-15,-8],scapula:['Scapula',[.3,-.3,-1]],clavicle:['Clavicle',[.2,.6,1]],capsule:['Capsule',[0,-1,.4]],
 sab:['Subacromial bursa',[0,1,0]],ssp:['Supraspinatus',[.2,1,-.3]],isp:['Infraspinatus',[0,-.2,-1]],ssc:['Subscapularis',[0,0,1]],tmin:['Teres minor',[-.6,-.4,-1]],
 accap:['AC joint',[0,1,0]],labrum:['Labrum',[-.3,0,1]],deltm:['Deltoid',[-1,0,0]],lhb:['Biceps',[0,0,1],-15,-6],pms:['Pectoralis major',[0,0,1]],trapd:['Trapezius',[0,1,0]],
 rhmaj:['Rhomboids',[0,0,-1]],serr:['Serratus anterior',[-1,0,.3]],lat:['Latissimus dorsi',[-1,0,-1],-15,-8],manubrium:['Sternum',[0,0,1]],c7:['C7',[0,0,-1]]};
const VIEWS={front:[.15,.12,1],back:[.1,.15,-1],side:[-1,.12,.12],top:[-.2,1,.25],blade:[-0.6257699689643468,.18,-0.78000765761777]};
const TOP_HIDE=new Set(['deltm','delta','deltp','trapd','trapt','trapa','lev','scab','sdb','pmc','pms','rhmin','rhmaj','c7','t1','t2']);
const BLADE_HIDE=new Set(['deltp','deltm','trapt','trapa','trapd','lat','rhmaj','rhmin','scab']);
const TGT={front:[2,-1,0],back:[2,-1,0],side:[0,-1,0],top:[1,0,-2],blade:[1,-2,-4]};
const KPRE=[
 {id:'shoulderache',name:'Everyday ache',story:'Your shoulder aches when you reach to the top shelf or lie on that side. You keep using it, and it settles in between.',v:{damage:1,load:4,touch:2,inflam:2,alarm:4,worst:4,stress:4,focus:5,understanding:5}},
 {id:'shouldertear',name:'“My scan shows a tear”',story:'Same shoulder, same ache. Then a scan report says “partial-thickness tear”, and now you are scared to lift your arm.',v:{damage:1,load:3,touch:2,inflam:2,alarm:6,worst:8,stress:6,focus:8,understanding:3}},
 {id:'frozen',name:'Frozen shoulder',story:'Over a few months the shoulder has become stiff and sore, worst at night. The capsule is irritated and tight, not torn. It is slow, and it does get better.',v:{damage:2,load:3,touch:4,inflam:5,alarm:6,worst:6,stress:6,focus:7,understanding:5}},
 {id:'shoulderstrong',name:'12 weeks stronger',story:'Twelve weeks of graded strength work. A scan would look the same; your strength, range and confidence are not.',v:{damage:1,load:5,touch:2,inflam:1,alarm:2,worst:1,stress:2,focus:3,understanding:9}}];
const KSL=[['alarm','Fire alarm','How sensitive the nervous system is'],['worst','Worst-case thinking','“It’s torn. Lifting will make it worse”'],['stress','Stress, poor sleep','Worry, tension and broken sleep'],['understanding','Understanding pain','Knowing what pain is and why it happens']];
const SW=[['Tendinopathy, tendinosis','The tendon’s structure has changed, often with age or a change in load. Seen in 38.9% of shoulders without pain (ages 41 to 76). Tendons respond to gradual loading.'],
 ['Partial-thickness tear','Some fibres on one surface of the tendon have frayed; most of the tendon is intact. Found in about half of shoulders without pain (ages 41 to 76).'],
 ['Full-thickness tear','A gap through the full depth of part of the tendon. Also found in shoulders without pain (6.5%), and many people with one do well with exercise.'],
 ['Bursitis, bursal thickening','The bursa looks thicker or holds some fluid: a sign it is irritated. Common in people without pain, and it usually settles when the load is right.'],
 ['Type II acromion, bone spur','A normal variation in the shape of the acromion. Shaving it off did no better than a placebo operation (CSAW trial, 2018).'],
 ['AC joint arthritis','Age-related changes in the small joint at the top of the shoulder. Very common on scans after middle age, usually without pain.'],
 ['Calcific tendinopathy','Calcium deposits in a tendon. Often found by chance and painless. It can flare while the body clears the calcium, and that phase settles.']];
const KD=[['You’ve torn your rotator cuff','Most people over 40 have changes like this, with or without pain. It’s part of how tendons age.'],
 ['The bone is pinching the tendon','The space under the shoulder narrows in everyone when they lift. Tendons are built for that.'],
 ['You have a bone spur','A normal shape variation. Removing it did no better than a placebo operation.'],
 ['It’s wear and tear','Tendons change with age and respond to load. They get stronger with the right exercise.'],
 ['It’s bursitis, so rest it','The bursa is a sensitive cushion. It settles when the load is right, not with complete rest.'],
 ['Don’t lift your arm above your shoulder','Overhead movement can be built up in manageable steps.'],
 ['Frozen shoulder never fully recovers','It’s slow and frustrating, but most people get most of their movement back.']];
const ADAPT={bone:'Bone remodels over months, and loading keeps it strong.',ctx:'Bone remodels over months, and loading keeps it strong.',
 cart:'Cartilage has no blood supply. It is fed by joint fluid squeezed in and out as you move, and it responds slowly to regular load.',
 lab:'The outer edge has a blood supply and nerves; the inner part relies on joint fluid.',lig:'Ligaments adapt slowly, over months, and need load built up gradually.',
 cap:'An irritated, tight capsule loosens gradually. Regular movement within comfort helps.',bur:'An irritated bursa usually calms within days to weeks when the load is right.',
 cuff:'Muscle responds within weeks: strength first, then size. Tendons adapt more slowly, over months, and get stronger with load built up step by step.',
 mus:'Muscle responds within weeks: strength first, then size. Tendons adapt more slowly, over months.'};

/* How the arm lifts, and the space under the acromion. */
function rig(meshes,byId){
const RIG=JOINT_DATA.rig;
/* ---------- arm lift: humerus in the scapular plane, scapula upward rotation, clavicle elevation ---------- */
const AX=[RIG.nH,RIG.nS,RIG.nC].map(v=>{const l=Math.hypot(v[0],v[1],v[2]);return [v[0]/l,v[1]/l,v[2]/l];});
const PV=[RIG.H,RIG.S,RIG.C];
const RATIO=[2/3,0.21,0.12];   // humerus, scapula, clavicle share of the lift
function rotv(o,j,x,y,z,k,ang,tr){ // Rodrigues about axis k; tr: rotate about pivot (positions) or not (normals)
 const a=AX[k],c=Math.cos(ang),s=Math.sin(ang),p=PV[k];
 if(tr){x-=p[0];y-=p[1];z-=p[2];}
 const d=a[0]*x+a[1]*y+a[2]*z;
 let X=x*c+(a[1]*z-a[2]*y)*s+a[0]*d*(1-c),Y=y*c+(a[2]*x-a[0]*z)*s+a[1]*d*(1-c),Z=z*c+(a[0]*y-a[1]*x)*s+a[2]*d*(1-c);
 if(tr){X+=p[0];Y+=p[1];Z+=p[2];}
 o[j]=X;o[j+1]=Y;o[j+2]=Z;}
/* Each vertex has weights for trunk, clavicle, shoulder blade and humerus (from where the muscle really attaches).
   Away from the joint it stretches between its bones (a weighted blend of where each bone carries it).
   Close to the humeral head it turns round the joint instead, so the cuff, capsule and deltoid wrap the head. */
const MC=new THREE.Matrix4(),MS=new THREE.Matrix4(),MH=new THREE.Matrix4(),_m=new THREE.Matrix4(),_t=new THREE.Matrix4();
function rotAbout(out,k,ang){const p=PV[k],a=AX[k];out.makeTranslation(p[0],p[1],p[2]);_m.makeRotationAxis(new THREE.Vector3(a[0],a[1],a[2]),ang);out.multiply(_m);_t.makeTranslation(-p[0],-p[1],-p[2]);out.multiply(_t);return out;}
const tv=[0,0,0],HEAD=new THREE.Vector3();
function app(M,x,y,z,o){const e=M.elements;o[0]=e[0]*x+e[4]*y+e[8]*z+e[12];o[1]=e[1]*x+e[5]*y+e[9]*z+e[13];o[2]=e[2]*x+e[6]*y+e[10]*z+e[14];}
const pc=[0,0,0],ps=[0,0,0],ph=[0,0,0];
function moveVert(B,i,W,ang,o,tr){const j=3*i,k=4*i,x=B[j],y=B[j+1],z=B[j+2];
 const wc=W[k],ws=W[k+1],wh=W[k+2],mx=tr?W[k+3]:0;
 let ax=x,ay=y,az=z;
 if(mx<1){tv[0]=x;tv[1]=y;tv[2]=z;
  if(wh)rotv(tv,0,tv[0],tv[1],tv[2],0,wh*ang[0],tr);
  if(ws)rotv(tv,0,tv[0],tv[1],tv[2],1,ws*ang[1],tr);
  if(wc)rotv(tv,0,tv[0],tv[1],tv[2],2,wc*ang[2],tr);
  ax=tv[0];ay=tv[1];az=tv[2];}
 if(mx>0){const t=1-wc,c=wc-ws,s=ws-wh,h=wh;
  app(MC,x,y,z,pc);app(MS,x,y,z,ps);app(MH,x,y,z,ph);
  const bx=t*x+c*pc[0]+s*ps[0]+h*ph[0],by=t*y+c*pc[1]+s*ps[1]+h*ph[1],bz=t*z+c*pc[2]+s*ps[2]+h*ph[2];
  ax+=(bx-ax)*mx;ay+=(by-ay)*mx;az+=(bz-az)*mx;}
 if(tr&&wh>0.01&&wh<0.99){ /* stay outside the humeral head: never closer to it than at rest */
  const d0=Math.hypot(x,y,z),fl=Math.min(d0,1.9*RIG.R);
  const dx=ax-HEAD.x,dy=ay-HEAD.y,dz=az-HEAD.z,d=Math.hypot(dx,dy,dz);
  if(d<fl&&d>1e-6){const f=fl/d;ax=HEAD.x+dx*f;ay=HEAD.y+dy*f;az=HEAD.z+dz*f;}}
 o[j]=ax;o[j+1]=ay;o[j+2]=az;}
/* Muscles that start far from the shoulder joint: keep a straight line of action between the moving origin and insertion,
   and carry the muscle's thickness along it. Near each end the muscle turns with its own bone. */
const SEGM=[new THREE.Matrix4(),MC,MS,MH],SEGQ=[0,1,2,3].map(()=>new THREE.Quaternion()),_v1=new THREE.Vector3(),_v2=new THREE.Vector3(),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_off=new THREE.Vector3();
const Oo=[0,0,0],Io=[0,0,0],Ik=[0,0,0];
function stretchVert(u,i,o){const j=3*i,k=4*i,B=u.base,A=u.anc,W=u.W,a=6*i;
 const sw=[1-W[k],W[k]-W[k+1],W[k+1]-W[k+2],W[k+2]];
 let tl=0;for(const d of u.dseg)tl+=sw[d];tl=Math.max(0,Math.min(1,tl));
 app(SEGM[u.pseg],A[a],A[a+1],A[a+2],Oo);
 Io[0]=Io[1]=Io[2]=0;let tot=0;for(const d of u.dseg)tot+=sw[d];
 for(const d of u.dseg){const f=tot>1e-6?sw[d]/tot:1/u.dseg.length;app(SEGM[d],A[a+3],A[a+4],A[a+5],Ik);Io[0]+=f*Ik[0];Io[1]+=f*Ik[1];Io[2]+=f*Ik[2];}
 // swing: the proximal bone's turn, then the turn that lines the muscle up with its moved ends
 _v1.set(A[a+3]-A[a],A[a+4]-A[a+1],A[a+5]-A[a+2]).applyQuaternion(SEGQ[u.pseg]);
 _v2.set(Io[0]-Oo[0],Io[1]-Oo[1],Io[2]-Oo[2]);
 if(_v1.lengthSq()>1e-8&&_v2.lengthSq()>1e-8){_q.setFromUnitVectors(_v1.normalize(),_v2.normalize()).multiply(SEGQ[u.pseg]);}else _q.copy(SEGQ[u.pseg]);
 const dq=SEGQ[u.dseg[u.dseg.length-1]];
 const e1=Math.max(0,Math.min(1,(tl-0.72)/0.28)),e0=Math.max(0,Math.min(1,tl/0.28));
 if(e1>0){_q2.copy(_q).slerp(dq,e1*e1*(3-2*e1));_q.copy(_q2);}
 if(e0<1){_q2.copy(SEGQ[u.pseg]).slerp(_q,e0*e0*(3-2*e0));_q.copy(_q2);}
 const lx=(1-tl)*A[a]+tl*A[a+3],ly=(1-tl)*A[a+1]+tl*A[a+4],lz=(1-tl)*A[a+2]+tl*A[a+5];
 _off.set(B[j]-lx,B[j+1]-ly,B[j+2]-lz).applyQuaternion(_q);
 let ax=(1-tl)*Oo[0]+tl*Io[0]+_off.x,ay=(1-tl)*Oo[1]+tl*Io[1]+_off.y,az=(1-tl)*Oo[2]+tl*Io[2]+_off.z;
 const wh=W[k+2];
 if(wh>0.01&&wh<0.99){const x=B[j],y=B[j+1],z=B[j+2],d0=Math.hypot(x,y,z),fl=Math.min(d0,1.9*RIG.R);
  const dx=ax-HEAD.x,dy=ay-HEAD.y,dz=az-HEAD.z,d=Math.hypot(dx,dy,dz);
  if(d<fl&&d>1e-6){const f=fl/d;ax=HEAD.x+dx*f;ay=HEAD.y+dy*f;az=HEAD.z+dz*f;}}
 o[j]=ax;o[j+1]=ay;o[j+2]=az;}
const GAP={h:[],a:[],rest:1};
function gapNow(){const H=byId.humerus.geometry.attributes.position.array,A=byId.scapula.geometry.attributes.position.array;let best=1e9;
 for(const i of GAP.h){const x=H[3*i],y=H[3*i+1],z=H[3*i+2];for(const j of GAP.a){const dx=x-A[3*j],dy=y-A[3*j+1],dz=z-A[3*j+2],d=dx*dx+dy*dy+dz*dz;if(d<best)best=d;}}
 return Math.sqrt(best);}
function showGap(){const k=Math.max(.06,Math.min(1,gapNow()/GAP.rest));
 document.querySelector('#gapbar').style.width=(k*100).toFixed(0)+'%';document.querySelector('#gapt').textContent=k>.8?'Roomy':k>.55?'Narrower':'Narrowest: normal in everyone';}
return {
 skin(u,d,b64){const w=b64(d.w,Uint8Array),n=u.n;u.W=new Float32Array(n*4);u.uni=true;
  for(let i=0;i<n*4;i++){u.W[i]=w[i]/255;if(i%4<3&&u.W[i])u.moving=true;if(i%4<3&&w[i]!==w[i%4])u.uni=false;}},
 ready(){const H=byId.humerus.userData,Sc=byId.scapula.userData;
  for(let i=0;i<H.n;i+=3){const x=H.base[3*i],y=H.base[3*i+1],z=H.base[3*i+2];if(Math.hypot(x,y,z)<5&&y>-1)GAP.h.push(i);}
  for(let i=0;i<Sc.n;i++){const x=Sc.base[3*i],y=Sc.base[3*i+1];if(y>1&&x<0&&x>-6)GAP.a.push(i);}
  GAP.rest=gapNow();showGap();},
 apply(deg){const t=deg*Math.PI/180,ang=RATIO.map(r=>r*t);
  rotAbout(MC,2,ang[2]);MS.copy(MC).multiply(rotAbout(new THREE.Matrix4(),1,ang[1]));MH.copy(MS).multiply(rotAbout(new THREE.Matrix4(),0,ang[0]));
  HEAD.set(0,0,0).applyMatrix4(MS);
  for(let q=0;q<4;q++)SEGQ[q].setFromRotationMatrix(SEGM[q]);
  for(const m of meshes){const u=m.userData;if(!u.moving)continue;
   const P=m.geometry.attributes.position.array,N=m.geometry.attributes.normal.array;
   if(u.anc)for(let i=0;i<u.n;i++)stretchVert(u,i,P);else for(let i=0;i<u.n;i++)moveVert(u.base,i,u.W,ang,P,true);
   if(u.uni){for(let i=0;i<u.n;i++)moveVert(u.bn,i,u.W,ang,N,false);}
   else if(deg===0)N.set(u.bn);else m.geometry.computeVertexNormals();}
  showGap();},
 gap:gapNow
};}
window.JOINT={
 site:'shoulder',Word:'Shoulder',store:'sh3d-',cid:'c:s',data:'shoulder-data.js',
 layers:LAYERS,parts:S,labels:LBL,inner:['labrum'],tint:{},ghosts:'See-through muscles, bursae and capsule',
 intro:{t:'Built to move, built to adapt',p:'This model is built from real anatomical scan data. Rotate it, lift the arm, turn layers on and off, and tap any structure to learn what it does.',q:'Bone, cartilage, tendon, bursa and muscle all respond to load. Watch how the shoulder blade, collarbone and arm move together: no single part does the work alone.'},
 move:{label:'Lift arm',max:170,adds:'Lifting the arm adds load.',extra:'<div class="gap" aria-live="polite"><span>Space under the acromion</span><div class="track"><div class="fill" id="gapbar"></div></div><b id="gapt">Roomy</b></div>'},
 viewList:[['front','Front','Front'],['back','Back','Back'],['side','Side','Side'],['top','Top','From above'],['blade','Blade','Shoulder blade']],
 views:VIEWS,hide:{top:TOP_HIDE,blade:BLADE_HIDE},flatten:[],
 target:v=>TGT[v],fit:v=>[{top:26,blade:30,side:34}[v]||34,{top:30,blade:28,side:24}[v]||32],
 zoom:[24,220],spine:[15,12,-5],rig,rims:[],
 note:(id,deg)=>id==='sab'?(deg>45?'This space narrows in everyone':''):null,
 nerves:u=>u.layer==='cart'?0:u.layer==='lab'?0.5:1,partNerve:'Nerves in the outer edge only.',
 stories:KPRE,sliders:KSL,adapt:ADAPT,words:KD,scanWords:SW,
 scan:{t:'Common in shoulders that don’t hurt',p:'MRI of a random sample of adults aged 41 to 76, in shoulders with no pain. Across everyone in the study, 98.7% had some rotator cuff change.',rows:[['Partial-thickness cuff tear','',50.6],['Rotator cuff tendinopathy','',38.9],['Full-thickness cuff tear','',6.5]],
  src:'<a href="https://jamanetwork.com/journals/jamainternalmedicine/fullarticle/2844659" target="_blank" rel="noopener">Ibounig et al. 2026, JAMA Internal Medicine</a>'}
};
})();
