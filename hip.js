/* The hip and pelvis: wording, layers, views and movement. joint.js runs the page.
   [client, clinician] pairs follow the Client / Clinician switch. A plain string is shared by both. */
(function(){
'use strict';
const HERE=/github\.io$|^localhost$|^127\./.test(location.hostname)?'':'https://banananadia13.github.io/pace-pain-sandbox/';
const LAYERS={
 bone:{name:'Bones',color:'#E6D5B4',on:true,rough:.58},
 ctx:{name:['Lower spine','Lumbar spine'],color:'#C4C0B8',on:true,rough:.7},
 cart:{name:'Articular cartilage',color:'#6FAEDF',on:true,rough:.28,note:'added'},
 lab:{name:'Labrum',color:'#C3A6FF',on:true,rough:.45},
 disc:{name:'Discs',color:'#B9A6E8',on:true,rough:.45},
 lig:{name:'Ligaments',color:'#4FA893',on:true,rough:.4},
 cap:{name:'Joint capsule',color:'#9DB5CE',on:false,rough:.5,ghost:.32},
 bur:{name:'Bursae',color:'#8F9BFF',on:true,rough:.4,ghost:.6},
 glut:{name:['Buttock muscles (glutes)','Gluteal muscles'],color:'#C0524A',on:false,about:['Gluteus maximus pushes the thigh back. Medius and minimus sit partly under it and keep the pelvis level when you stand on one leg.','Gluteus maximus extends the hip. Medius and minimus abduct it and control the pelvis in single-leg stance.'],rough:.55,ghost:.5},
 flex:{name:'Hip flexors',color:'#E08A5B',on:false,about:['These muscles lift the thigh. Psoas major and iliacus do most of the work, and the others help.','Psoas major and iliacus are the primary hip flexors. Rectus femoris, sartorius, tensor fasciae latae and pectineus assist.'],rough:.55,ghost:.6},
 rot:{name:['Deep hip muscles','Deep rotators'],color:'#B0527A',on:false,about:['Small, deep muscles close to the joint. They help steady the ball in the socket and turn the thigh.','Short external rotators close to the joint, thought to help compress and centre the femoral head.'],rough:.55,ghost:.5},
 add:{name:['Inner thigh muscles','Adductors'],color:'#D9808C',on:false,about:['These bring the leg inward and help steady the pelvis when you walk.','Hip adductors. They also assist flexion or extension, depending on hip position.'],rough:.55,ghost:.5},
 ham:{name:'Hamstrings',color:'#96443C',on:false,about:['These start at the sitting bone. They push the thigh back and bend the knee.','Hip extensors and knee flexors from the ischial tuberosity.'],rough:.55,ghost:.5},
 back:{name:'Deep back muscles',color:'#C4704A',on:false,about:['Deep muscles beside the spine that help steady the low back and pelvis.','Deep lumbar muscles that contribute to segmental and lumbopelvic control.'],rough:.55,ghost:.5},
 fas:{name:'Fascia',color:'#D9C7B8',on:false,rough:.5,ghost:.4}
};
/* id: [name, layer, what it is, note] */
const S={
 femur:['Femur (thigh bone)','bone',['The longest bone in the body. Its round head sits deep in the hip socket.','The head is about two-thirds of a sphere on an angled neck. Periosteum and subchondral bone are innervated. The cartilage over them is not.']],
 ilium_r:['Pelvic bone (right)','bone',['Forms the hip socket and joins the sacrum at the back.','Ilium, ischium and pubis fuse at the acetabulum. The auricular surface of the ilium meets the sacrum at the SIJ.']],
 ilium_l:['Pelvic bone (left)','bone',['Forms the hip socket and joins the sacrum at the back.','Ilium, ischium and pubis fuse at the acetabulum. The auricular surface of the ilium meets the sacrum at the SIJ.']],
 sacrum:['Sacrum','bone',['The wedge-shaped base of the spine. It sits between the two pelvic bones.','Five fused vertebrae. Its wedge shape and ridged joint surfaces help the SIJ resist sliding.']],
 coccyx:['Coccyx (tailbone)','bone',['The small bone at the bottom of the spine.','Attachment for part of gluteus maximus, the pelvic floor and the sacrospinous ligament.']],
 spine:['Lower spine (T12 to L4)','ctx',['The bones where the psoas muscle starts.','T12 to L4. Psoas major arises from the vertebral bodies, discs and transverse processes.']],
 spined:['Lower spine discs','ctx',['Cushions between the bones of the lower spine.','Intervertebral discs T12/L1 to L4/L5.']],
 l5:['L5 vertebra','ctx',['The lowest back vertebra.','Joins the sacrum at L5/S1 and the pelvis through the iliolumbar ligaments.'],`<p class="say">The low back can refer pain to the buttock and hip. Pain down the leg? <a href="${HERE}spine.html">See the low back page</a></p>`],
 fcart:['Femoral head cartilage','cart',['A smooth layer that lets the ball glide. Joint fluid feeds it as you move.','Hyaline cartilage over the head, except at the fovea. It has no nerves or blood vessels, and synovial fluid feeds it under cyclic load.']],
 acart:['Socket cartilage','cart',['Lines the hip socket in a horseshoe shape.','The lunate surface of the acetabulum. The fossa in the middle holds fat and the ligamentum teres.']],
 sicart_r:['SIJ cartilage (right)','cart',['Covers the joint surface between the sacrum and the pelvis.','Cartilage on the auricular surface. The sacral side is thicker than the iliac side.']],
 sicart_l:['SIJ cartilage (left)','cart',['Covers the joint surface between the sacrum and the pelvis.','Cartilage on the auricular surface. The sacral side is thicker than the iliac side.']],
 labrum:['Labrum','lab',['A ring of firm, rubbery tissue around the rim of the socket. It deepens the socket and helps seal in the joint fluid.','Fibrocartilage ring attached to the acetabular rim. It deepens the acetabulum and helps maintain the fluid seal.'],'<p class="know"><strong>Did you know?</strong> In a study of 55 hips, the labrum gave the socket about 28% more surface (<a href="https://pubmed.ncbi.nlm.nih.gov/11757858/" target="_blank" rel="noopener">Tan et al. 2001</a>). On MRI, 54% of people without hip pain have a labral tear (<a href="https://bjsm.bmj.com/content/52/9/581.full" target="_blank" rel="noopener">Heerey et al. 2018</a>).</p><p><strong>As the hip bends:</strong> the labrum stays fixed to the rim of the socket while the ball turns inside it. Near full bend, the neck of the thigh bone comes close to its front edge.</p>'],
 symph:['Pubic symphysis disc','disc',['Joins the pelvic bones at the front.','Fibrocartilage disc between the pubic bones, reinforced by the superior and inferior pubic ligaments.']],
 disc_l5s1:['L5/S1 disc','disc',['The cushion between the spine and the sacrum.','Intervertebral disc between L5 and S1. Nerve endings sit mainly in the outer annulus.'],`<p class="say">Pain down the leg? <a href="${HERE}spine.html">See the low back page</a></p>`],
 iliofem:['Iliofemoral ligament','lig',['A very strong ligament at the front of the hip. It tightens as the leg goes back.','Runs from the anterior inferior iliac spine to the intertrochanteric line. Limits extension and external rotation.']],
 pubofem:['Pubofemoral ligament','lig',['Supports the lower front of the hip.','Runs from the pubis to the lower capsule. Limits abduction and external rotation.']],
 ischiofem:['Ischiofemoral ligament','lig',['Supports the back of the hip.','Spirals from the ischium to the femoral neck. Limits internal rotation.']],
 ligteres:['Ligamentum teres','lig',['A small ligament from the socket to the head of the femur.','Runs from the acetabular notch to the fovea of the femoral head. Innervated, with a small role in stability.']],
 si_ant:['Front sacroiliac ligaments','lig',['Strong bands that hold the sacrum and pelvis together at the front.','Anterior sacroiliac ligaments. A thickening of the front of the SIJ capsule.']],
 si_post:['Back sacroiliac ligaments','lig',['Strong bands that hold the sacrum and pelvis together at the back.','Posterior sacroiliac ligaments, including the long dorsal ligament.']],
 si_int:['Deep sacroiliac ligaments','lig',['Short, very strong bands that sit deep behind the joint.','Interosseous sacroiliac ligaments. They fill the space behind the joint and are the strongest of the group.']],
 sacrotub:['Sacrotuberous ligament','lig',['Runs from the sacrum to the sitting bone.','Runs from the sacrum and coccyx to the ischial tuberosity. Resists nutation of the sacrum.']],
 sacrospin:['Sacrospinous ligament','lig',['Runs from the sacrum to the side of the pelvis.','Runs from the sacrum and coccyx to the ischial spine. Resists nutation of the sacrum.']],
 iliolumb:['Iliolumbar ligament','lig',['Links the lowest vertebra to the pelvis.','Runs from the L5 transverse process to the iliac crest. Limits movement of L5 on the sacrum.']],
 capsule:['Hip joint capsule','cap',['A strong sleeve around the hip joint.','Runs from the acetabular rim to the femoral neck, thickened by three ligaments. Supplied by branches of the femoral, obturator and sciatic nerves, among others.']],
 trochb:['Trochanteric bursae','bur',['Slippery cushions at the side of the hip.','Bursae between the gluteal tendons and the greater trochanter.'],'Bursitis was found in 20% of 877 people with side-of-hip pain. Tendon change was found in 50%.'],
 gmax:['Gluteus maximus','glut',['The big buttock muscle. It drives you up stairs and out of a chair.','Hip extensor and external rotator. Inserts into the iliotibial band and the gluteal tuberosity. Inferior gluteal nerve.']],
 gmed:['Gluteus medius','glut',['Keeps the pelvis level when you stand on one leg. Its tendon is often involved in side-of-hip pain.','Hip abductor that controls pelvic drop in single-leg stance. Superior gluteal nerve. Its tendon is often involved in greater trochanteric pain syndrome.']],
 gmin:['Gluteus minimus','glut',['Lies under gluteus medius and works with it.','Deep hip abductor on the front facet of the greater trochanter. Superior gluteal nerve.']],
 piri:['Piriformis','rot',['Runs from the sacrum to the top of the femur and helps turn the hip.','External rotator with the hip extended, abductor with the hip flexed. Nerve to piriformis.']],
 psoas:['Psoas major','flex',['A main hip flexor. It runs from the lower spine (T12 to L5) to the top of the thigh bone. It lifts the thigh and helps support the low back.','Arises from T12 to L5 and inserts on the lesser trochanter with iliacus. Primary hip flexor. Ventral rami of L1 to L3.']],
 iliacus:['Iliacus','flex',['A main hip flexor. It lines the inside of the pelvis, then joins the psoas tendon to lift the thigh.','Arises from the iliac fossa and joins the psoas tendon at the lesser trochanter. Primary hip flexor. Femoral nerve.']],
 rf:['Rectus femoris','flex',['One of the four quads. It crosses the hip and the knee, so it helps lift the thigh and straighten the knee, as in kicking or sprinting.','Arises from the anterior inferior iliac spine and the rim above the acetabulum. The only quadriceps muscle that crosses the hip. Femoral nerve.']],
 sart:['Sartorius','flex',['A long strap that crosses the front of the thigh. It helps bend the hip, turn the thigh out and bend the knee.','Runs from the anterior superior iliac spine to the pes anserinus. Flexes, abducts and externally rotates the hip, and flexes the knee. Femoral nerve.']],
 tfl:['Tensor fasciae latae','flex',['A small muscle at the front and side of the hip. It helps lift the thigh forward and out to the side.','Runs from the front of the iliac crest to the iliotibial band. Flexes, abducts and internally rotates the hip. Superior gluteal nerve.']],
 pect:['Pectineus','flex',['A short muscle from the front of the pelvis to the thigh. It helps lift the thigh and bring it inward.','Runs from the superior pubic ramus to the pectineal line. Flexes and adducts the hip. Femoral nerve, sometimes with an obturator branch.']],
 addl:['Adductor longus','add',['An inner thigh muscle. It brings the leg inward and helps lift the thigh.','Runs from the body of the pubis to the middle of the linea aspera. Obturator nerve.']],
 addb:['Adductor brevis','add',['A short inner thigh muscle that sits under adductor longus.','Runs from the inferior pubic ramus to the upper linea aspera. Obturator nerve.']],
 addm:['Adductor magnus','add',['The largest inner thigh muscle. It brings the leg inward and helps push the thigh back.','Adductor part: obturator nerve. Hamstring part: from the ischial tuberosity, tibial part of the sciatic nerve. A strong hip extensor when the hip is flexed.']],
 grac:['Gracilis','add',['A thin inner thigh muscle that crosses the hip and the knee.','Runs from the pubis to the pes anserinus. Obturator nerve.']],
 obint:['Obturator internus and gemelli','rot',['Deep muscles that wrap from inside the pelvis to the top of the thigh bone. They help steady and turn the hip.','Obturator internus turns around the ischium to the greater trochanter, joined by the two gemelli. External rotators of the extended hip.']],
 obext:['Obturator externus','rot',['A deep muscle under the hip joint that helps steady and turn the hip.','Runs from the outer obturator membrane to the trochanteric fossa. External rotator. Obturator nerve.']],
 quadf:['Quadratus femoris','rot',['A short, flat muscle from the sitting bone to the thigh bone. It helps turn the hip out.','Runs from the ischial tuberosity to the quadrate tubercle. External rotator. Nerve to quadratus femoris.']],
 bfl:['Biceps femoris (long head)','ham',['The outer hamstring. It starts at the sitting bone, pushes the thigh back and bends the knee.','Runs from the ischial tuberosity to the head of the fibula. Tibial part of the sciatic nerve.']],
 st:['Semitendinosus','ham',['An inner hamstring. It starts at the sitting bone, pushes the thigh back and bends the knee.','Runs from the ischial tuberosity to the pes anserinus. Tibial part of the sciatic nerve.']],
 sm:['Semimembranosus','ham',['The deeper inner hamstring. It starts at the sitting bone, pushes the thigh back and bends the knee.','Runs from the ischial tuberosity to the back of the medial tibial condyle. Tibial part of the sciatic nerve.']],
 ql:['Quadratus lumborum','back',['A deep muscle from the top of the pelvis to the lowest rib. It helps steady the low back and hitch the hip.','Runs from the iliac crest to the twelfth rib and the lumbar transverse processes. Subcostal nerve and L1 to L4.']],
 multif:['Multifidus','back',['Small deep back muscles beside the spine.','Deep segmental extensor of the lumbar spine. Medial branches of the dorsal rami.']],
 tlf:['Thoracolumbar fascia','fas',['A strong sheet that links the back and buttock muscles.','Posterior layer. Transfers load between latissimus dorsi and the opposite gluteus maximus.']]
};
const LABELS={labrum:['Labrum',[-.2,.8,.7]],psoas:['Psoas major',[-.2,.3,1],14,22],iliacus:['Iliacus',[-.2,.4,1],6,11],rf:['Rectus femoris',[-.1,0,1],-14,-7],sart:['Sartorius',[-.1,0,1],-4,4],tfl:['Tensor fasciae latae',[-1,0,.5],3,8],pect:['Pectineus',[.2,0,1],-6,-1],
 addl:['Adductor longus',[.3,0,1],-12,-5],addb:['Adductor brevis',[.3,0,1]],addm:['Adductor magnus',[.4,0,-.6],-15,-8],grac:['Gracilis',[1,0,.2],-16,-8],obint:['Obturator internus',[-.3,.2,-1]],obext:['Obturator externus',[0,-.4,1]],quadf:['Quadratus femoris',[-.3,0,-1]],
 bfl:['Biceps femoris',[-.4,0,-1],-17,-9],st:['Semitendinosus',[.3,0,-1],-15,-7],sm:['Semimembranosus',[.6,0,-1],-19,-12],ql:['Quadratus lumborum',[-.4,.2,-1]],spine:['Lower spine',[.2,0,1],18,24],
 femur:['Femur',[0,0,1],-14,-8],ilium_r:['Pelvis',[-.4,.5,.6],9,14],ilium_l:['Pelvis',[.4,.5,.6],9,14],sacrum:['Sacrum',[0,.2,-1]],coccyx:['Coccyx',[0,-1,-.3]],l5:['L5',[0,.1,1]],fcart:['Cartilage',[.2,.6,1]],acart:['Socket',[-1,0,.2]],
 sicart_r:['SIJ',[-.4,1,.4]],sicart_l:['SIJ',[.4,1,.4]],symph:['Pubic symphysis',[0,0,1]],disc_l5s1:['L5/S1 disc',[0,0,1]],iliofem:['Iliofemoral ligament',[-.3,-.3,1]],ischiofem:['Ischiofemoral ligament',[-.2,0,-1]],pubofem:['Pubofemoral ligament',[.5,-.5,1]],
 si_post:['Sacroiliac ligaments',[-.3,.5,-1]],sacrotub:['Sacrotuberous ligament',[-.3,-.4,-1],-3,0],sacrospin:['Sacrospinous ligament',[-.6,0,1]],iliolumb:['Iliolumbar ligament',[-.6,.4,1]],capsule:['Capsule',[-.3,-.2,1]],trochb:['Bursae',[-1,0,-.4]],
 gmax:['Gluteus maximus',[-.3,0,-1]],gmed:['Gluteus medius',[-1,.4,.2],4,10],gmin:['Gluteus minimus',[-.6,.2,1],3,8],piri:['Piriformis',[-.4,.4,-1]],multif:['Multifidus',[-.3,.3,-1]],tlf:['Thoracolumbar fascia',[.2,.3,-1]]};

const v=(damage,load,touch,inflam,alarm,worst,stress,focus,understanding)=>({damage,load,touch,inflam,alarm,worst,stress,focus,understanding});
const HIP=[
 {id:'hipache',name:['Everyday ache','Hip OA, low impact'],story:['Your X-ray shows some arthritis. Your hip aches after a long walk, and you keep going.','Radiographic hip OA with mild load-related ache. Active, with good self-efficacy.'],v:v(2,4,2,2,3,3,3,4,6),time:400},
 {id:'hipscan',name:['“My scan shows a tear”','Hip pain after imaging report'],story:['Same hip. The report says “labral tear”, and now you avoid bending and sitting low.','Same presentation. Report of a labral tear, with new fear of flexion and low sitting.'],v:v(2,3,2,2,5,8,6,8,3),time:400},
 {id:'hipside',name:['Sore on the side','Gluteal tendinopathy'],story:['It hurts to lie on that side and climb stairs.','Lateral hip pain with side-lying, stairs and single-leg load.'],v:v(1,5,4,2,5,5,5,6,5),time:120},
 {id:'hipstrong',name:['12 weeks stronger','Hip pain, after 12-week program'],story:['The scan would look the same. You walk further and sleep on that side again.','Imaging unchanged. Walking tolerance, sleep and self-efficacy improved.'],v:v(2,5,2,1,2,1,2,3,9),time:480}];
const SIJ=[
 {id:'sijache',name:['Everyday ache','SIJ-area pain, low impact'],story:['One side of your low back and buttock aches when you stand for a long time.','Unilateral low back and buttock pain with prolonged standing. Function maintained.'],v:v(1,4,2,2,4,4,4,5,5),time:120},
 {id:'sijout',name:['“My pelvis is out”','SIJ-area pain with nocebo language'],story:['Same ache. You were told your pelvis is out of place, so you brace and avoid bending.','Same presentation. An “out of place” explanation, with bracing and avoidance of flexion.'],v:v(1,3,2,2,6,8,6,8,3),time:120},
 {id:'pgp',name:['Pregnancy and pelvic pain','Pregnancy-related pelvic girdle pain'],story:['Rolling over in bed and standing on one leg hurt.','Pain with rolling in bed, single-leg stance and asymmetric load.'],v:v(1,5,3,3,5,5,6,6,5),time:60},
 {id:'sijstrong',name:['12 weeks stronger','SIJ-area pain, after 12-week program'],story:['You lift, walk and bend without bracing.','Lifts, walks and flexes without protective bracing.'],v:v(1,5,2,1,2,1,2,3,9),time:200}];
const sliders=worst=>[['alarm',['Fire alarm','Central sensitisation'],['How sensitive the nervous system is','Raised dorsal horn gain']],['worst',['Worst-case thinking','Pain catastrophising'],worst],['stress',['Stress, poor sleep','Stress and sleep loss'],['Worry, tension and broken sleep','Reduces descending inhibition']],['understanding',['Understanding pain','Pain reconceptualisation'],['Knowing what pain is and why it happens','Supports a protective appraisal of pain']]];

/* How it moves. Hip: the thigh turns about the centre of the femoral head, and the pelvis tips back with it. The muscles,
   ligaments and labrum are mixed from shapes worked out in blender/motion.py, where each fibre runs its real path round the bones
   and each muscle keeps its volume. SIJ: the sacrum, L5 and tailbone nod between fixed pelvic bones. */
function rig(meshes){const RIG=JOINT_DATA.rig,SAC=RIG.sac,X=RIG.angles,K=X.length;
/* natural cubic spline through the values at the worked-out angles */
function spline(y){const h=[],a=[],l=[1],m=[0],z=[0],c=[],b=[],d=[];for(let i=0;i<K-1;i++)h[i]=X[i+1]-X[i];for(let i=1;i<K-1;i++)a[i]=3*(y[i+1]-y[i])/h[i]-3*(y[i]-y[i-1])/h[i-1];
 for(let i=1;i<K-1;i++){l[i]=2*(X[i+1]-X[i-1])-h[i-1]*m[i-1];m[i]=h[i]/l[i];z[i]=(a[i]-h[i-1]*z[i-1])/l[i];}c[K-1]=0;
 for(let i=K-2;i>=0;i--){c[i]=(i?z[i]:0)-(i?m[i]:0)*c[i+1];b[i]=(y[i+1]-y[i])/h[i]-h[i]*(c[i+1]+2*c[i])/3;d[i]=(c[i+1]-c[i])/(3*h[i]);}
 return x=>{let i=0;while(i<K-2&&x>X[i+1])i++;const t=x-X[i];return y[i]+t*(b[i]+t*(c[i]+t*d[i]));};}
return {
 skin(u,d,b64){const w=b64(d.w,Uint8Array);u.f=!d.shape&&w[0]===255;u.s=new Float32Array(u.n);for(let i=0;i<u.n;i++)u.s[i]=w[2*i+1]/255;u.moving=true;
  if(d.shape){const q=b64(d.shape,Int16Array),B=new Float32Array(q.length);for(let i=0;i<q.length;i++)B[i]=q[i]/32000;u.shape=B;const at0=X.indexOf(0);u.mix=d.mix[0].map((_,k)=>spline(d.mix.map(r=>r[k]-d.mix[at0][k])));}
  if(d.len)u.len=spline(d.len);},
 apply(deg,set,m){const u=m.userData,P=m.geometry.attributes.position.array,N=m.geometry.attributes.normal.array,B=u.base;
  if(!deg){P.set(B);N.set(u.bn);return;}
  if(set==='hip'){const tip=deg*RIG.tilt,t=-(u.f?deg:tip)*Math.PI/180,c=Math.cos(t),s=Math.sin(t);let S=B;
   if(u.shape){if(!u.tmp)u.tmp=new Float32Array(B.length);S=u.tmp;S.set(B);u.mix.forEach((g,k)=>{const w=g(deg),o=k*B.length;for(let i=0;i<S.length;i++)S[i]+=w*u.shape[o+i];});}
   for(let j=0;j<S.length;j+=3){const y=S[j+1],z=S[j+2];P[j]=S[j];P[j+1]=y*c-z*s;P[j+2]=y*s+z*c;}
   if(u.shape)m.geometry.computeVertexNormals();else for(let j=0;j<N.length;j+=3){const y=u.bn[j+1],z=u.bn[j+2];N[j]=u.bn[j];N[j+1]=y*c-z*s;N[j+2]=y*s+z*c;}return;}
  const t=deg*Math.PI/180;for(let i=0;i<u.n;i++){const j=3*i,g=u.s[i]*t,c=Math.cos(g),s=Math.sin(g),y=B[j+1]-SAC[1],z=B[j+2]-SAC[2];P[j]=B[j];P[j+1]=y*c-z*s+SAC[1];P[j+2]=y*s+z*c+SAC[2];}
  m.geometry.computeVertexNormals();}
};}

const link=(t,u)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const HEEREY='<a href="https://bjsm.bmj.com/content/52/9/581.full" target="_blank" rel="noopener">Heerey et al. 2018</a>',FRANK='<a href="https://scholars.houstonmethodist.org/en/publications/prevalence-of-femoroacetabular-impingement-imaging-findings-in-as-2/" target="_blank" rel="noopener">Frank et al. 2015</a>';
const HIPPAIN='https://www.aafp.org/pubs/afp/issues/2014/0101/p27.html';
const MUSCLE='Muscle responds within weeks: strength first, then size. Tendons adapt more slowly, over months.';
const GLUT=['gmax','gmed','gmin'],FLEX=['psoas','iliacus','rf','sart','tfl','pect'],ROT=['piri','obint','obext','quadf'],ADD=['addl','addb','addm','grac'],HAM=['bfl','st','sm'],HIPMUS=[...GLUT,...FLEX,...ROT,...ADD,...HAM];
window.JOINT={
 Word:'Hip',title:'The hip and pelvis in 3D',store:'hip3d-',cid:'c:h',data:'hip-data.js',clin:true,each:true,solid:true,light:.86,
 layers:LAYERS,parts:S,labels:LABELS,inner:['disc_l5s1'],tint:{},ghosts:'See-through muscles, fascia, bursae and capsule',rims:[],rig,zoom:[16,200],spine:[8.4,16,-3.5],
 nerves:u=>u.layer==='cart'?0:(u.layer==='lab'||u.layer==='disc')?0.5:1,partNerve:'Nerves in the outer edge only.',
 adapt:{bone:'Bone remodels over months, and loading keeps it strong.',ctx:'Bone remodels over months, and loading keeps it strong.',
  cart:'Cartilage has no blood supply. It is fed by joint fluid squeezed in and out as you move, and it responds slowly to regular load.',
  lab:'The outer edge has nerves and some blood supply; the inner part relies on fluid moving in and out.',disc:'The outer edge has nerves and some blood supply; the inner part relies on fluid moving in and out.',
  lig:'Ligaments adapt slowly, over months, and need load built up gradually.',cap:'An irritated, tight capsule loosens gradually. Regular movement within comfort helps.',
  bur:'An irritated bursa usually calms within days to weeks when the load is right.',glut:MUSCLE,flex:MUSCLE,rot:MUSCLE,add:MUSCLE,ham:MUSCLE,back:MUSCLE,fas:'Fascia adapts slowly, over months, with regular load.'},
 sets:{
  hip:{site:'hip',word:'hip',tab:'Hip joint',lengths:true,
   show:new Set(['femur','ilium_r','ilium_l','sacrum','fcart','acart','labrum','iliofem','pubofem','ischiofem','ligteres','capsule','trochb','l5','disc_l5s1','spine','spined',...HIPMUS]),
   layerOn:{ctx:false,disc:false},mute:new Set(['l5','disc_l5s1','spine','trochb']),link:{flex:['ctx','disc'],ctx:['disc']},
   quick:[['joint','Just the joint',[],'front'],['labrum','Labrum',[],'socket','labrum'],['flex','Hip flexors',['flex'],'front'],['glut',['Glutes','Gluteals'],['glut'],'side'],['rot',['Deep hip muscles','Deep rotators'],['rot'],'back'],['add',['Inner thigh','Adductors'],['add'],'front'],['ham','Hamstrings',['ham'],'back'],['all','All muscles',['glut','flex','rot','add','ham'],'front']],
   intro:{t:'A deep, strong ball and socket',p:['Turn the hip, bend it, and tap any part to learn what it does. Use the buttons above to bring in the labrum or a group of muscles.','Built from anatomical scan data. Change layers, move the joint and select any structure.'],q:['The hip is built to move through a big range and carry load. It can get stronger with the right dose.','The hip has a large range and a high load capacity. Both respond to graded loading.']},
   move:{label:'Bend and swing',min:-15,max:110,adds:'Bending the hip adds load.',load:3,note:'As the thigh lifts, the pelvis tips back a little too. It gave about 18% of the movement in '+link('one study','https://www.sciencedirect.com/science/article/abs/pii/S0268003301001152')+'. Muscles deepen in colour as they shorten and go paler as they lengthen. Muscles that run on to the knee are cut at mid-thigh.'},
   viewList:[['front','Front','Front'],['side','Side','Side'],['back','Back','Back'],['socket','Socket','Into the socket, thigh bone removed']],
   views:{front:[-.18,.06,1],side:[-1,.1,.12],back:[-.3,.08,-1],socket:[-1,-.12,.42]},
   hide:{socket:new Set(['femur','fcart','ligteres','trochb','capsule','iliofem','pubofem','ischiofem',...HIPMUS])},flatten:['socket'],
   target:(k,on)=>k==='socket'?[1.5,0,0]:k==='side'?[1,on.ctx?5:-2,0]:[5,on.ctx?5:-2.8,0],fit:(k,on)=>k==='socket'?[13,13]:k==='side'?[on.ctx?56:40,30]:[on.ctx?56:40,29],
   stories:HIP,sliders:sliders('“It’s torn. Bending will make it worse”'),
   words:[['You have a labral tear','About half of people without hip pain have this on a scan too.'],['Your hip is the wrong shape','Cam is a common hip shape, especially in people who play sport.'],['Your hip is bone on bone','An X-ray can’t show how much a hip hurts or what it can learn to do.'],['It’s bursitis, so rest it','Side-of-hip pain often involves the tendon, and tendons respond to gradual loading.']],
   scan:{t:'Common in hips that don’t hurt',p:'Pooled results from imaging studies of people and hips with no symptoms.',rows:[['Labral tear','on MRI',54],['Cam shape','37% of 2,114 hips',37],['Cartilage defect','on MRI',12]],src:HEEREY+', British Journal of Sports Medicine; '+FRANK+', Arthroscopy'},
   scanWords:[['Labral tear','A change in the rim of the socket. About half of people without hip pain have one on MRI.'],['Cam or pincer','Common variations in hip shape.'],['FAI (femoroacetabular impingement)','Hip shape plus symptoms and examination findings. A shape on its own is not FAI.'],['Gluteal tendinopathy','A sensitive tendon at the side of the hip. Tendons respond to gradual loading.'],['Trochanteric bursitis','An irritated cushion at the side of the hip.'],['Hip osteoarthritis','Changes in the whole joint. X-ray and pain often disagree. Exercise helps many people move and feel better.']]},
  sij:{site:'sij',word:'pelvis',tab:'Pelvis/SIJ',
   show:new Set(['femur','ilium_r','ilium_l','sacrum','coccyx','l5','sicart_r','sicart_l','symph','disc_l5s1','si_ant','si_post','si_int','sacrotub','sacrospin','iliolumb',...GLUT,'piri','multif','ql','tlf']),
   quick:[['joint','Just the joints',[],'front'],['glut',['Glutes','Gluteals'],['glut'],'back'],['back','Deep back muscles',['back'],'back'],['all',['All muscles and fascia','All muscles and fascia'],['glut','rot','back','fas'],'back']],
   intro:{t:['A joint that barely moves','A stable joint with very small motion'],p:['The sacroiliac joints (SIJ) sit where your spine meets your pelvis, one on each side. Try the slider to see how much they really move.','Mean rotation was 2.5° and mean glide 0.7 mm in 25 patients, with no difference between painful and pain-free joints.'],q:['A joint that moves this little does not slip in and out. It can be sore and still be in place.','Motion this small cannot be felt reliably by hand. Explain sensitivity and load tolerance.']},
   move:{label:'How much does it really move?',min:0,max:2.5,step:.1,adds:'Moving this slider adds no load.',load:0,big:'10× bigger',tag:'Shown 10 times bigger than real life',note:`2.5° is typical: the average in ${link('one study of 25 people','https://pubmed.ncbi.nlm.nih.gov/2922636/')} (range 0.8° to 3.9°).`},
   viewList:[['front','Front','Front'],['back','Back','Back'],['top','Above','From above'],['close','Close-up','Right SIJ, close up']],
   views:{front:[0,.22,1],back:[0,.1,-1],top:[0,1,.12],close:[.42,.8,1]},
   hide:{close:new Set(['si_ant','l5','disc_l5s1',...GLUT,'piri','multif','ql','tlf','iliolumb'])},flatten:[],
   target:k=>k==='close'?[3.4,8.6,-3]:k==='top'?[8.35,5,-1]:[8.35,5,-1],fit:k=>k==='close'?[12,13]:k==='top'?[23,31]:[28,31],
   stories:SIJ,sliders:sliders('“My pelvis is out. I’ll do more damage”'),
   words:[['Your pelvis is out of place','This joint usually moves only a couple of degrees. It is sore, and it is still in place.'],['Your SIJ is unstable, so brace your core','Your pelvis is strong. It can be sensitive and strong at the same time.'],['I need to be put back in','Hands-on treatment may ease pain. It doesn’t move the joint back into place.'],['Pregnancy has wrecked my pelvis','This is common, and it settles for most people. Help is available if it doesn’t.']],
   scan:{t:'Seen on MRI in healthy people',p:'In one study, 23% of 47 healthy people met the MRI definition of sacroiliitis.',rows:[['Met the MRI definition of sacroiliitis','healthy people',23]],ask:'Ask your doctor what this means for you. Sacroiliitis can be harmless, and it can be a sign of inflammatory disease.',src:link('de Winter et al. 2018','https://pmc.ncbi.nlm.nih.gov/articles/PMC6032910')+', Arthritis & Rheumatology'},
   scanWords:[['SIJ degeneration','Age-related change. It does not mean the joint is loose or out of place.'],['Sacroiliitis','Inflammation reported at the SIJ. It can be harmless or a sign of inflammatory disease, so ask your doctor.']]}},
 flags:[
  ['Go to an emergency department now','You have numbness around the genitals or back passage, new bladder or bowel trouble, or weakness or numbness in both legs','Possible '+link('cauda equina syndrome','https://patient.info/bones-joints-muscles/back-and-spine-pain/cauda-equina-syndrome')],
  ['Urgent','You have groin pain or can’t take weight after a fall, especially if you are older','Possible '+link('hip fracture','https://www.aafp.org/pubs/afp/issues/2022/1200/hip-fractures.pdf')+'. If the X-ray is normal and suspicion remains, MRI is advised'],
  ['Urgent','You have sudden hip pain without an injury, and a fever, feel unwell or can’t take weight','Possible '+link('joint infection',HIPPAIN)],
  ['','Your groin pain builds with running or other repeated impact. Stop impact until you are reviewed','Possible '+link('femoral neck stress fracture',HIPPAIN)],
  ['','You have ongoing groin pain and use steroids, drink heavily, or have lupus or sickle cell disease','Risk factors for '+link('osteonecrosis',HIPPAIN)],
  ['','Back or buttock pain began before age 45, has lasted over 3 months, wakes you in the second half of the night and eases with movement','Possible axial spondyloarthritis. '+link('NICE','https://pmc.ncbi.nlm.nih.gov/articles/PMC6014432')+' refers when four or more extra criteria are met'],
  ['','You have unexplained night pain or weight loss, or have had cancer','Features that raise suspicion of '+link('cancer as a cause of hip pain','https://www.aafp.org/afp/2009/1215/p1429')]]
};
})();
