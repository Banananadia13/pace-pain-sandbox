'use strict';
/* Wording for the guided parts: home, story guide, what-ifs, plan steps and tour.
   Same [client, clinician] pairs as copy.js. */
Object.assign(COPY,{
 'nav.home':'Home','nav.start':'Home','nav.explore':'Explore','nav.compare':'Compare','nav.healing':['Healing','Healing'],'nav.plan':['My plan','DIMs and SIMs'],'nav.tab':['My plan','Cues'],
 'h.t':['If it hurts, is something injured?','Nociception and pain are different things'],
 'h.p':['Pain is real, and it is your body protecting you. Take a short tour to see how it works, one step at a time.','Follow a signal from nociceptor to cortex, then change the context and watch pain change while tissue state holds.'],
 'h.tour':['Start the 3-minute tour','Start the mechanisms tour'],'h.again':['Take the tour again','Repeat the mechanisms tour'],'h.ex':['Explore a story','Open a scenario'],
 'h.next':['Or go straight to','Go to'],
 'h.c1':['Explore a story','Explore a scenario'],'h.c1p':['See what happens inside the body when an ankle, knee, hip, pelvis, low back or shoulder hurts.','32 scenarios across ankle, knee, hip, pelvis, low back and shoulder, with adjustable parameters.'],
 'h.c2':['Compare two people','Compare scenarios'],'h.c2p':['Same injury, very different pain. Find out why.','Hold tissue state and vary context, side by side.'],
 'h.c3':['How healing works','Healing timelines'],'h.c3p':['How long things take to heal, and why pain can last longer.','Twin peaks, DOMS and tendon load response.'],
 'h.c4':['Make my plan','Map DIMs and SIMs'],'h.c4p':['Find what turns your pain up, and what turns it down.','Work through danger and safety cues with a client.'],
 'h.look':['Look inside a real joint','Joint anatomy in 3D'],
 'x.change':['Change story','Change scenario'],'x.pick':['Pick a story','Pick a scenario'],'x.edited':['with your changes','modified'],
 'x.t1':['What’s happening','Mechanisms'],'x.t2':['What if…?','Experiments'],'x.t3':['Fine-tune','Parameters'],
 'x.g':['Follow the signal. Tap each step to see it up close.','Select a level to view it on the model.'],
 'x.w':['Tap one to try it, or mix a few together.','Tissue state is held constant unless stated.'],
 'x.f':['Move one slider at a time and watch the pain score.','Adjust any input. Tap a label for its mechanism.'],
 'x.reset':['Start this story again','Reset scenario'],
 'x.plan':['Include my own DIMs and SIMs','Include mapped DIMs and SIMs'],'x.more':['More about this','Detail'],
 'btn.send':['Send a signal','Stimulate'],
 'cmp.v':['What’s different?','What differs?'],
 'pk.more':['Healing phases and typical times','Healing phases and typical times'],
 'pl.h':['My plan','DIMs and SIMs map'],'pl.p':['Four small steps. Take your time, and skip anything that doesn’t fit you.','Work through these with your client. Meaning and context decide whether a cue is a DIM or a SIM.'],
 'pl.s1':['What turns it up','DIMs'],'pl.s2':['What turns it down','SIMs'],'pl.s3':['What I can do','Targets'],'pl.s4':['My summary','Summary'],
 'pl.t1':['What turns your pain up?','Danger In Me (DIMs)'],'pl.x1':['These are called DIMs: Danger In Me. They can be things you hear, do, think or feel. Tap any that are true for you.','Credible evidence of danger. Select any cue the client identifies.'],
 'pl.t2':['What turns your pain down?','Safety In Me (SIMs)'],'pl.x2':['These are called SIMs: Safety In Me. Tap any that help you feel safe.','Credible evidence of safety. Select any cue the client identifies.'],
 'pl.t3':['What could you try?','Modifiable targets'],'pl.x3':['Pick one or two to start with. Each one adds a SIM.','Each target adds a SIM. The small line gives a plausible mechanism.'],
 'pl.t4':['Bring it together','Bring it together'],'pl.x4':['Write a few words if you like, then copy your summary to bring to your next session.','Complete the reflection, then copy the summary. Leave out client names and details.'],
 'pl.own':['Add your own','Add another cue (no client details)'],
 'pl.eff':['If today felt like','Modelled on'],'pl.effx':['What your choices do to this story’s pain','Effect of the selected cues on this scenario'],
 'pl.deep':['See what this does inside my body','Neurochemistry and pathways'],
 'h.rec':['The answer is “sometimes”. Pain and injury are related, and either one can change without the other.','The best answer is “loosely”. The relationship weakens further as pain persists.'],
 'pl.think':['Two questions to think about','Clinical reasoning prompts']
});
const VERD={none:['No pain','No pain'],match:['Pain matches the injury','Pain is proportionate to tissue state'],more:['Pain is louder than the injury','Pain exceeds tissue state'],less:['Pain is quieter than the injury','Pain is lower than tissue state'],noinj:['Pain without an injury','Pain without tissue injury']};
/* three stops on the signal's journey: [title, small line], then one sentence per level */
const STOPS={
 tissue:{n:['At the SITE','Periphery: SITE'],part:'dog',icon:'nerve',
  l:[['The sensors are calm.','Nociceptor thresholds are at baseline.'],['The sensors are mostly calm.','Minimal inflammatory drive.'],['The area is irritated, so the guard dog is alert.','Inflammatory mediators have lowered threshold.'],['The guard dog is awake. Small things now set off the sensors.','Marked peripheral sensitisation with primary hyperalgesia.']]},
 gate:{n:['At the gate','Spinal cord: posterior horn'],part:'gate',icon:'gate',
  l:[['Messages are fading here. The brain hears very little.','Input is held below threshold.'],['Some messages are getting through to the brain.','Partial transmission to second-order neurons.'],['Messages are passing through to the brain.','Transmission is facilitated.']],
  alarm:[' The fire alarm is loud, so the gate is extra sensitive.',' Central sensitisation raises dorsal horn gain.'],touch:[' Even light touch is read as danger.',' Aβ input now evokes pain (allodynia).']},
 brain:{n:['In the brain','Supraspinal'],part:'brain',icon:'brain',
  s:[['Brake on','Inhibition'],['Weighing it up','Balanced'],['Accelerator on','Facilitation']],
  l:[['Things feel safe, so the brain has put the brake on.','Low threat appraisal. Descending inhibition dominates.'],['The brain is weighing it up. Nothing is pushing hard either way.','Inhibition and facilitation are near balance.'],['Worry, stress or fear is pressing the accelerator, so pain gets louder.','High threat appraisal drives descending facilitation.']]}
};
/* what-ifs: changes applied on top of the story */
const WHATIF=[
 {id:'safe',icon:'heart',n:['I feel safe and understand my pain','Low threat, good pain knowledge'],f:s=>({worst:Math.min(s.worst,1),stress:Math.min(s.stress,2),focus:Math.min(s.focus,3),understanding:9})},
 {id:'walk',icon:'shoe',n:['I do 10 minutes of gentle exercise','10 minutes of aerobic exercise'],f:()=>({ex:1})},
 {id:'worst',icon:'cloud',n:['I expect the worst','Catastrophising and hypervigilance'],f:()=>({worst:9,focus:9})},
 {id:'sleep',icon:'moon',n:['I’ve slept badly all week','Sleep loss and sustained stress'],f:s=>({stress:9,alarm:Math.min(10,s.alarm+2)})},
 {id:'calm',icon:'plaster',n:['The swelling settles','Inflammation resolves'],f:s=>({inflam:Math.min(s.inflam,1),damage:Math.max(0,s.damage-1)}),show:s=>s.inflam>=4}
];
/* tour. set: starting story; v: view; h: part to point at; act or ask: the thing to do */
const TOURX=[
 {set:'everyday',v:'body',t:['Pain is your body’s alarm','Nociception, modulation, pain'],
  x:['Over the next few minutes you’ll follow a message from the ankle to the brain. You don’t need to know any science.','A short walk through transduction, transmission, modulation and perception.'],
  ask:{q:['First, what do you think? Does pain always mean something is injured?','How closely does pain intensity track tissue state?'],store:1,o:[['Always',['Yes, always','Closely']],['Sometimes',['Sometimes','Loosely']],['Not sure',['I’m not sure','Not sure']]],r:['Thanks. We’ll come back to this at the end.','Noted. We’ll return to this at the end.']}},
 {set:'everyday',v:'body',h:'sensor',t:['Your body has danger sensors','Transduction at the nociceptor'],
  x:['They sit in your skin, muscles and joints. When something might be a problem they send a message. The message says “danger”. It can’t say “pain”.','High-threshold free nerve endings convert noxious mechanical, thermal and chemical stimuli into action potentials.'],
  act:{b:['Send a message','Fire nociceptor'],poke:1,r:['See it travel up the leg? The nerve is carrying the message to your spine.','Aδ and C fibres carry the volley to the lumbosacral dorsal horn.']}},
 {set:'everyday',v:'body',h:'gate',t:['Most messages stop at the gate','Filtering at the dorsal horn'],
  x:['In your spine there is a gate. Everyday messages, like walking or sitting on a hard chair, fade away here. Your brain hardly hears about them.','Inhibitory interneurons and Aβ input hold most afferent traffic below threshold before it can ascend.']},
 {set:'everyday',v:'body',m:1,t:['Now, roll an ankle','Acute injury'],
  x:['You step off a kerb and your ankle rolls. Press the button and watch what changes.','Apply an acute lateral ligament sprain and observe drive, gating and pain.'],
  act:{b:['Roll the ankle','Apply the sprain'],to:'sprain1',r:['Strong messages open the gate and reach the brain. Pain makes you rest and protect the ankle. This is pain doing its job.','Suprathreshold input ascends in the spinothalamic tract. Pain is proportionate and protective.']}},
 {set:'sprain1',v:'tissue',h:'dog',t:['Meet the guard dog','Peripheral sensitisation'],
  x:['Immune cells rush in to help the ankle heal. They also wake the guard dog, so even small movements set off the sensors. That’s why a fresh injury feels so tender. It settles as the ankle heals.','Neutrophils, mast cells and macrophages release mediators that lower threshold. CGRP and substance P add neurogenic inflammation. This is primary hyperalgesia.']},
 {set:'sprain1',v:'body',h:'brain',m:1,dial:1,t:['Your brain has the final say','Appraisal and descending facilitation'],
  x:['It weighs up the message with everything else it knows: past injuries, worries, how safe you feel.','Nociceptive input is integrated with prior expectation and context.'],
  ask:{q:['Same ankle, same injury. Now you’re sure it’s broken. What happens to the pain?','Hold tissue state constant and raise threat appraisal. What happens to pain intensity?'],to:'sprainworst',ok:'up',o:[['up',['It goes up','Increases']],['same',['It stays the same','No change']],['down',['It goes down','Decreases']]],
   y:['Yes, it goes up.','Correct.'],n:['It actually goes up.','It increases.'],r:[' The injury hasn’t changed at all. Worry presses the accelerator, and pain gets louder.',' Nociceptive drive is unchanged. Descending facilitation raises pain intensity.']}},
 {set:'sprain1',v:'body',m:1,dial:1,t:['It works the other way too','Descending inhibition'],
  x:['Picture a hard knock to the ankle in the middle of a close game. You feel safe, and all you’re thinking about is the ball.','Comparable tissue injury with low threat appraisal and high attentional demand.'],
  act:{b:['Play on','Apply competition context'],to:'midgame',r:['The injury is real, and there’s very little pain. Feeling safe and focused puts the brake on.','Nociception with little pain. PAG and RVM output inhibits dorsal horn transmission.']}},
 {set:'persistent',v:'gate',h:'alarm',m:1,t:['Sometimes the alarm stays on','Central sensitisation'],
  x:['Months later the ankle has healed, and it still hurts. Helper cells around the gate are acting like a fire alarm that’s stuck on, so small messages feel big. The pain is real. It means your system is sensitive.','Tissue has healed. Reactive glia, synaptic potentiation and disinhibition maintain high dorsal horn gain, with features consistent with nociplastic pain.']},
 {set:'persistent',v:'body',m:1,dial:1,t:['You can help turn it down','Modifiable targets'],
  x:['A sensitive system can learn to settle. Tap each of these and watch the pain score.','Apply each target and observe the change with tissue state held constant.'],
  mix:[['heart',['Understand my pain','Pain education'],s=>({understanding:7,worst:5.5,focus:6})],['shoe',['Move gently','Aerobic exercise'],()=>({ex:.4})],['moon',['Sleep better','Restore sleep'],()=>({stress:5,alarm:6})]],
  r:['The ankle stayed the same, and the pain came down. In real life this takes time, and your EP can help you plan it.','Tissue state is unchanged. Education, exercise and sleep act on threat, inhibition and sensitisation. Clinical change is gradual.']},
 {end:1,set:'everyday',v:'body',t:['Three things to remember','Key points'],
  li:[['Pain is real, and its job is to protect you.','Pain is a protective output. It is always real.'],['Pain and injury are different things. One can change without the other.','Nociception is neither sufficient nor necessary for pain.'],['Many things turn pain up or down, and some of them are in your hands.','Context and modulation are legitimate treatment targets.']]}
];
