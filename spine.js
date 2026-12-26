/* The low back: wording, layers, views and movement. joint.js runs the page.
   [client, clinician] pairs follow the Client / Clinician switch. A plain string is shared by both. */
(function(){
'use strict';
const a=(t,u)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const HERE=/github\.io$|^localhost$|^127\./.test(location.hostname)?'':'https://banananadia13.github.io/pace-pain-sandbox/';
const BRINJIKJI='https://pmc.ncbi.nlm.nih.gov/articles/PMC4464797',CARE='https://www.safetyandquality.gov.au/sites/default/files/2022-08/low_back_pain_clinical_care_standard.pdf',FRAME='https://core.ac.uk/download/387934007.pdf';
const LAYERS={
 bone:{name:'Bones',color:'#E6D5B4',on:true,rough:.58},
 ctx:{name:['Ribs and pelvis','Lower thorax and pelvis'],color:'#CFC8BA',on:false,rough:.7,ghost:.34},
 disc:{name:'Discs',color:'#B9A6E8',on:true,rough:.45},
 nuc:{name:['Soft centre of the disc','Nucleus pulposus'],color:'#7FD6E8',on:true,rough:.25,note:'added'},
 hern:{name:'Disc herniation',color:'#38A3D1',on:true,rough:.3,note:'added'},
 cart:{name:'Facet joint cartilage',color:'#6FAEDF',on:true,rough:.28,note:'added'},
 nerve:{name:'Nerves',color:'#FFD257',on:true,rough:.4,note:'added'},
 dura:{name:['Protective sleeve','Dural sac'],color:'#EFE3BC',on:true,rough:.4,ghost:.4,note:'added'},
 lig:{name:'Ligaments',color:'#4FA893',on:true,rough:.4},
 ext:{name:['Back muscles','Spinal extensors'],color:'#C0524A',on:false,rough:.55,about:['These run up each side of your spine. They lengthen to lower you forward, and shorten to bring you back up.','Erector spinae. They work eccentrically into flexion and concentrically on return, and often go quiet near full flexion.']},
 deep:{name:['Deep back muscles','Deep segmental muscles'],color:'#B0527A',on:false,rough:.55,about:['Short, strong muscles close to the spine. They help steady and move each level.','Multifidus and quadratus lumborum. They contribute to segmental and lateral control.']},
 abdo:{name:['Tummy muscles','Abdominal wall'],color:'#D9808C',on:false,rough:.55,about:['These wrap around your middle. They bend you forward, turn you, and share the load with your back.','Rectus abdominis, obliques and transversus abdominis. They flex and rotate the trunk and raise intra-abdominal pressure.']},
 flex:{name:['Hip flexor','Psoas'],color:'#E08A5B',on:false,rough:.55,about:['This runs from your low back to your thigh. It lifts the leg.','Psoas major. Primary hip flexor with small sagittal leverage on the lumbar spine.']},
 fas:{name:'Fascia',color:'#D9C7B8',on:false,rough:.5,about:['A strong sheet that links the back and buttock muscles.','Thoracolumbar fascia, posterior layer.']}
};
const know=t=>`<p class="know"><strong>Did you know?</strong> ${t}</p>`;
const LUMB=['One of the five strong bones of your low back.','Lumbar vertebra. Large body for axial load. Sagittally oriented facets favour flexion and extension over rotation.'];
const DISC=['A strong, flexible cushion that is firmly attached to the bones above and below.','Outer annulus fibrosus, inner nucleus pulposus, cartilage endplates. In healthy discs, nerve endings are in the outer annulus.'],HALF=know('Half of 40-year-olds without back pain have a disc bulge on a scan ('+a('Brinjikji et al. 2015',BRINJIKJI)+').');
const L5=['L5 vertebra','bone',['The lowest back bone. It sits on the sacrum.','Wedge-shaped body. Joins the sacrum at L5/S1 and the pelvis through the iliolumbar ligaments.']];
const SACRUM=['Sacrum','bone',['The wedge-shaped base of the spine. It sits between the two pelvic bones.','Five fused vertebrae. The sacral slope sets the starting angle of the lumbar curve.'],`<p class="say">Mostly in the buttock? <a href="${HERE}hip.html#sij">See the pelvis view</a></p>`];
const ANN=['Disc outer ring','disc',['Tough rings of fibre that hold the disc together and let it bend.','Annulus fibrosus. Concentric lamellae of mostly type I collagen in the outer layers. Innervated in its outer part.'],HALF];
const NUC=['Disc soft centre','nuc',['A soft, watery centre that spreads load. It has no nerves in a healthy disc.','Nucleus pulposus. Proteoglycan-rich and hydrated. Aneural in healthy discs.']];
const PLL=['Back long ligament','lig',['A band behind the discs, inside the spinal canal.','Posterior longitudinal ligament. Narrows at the discs, so herniations tend to pass to one side of it.']];
const FLAV=['Ligamentum flavum','lig',['An elastic band that stretches as you bend and springs back.','Joins adjacent laminae. High elastin content. Sparsely innervated.']];
/* id: [name, layer, what it is, note] */
const S={
 l1:['L1 vertebra','bone',LUMB],l2:['L2 vertebra','bone',LUMB],l3:['L3 vertebra','bone',LUMB],l4:['L4 vertebra','bone',LUMB],l4_cut:['L4 vertebra','bone',LUMB],l5:L5,l5_cut:L5,sacrum:SACRUM,sacrum_cut:SACRUM,
 facets:['Facet joints','bone',['Pairs of small joints at the back of the spine. They guide how you bend and turn.','Zygapophyseal joints. Innervated by medial branches of the dorsal rami.']],
 facart:['Facet joint cartilage','cart',['A smooth layer that lets the small joints glide.','Hyaline cartilage on the articular processes. No nerves or blood vessels.']],
 ribs:['Lower ribs and mid-back','ctx',['Shown so you can see where the muscles attach.','T10 to T12 and ribs 8 to 12. Attachments for the abdominal wall, quadratus lumborum and erector spinae.']],
 pelvis:['Pelvis','ctx',['Shown for context.','Shown for context. Attachments for erector spinae, quadratus lumborum and the abdominal wall.']],
 disc_l1l2:['L1/L2 disc','disc',DISC,HALF],disc_l2l3:['L2/L3 disc','disc',DISC,HALF],disc_l3l4:['L3/L4 disc','disc',DISC,HALF],disc_l4l5:['L4/L5 disc','disc',DISC,HALF],
 disc_l5s1:['L5/S1 disc','disc',['The cushion between the spine and the sacrum.','Intervertebral disc between L5 and S1. Nerve endings sit mainly in the outer annulus.'],HALF],
 ann_l4l5:ANN,ring_l4l5:ANN,ann_l5s1:ANN,ring_l5s1:ANN,ann_top:ANN,ring_top:ANN,nuc_l4l5:NUC,nuc_l5s1:NUC,nuc_top:NUC,
 hern:['Disc herniation','hern',['Disc material that has moved out and is irritating the nerve. Many shrink like this over months, not all.','L4/L5 paracentral extrusion next to the traversing L5 root. Resorption was reported in about 67% of extrusions.']],
 all:['Front long ligament','lig',['A broad band down the front of the spine. It tightens as you lean back.','Anterior longitudinal ligament. Limits extension.']],
 pll:PLL,pll_cut:PLL,lflav:FLAV,lflav_cut:FLAV,
 inters:['Ligaments between the spines','lig',['Bands that link the bony points you can feel down your back. They tighten as you bend.','Interspinous and supraspinous ligaments. The supraspinous ligament usually ends around L4 or L5.']],
 iliolumb:['Iliolumbar ligament','lig',['Links the lowest vertebra to the pelvis.','Runs from the L5 transverse process to the iliac crest. Limits movement of L5 on the sacrum.']],
 dura:['Protective sleeve','dura',['A tough sleeve that protects the nerves inside the spine.','Dural sac. Its front surface is innervated by the sinuvertebral nerves.']],
 cauda:['Nerves inside the sleeve','nerve',['A bundle of nerves to the legs, bladder and bowel. The spinal cord itself ends higher up.','Cauda equina. The cord usually ends around L1/L2.']],
 root_l5:['L5 nerve','nerve',['This nerve runs down the leg to the top of the foot. When it is irritated, you can feel it all the way down.','Traversing root at L4/L5. Dermatome: outer shin and top of the foot. Myotome: great toe extension and ankle dorsiflexion.'],know('Bending forward makes a little more room for the nerve. In a study of donated spines, the opening was 12% bigger bending forward and 15% smaller leaning back ('+a('Inufusa et al. 1996','https://iro.uiowa.edu/esploro/outputs/journalArticle/Anatomic-Changes-of-the-Spinal-Canal/9984064562602771')+').')],
 roots_r:['Low back nerves (right)','nerve',['Nerves leave the spine at every level and travel to the legs.','Lumbar roots leave below the pedicle of the same-numbered vertebra.']],
 roots:['Low back nerves (left)','nerve',['Nerves leave the spine at every level and travel to the legs.','Lumbar roots leave below the pedicle of the same-numbered vertebra.']],
 long:['Longissimus','ext',['A long muscle beside the spine. It holds you up and straightens you after a bend.','Middle column of erector spinae. Lumbar fibres run from the ilium to the transverse processes, thoracic fibres to the ribs and thoracic vertebrae. Dorsal rami.']],
 ilio:['Iliocostalis','ext',['The outer back muscle. It runs from the pelvis to the ribs, and helps you straighten and lean sideways.','Lateral column of erector spinae, from the iliac crest to the lumbar transverse processes and lower ribs. Dorsal rami.']],
 multif:['Multifidus','deep',['Short, deep back muscles beside the spine.','Deep segmental extensor, from the spinous processes to the mamillary processes below, the sacrum and the ilium. Medial branches of the dorsal rami.']],
 ql:['Quadratus lumborum','deep',['A deep muscle from the top of the pelvis to the lowest rib. It helps steady the low back and hitch the hip.','From the iliac crest to the twelfth rib and lumbar transverse processes. Subcostal nerve and L1 to L4.']],
 ra:['Rectus abdominis','abdo',['The front tummy muscle. It curls you forward, as in a sit-up.','From the pubis to the fifth to seventh costal cartilages and the xiphoid. Trunk flexor. Thoracoabdominal nerves (T7 to T12).']],
 eo:['External oblique','abdo',['The outer side muscle of your trunk. It helps you turn and bend.','From the lower eight ribs to the iliac crest and linea alba. Flexion, side flexion and rotation to the opposite side. T7 to T12.']],
 io:['Internal oblique','abdo',['Sits under the outer side muscle. It helps you turn and bend.','From the iliac crest and thoracolumbar fascia to the lower ribs and linea alba. Rotation to the same side. T7 to L1.']],
 ta:['Transversus abdominis','abdo',['The deepest tummy muscle. It wraps around you like a wide belt.','From the lower costal cartilages, thoracolumbar fascia and iliac crest to the linea alba. Raises intra-abdominal pressure. T7 to L1.']],
 psoas:['Psoas major','flex',['Runs from the low back to the top of the thigh bone. It lifts the thigh and helps support the low back.','Arises from T12 to L5 and inserts on the lesser trochanter with iliacus. Ventral rami of L1 to L3. Shown cut at the hip.']],
 tlf:['Thoracolumbar fascia','fas',['A strong sheet that links the back and buttock muscles.','Posterior layer. Transfers load between latissimus dorsi and the opposite gluteus maximus.']]
};
const LABELS={hern:['Herniation',[-.4,.3,-1]],root_l5:['L5 nerve',[-1,-.3,.2],0,2.6],nuc_l4l5:['Soft centre',[-1,0,.3]],ann_l4l5:['Outer ring',[-.6,0,1]],nuc_top:['Soft centre',[0,1,.2]],ann_top:['Outer ring',[.5,1,.8]],dura:['Protective sleeve',[-.4,.2,-1],1,3],cauda:['Nerves inside the sleeve',[0,1,0],4,6],
 long:['Longissimus',[-.3,.2,-1],8,14],ilio:['Iliocostalis',[-1,.2,-.6],6,12],multif:['Multifidus',[-.5,0,-1],6,12],ql:['Quadratus lumborum',[-1,0,-.4],6,12],ra:['Rectus abdominis',[-.2,0,1],4,12],eo:['External oblique',[-1,0,.5],2,10],io:['Internal oblique',[-.8,0,.8],0,6],ta:['Transversus abdominis',[-.7,0,.8],-4,2],psoas:['Psoas major',[-1,0,.6],0,8],tlf:['Thoracolumbar fascia',[-.2,.2,-1],4,12],
 l1:['L1',[-.5,0,1]],l2:['L2',[-.5,0,1]],l3:['L3',[-.5,0,1]],l4:['L4',[-.5,0,1]],l5:['L5',[-.5,0,1]],l4_cut:['L4',[-1,0,.6]],l5_cut:['L5',[-1,0,.6]],sacrum:['Sacrum',[-.7,-.4,.4]],sacrum_cut:['Sacrum',[-1,-.3,.4]],disc_l3l4:['L3/L4 disc',[-.7,0,.7]],disc_l4l5:['L4/L5 disc',[-.7,0,.7]],disc_l5s1:['L5/S1 disc',[-.7,0,.7]],facets:['Facet joints',[-1,.2,-.6],7,10],roots_r:['Nerve',[-1,-.4,.4],6,9],inters:['Ligaments',[0,.2,-1],8,14],pelvis:['Pelvis',[-1,.4,.3]],ribs:['Ribs',[-1,.3,.4],10,16]};

const v=(damage,load,touch,inflam,alarm,worst,stress,focus,understanding)=>({damage,load,touch,inflam,alarm,worst,stress,focus,understanding});
const BACK=[
 {id:'backache',name:['Everyday ache','Low back pain, low impact'],story:['Your back is stiff in the morning and aches after a long day at the desk. You keep moving.','Morning stiffness and load-related ache with prolonged sitting. Function maintained.'],v:v(2,4,2,2,3,3,3,4,6),time:400},
 {id:'backscan',name:['“My scan shows a bulge”','Low back pain after imaging report'],story:['Same back. The report says “disc bulge”, and now you have stopped lifting and you worry about every twinge.','Same presentation. Report of a disc bulge, with new fear of lifting and hypervigilance.'],v:v(2,3,2,2,5,8,6,8,3),time:400},
 {id:'backlock',name:['“It locked up”','Acute low back pain, first week'],story:['You bent to pick up a sock and your back seized. It is very sore today.','Sudden onset with a low-load bend. Marked guarding. No signs that need medical review.'],v:v(2,5,3,6,5,5,5,6,5),time:3},
 {id:'backbend',name:['Bending still hurts','Persistent low back pain with learned protection'],story:['It has been years. You brace before you bend, and it hurts before you get far. Move the bend slider to see what the alarm expects.','Pain early in range with anticipatory bracing, years after onset. The bend slider raises central sensitisation here.'],v:v(1,3,2,1,7,7,5,7,4),time:400},
 {id:'backstrong',name:['12 weeks stronger','Low back pain, after 12-week program'],story:['The scan would look the same. You lift, bend and play with the kids again.','Imaging unchanged. Lifting tolerance, flexion and self-efficacy improved.'],v:v(2,5,2,1,2,1,2,3,9),time:480}];
const LEG=[{id:'backleg',name:['Pain down the leg','Lumbar radicular pain, disc herniation'],story:['It runs past your knee, with pins and needles in your foot. Most people recover well, with or without surgery.','Leg-dominant pain below the knee with L5 paraesthesia. Power and reflexes stable. This model has no separate neuropathic setting. Monitor neurology.'],v:v(4,4,3,5,5,5,5,6,5),time:21,flags:true}];
const sliders=worst=>[['alarm',['Fire alarm','Central sensitisation'],['How sensitive the nervous system is','Raised dorsal horn gain']],['worst',['Worst-case thinking','Pain catastrophising'],worst],['stress',['Stress, poor sleep','Stress and sleep loss'],['Worry, tension and broken sleep','Reduces descending inhibition']],['understanding',['Understanding pain','Pain reconceptualisation'],['Knowing what pain is and why it happens','Supports a protective appraisal of pain']]];

/* Bending: each vertebra turns on the one below, and the pelvis tips with a forward bend. Soft tissues are mixed from shapes worked
   out in blender/spine.py. Time: a herniation and the nerve beside it are mixed from shapes at each month. */
const curve=(X,Y)=>x=>{let i=0;while(i<X.length-2&&x>X[i+1])i++;const t=Math.max(0,Math.min(1,(x-X[i])/(X[i+1]-X[i])));return Y[i]+(Y[i+1]-Y[i])*t;};
const TIP=curve([-16,0,18,34,52],[0,0,12,26,50]),LEFT=curve([0,1,3,6,12],[1,.85,.55,.3,.2]);   // both are estimates: see the README
const healed=t=>(1-LEFT(t))/.8,HIPS=[-10.15,1.21];
const spin=(y,z,t,c)=>{const k=Math.cos(t),s=Math.sin(t);y-=c[0];z-=c[1];return [y*k-z*s+c[0],y*s+z*k+c[1]];};
/* roughly where a point on the spine ends up: share is how much of the bend happens below it, still holds the pelvis */
const lean=(p,d,share,still)=>{const r=Math.PI/180;let [y,z]=spin(p[1],p[2],d*share*r,[-.57,-.59]);if(!still)[y,z]=spin(y,z,TIP(d)*r,HIPS);return [p[0],y,z];};
function rig(){const RIG=JOINT_DATA.rig,rad=Math.PI/180;
function spline(X,y){const K=X.length,h=[],q=[],l=[1],m=[0],z=[0],c=[],b=[],d=[];for(let i=0;i<K-1;i++)h[i]=X[i+1]-X[i];for(let i=1;i<K-1;i++)q[i]=3*(y[i+1]-y[i])/h[i]-3*(y[i]-y[i-1])/h[i-1];
 for(let i=1;i<K-1;i++){l[i]=2*(X[i+1]-X[i-1])-h[i-1]*m[i-1];m[i]=h[i]/l[i];z[i]=(q[i]-h[i-1]*z[i-1])/l[i];}c[K-1]=0;
 for(let i=K-2;i>=0;i--){c[i]=(i?z[i]:0)-(i?m[i]:0)*c[i+1];b[i]=(y[i+1]-y[i])/h[i]-h[i]*(c[i+1]+2*c[i])/3;d[i]=(c[i+1]-c[i])/(3*h[i]);}
 return x=>{let i=0;while(i<K-2&&x>X[i+1])i++;const t=x-X[i];return y[i]+t*(b[i]+t*(c[i]+t*d[i]));};}
/* angle and turning point of every level */
function levels(d){const f=d>0?RIG.forward:RIG.back,A=[0],C=[RIG.iar[0]],P=[RIG.iar[0]];let t=0;for(let k=0;k<6;k++){const p=k?spin(RIG.iar[k][0],RIG.iar[k][1],A[k],RIG.iar[k-1]).map((x,i)=>x-RIG.iar[k-1][i]+P[k][i]):RIG.iar[0];t+=d*f[k]*rad;A.push(t);C.push(RIG.iar[k]);P.push(p);}return A.map((t,k)=>({k:Math.cos(t),s:Math.sin(t),c:C[k],p:P[k]}));}
return {
 skin(u,d,b64){u.lv=b64(d.w,Uint8Array);u.moving=true;u.sets={};
  for(const [s,key] of [['back','low'],['disc','disc']])if(d[key]){const q=b64(d[key].shape,Int16Array),B=new Float32Array(q.length);for(let i=0;i<q.length;i++)B[i]=q[i]/32000;u.sets[s]={B,mix:d[key].mix[0].map((_,k)=>spline(RIG[key],d[key].mix.map(r=>r[k])))};}
  if(d.len)u.len=spline(RIG.low,d.len);},
 apply(deg,set,m,hold){const u=m.userData,P=m.geometry.attributes.position.array,N=m.geometry.attributes.normal.array,B=u.base,sh=u.sets[set];
  if(!sh&&(set==='disc'||!deg)){P.set(B);N.set(u.bn);return;}
  let S=B;if(sh){if(!u.tmp)u.tmp=new Float32Array(B.length);S=u.tmp;S.set(B);sh.mix.forEach((g,k)=>{const w=g(deg),o=k*B.length;if(w)for(let i=0;i<S.length;i++)S[i]+=w*sh.B[o+i];});}
  if(set==='disc'){P.set(S);m.geometry.computeVertexNormals();return;}
  const tp=hold?0:TIP(deg)*rad,ck=Math.cos(tp),cs=Math.sin(tp),L=sh?null:levels(deg);
  for(let i=0;i<u.n;i++){const j=3*i;let y=S[j+1],z=S[j+2],ny,nz;
   if(L){const t=L[u.lv[i]],dy=y-t.c[0],dz=z-t.c[1];y=dy*t.k-dz*t.s+t.p[0];z=dy*t.s+dz*t.k+t.p[1];ny=u.bn[j+1]*t.k-u.bn[j+2]*t.s;nz=u.bn[j+1]*t.s+u.bn[j+2]*t.k;}
   y-=HIPS[0];z-=HIPS[1];P[j]=S[j];P[j+1]=y*ck-z*cs+HIPS[0];P[j+2]=y*cs+z*ck+HIPS[1];if(L){N[j]=u.bn[j];N[j+1]=ny*ck-nz*cs;N[j+2]=ny*cs+nz*ck;}}
  if(sh)m.geometry.computeVertexNormals();}
};}

const MUSCLE='Muscle responds within weeks: strength first, then size. Tendons adapt more slowly, over months.',FLUID='The outer edge has nerves and some blood supply; the inner part relies on fluid moving in and out.',BONE='Bone remodels over months, and loading keeps it strong.';
const DISCS=['disc_l1l2','disc_l2l3','disc_l3l4','disc_l4l5','disc_l5s1'],MUS=['long','ilio','multif','ql','ra','eo','io','ta','psoas','tlf'],TOP=['l5','sacrum','ann_top','ring_top','nuc_top'],SIDE=['l4_cut','l5_cut','sacrum_cut','ann_l4l5','ring_l4l5','nuc_l4l5','ann_l5s1','ring_l5s1','nuc_l5s1','pll_cut','lflav_cut'];
const EMERG='Go to an emergency department now';
window.JOINT={
 Word:'Low back',title:'The low back in 3D',store:'spine3d-',cid:'c:l',data:'spine-data.js',clin:true,each:true,light:.86,
 layers:LAYERS,parts:S,labels:LABELS,inner:['hern'],tint:{ring_l4l5:'#8F78CF',ring_l5s1:'#8F78CF',ring_top:'#8F78CF'},quiet:new Set(['ring_l4l5','ring_l5s1','ring_top','ann_top','nuc_top']),ghosts:'See-through ribs, pelvis and nerve sleeve',rims:[],rig,zoom:[12,240],spine:[0,17.5,-.6],
 nerves:u=>['cart','nuc','hern'].includes(u.layer)?0:u.layer==='disc'?.5:1,partNerve:'Nerves in the outer edge only.',
 noNerve:u=>u.layer==='cart'?'Cartilage can’t send a danger signal itself.':u.layer==='hern'?'This part can’t send a danger signal itself. It can irritate the nerve beside it.':'This part can’t send a danger signal itself.',
 isNerve:u=>u.layer==='nerve',
 look:(u,t,set)=>u.id==='root_l5'&&set==='disc'?['#F0803C',.8*(1-healed(t))]:null,
 adapt:{bone:BONE,ctx:BONE,disc:FLUID,nuc:FLUID,cart:'Cartilage has no blood supply. It is fed by joint fluid squeezed in and out as you move, and it responds slowly to regular load.',
  hern:'Many larger herniations shrink over months. Not all do, and people can recover either way.',nerve:'An irritated nerve can take weeks to months to settle. Comfortable movement is usually fine.',dura:'It moves and stretches a little every time you bend.',
  lig:'Ligaments adapt slowly, over months, and need load built up gradually.',ext:MUSCLE,deep:MUSCLE,abdo:MUSCLE,flex:MUSCLE,fas:'Fascia adapts slowly, over months, with regular load.'},
 sets:{
  back:{site:'lumbar',word:'low back',tab:'Low back',lengths:true,
   show:new Set(['l1','l2','l3','l4','l5','sacrum','facets','facart','ribs','pelvis',...DISCS,'all','pll','lflav','inters','iliolumb','roots','roots_r','root_l5',...MUS]),
   link:{ext:['ctx'],deep:['ctx'],abdo:['ctx'],flex:['ctx']},mute:new Set(['l1','l2','disc_l3l4','inters']),
   quick:[['spine','Just the spine',[],'side'],['ext',['Back muscles','Spinal extensors'],['ext'],'back'],['deep',['Deep back muscles','Deep segmental'],['deep'],'back'],['abdo',['Tummy muscles','Abdominal wall'],['abdo'],'front'],['flex',['Hip flexor','Psoas'],['flex'],'front'],['fas','Fascia',['fas'],'back'],['all','All muscles',['ext','deep','abdo','flex'],'side']],
   intro:{t:['A strong back that is built to bend','A mobile, load-tolerant column'],p:['Bend the back, turn it around, and tap any part to learn what it does. Use the buttons above to bring in a group of muscles.','Built from anatomical scan data. Change layers, move the spine and select any structure.'],q:['Five levels share every bend. Your back can get stronger with the right dose.','Motion is shared across segments. Capacity responds to graded loading.']},
   move:{label:'Bend forward and back',min:-16,max:52,load:0,toggle:'Hold the pelvis still',adds:'Bending changes the pain only in “Bending still hurts”, where the alarm has learned to expect it.',
    effect:(t,p)=>p.presetId==='backbend'&&t>0?{alarm:p.alarm+2*t/52}:null,
    note:'The number is the low back’s own bend. The slider covers the average range in healthy adults: about 52° forward and 16° back. Each level moves about 13 to 15° in total, and together they make one smooth bend. The pelvis tips forward too, unless you hold it still. Muscles deepen in colour as they shorten and go paler as they lengthen. They are cut at about T10 and at the hip.'},
   viewList:[['side','Side','Side'],['front','Front','Front'],['back','Back','Back'],['close','Close-up','One level, close up']],
   views:{side:[-1,.06,.12],front:[-.12,.05,1],back:[-.15,.08,-1],close:[-1,.12,-.35]},
   hide:{close:new Set([...MUS,'ribs','pelvis','iliolumb'])},flatten:[],
   follow:(t,view,still)=>{const near=view==='close',c=near?[0,3.6,-.6]:[0,8,0],p=lean(c,t,near?.2:.45,still);return p.map((x,i)=>x-c[i]);},spineAt:(t,still)=>lean([0,17.5,-.6],t,.75,still),
   target:(k,on)=>k==='close'?[0,3.6,-.6]:[0,on.ctx?5:6,k==='side'?-.5:0],fit:(k,on)=>k==='close'?[11,12]:on.ctx?[50,34]:[37,26],
   stories:BACK,sliders:sliders('“My disc is bulging. If I bend, I’ll make it worse”'),
   words:[['You have a disc bulge','Half of 40-year-olds without back pain have one too. It may be part of your pain, and it doesn’t decide what you can do.'],['Your spine is crumbling','These are changes that are common with age. Your back is living tissue, and it can still get stronger.'],['You have the back of an 80-year-old','Disc changes show up in more than a third of 20-year-olds without pain.'],['Don’t bend your back when you lift','Backs are built to bend. Start with light things and build up.'],['Your core is weak','Your back is strong and sensitive right now. We can build on that.'],['Your vertebra has slipped','This finding is often there in people without back pain. Your EP can help you build strength around it.'],['I’ve wrecked it again','Flare-ups are part of recovery. Drop back a step for a few days, then build again.'],['I need a scan to know what’s wrong','Most back pain gets better without one. Scans help when there are signs of something serious.']],
   scan:{t:'Common in backs that don’t hurt',p:'Scan findings in people with no back pain, by age.',ages:[20,30,40,50,60,70,80],start:2,
    rows:[[['Disc changes','Disc degeneration'],'',[37,52,68,80,88,93,96]],['Disc bulge','',[30,40,50,60,69,77,84]],['Disc protrusion','',[29,31,33,36,38,40,43]],[['Facet joint changes','Facet degeneration'],'',[null,null,18,32,50,69,83]]],
    ask:'These findings are common without pain, and sometimes part of the picture. In people under 50, some are seen more often in those who have back pain.',src:a('Brinjikji et al. 2015',BRINJIKJI)+' and '+a('Brinjikji et al. 2015, with and without pain','https://www.ajnr.org/content/36/12/2394')+', American Journal of Neuroradiology'},
   scanWords:[['Disc bulge','The disc edge sits a little wider than the bone. Half of 40-year-olds without back pain have one.'],['Disc degeneration','Changes that are common with age. Discs hold less water and may lose some height.'],['Annular fissure','A small gap in the outer ring of the disc. Seen in about 1 in 5 people without back pain.'],['Facet joint arthritis','Changes in the small joints at the back of the spine. More common with age, with or without pain.'],['Stenosis','Less room around the nerves. Some narrowing is common after 60. Marked narrowing can cause symptoms, so <strong>ask your doctor or EP what this means for you</strong>.'],['Spondylolysis','A gap in a small bridge of bone at the back of a vertebra. Found in about 1 in 9 adults in one study, with no clear link to back pain.'],['Spondylolisthesis','One vertebra sits slightly forward of the next. It is often present without being the cause of pain.'],['Modic changes','Changes in the bone next to a disc. Some types are seen more often in people with back pain, so ask what it means for you.']]},
  disc:{site:'lumbar',word:'low back',tab:'Disc and nerve',
   show:new Set([...SIDE,...TOP,'hern','root_l5','roots','dura','cauda']),mute:new Set(['cauda']),
   intro:{t:['Discs are living tissue','Disc, root and recovery'],p:['Look inside a disc and see the nerve beside it. Move the slider to see what often happens over a year.','L4/L5 paracentral extrusion with the traversing L5 root. The time course is illustrative.'],q:['Most people with leg pain from a disc recover well.','Recovery and imaging change are only loosely related.']},
   move:{label:'Give it time',min:0,max:12,step:.5,load:0,over:'Many shrink like this, not all',adds:'As the nerve settles, the signals drop.',
    format:t=>t===0?'Week 0':t===.5?'Week 2':'Month '+t,
    effect:(t,p)=>{if(p.presetId!=='backleg')return null;const h=healed(t);return {damage:p.damage-3*h,touch:p.touch-h,inflam:p.inflam-4*h,alarm:p.alarm-2*h};},
    note:'This shows a larger herniation. Small bulges shrink less often, and people can still feel better. One year after sciatica, about a third still had a visible herniation whether or not they had recovered ('+a('el Barzouhi et al. 2013','https://repub.eur.nl/pub/39542')+'). The speed shown is an illustration.'},
   viewList:[['cut','Cut open','Side, cut open'],['top','Above','From above, cut across the disc'],['near','Nerve','The nerve, close up']],
   views:{cut:[-1,.12,-.12],top:[-.06,1,-.42],near:[-1,.25,-.9]},hide:{cut:new Set(TOP),near:new Set(TOP),top:new Set([...SIDE,'roots'])},flatten:[],
   clip:{top:[[0,-.94,.34],3.75]},spineAt:()=>[0,9,.6],
   target:k=>k==='top'?[0,3.5,-.4]:k==='near'?[-.4,3.2,-1]:[0,2.6,-.8],fit:k=>k==='top'?[8.5,9]:k==='near'?[5.5,6]:[11.5,11],
   stories:LEG,sliders:sliders('“The disc is crushing my nerve. It will never heal”'),
   words:[['You’ve slipped a disc','Discs are firmly attached, so they can’t slip. They can bulge, and many larger bulges shrink with time.'],['The disc is crushing my nerve','The nerve is irritated, and nerves can settle. Many herniations shrink over months.'],['I’ll need surgery','Most people recover without it. It is a good option for some, and it can speed things up.']],
   scan:{t:'Herniations that shrank without surgery',p:'Share of people whose disc herniation shrank, pooled from 31 studies. Most of this happened within six months.',rows:[['Sequestration','a piece has come away',88],['Extrusion','as shown here',67],['Protrusion','',38],['Bulge','',13]],src:a('Meta-analysis of 31 studies, 2023','https://pubmed.ncbi.nlm.nih.gov/37559207/')},
   scanWords:[['Protrusion, extrusion, sequestration','Names for how far disc material has moved out. The larger ones are the most likely to shrink.'],['Nerve root compression','Something is touching or pressing on a nerve. It matters most when it matches your symptoms, so ask what it means for you.']]}},
 flags:[
  [EMERG,'You have numbness around the genitals, back passage or inner thighs, new bladder, bowel or sexual problems, or pain, weakness or numbness in both legs','Possible '+a('cauda equina syndrome','https://www.rah.sa.gov.au/assets/general-images/Acute-Cauda-Equina-Syndrome.pdf')],
  [EMERG,'Your leg is very weak or getting weaker, or your foot has started to drop','Possible '+a('progressive nerve compression',CARE)],
  [EMERG,'Your back pain started with a major fall or accident','Possible '+a('fracture',CARE)],
  [EMERG,'You have sudden, severe back pain with collapse or faintness, and moving doesn’t change it','Possible '+a('aortic aneurysm or another internal cause',CARE)],
  ['Urgent, same day','You have back pain with a fever or feel unwell, especially with a weak immune system, a recent infection or surgery, or injecting drug use','Possible '+a('spinal infection',FRAME)+'. About half have no fever'],
  ['Urgent','You have new back pain after a minor fall or lift, and you are over 50, have osteoporosis or take long-term steroids','Possible '+a('fracture',CARE)],
  ['Urgent','You have had cancer and have new or worsening back pain, or you have night pain that no position eases, or weight loss you can’t explain','Possible '+a('cancer in the spine',FRAME)+'. Weight loss over 5% in 3 to 6 months is significant. Night pain alone is common'],
  ['Urgent','You have unsteady walking or clumsy hands along with back or neck pain','Possible '+a('spinal cord compression',CARE)],
  ['','Back or buttock pain began before age 45, has lasted over 3 months, wakes you in the second half of the night and eases with movement','Possible axial spondyloarthritis. '+a('NICE','https://pmc.ncbi.nlm.nih.gov/articles/PMC6014432')+' refers when four or more extra criteria are met']]
};
})();
