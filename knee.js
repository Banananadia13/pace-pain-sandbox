/* The knee: wording, layers, views and how it bends. joint.js runs the page. */
(function(){
'use strict';
const LAYERS={
 bone:{name:'Bones',color:'#E6D5B4',on:true,rough:.58},
 cart:{name:'Articular cartilage',color:'#6FAEDF',on:true,rough:.28,note:'added'},
 men:{name:'Menisci',color:'#CDBFEA',on:true,rough:.45},
 lig:{name:'Ligaments',color:'#4FA893',on:true,rough:.4},
 cap:{name:'Joint capsule',color:'#9DB5CE',on:false,rough:.5,ghost:.32},
 bur:{name:'Fat pad and bursae',color:'#8F9BFF',on:false,rough:.4,ghost:.6},
 mus:{name:'Muscles and tendons',color:'#C0524A',on:false,rough:.55,ghost:.3}
};
const OA='<p class="oa">';
const S={
 femur:['Femur','bone','The thigh bone. Its two rounded condyles roll and glide on the tibia, and the groove at the front (the trochlea) guides the kneecap.',OA+'In OA the bone just under the cartilage thickens and can grow osteophytes (bony spurs) at the joint margins. These are signs of the joint adapting and repairing, and their size tracks pain poorly.</p>'],
 tibia:['Tibia','bone','The shin bone. Its broad, flat top (the tibial plateau) carries most of your body weight through the knee. Most people load the medial (inner) side more.',OA+'The medial plateau is the most common place for knee OA changes, because it takes more load during walking.</p>'],
 fibula:['Fibula','bone','The thin outer bone of the lower leg. It carries little weight at the knee but anchors the LCL and the biceps femoris tendon.'],
 patella:['Patella (kneecap)','bone','A bone that sits inside the quadriceps tendon. It increases the leverage of the quads and glides in the groove of the femur as you bend.'],
 fcart:['Femoral cartilage','cart','A smooth, slippery layer of articular cartilage over the ends of the femur. It has no nerves and no blood supply: it is fed by joint fluid, pumped in and out as you load and unload it.',OA+'Because cartilage has no nerves, it cannot be the direct source of pain. Cartilage responds to load: regular, graded loading helps maintain it.</p>'],
 tcart:['Tibial cartilage','cart','Articular cartilage on the tibial plateau. Much of it is covered and protected by the menisci.'],
 pcart:['Patellar cartilage','cart','The cartilage on the back of the kneecap is among the thickest in the body, because forces between the patella and femur can reach several times body weight on stairs and in deep squats.'],
 latmen:['Lateral meniscus','men','An almost circular pad of fibrocartilage on the outer plateau. It deepens the socket for the femur and spreads load over a bigger area. It is more mobile than the medial meniscus.'],
 medmen:['Medial meniscus','men','A C-shaped pad of fibrocartilage on the inner plateau. It is fixed to the deep MCL and capsule, so it moves less than the lateral meniscus.',OA+'Degenerative meniscal tears are common on MRI in people over 50, including many with no knee pain at all.</p>'],
 transv:['Transverse ligament','men','Joins the front horns of the two menisci.'],
 amtl:['Lateral meniscus front attachment','men','Anchors the front horn of the lateral meniscus to the tibia.'],
 amtm:['Medial meniscus front attachment','men','Anchors the front horn of the medial meniscus to the tibia.'],
 pmtl:['Lateral meniscus back attachment','men','Anchors the back horn of the lateral meniscus to the tibia.'],
 pmtm:['Medial meniscus back attachment','men','Anchors the back horn of the medial meniscus to the tibia.'],
 acl:['Anterior cruciate ligament (ACL)','lig','Runs from the back of the notch between the femoral condyles to the front of the tibia. It stops the tibia sliding forward and helps control rotation.'],
 pcl:['Posterior cruciate ligament (PCL)','lig','Thicker and stronger than the ACL. It runs from the front of the notch to the back of the tibia and stops the tibia sliding backward.'],
 lcl:['Lateral collateral ligament (LCL)','lig','A strong cord from the outer side of the femur to the head of the fibula. It resists the knee bowing outward.'],
 smcl:['Medial collateral ligament (MCL)','lig','A long, flat band on the inner side of the knee, from the femur to the tibia well below the joint line. It is the main restraint to the knee buckling inward.'],
 dmcl:['Deep MCL','lig','Short fibres under the MCL that join the femur and tibia to the medial meniscus.'],
 opl:['Oblique popliteal ligament','lig','An extension of the semimembranosus tendon that reinforces the back of the capsule.'],
 apl:['Arcuate popliteal ligament','lig','A Y-shaped band over the back outer corner of the capsule.'],
 pfl:['Popliteofibular ligament','lig','Links the popliteus tendon to the fibular head. Part of the posterolateral corner that controls rotation.'],
 mpl:['Meniscopatellar ligament','lig','Thin bands from the edges of the kneecap to the menisci.'],
 mret:['Medial patellar retinaculum','lig','A fibrous sheet on the inner side of the kneecap that helps keep it centred in its groove.'],
 lret:['Lateral patellar retinaculum','lig','A fibrous sheet on the outer side of the kneecap, blending with the iliotibial band.'],
 alfh:['Anterior ligament of fibular head','lig','Steadies the joint between the top of the tibia and fibula.'],
 plfh:['Posterior ligament of fibular head','lig','Steadies the joint between the top of the tibia and fibula.'],
 capsule:['Joint capsule','cap','A fibrous sleeve that encloses the joint. Its inner lining, the synovium, makes the fluid that lubricates the joint and feeds the cartilage.',OA+'Synovitis (an irritated lining) and effusion are linked to pain and flares. A swollen knee also inhibits the quads, which is one reason strength drops quickly.</p>'],
 tfcap:['Tibiofibular joint capsule','cap','Encloses the small joint between the top of the tibia and fibula.'],
 fatpad:['Infrapatellar fat pad','bur','A soft pad of fat behind the patellar tendon. It has a rich nerve supply, so it can be a pain source when irritated.',OA+'Signal change in the fat pad on MRI is common in knee OA and is linked to pain.</p>'],
 suprab:['Suprapatellar pouch','bur','A pouch of the joint lining above the kneecap, under the quadriceps. It is continuous with the joint, so this is where swelling collects.'],
 prepb:['Prepatellar bursa','bur','A small fluid sac that lets the skin glide over the kneecap. It can become inflamed with a lot of kneeling.'],
 dinfb:['Deep infrapatellar bursa','bur','A small fluid sac between the patellar tendon and the tibia.'],
 sinfb:['Subcutaneous infrapatellar bursa','bur','A small fluid sac between the skin and the patellar tendon.'],
 ansb:['Pes anserine bursa','bur','Lies under the tendons of sartorius, gracilis and semitendinosus on the upper inner shin. A common site of medial knee pain.'],
 smb:['Semimembranosus bursa','bur','A small fluid sac under the semimembranosus tendon.'],
 rf:['Rectus femoris and patellar tendon','mus','The quadriceps muscle that also crosses the hip. Its tendon joins the vasti, wraps the kneecap, and continues as the patellar tendon to the tibial tuberosity. In this model the patellar tendon is part of this structure.',OA+'Quadriceps strength is closely linked to pain and function in knee OA, and strengthening is a first-line treatment.</p>'],
 vl:['Vastus lateralis','mus','The largest quadriceps muscle, on the outer thigh.'],
 vm:['Vastus medialis','mus','The inner quadriceps muscle. Its lowest fibres pull on the inner edge of the kneecap.'],
 vi:['Vastus intermedius','mus','The deepest quadriceps muscle, lying on the front of the femur under rectus femoris.'],
 sart:['Sartorius','mus','The long strap muscle that crosses the front of the thigh. Its tendon is part of the pes anserinus on the inner shin.'],
 grac:['Gracilis','mus','A thin inner-thigh muscle. Its tendon is part of the pes anserinus.'],
 st:['Semitendinosus','mus','A medial hamstring with a long tendon that joins the pes anserinus.'],
 sm:['Semimembranosus','mus','The deepest medial hamstring. It inserts on the back of the medial tibia and sends fibres to the capsule and medial meniscus.'],
 bfl:['Biceps femoris (long head)','mus','The lateral hamstring. It inserts on the head of the fibula.'],
 bfs:['Biceps femoris (short head)','mus','Arises from the back of the femur and joins the long head at the fibula.'],
 lg:['Gastrocnemius (lateral head)','mus','A calf muscle that starts just above the outer femoral condyle, so it crosses both the knee and the ankle.'],
 mg:['Gastrocnemius (medial head)','mus','A calf muscle that starts just above the inner femoral condyle, so it crosses both the knee and the ankle.'],
 plant:['Plantaris','mus','A small muscle with a long thin tendon, running from above the outer condyle down to the heel.'],
 pop:['Popliteus','mus','A small, deep muscle at the back of the knee. It "unlocks" a fully straight knee by rotating the tibia inward at the start of bending.'],
 itb:['Iliotibial band','mus','A thick band of fascia on the outer thigh, running from the hip to Gerdy\'s tubercle on the front outer tibia.'],
 am:['Adductor magnus tendon','mus','The tendon of the large inner-thigh muscle. It inserts on the adductor tubercle just above the medial femoral condyle.']
};
const LBL={femur:['Femur',[0,0,1],4,7],tibia:['Tibia',[0,0,1],-9,-6],fibula:['Fibula',[-1,0,0],-9,-7],patella:['Patella',[0,.1,1]],fcart:['Cartilage',[0,-1,-.7]],
 latmen:['Lateral meniscus',[-1,0,.4]],medmen:['Medial meniscus',[1,0,.4]],acl:['ACL',[0,0,1]],pcl:['PCL',[0,0,-1]],smcl:['MCL',[1,0,0],-3,0],lcl:['LCL',[-1,0,0],-2,0],
 capsule:['Capsule',[0,0,1],2,4],fatpad:['Fat pad',[0,0,1]],suprab:['Suprapatellar pouch',[0,0,1],6,8],ansb:['Pes anserine bursa',[1,0,.3]],
 rf:['Patellar tendon',[0,0,1],-5,-3],vm:['Vastus medialis',[1,0,.6],3,6],vl:['Vastus lateralis',[-1,0,.6],3,6],st:['Semitendinosus',[.6,0,-1],-4,-1],sm:['Semimembranosus',[.6,0,-1],1,4],
 bfl:['Biceps femoris',[-1,0,-1],1,4],mg:['Gastrocnemius',[.5,0,-1],-7,-4],lg:['Gastrocnemius',[-.5,0,-1],-7,-4],pop:['Popliteus',[0,0,-1],-6,-3],itb:['Iliotibial band',[-1,0,.3],1,4]};
const VIEWS={front:[0,.12,1],lat:[-1,.1,.06],med:[1,.1,.06],back:[0,.12,-1],top:[0,1,.18]};
const TOP_HIDE=new Set(['femur','fcart','patella','pcart','fatpad','suprab','prepb','mpl','mret','lret','capsule','tfcap','opl','apl','rf','vl','vm','vi','sart','grac','st','sm','bfl','bfs','lg','mg','plant','pop','itb','am','dinfb','sinfb']);
const KPRE=[
 {id:'kneeoa',name:'Everyday',story:'Your X-ray shows moderate arthritis. Walking the dog makes it ache a little, and you keep going.',v:{damage:2,load:4,touch:2,inflam:2,alarm:3,worst:3,stress:3,focus:4,understanding:6}},
 {id:'kneebone',name:'“Bone on bone”',story:'Same knee, same X-ray. You were told it is “bone on bone”, so you stopped walking and dread the stairs.',v:{damage:2,load:3,touch:2,inflam:2,alarm:5,worst:8,stress:6,focus:8,understanding:3}},
 {id:'kneeflare',name:'Flare',story:'A big weekend in the garden. Today the knee is puffy, stiff and sore. An irritated lining, not new wear.',v:{damage:2,load:6,touch:3,inflam:6,alarm:4,worst:5,stress:4,focus:6,understanding:6}},
 {id:'kneestrong',name:'12 weeks stronger',story:'Twelve weeks of strength training and walking. The X-ray is the same; your strength, confidence and alarm are not.',v:{damage:2,load:5,touch:2,inflam:1,alarm:2,worst:1,stress:2,focus:3,understanding:9}}];
const KSL=[['alarm','Fire alarm','How sensitive the nervous system is'],['worst','Worst-case thinking','“It’s bone on bone, it will only get worse”'],['stress','Stress, poor sleep','Worry, tension and broken sleep'],['understanding','Understanding pain','Knowing what pain is and why it happens']];
const KD=[['It’s bone on bone','There’s still a gap: that’s cartilage, and it has no nerves. Strong muscles help the joint share the load.'],
 ['My knee is worn out','A knee is living tissue that responds to load, at any age.'],
 ['Kneeling and squatting will wear it out','Building up kneeling and squatting gradually keeps the joint strong.'],
 ['Rest it until the pain goes','Gentle, regular movement feeds cartilage and calms the alarm.'],
 ['Arthritis only gets worse','Pain often settles with the right exercise, even when the X-ray doesn’t change.']];
const ADAPT={bone:'Bone remodels over months, and loading keeps it strong.',cart:'Cartilage has no blood supply. It is fed by joint fluid squeezed in and out as you move, and it responds slowly to regular load.',
 men:'The outer edge has a blood supply and nerves; the inner part relies on joint fluid. Menisci respond to load like cartilage does.',lig:'Ligaments adapt slowly, over months, and need load built up gradually.',
 cap:'An irritated lining usually calms within days when the load is right.',bur:'An irritated fat pad or bursa usually calms within days to weeks when the load is right.',mus:'Muscle responds within weeks: strength first, then size. Tendons adapt more slowly, over months.'};

/* How the knee bends. Each vertex follows the shin (wt) or the kneecap (wp). */
function rig(meshes){const PAT=0.7;
/* Hamstrings, sartorius, gracilis and the iliotibial band: a straight line of action from the thigh to where they insert on the shin,
   with the muscle's thickness carried along it (they bowstring behind and beside the bent knee instead of curling round it). */
const KQ=new THREE.Quaternion(),KQ2=new THREE.Quaternion(),KQT=new THREE.Quaternion(),KV1=new THREE.Vector3(),KV2=new THREE.Vector3(),KOFF=new THREE.Vector3(),KX=new THREE.Vector3(1,0,0);
function stretchKnee(B,A,wt,n,t,P){const c=Math.cos(t),s=Math.sin(t);KQT.setFromAxisAngle(KX,t);
 for(let i=0;i<n;i++){const j=3*i,a=6*i,tl=wt[i];
  const ix=A[a+3],iy=A[a+4]*c-A[a+5]*s,iz=A[a+4]*s+A[a+5]*c;           // insertion carried by the tibia
  KV1.set(A[a+3]-A[a],A[a+4]-A[a+1],A[a+5]-A[a+2]);KV2.set(ix-A[a],iy-A[a+1],iz-A[a+2]);
  if(KV1.lengthSq()>1e-8&&KV2.lengthSq()>1e-8)KQ.setFromUnitVectors(KV1.normalize(),KV2.normalize());else KQ.identity();
  const e1=Math.max(0,Math.min(1,(tl-0.72)/0.28)),e0=Math.max(0,Math.min(1,tl/0.28));
  if(e1>0){KQ2.copy(KQ).slerp(KQT,e1*e1*(3-2*e1));KQ.copy(KQ2);}
  if(e0<1){KQ2.identity().slerp(KQ,e0*e0*(3-2*e0));KQ.copy(KQ2);}
  const lx=(1-tl)*A[a]+tl*A[a+3],ly=(1-tl)*A[a+1]+tl*A[a+4],lz=(1-tl)*A[a+2]+tl*A[a+5];
  KOFF.set(B[j]-lx,B[j+1]-ly,B[j+2]-lz).applyQuaternion(KQ);
  P[j]=(1-tl)*A[a]+tl*ix+KOFF.x;P[j+1]=(1-tl)*A[a+1]+tl*iy+KOFF.y;P[j+2]=(1-tl)*A[a+2]+tl*iz+KOFF.z;}}
return {
 skin(u,d,b64){const w=b64(d.w,Uint8Array);u.wt=new Float32Array(u.n);u.wp=new Float32Array(u.n);
  for(let i=0;i<u.n;i++){u.wt[i]=w[2*i]/255;u.wp[i]=w[2*i+1]/255;if(u.wt[i]||u.wp[i])u.moving=true;}},
 apply(deg){const t=deg*Math.PI/180,p=PAT*t;
  for(const m of meshes){const u=m.userData;if(!u.moving)continue;
   const P=m.geometry.attributes.position.array,N=m.geometry.attributes.normal.array,B=u.base,BN=u.bn;
   if(u.anc){stretchKnee(B,u.anc,u.wt,u.n,t,P);if(deg===0)N.set(BN);else m.geometry.computeVertexNormals();continue;}
   for(let i=0;i<u.n;i++){const a=u.wt[i]*t+u.wp[i]*p,c=Math.cos(a),s=Math.sin(a),j=3*i;
    const y=B[j+1],z=B[j+2];P[j]=B[j];P[j+1]=y*c-z*s;P[j+2]=y*s+z*c;
    const ny=BN[j+1],nz=BN[j+2];N[j]=BN[j];N[j+1]=ny*c-nz*s;N[j+2]=ny*s+nz*c;}}}
};}
window.JOINT={
 site:'knee',Word:'Knee',store:'knee3d-',cid:'c:k',data:'knee-data.js',
 layers:LAYERS,parts:S,labels:LBL,inner:['acl','pcl','fatpad'],tint:{fatpad:'#F2C14E'},ghosts:'See-through muscles and capsule',
 intro:{t:'A living joint, not a hinge of parts',p:'This model is built from real anatomical scan data. Turn layers on and off, rotate the knee, bend it, and tap any structure to learn what it does.',q:'Bone, cartilage, meniscus, ligament, capsule and muscle all respond to load. Together they make an adaptable organ that can get stronger with the right dose.'},
 move:{label:'Knee bend',max:120,adds:'Bending the knee adds load.'},
 viewList:[['front','Front','Front'],['lat','Outer','Outer side'],['med','Inner','Inner side'],['back','Back','Back'],['top','Top','Tibial plateau, from above']],
 views:VIEWS,hide:{top:TOP_HIDE},flatten:['top'],
 target:v=>[0,v==='top'?-1.5:-0.6,v==='top'?-1.5:0],
 fit:v=>[v==='top'?14:29,v==='top'?15:(v==='lat'||v==='med'?14:13)],
 zoom:[22,160],spine:[0.5,11.5,-2.2],rig,rims:['medmen','latmen'],
 nerves:u=>u.layer==='cart'?0:(u.id==='medmen'||u.id==='latmen')?0.5:1,partNerve:'Nerves in the outer third only.',
 stories:KPRE,sliders:KSL,adapt:ADAPT,words:KD,
 scan:{t:'Common in knees that don’t hurt',p:'MRI findings in adults with no knee pain and no injury, pooled from 63 studies.',rows:[['Cartilage defects','age 40+',43],['Osteophytes','all ages',25],['Meniscal tears','age 40+',19],['Bone marrow lesions','all ages',18]],
  src:'<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6837253" target="_blank" rel="noopener">Culvenor et al. 2019, British Journal of Sports Medicine</a>'}
};
})();
