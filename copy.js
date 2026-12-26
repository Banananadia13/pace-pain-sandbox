'use strict';
/* Every word in the app that changes with the mode lives here.
   Each entry is [client wording, clinician wording]. A plain string is shared by both. */
const COPY={
 /* header and start */
 'nav.start':'Start','nav.explore':'Explore','nav.compare':'Compare','nav.healing':['Healing over time','Healing timelines'],'nav.plan':['What can I do?','DIMs and SIMs'],
 'nav.knee':'3D knee','nav.shoulder':'3D shoulder',
 'start.eyebrow':['Before you start','Clinician mode'],
 'start.h':['If it hurts, is something injured?','Nociception and pain are different things'],
 'start.lede':['Pain is real, and it is your body protecting you. Change the things that influence pain and watch how your nervous system responds.',
   'Nociception is neural activity in response to noxious input. Pain is an experience, shaped by biological, psychological and social factors (IASP, 2020). Manipulate each input and follow it from the nociceptor to the cortex.'],
 'start.q1':['1. Does pain mean something is injured?','1. How closely does pain intensity track tissue state?'],
 'start.q2':['2. When is pain helpful?','2. When is pain adaptive?'],'start.q3':['3. When is pain unhelpful?','3. When does pain become maladaptive?'],
 'start.tour':['Take the guided tour','Take the mechanisms tour'],'start.free':'Explore freely',
 'start.cap':['An ankle sprain on day 1. Signals travel from the ankle, up the spinal cord, to the brain.','Acute lateral ankle sprain, day 1. Primary afferents enter the lumbosacral cord; second-order neurons ascend in the spinothalamic tract.'],
 /* explore */
 'sec.scenario':['Pick a story','Clinical scenario'],
 'view.body':['Whole body','Neuraxis'],'view.gate':['Gate','Posterior horn'],
 'btn.send':['Send a signal','Fire nociceptor'],'btn.ex':['Exercise','Aerobic exercise'],'btn.reset':'Reset',
 'why.h':['Why?','Mechanism'],
 'm.damage':['Tissue injury','Tissue injury'],'m.pain':['Pain I feel','Pain intensity (NRS)'],
 'r.guard':['Guard dog','Peripheral sensitisation'],'r.gate':['The gate','Dorsal horn transmission'],'r.alarm':['Fire alarm','Central sensitisation'],
 'r.touch':['Touch is read as','Aβ input evokes'],'r.brake':['Brake from the brain','Descending inhibition'],'r.accel':['Accelerator','Descending facilitation'],'r.ex':['Exercise effect','Exercise-induced hypoalgesia'],
 'prot.h':['Protection level','Protective output'],'prot.note':['Styled on Australia’s fire danger ratings.','Composite of pain, appraised threat and central sensitisation. Illustrative.'],
 'ctl.hint':['Move a slider to see what it means.','Move a slider for its mechanism.'],
 'quick.h':['Add DIMs and SIMs','Add contextual DIMs and SIMs'],'quick.all':'See all DIMs and SIMs',
 'dial.h':['Volume dial','Descending modulation'],'dial.q':['quieter','inhibition'],'dial.l':['louder','facilitation'],
 'dial.b':['brake','inhibit'],'dial.a':['accelerator','facilitate'],
 'drag':'Drag to turn',
 /* compare */
 'cmp.h':['Same body, different pain','Same nociceptive drive, different pain'],
 'cmp.p':['Pick two stories. The body is the same. Watch what changes the pain.','Hold tissue state constant and vary context. Compare transmission, modulation and pain intensity.'],
 /* healing */
 'hl.injury':['After an injury','Tissue healing'],'hl.doms':['Muscle soreness after exercise (DOMS)','Delayed-onset muscle soreness'],'hl.tendon':['After loading a tendon (24-hour check)','Tendon load response'],
 'pk.h':['Twin Peaks: protection over time','Twin peaks: tissue tolerance and pain threshold'],
 'pk.p':['After an injury, your pain threshold drops further than your tissue tolerance. The gap between them is a protective buffer. Move through time to see how it changes as tissue heals.',
   'Injury lowers both load tolerance and the threshold at which load evokes pain. In typical recovery both rise with collagen remodelling. In persistent pain the threshold stays low through learned protection and sensitisation, after tissue tolerance has recovered.'],
 'pk.tissue':'Tissue','pk.path':['Healing path','Trajectory'],'pk.normal':['Typical healing','Typical recovery'],'pk.pers':'Persistent pain',
 'pk.graded':['Add graded exposure','Add graded exposure'],'pk.gradedp':['Gradually doing more raises the pain threshold in steps.','Repeated safe loading violates the threat prediction and builds inhibitory learning, so the threshold rises stepwise.'],
 'pk.time':'Time since injury','pk.see':['See this in the body','View on the neuraxis'],'pk.zone':['Protective buffer','Protective buffer'],
 'ph.h':['Healing phases','Phases of tissue healing'],
 'ph.1':['Immune cells clean up debris','Haemostasis, then neutrophil and macrophage infiltration. Prostaglandins, bradykinin and NGF sensitise nociceptors'],
 'ph.2':['New collagen is laid down, new blood vessels form and the wound pulls together','Fibroblasts deposit mainly type III collagen; angiogenesis; myofibroblasts contract the wound'],
 'ph.3':['Collagen fibres link up and line up with the load you put through them','Type III collagen is replaced by type I; fibres cross-link and align with load (mechanotransduction)'],
 'ht.h':'Typical healing times',
 'dm.h':['Why soreness peaks around 48 hours','DOMS: sensitisation follows the inflammatory time course'],
 'dm.p':['After unfamiliar exercise, soreness builds over one to three days, even though the muscle strain is tiny and already settling. Soreness follows the immune cells. Move through the hours to see what they are doing.',
   'Unaccustomed eccentric loading causes minor ultrastructural disruption. Soreness lags behind it and tracks macrophage activity and muscle-derived NGF and GDNF, which sensitise Aδ and C-fibre afferents.'],
 'dm.sore':['Soreness','Muscle hyperalgesia'],'dm.dmg':['Muscle strain','Ultrastructural disruption'],'dm.stem':['Muscle stem cells (repair)','Satellite cells'],
 'dm.time':'Time since the workout','dm.notes':['What this means for you','Clinical implications'],
 'tn.h':['Tendons: the 24-hour check','Tendon: collagen turnover and the 24-hour response'],
 'tn.p':['Tendons respond to load more slowly than muscle. After a heavy or springy session, collagen breakdown rises first, then building catches up over a few days. A sensitive tendon often feels fine during activity and tells you the next morning whether the dose was right.',
   'After high-strain or energy-storage loading, collagen degradation initially exceeds synthesis, with a net negative balance for roughly 24 to 36 hours before net synthesis (Magnusson et al., 2010). Symptoms often warm up during loading, so the next-morning response is the more useful guide to dose.'],
 'tn.dose':['This session was','Session dose'],'tn.next':['Next heavy or springy session','Next high-strain session'],
 'tn.notes':['What this means for you','Clinical implications'],
 /* plan */
 'pl.h':['What can I do?','Mapping DIMs and SIMs'],
 'pl.p':['DIMs (Danger In Me) turn the volume up. SIMs (Safety In Me) turn it down. Pick the ones that are true for you, add your own, and watch the dial.',
   'DIMs are credible evidence of danger; SIMs are credible evidence of safety. Protection is up-regulated when the first outweighs the second (Moseley and Butler). Map them with the client and look for modifiable targets.'],
 'pl.mine':['My DIMs and SIMs','DIMs and SIMs by category'],'pl.minep':['Some things appear on both sides. A hospital can feel scary or safe. What matters is what it means to you.','The same cue can carry either valence. Meaning, prior experience and context decide it, so ask before you label.'],
 'pl.dials':['My dials','Modifiable targets'],'pl.dialsp':['Things you can turn. Each one you switch on counts as a SIM.','Each target adds a SIM. The small line gives a plausible mechanism.'],
 'pl.chem':['Your body’s own chemistry','Neurochemistry of modulation'],'pl.chemp':['Your brain and spinal cord release chemicals that work the brake or the accelerator. Your choices change which ones are active.','Endogenous modulators acting at the dorsal horn, brainstem and periphery. Highlighted items are active in the current scenario.'],
 'pl.down':['Brake: turns pain down','Inhibitory'],'pl.up':['Accelerator: turns pain up','Facilitatory'],
 'pl.paths':['Two paths after pain','Fear-avoidance and confrontation'],
 'pl.pathsp':['Your EP helps you move from the top path to the bottom one with education, gradual exposure and talking through unhelpful beliefs.','After Vlaeyen and Linton (2000). Education, motivational interviewing and graded exposure target the threat appraisal that maintains the upper loop.'],
 'pl.back':'Look back at the start','pl.says':['What pain science says','Suggested answer'],
 'pl.a1':['Sometimes. Pain and injury are related, and they can come apart in both directions. You can have an injury without pain, and pain without an injury. Pain is a protector: a prediction of what could happen.',
   'Loosely, and less so with chronicity. Nociception is neither sufficient nor necessary for pain. Pain intensity reflects a prediction of threat drawn from nociceptive input, prior beliefs and context.'],
 'pl.a2':['When it protects tissue that is healing, like a fresh ankle sprain. Pain changes what you do so the area gets extra care while it repairs.','When it promotes behaviour that prevents injury or protects tissue during the inflammatory and proliferative phases.'],
 'pl.a3':['When it keeps protecting you after you no longer need it, such as after tissue has healed. Pain can be learned, and it can be relearned too.','When protection outlasts tissue healing and limits function. Associative learning and central sensitisation can both maintain it, and both can change.'],
 'pl.ref':'Reflect','pl.r1':['What surprised you?','What will you explain differently?'],'pl.r2':['Which one SIM will you add this week?','Which DIM or SIM will you explore with your next client?'],
 'pl.copy':'Copy my summary','pl.copyp':['Paste it into a note or email to bring to your next session. Nothing is sent anywhere.','Nothing is sent anywhere. Leave out client names and details.'],
 'pl.with':['With your choices','Modelled effect'],'pl.rem':['Hurt does not always mean harm. Respect healing times, keep moving gradually, and your EP will help you find the right amount.','Screen for red flags first. Then match the explanation to the client’s own words and check understanding with teach-back.'],
 'pl.exbtn':['Do 10 minutes of exercise','Apply 10 minutes of aerobic exercise'],
 'foot':['This is an education tool, and it does not diagnose. The numbers are examples to show how pain works. They do not predict your pain.','Illustrative model for education. Weightings show direction and reasoning; they are not measured values and are not a clinical calculator.'],
 'foot.h':['When to see a doctor promptly','Red flags: refer or escalate'],
};
const RED=[['Loss of sensation, or major weakness','Progressive neurological deficit or major motor weakness'],['Changes to bowel, bladder or sexual function','Saddle anaesthesia, or altered bladder, bowel or sexual function (suspected cauda equina syndrome)'],
 ['Pain after a major trauma, fall or collision','Significant trauma, or minor trauma with osteoporosis risk (suspected fracture)'],['Significant redness, heat or swelling, or signs of infection','Fever, marked erythema or effusion (suspected infection)'],
 ['A history of cancer, or night pain that stops you getting back to sleep','History of malignancy, or unremitting night pain'],['Unexplained weight loss of more than 4 kg','Unexplained weight loss of more than 4 kg']];

/* Parts of the pathway. t = label, s = small line, x = explanation, [client, clinician] */
const PARTS={
 brain:{t:['The brain','Cortex and brainstem'],s:['threat or no threat?','threat appraisal'],x:['The brain weighs the signal against everything else it knows: past experience, beliefs, stress, what you see and hear. Pain is its decision to protect you.',
  'Nociceptive input is integrated across a distributed network, including the insula, anterior cingulate, somatosensory and prefrontal cortices and the amygdala. Perception reflects the balance of incoming signals and prior expectation (predictive processing).']},
 cord:{t:['Spinal cord','Spinothalamic tract'],s:['the path to the brain','second-order neurons'],x:['The spinal cord carries messages up to the brain, and carries the brain’s replies back down.','Second-order neurons cross the midline and ascend in the anterolateral system to the thalamus and brainstem. Descending fibres from the PAG and RVM travel the other way to the dorsal horn.']},
 gate:{t:['The gate','Posterior horn synapse'],s:['filters signals','dorsal horn, laminae I–V'],x:['Where the nerve from the body hands its message to the spinal cord. Quiet signals fade here. The brain, touch and movement can all open or close it.',
  'Primary afferents release glutamate and substance P onto second-order neurons. Inhibitory interneurons (GABA, glycine), Aβ input and descending pathways all modulate transmission here (Melzack and Wall, 1965).']},
 nerve:{t:['The nerve','Primary afferent'],s:['body to spine','Aδ and C fibres'],x:['This nerve carries danger messages from your tissues to your spinal cord. It cannot carry pain, because pain is made later, by the brain.','Thinly myelinated Aδ fibres carry fast, well-localised first pain. Unmyelinated C fibres carry slower, diffuse second pain. Cell bodies sit in the dorsal root ganglion.']},
 sensor:{t:['The sensor','Nociceptor'],s:['danger detector','free nerve ending'],x:['Sensors in your tissues respond to strong pressure, heat, cold and chemicals. They send danger messages to the spinal cord.','High-threshold free nerve endings transduce noxious mechanical, thermal and chemical stimuli through ion channels such as TRPV1, ASICs and Piezo2. They signal potential as well as actual tissue injury.']},
 dog:{t:['Guard dog','Peripheral sensitisation'],s:['how touchy the sensor is','nociceptor threshold'],x:['When tissue is irritated, immune cells wake the guard dog and it barks at smaller things. This is normal and helps healing. It settles as the area calms.','Prostaglandins, bradykinin, NGF and cytokines phosphorylate and up-regulate ion channels. Thresholds fall and silent nociceptors are recruited, giving primary hyperalgesia.']},
 alarm:{t:['Fire alarm','Astrocytes'],s:['when activated','reactive gliosis'],x:['Support cells look after the gate. When danger messages keep coming, they can act like a fire alarm stuck on, so small signals feel big.','Sustained input activates glia, which release IL-1β, TNF and BDNF and reduce glutamate uptake. With NMDA receptor activation and disinhibition, this maintains central sensitisation (Ji et al., 2018).']},
 micro:{t:['Clean-up crew','Microglia'],s:['immune cells of the cord','CNS immune cells'],x:['These immune cells keep the spinal cord healthy. Poor sleep, illness and long stress can put them on alert.','Resident immune cells of the CNS. At rest they are ramified and survey synapses; when activated they become amoeboid and release BDNF, which weakens GABAergic inhibition. Most evidence is preclinical.']},
 cell:{t:['Messenger cell','WDR neuron'],s:['hears danger and touch','second-order, lamina V'],x:['This cell listens to danger and touch together, then decides how strong a message to send to the brain.','Wide dynamic range neurons receive convergent Aβ, Aδ and C-fibre input. When sensitised they respond to low-threshold input, producing allodynia and secondary hyperalgesia.']},
 pre:{t:['Danger nerve','Nociceptive afferent'],s:['from the sensor','C and Aδ terminal'],x:['The end of the danger nerve. It passes its message across a tiny gap using chemicals.','The central terminal releases glutamate (AMPA, NMDA), substance P (NK1) and CGRP. Opioid, GABA-B and α2-adrenergic receptors on the terminal reduce release.']},
 touch:{t:['Touch nerve','Aβ afferent'],s:['touch and movement','low threshold, myelinated'],x:['Carries gentle touch and movement. It usually helps close the gate, which is why rubbing a sore spot helps.','Large myelinated fibres recruit inhibitory interneurons and reduce nociceptive transmission. With disinhibition, Aβ input can drive nociceptive neurons, giving mechanical allodynia.']},
 brake:{t:['Brake','Descending inhibition'],s:['feeling safe','PAG, RVM OFF cells'],x:['Feeling safe, good sleep, understanding and movement you enjoy all help the brain press the brake.','PAG and RVM projections release endogenous opioids, serotonin and noradrenaline (α2) at the dorsal horn. Capacity is estimated with conditioned pain modulation and is often reduced in persistent pain.']},
 accel:{t:['Accelerator','Descending facilitation'],s:['worry and stress','RVM ON cells'],x:['Worry, stress and bracing for pain press the accelerator, so more signal gets through.','RVM ON-cell activity and 5-HT3 signalling facilitate dorsal horn transmission. Threat appraisal, negative expectation (nocebo) and sleep loss shift the balance this way.']}
};

/* Sliders */
const CTL={
 g:{body:['Body','Peripheral'],ns:['Nervous system','Spinal'],brain:['Brain','Supraspinal and contextual']},
 damage:[['Tissue injury','Tissue injury'],['How much tissue is injured right now.','Extent of structural injury. Sets part of the nociceptive drive.']],
 load:[['Load right now','Mechanical load'],['Standing, walking, stairs, hopping.','Current mechanical stimulus through the tissue.']],
 touch:[['Touch and pressure','Low-threshold input'],['A sock, a bedsheet, a hand.','Innocuous Aβ input. It evokes pain only when the dorsal horn is sensitised.']],
 inflam:[['Inflammation','Inflammatory mediators'],['Immune cells at the sore area wake the guard dog.','Prostaglandins, bradykinin, NGF and cytokines lower nociceptor threshold.']],
 alarm:[['Fire alarm','Central sensitisation'],['Support cells near the gate. When activated they make it more sensitive.','Glial activation, synaptic potentiation and disinhibition raise dorsal horn gain.']],
 time:[['Time since injury','Time since injury'],['Follows the healing curve.','Applies the healing curve for the selected tissue.']],
 worst:[['Worst-case thinking','Pain catastrophising'],['Picturing the worst that could happen.','Magnification, rumination and helplessness. Raises threat and facilitation.']],
 stress:[['Stress, poor sleep','Stress and sleep loss'],['Worry, tension and broken sleep.','Allostatic load. Reduces descending inhibition and favours a pro-inflammatory state.']],
 understanding:[['Understanding pain','Pain reconceptualisation'],['How well you understand what pain is and why it happens.','Knowledge that supports a protective, rather than injury-based, appraisal of pain.']],
 focus:[['Attention on pain','Hypervigilance'],['0 is absorbed in something else. 10 is watching the pain closely.','Attentional bias toward pain-related cues. Distraction engages descending inhibition.']]
};

/* Stories: n = name, s = story, k = take-away */
const STORY={
 everyday:{n:['Everyday walking','Baseline: walking'],s:['You are walking to the shops. Nothing is injured.','No tissue injury, normal load.'],k:['Signals fire all the time. Most never pass the gate.','Subthreshold afferent input is filtered at the dorsal horn.']},
 doms:{n:['Sore muscles, day 2','DOMS, 48 h'],s:['You tried a new leg workout two days ago. Stairs feel awful today.','Unaccustomed eccentric loading 48 hours ago. Tender to palpation and stretch.'],k:['Sore is not harm. It settles in a few days.','Peripheral sensitisation with minimal structural disruption. Self-limiting.']},
 sprain1:{n:['Ankle sprain, day 1','Acute ankle sprain, day 1'],s:['You rolled your ankle stepping off a kerb this morning. It is swollen.','Acute lateral ligament sprain with effusion. Inflammatory phase.'],k:['Pain is doing a useful job here: it makes you rest and protect the ankle.','Nociceptive pain, proportionate to tissue state. Adaptive protection.']},
 sprainworst:{n:['Sprain and worst-case thinking','Acute sprain, high threat appraisal'],s:['Same ankle. You are sure something is broken and you will miss the whole season.','Same tissue state, with catastrophising, hypervigilance and poor sleep.'],k:['It is the same injury as before. Worry is pressing the accelerator.','Unchanged nociceptive drive. Descending facilitation raises pain intensity.']},
 sprain3:{n:['Ankle sprain, week 3','Ankle sprain, week 3'],s:['Three weeks on. The swelling has gone and you walk further each day.','Proliferative phase. Effusion resolved, load tolerance rising.'],k:['Healing is on track and pain is easing.','Peripheral sensitisation is resolving. Progress load.']},
 midgame:{n:['Mid-game knock','Injury in competition'],s:['You take a hard knock in the second half of a close game and keep playing.','Contact injury under high attentional demand and low threat appraisal.'],k:['Feeling safe and focused puts the brake on.','Nociception with little pain. Strong descending inhibition.']},
 tendon:{n:['Sensitive tendon','Reactive Achilles tendinopathy'],s:['You doubled your running this week. Your Achilles is grumpy in the morning.','Rapid rise in running volume. Morning stiffness, load-related pain.'],k:['The tendon is sensitive, and it can adapt.','Load-related pain with limited structural change. Modify load and keep loading.']},
 persistent:{n:['Persistent pain, 6+ months','Persistent ankle pain, >6 months'],s:['Your ankle healed months ago, and it still hurts most days.','Beyond expected healing time. Features consistent with nociplastic pain.'],k:['The tissue has healed. The alarm stayed on.','Pain maintained by central sensitisation, learned prediction and facilitation.']},
 touch:{n:['Touch hurts','Mechanical allodynia'],s:['Months after your ankle healed, a sock or the bedsheet brushing it hurts.','Light brush evokes pain after tissue healing. Screen for neuropathic pain and CRPS.'],k:['The gate now reads touch as danger. The system is sensitive, and the tissue is safe.','Aβ input drives sensitised WDR neurons.']},
 kneeoa:{n:['Knee OA, everyday','Knee OA, low impact'],s:['Your X-ray shows moderate arthritis in your knee. Walking the dog makes it ache a little, and you keep going.','Moderate radiographic OA. Mild load-related ache, active, good self-efficacy.'],k:['The X-ray shows clear changes and the pain is mild. The brake is working.','Structure–symptom discordance with intact descending inhibition.']},
 kneebone:{n:['Knee OA: “bone on bone”','Knee OA with nocebo language'],s:['Same knee, same X-ray. You were told it is “bone on bone”, so you have stopped walking and you dread the stairs.','Same radiograph. “Bone on bone” label, activity avoidance, anticipatory threat.'],k:['Same knee, louder pain. Scary words press the accelerator.','Nocebo: diagnostic language raises threat appraisal and facilitation.']},
 kneeflare:{n:['Knee OA flare','Knee OA, inflammatory flare'],s:['A big weekend in the garden. Today your knee is puffy, stiff and sore.','Load spike followed by effusion and synovitis.'],k:['The joint lining is irritated. Flares settle in a few days.','Transient synovitis with peripheral sensitisation. Regress load, then rebuild.']},
 kneestrong:{n:['Knee OA, 12 weeks stronger','Knee OA, after 12-week program'],s:['Twelve weeks of strength training and walking. The same knee lets you garden and play golf again.','Twelve weeks of progressive resistance and aerobic training.'],k:['The X-ray hasn’t changed. Your strength, confidence and alarm have.','Radiograph unchanged. Capacity, self-efficacy and inhibition improved.']},
 shoulderache:{n:['Shoulder, everyday ache','Rotator cuff-related shoulder pain'],s:['Your shoulder aches when you reach to the top shelf or lie on that side. You keep using it, and it settles.','Load-related pain in elevation and side-lying. Function maintained.'],k:['Mild pain from a busy, sensitive shoulder. The brake is working.','Mild peripheral sensitisation, intact modulation.']},
 shouldertear:{n:['Shoulder: “my scan shows a tear”','Shoulder pain after imaging report'],s:['Same shoulder, same ache. Then a scan report says “partial-thickness tear”, and now you are scared to lift your arm.','Same presentation. Report of a partial-thickness tear, new fear of elevation.'],k:['Many shoulders without pain show the same finding. Scary words press the accelerator.','Common in asymptomatic shoulders. The report acts as a DIM.']},
 frozen:{n:['Frozen shoulder','Adhesive capsulitis'],s:['Over a few months your shoulder has become stiff and sore, worst at night.','Progressive loss of passive external rotation, night pain. Freezing phase.'],k:['The capsule is irritated and tight, and the alarm is sensitive. It is slow, and it does get better.','Capsular inflammation and fibrosis with central sensitisation. Prolonged course.']},
 shoulderstrong:{n:['Shoulder, 12 weeks stronger','Shoulder, after 12-week program'],s:['Twelve weeks of graded strength work. You can reach, lift and sleep on that side again.','Twelve weeks of progressive loading. Elevation and sleep restored.'],k:['A scan would look the same. Your strength, range and confidence have changed.','Imaging unchanged. Load tolerance and self-efficacy improved.']},
 hipache:{n:['Hip, everyday ache','Hip OA, low impact'],s:['Your X-ray shows some arthritis. Your hip aches after a long walk, and you keep going.','Radiographic hip OA with mild load-related ache. Active, with good self-efficacy.'],k:['The X-ray shows changes and the pain is mild. The brake is working.','Structure–symptom discordance with intact descending inhibition.']},
 hipscan:{n:['Hip: “my scan shows a tear”','Hip pain after imaging report'],s:['Same hip. The report says “labral tear”, and now you avoid bending and sitting low.','Same presentation. Report of a labral tear, with new fear of flexion and low sitting.'],k:['About half of people without hip pain have this on a scan too. Scary words press the accelerator.','Common in asymptomatic hips (54% on MRI). The report acts as a DIM.']},
 hipside:{n:['Hip, sore on the side','Gluteal tendinopathy'],s:['It hurts to lie on that side and climb stairs.','Lateral hip pain with side-lying, stairs and single-leg load.'],k:['The tendon at the side of the hip is sensitive. Tendons respond to gradual loading.','Load- and compression-related pain. Manage load and position, then build gluteal capacity.']},
 hipstrong:{n:['Hip, 12 weeks stronger','Hip pain, after 12-week program'],s:['The scan would look the same. You walk further and sleep on that side again.','Imaging unchanged. Walking tolerance, sleep and self-efficacy improved.'],k:['The scan hasn’t changed. Your strength, confidence and alarm have.','Load tolerance, self-efficacy and inhibition improved.']},
 sijache:{n:['Pelvis, everyday ache','SIJ-area pain, low impact'],s:['One side of your low back and buttock aches when you stand for a long time.','Unilateral low back and buttock pain with prolonged standing. Function maintained.'],k:['Mild pain from a busy, sensitive area. The brake is working.','Mild peripheral sensitisation, intact modulation.']},
 sijout:{n:['Pelvis: “my pelvis is out”','SIJ-area pain with nocebo language'],s:['Same ache. You were told your pelvis is out of place, so you brace and avoid bending.','Same presentation. An “out of place” explanation, with bracing and avoidance of flexion.'],k:['The joint is sore, and it is still in place. Scary words press the accelerator.','Nocebo: a positional explanation raises threat appraisal. SIJ motion is too small to palpate reliably.']},
 pgp:{n:['Pregnancy and pelvic pain','Pregnancy-related pelvic girdle pain'],s:['Rolling over in bed and standing on one leg hurt.','Pain with rolling in bed, single-leg stance and asymmetric load.'],k:['This is common, and it settles for most people. Help is available if it doesn’t.','Common, with a favourable course for most. Address load, sleep and threat, and review if it persists.']},
 sijstrong:{n:['Pelvis, 12 weeks stronger','SIJ-area pain, after 12-week program'],s:['You lift, walk and bend without bracing.','Lifts, walks and flexes without protective bracing.'],k:['Your strength and confidence have changed, and the alarm is quieter.','Load tolerance and self-efficacy improved. Protective bracing reduced.']},
 backache:{n:['Low back, everyday ache','Low back pain, low impact'],s:['Your back is stiff in the morning and aches after a long day at the desk. You keep moving.','Morning stiffness and load-related ache with prolonged sitting. Function maintained.'],k:['Mild pain from a busy, sensitive back. The brake is working.','Mild peripheral sensitisation, intact modulation.']},
 backscan:{n:['Low back: “my scan shows a bulge”','Low back pain after imaging report'],s:['Same back. The report says “disc bulge”, and now you have stopped lifting and you worry about every twinge.','Same presentation. Report of a disc bulge, with new fear of lifting and hypervigilance.'],k:['Same back, louder pain. Scary words press the accelerator.','Nocebo: diagnostic language raises threat appraisal and facilitation.']},
 backlock:{n:['Low back: “it locked up”','Acute low back pain, first week'],s:['You bent to pick up a sock and your back seized. It is very sore today.','Sudden onset with a low-load bend. Marked guarding. No signs that need medical review.'],k:['This is strong protection. Most new back pain eases a lot within six weeks.','Pooled pain in acute low back pain fell from 56 to 26 out of 100 by six weeks.']},
 backbend:{n:['Low back: bending still hurts','Persistent low back pain with learned protection'],s:['It has been years. You brace before you bend, and it hurts before you get far.','Pain early in range with anticipatory bracing, years after onset.'],k:['Your alarm has learned to expect pain with bending. It can learn that bending is safe.','Conditioned protective response. Graded exposure with expectation violation.']},
 backleg:{n:['Pain down the leg','Lumbar radicular pain, disc herniation'],s:['It runs past your knee, with pins and needles in your foot.','Leg-dominant pain below the knee with L5 paraesthesia. Power and reflexes stable.'],k:['An irritated nerve can be very sore. Most people recover well, with or without surgery.','Root inflammation and compression. This model has no separate neuropathic setting. Monitor neurology.']},
 backstrong:{n:['Low back, 12 weeks stronger','Low back pain, after 12-week program'],s:['The scan would look the same. You lift, bend and play with the kids again.','Imaging unchanged. Lifting tolerance, flexion and self-efficacy improved.'],k:['The scan hasn’t changed. Your strength, confidence and alarm have.','Capacity, self-efficacy and inhibition improved.']},
 fear:{n:['Fear, no injury','Pain without nociception'],s:['A friendly dog puts its paw on your leg. You have been scared of dogs since childhood.','Cynophobia. Innocuous touch with a very high threat appraisal.'],k:['Pain without injury is still real pain.','Prediction dominates: pain with negligible nociceptive input.']}
};
const SCN_OWN={n:['Your own story','Custom parameters'],s:['You have changed the sliders. Pick a story to load one.','Parameters changed manually. Select a scenario to reload.']};

/* Plain readouts */
const LV={
 guard:[['Asleep','Baseline'],['Resting','Minimal'],['Alert','Moderate'],['On guard','Marked']],
 gate:[['Closed','Subthreshold'],['Partly open','Partial'],['Open','Facilitated']],
 alarm:[['Quiet','Low'],['Sounding','Moderate'],['Loud','High']],
 touch:[['Just touch','Touch only'],['A little danger','Borderline'],['Danger','Allodynia']],
 brake:[['Strong','Strong'],['Normal','Typical'],['Weak','Reduced']],
 accel:[['Off','Minimal'],['On','Moderate'],['Pressed hard','Marked']],
 fire:[[['No rating','Baseline'],['Relaxed. Normal everyday protection.','Baseline protective output.']],[['Moderate','Mildly raised'],['Some protection. Keep moving and plan ahead.','Mild up-regulation. Load as planned.']],[['High','Raised'],['Protection is up. Be ready to adjust what you do.','Up-regulated. Monitor the 24-hour response.']],[['Extreme','Marked'],['Strong protection. Everyday things may hurt.','Marked up-regulation. Address threat before progressing load.']],[['Catastrophic','Maximal'],['Full alarm. The system protects at all costs.','Maximal protection. Prioritise validation, safety and symptom modification.']]]
};

/* The live "Why?" sentence */
const WHY={
 ex:[' Exercise has released your body’s own pain relievers, so the brake is stronger for a while.',' Exercise-induced hypoalgesia is transiently increasing inhibition.'],
 none:['Signals are too quiet to pass the gate, so the brain has nothing to protect. No pain.','Afferent input is subthreshold at the dorsal horn. No ascending drive and no pain.'],
 pred:['Almost no signal is getting through. The brain predicts danger and creates pain to protect you. This pain is real.','Negligible ascending nociception. Pain is generated by a high-precision threat prediction. It is as real as any other pain.'],
 touch:['The fire alarm has made the gate read touch and movement as danger. Gentle touch can hurt with no injury at all.','Dorsal horn disinhibition lets Aβ input drive WDR neurons: mechanical allodynia with little or no tissue injury.'],
 quiet:['Some signal gets through, and the brake is on, so the volume is turned right down.','Some ascending input, attenuated by strong descending inhibition.'],
 dog:['There is very little injury. Immune cells have woken the guard dog, so the sensor fires more easily. Sore is not harm: this is repair under way.','Primary hyperalgesia: inflammatory mediators have lowered nociceptor threshold with minimal structural injury.'],
 less:['There is a real injury, and X. Pain is lower than the injury.','Tissue injury is present, and X. Pain is lower than nociceptive drive predicts.'],
 lessA:['feeling safe and focused elsewhere has put the brake on','descending inhibition is strong'],lessB:['the brain judges the situation as fairly safe','threat appraisal is low'],
 more:['The injury is L, and X. Pain is higher than the injury.','Tissue injury is L. Pain is amplified: X.'],
 up1:['the guard dog at the SITE is awake','peripheral sensitisation is active at the SITE'],up2:['the fire alarm has made the gate more sensitive','central sensitisation raises dorsal horn gain'],up3:['worry and stress are pressing the accelerator','threat appraisal drives descending facilitation'],up4:['the brake has weakened','descending inhibition is reduced'],up0:['the system is on high alert','the system is globally up-regulated'],
 both:['There is a real injury, and worry is pressing the accelerator on top of it.','Nociceptive pain with added descending facilitation.'],
 match:['Pain roughly matches the injury right now. It is doing a useful job: protecting the SITE while it heals.','Pain is proportionate to nociceptive drive. Adaptive protection of healing tissue.'],
 low:['Pain and injury are both low to moderate. Try a brain slider: it changes pain and leaves the injury the same.','Low to moderate drive and pain. Adjust a contextual slider to see modulation with tissue state held constant.']
};
const LOW=[['small','minimal'],['moderate','moderate'],['real','substantial']];

const TOURTXT=[
 [['Meet the sensor','Transduction at the nociceptor'],['Sensors in your tissues send small signals all the time. Press Send a signal to send a bigger one.','High-threshold endings transduce noxious stimuli into action potentials. Press Fire nociceptor to add a burst.']],
 [['The guard dog','Peripheral sensitisation'],['After an injury, immune cells crowd around the nerve ending. The guard dog wakes and barks at smaller things. This is normal and helps healing.','Neutrophils, mast cells and macrophages release mediators that lower threshold. The nerve responds with CGRP and substance P (neurogenic inflammation).']],
 [['Most signals stop at the gate','Dorsal horn filtering'],['Where the nerve meets the spinal cord, the gate filters signals. Quiet ones fade here, so the brain never hears them.','Interneurons and Aβ input hold most afferent traffic below threshold. Transmission is modulated before it ascends.']],
 [['A strong signal gets through','Ascending transmission'],['A sprained ankle sends loud signals. They pass the gate and travel up the spinal cord to the brain.','Suprathreshold input drives second-order neurons in the spinothalamic tract.']],
 [['Threat or no threat?','Appraisal and prediction'],['The brain weighs the signal against everything else it knows. Pain is its decision to protect you.','Cortical and limbic networks combine nociception with prior expectation. The output is pain, together with motor, autonomic and immune protection.']],
 [['The brake and the accelerator','Descending modulation'],['Feeling safe applies the brake. Worry and stress press the accelerator. Watch the two bars.','The PAG–RVM axis inhibits (OFF cells) or facilitates (ON cells) the dorsal horn. Same tissue state, higher pain.']],
 [['When touch starts to hurt','Central sensitisation and allodynia'],['In persistent pain the gate’s support cells can act like a fire alarm stuck on. The gate starts reading touch as danger, so a bedsheet can hurt with no injury.','Glial activation, NMDA-dependent potentiation and disinhibition let Aβ input drive WDR neurons.']],
 [['Same injury, different pain','Dissociating nociception and pain'],['Both people have a real ankle injury. Compare their pain. Feeling safe and focused puts the brake on.','Comparable tissue injury. Compare modulation and pain intensity.']],
 [['Your dials','Modifiable targets'],['Many of these dials are ones you can turn. Press the exercise button and watch the brake get stronger.','Map modifiable DIMs and SIMs. Apply exercise and watch inhibition rise.']]
];
const VHINT={
 body:['Tap a label to learn about that part. Amber lights are danger signals. Blue and orange lights coming down are the brake and accelerator.','Tap a label for its mechanism. Amber: nociceptive traffic. White: Aβ. Blue and orange: descending inhibition and facilitation.'],
 tissue:['First come neutrophils, then macrophages clean up and start repair. When the sensor fires hard, the nerve calls in more immune cells.','Neutrophils dominate early, then macrophages shift from pro-inflammatory to pro-resolving. Pink: CGRP and substance P (neurogenic inflammation).'],
 gate:['Danger and touch arrive from the left. The brain’s brake and accelerator arrive from the right.','Aδ/C and Aβ terminals enter from the left; descending inhibition and facilitation from the right. Glial morphology changes with activation.']
};
const DOMSTXT=[
 [['The workout','Mechanical stimulus'],['Unfamiliar exercise, especially lowering or downhill work, puts tiny strains on muscle fibres. You usually feel fine.','Eccentric strain causes focal sarcomere and Z-disc disruption. Few symptoms.']],
 [['First responders','Neutrophil infiltration'],['Neutrophils arrive first to tidy up. Soreness has barely started.','Neutrophils infiltrate and begin phagocytosis. Hyperalgesia is minimal.']],
 [['Peak soreness','Peak hyperalgesia'],['Macrophages build up. With the muscle itself, they release messengers that make the sensors touchier, so stairs and stretching hurt. The guard dog is alert, and the strain is already settling.','Macrophage activity peaks. Bradykinin and COX-2 pathways up-regulate NGF and GDNF, which sensitise C and Aδ afferents.']],
 [['Repair mode','Regeneration'],['Macrophages switch from clean-up to repair. Their signals wake muscle stem cells, which rebuild and strengthen the fibres.','Macrophages shift to a pro-regenerative phenotype. IGF-1 supports satellite cell proliferation and fusion.']],
 [['Adapted','Repeated bout effect'],['The muscle is repaired and better prepared. Do the same session again and you will usually be much less sore.','Neural, connective tissue and inflammatory adaptation reduce the response to the next bout.']]
];
const TENTXT=[
 [['During the session','During loading'],['Tendon pain often eases as you warm up. Feeling fine right now does not tell you much yet.','The warm-up phenomenon can mask irritability. Pain during loading is a limited guide to dose.']],
 [['After the session','Early post-load'],['Breakdown is running ahead of building. A sensitive tendon may grumble later in the day.','Degradation exceeds synthesis. Latent symptoms may appear.']],
 [['Next morning: the check that matters','24-hour response'],['Compare pain and stiffness with your usual morning. Worse than usual means the dose was too much.','Compare morning pain and stiffness with baseline. A clear rise indicates load exceeded current tolerance.']],
 [['Building phase','Net synthesis'],['Building now outpaces breakdown. This is when the tendon adapts and gets stronger.','Collagen synthesis exceeds degradation. This is the window for adaptation.']],
 [['Ready again','Recovered'],['Building has had time to catch up. A good time for the next heavy or springy session.','Net balance is positive. Suitable for the next high-strain exposure.']]
];
const DNOTES=[['Soreness at 48 hours is a sign your muscles are adapting. Sore is not harm.','Reassure: peak soreness is a poor marker of tissue injury and is not needed for hypertrophy.'],
 ['Gentle movement eases soreness for a while. Go easier on the same muscles until it settles, then build again.','Light activity gives temporary relief, probably through exercise-induced hypoalgesia. Reduce eccentric dose until it settles.'],
 ['Do the same session again and you will usually be much less sore.','Use the repeated bout effect: introduce eccentric work at low volume.'],
 ['Scientists are still working out exactly what causes this soreness. This shows the leading explanation.','The NGF and GDNF account comes largely from animal models, with supporting human data.']];
const DWARN=['<strong>See a doctor</strong> if the pain is severe and still getting worse after three days, the area is very swollen, or your urine turns dark brown after very hard exercise.','<strong>Escalate</strong> if there is severe progressive pain beyond 72 hours, marked swelling, weakness or dark urine (suspected exertional rhabdomyolysis).'];
const TNOTES=[['Judge today’s session by how the tendon feels tomorrow morning. Tendon pain often eases as you warm up.','Use next-morning pain and stiffness as the primary dose guide.'],
 ['Pain up to 5/10 can be fine, as long as it settles by the next morning and is not creeping up week to week.','Pain-monitoring model: up to 5/10 during and after loading, settled by morning, with no weekly increase (Silbernagel et al., 2007).'],
 ['If it is worse tomorrow, the dose was too much. Ease off the next session, then build again.','If exceeded, regress load, then progress again. Avoid complete rest.'],
 ['Keep loading: tendons need load to get stronger. Isometric holds can settle pain.','Isometric loading may give short-term analgesia; responses vary.'],
 ['Give heavy or springy sessions time to catch up, often 48–72 hours.','Allow roughly 48–72 hours between energy-storage sessions.'],
 ['Tendon pain and scans often disagree. A scan can look worse than the tendon feels, or better.','Imaging findings and symptoms correlate poorly. Treat the presentation.']];
const CATN={sense:['Things I hear, see, smell, taste or touch','Sensory cues'],do:['Things I do','Behaviours'],say:['Things I say','Language'],think:['Things I think and believe','Beliefs and expectations'],places:['Places I go','Places'],people:['People in my life','Social context'],body:['Things happening in my body','Physiological state']};
const DIALTXT=[[['Sleep routine','Sleep quality'],['steadier stress hormones','restores inhibition, lowers inflammatory tone']],[['Managing stress','Stress regulation'],['less adrenaline and cortisol','lower sympathetic and HPA-axis drive']],[['Understanding my pain','Pain education'],['less threat, more brake','lowers threat appraisal']],
 [['Gentle regular movement','Regular aerobic exercise'],['the body’s own pain relievers','opioid and endocannabinoid hypoalgesia']],[['Pacing, not boom and bust','Activity pacing'],['fewer flare-ups','limits repeated sensitising input']],[['Doing things I enjoy','Valued activity'],['dopamine, serotonin','mesolimbic reward, positive affect']],[['People who support me','Social support'],['oxytocin','buffers threat, supports inhibition']]];
const CHEMTXT={down:[[['Endorphins and enkephalins','Endogenous opioids'],['Your own pain relievers. Released by exercise.','μ-opioid action in the PAG, RVM and dorsal horn. Partly mediates exercise and placebo analgesia.']],
  [['Endocannabinoids','Endocannabinoids'],['Released by exercise. They also calm inflammation.','CB1 and CB2 signalling (anandamide, 2-AG). Contributes to exercise-induced hypoalgesia.']],
  [['Oxytocin','Oxytocin'],['Released by connection and trusted company.','Associated with affiliation. Modulates threat and dorsal horn transmission; human evidence is mixed.']],
  [['GABA and glycine','GABA and glycine'],['The brake’s messengers at the gate. More when you feel safe.','Fast inhibitory transmission from dorsal horn interneurons.']]],
 up:[[['Adrenaline','Sympathetic drive'],['Released by threat and fear.','Circulating adrenaline can sensitise nociceptors. Spinal noradrenaline acts at α2 receptors and is inhibitory.']],
  [['Cortisol, when stress lasts','HPA-axis dysregulation'],['Ongoing stress and poor sleep shift the body toward inflammation.','Chronic stress alters glucocorticoid signalling and favours a pro-inflammatory state.']],
  [['Less GABA and glycine','Disinhibition'],['Stress and alarm weaken the brake.','Microglial BDNF shifts neuronal chloride balance and reduces GABAergic inhibition.']],
  [['Cytokines','Pro-inflammatory cytokines'],['Immune messengers that wake the guard dog and the fire alarm.','IL-1β, IL-6 and TNF sensitise nociceptors and dorsal horn neurons.']]]};
const LOOPS={fear:[['Pain','Pain'],['Worst-case thinking','Catastrophising'],['Fear of movement','Kinesiophobia'],['Avoidance','Avoidance, hypervigilance'],['Less fit, low mood','Deconditioning, low mood, disability']],cur:[['Pain','Pain'],['Curiosity, less fear','Low threat appraisal'],['Gradual exposure','Graded exposure'],['Recovery','Inhibitory learning, recovery']]};
