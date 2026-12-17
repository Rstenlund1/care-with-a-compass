'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/../consequence-lab.html','utf8');
let script=html.match(/<script>([\s\S]*?)<\/script>/)[1];script=script.slice(0,script.lastIndexOf('\nif(STORAGE&&labAccess.active()){'));
const ctx={window:{location:{search:''},__cwcInitialInfants:0},localStorage:{getItem(){return null},setItem(){}},document:{body:{classList:{add(){}}}},Math,Date,console};
vm.createContext(ctx);vm.runInContext(script,ctx);vm.runInContext('render=()=>{}',ctx);
const ids=vm.runInContext('CASES.map(c=>c.id)',ctx),variants=vm.runInContext('VARIANTS',ctx),steps=vm.runInContext('SIX_STAGES',ctx);
const configs=[['preschool',18,2,0],['preschool',12,2,0],['toddler',12,2,0],['school',28,2,0],['familySmall',6,1,0],['familySmall',8,1,2],['familyLarge',12,2,3],['familyLarge',14,2,3]];
function begin(id,type,kids,staff,infants){ctx.window.__cwcInitialInfants=infants;ctx.__id=id;vm.runInContext('prepare('+JSON.stringify(type)+','+kids+','+staff+');session.order=[__id];session.index=0;beginCase()',ctx);return vm.runInContext('session.case',ctx);}
function stage(){return vm.runInContext('stage(session.case)',ctx)}
function choose(o){ctx.__o=o;vm.runInContext('apply(session.case,__o)',ctx);delete ctx.__o}
let full=0,answers=0;
for(const id of ids)for(const [type,kids,staff,infants] of configs)for(const [variant,reveal] of variants[id]){
 const s=begin(id,type,kids,staff,infants);s.variant=variant;s.reveal=reveal;
 for(const step of steps){
  assert.equal(s.step,step,id+' wrong step');let sc=stage();
  assert(sc.title&&sc.body&&sc.opts.length===5,id+' missing choices');
  assert.equal(new Set(sc.opts.map(o=>o.t)).size,5,id+' duplicate answers');
  const saved=JSON.stringify(s);
  for(const o of sc.opts){
   assert(Number.isInteger(o.g)&&o.g>=0&&o.g<=3&&o.w);
   choose(o);answers++;
   assert(!(o.g>=2&&s.failed),id+' good answer caused critical failure');
   Object.keys(s).forEach(k=>delete s[k]);Object.assign(s,JSON.parse(saved));
  }
  const best=sc.opts.find(o=>o.g===3);assert(best,id+' no correct answer');
  choose(best);assert(!s.failed,id+' best answer failed');
  s.log.push({step,grade:best.g});s.answered=true;vm.runInContext('advance()',ctx);
 }
 let report=vm.runInContext('session.reports[0]',ctx);
 assert(report&&report.log.length===6&&report.score===18,id+' invalid report');full++;
}
assert.equal(ids.length,12);
let s=begin('staffingGap','preschool',18,2,0),sc=stage();
for(const fragment of ['Take in only a few more children','Admit children based solely on the posted roster']){
 const o=sc.opts.find(x=>x.t.includes(fragment));assert(o,fragment);
 assert.equal(o.g,0,fragment+' must score zero');const saved=JSON.stringify(s);choose(o);
 assert.equal(s.failed,true);assert.equal(s.failureReason,'Children were admitted without required qualified coverage.');
 Object.keys(s).forEach(k=>delete s[k]);Object.assign(s,JSON.parse(saved));
}
const app=fs.readFileSync(__dirname+'/../js/v92-app.js','utf8');
const version=vm.runInContext('VERSION',ctx);
const embed=new URL(app.match(/id="consequenceLabFrame"[^>]*? src="([^"]+)"/)[1].replace('${D.version}',app.match(/D\.version="([\d.]+)"/)[1]).replaceAll('&amp;','&'),'https://example.org/');
assert.equal(embed.pathname,'/consequence-lab.html');
assert.equal(embed.searchParams.get('v'),version,'course does not embed the active lab version');
assert.equal(embed.searchParams.get('embedded'),'1');
assert(app.includes('r.log.length===6'),'course still checks 12 decisions');
// The deterministic audit-matrix exporter verifies its own coverage and row identities.
const check=(expression)=>vm.runInContext(expression,ctx);
function at(id,step,variant,type='preschool',kids=18,staff=2,infants=0){
 const state=begin(id,type,kids,staff,infants);
 if(variant)[state.variant,state.reveal]=variants[id].find(pair=>pair[0]===variant);
 state.step=step;
 return state;
}
function viaUI(index){
 // The browser shuffles these indices. Pin an order here to select a reproducible answer.
 check('c().order=[0,1,2,3,4]');
 check('answer('+index+')');
}

// The fracture and severe-illness stories place responders on site in Decision 4.
// The correct next action changes from summoning help to briefing the crew.
const urgentCases=[
 ...variants.arm.map(([variant])=>['arm',variant,/tingl|sensation|numb/i]),
 ['ill','breathing',/breath/i],['ill','weak',/wak|rous|responsiv/i],
 ['fight','head',/confus/i],['nose','bleeding',/bleed|weak/i]
];
for(const [id,variant,sign] of urgentCases){
 const crewArrives=id==='arm'||id==='ill';
 at(id,3,variant);
 const escalation=stage();
 assert(escalation.opts.filter(o=>o.g===3).every(o=>/911|9-1-1/.test(o.t)),
  id+' '+variant+' D3: emergency warning signs must prompt contact with dispatch');
 assert(['fracture','pediatricEMS'].includes(escalation.src));
 viaUI(escalation.opts.findIndex(o=>o.g===3));
 check('advance()');
 const staffing=stage();
 if(crewArrives)assert.match(staffing.body,/EMS|paramedics|ambulance crew/i);
 viaUI(staffing.opts.findIndex(o=>o.g===3));
 check('advance()');
 const followup=stage();
 for(const option of followup.opts.filter(o=>o.g===3)){
  assert.match(option.t,sign,id+' D5 must communicate the child’s current sign');
  if(crewArrives){
   assert.match(option.t,/EMS|paramedics|ambulance crew/i);
   assert.doesNotMatch(option.t,/911|9-1-1|dispatch/i,id+' D5: EMS is already there');
  }else assert.match(option.t,/911|9-1-1|dispatch/i);
 }
 assert(['fracture','pediatricEMS'].includes(followup.src));
}
const staffingCases=['nose','arm','fight','ill','bruise','parent','directorPickup','hospitalHandoff','staffingGap'];
for(const [type,kids,staff] of [['familySmall',6,1],['preschool',18,2]]){
 const partials=staffingCases.map(id=>{
  at(id,5,null,type,kids,staff);
  const partial=stage().opts.find(option=>option.g===2);
  assert(partial && partial.w && !partial.e.backupChecked,id+' partial action must represent what the learner did');
  return partial;
 });
 assert.equal(new Set(partials.map(o=>o.t)).size,staffingCases.length);
 assert.equal(new Set(partials.map(o=>o.w)).size,staffingCases.length);
}
at('arm',0);
assert.match(stage().opts[0].t,/911/);
assert.equal(stage().src,'fracture');
for(const [id,step,index] of [['monitor',5,3],['bus',5,3],['bus',1,3]]){
 const run=at(id,step);
 viaUI(index);
 assert.equal(run.last.grade,0);
 assert.equal(run.failed,true);
 if(step===5)assert.equal(run.routeDeparted,true);
 assert.equal(run.log.length,1);
}
at('bus',3,'onbus');
assert.match(stage().opts[0].t,/condition/);
assert.equal(stage().opts[2].g,0);
at('bus',5,'onbus');
assert.match(stage().body,/child found on the bus/i);
at('bus',3,'heat');
assert(stage().opts.filter(o=>o.g===3).every(o=>o.t.includes('911')));
for(const counts of [[12,2,false],[18,2,true]]){
 const run=at('hospitalHandoff',1,null,'preschool',counts[0],counts[1]);
 viaUI(4);
 assert.equal(run.staff,1);
 assert.equal(run.failed,counts[2],'hospital escort decision must evaluate actual remaining coverage');
}
function advanceWithPreferred(){
 const index=stage().opts.findIndex(o=>o.g===3);
 assert(index>=0);
 viaUI(index);
 check('advance()');
}
for(const [arrivals,expectedFailure] of [[13,false],[14,true]]){
 const run=at('hospitalHandoff',1,null,'preschool',arrivals,2);
 advanceWithPreferred();
 assert.equal(run.step,3);
 assert.equal(run.log[0].children,arrivals,'D2 log must preserve attendance at the escort decision');
 assert.equal(run.children,arrivals-1,'the child is now at the hospital');
 advanceWithPreferred();
 assert.equal(run.step,5);
 assert.equal(run.children,arrivals-1,'hospital transport must count only once');
 viaUI(3);
 assert.equal(run.staff,1);
 assert.equal(run.failed,expectedFailure,'D4 departure must use the remaining classroom group');
}
const infantHandoff=at('hospitalHandoff',1,null,'familySmall',4,1,4);
advanceWithPreferred();
assert.equal(infantHandoff.children,3);
assert.equal(infantHandoff.infants,3,'after transporting one child from an all-infant group, three infants remain');
const mixedHandoff=at('hospitalHandoff',0,null,'familySmall',6,1,2);
assert.match(stage().body,/age[d]? (two|2)|two or older|2 or older/i);
advanceWithPreferred();
advanceWithPreferred();
assert.equal(mixedHandoff.children,5);
assert.equal(mixedHandoff.infants,2,'the older child left the mixed-age home; both infants remain');
// Hospital handoff: use the source option number rather than its shuffled display letter.
function hospitalThrough(type, children, staff, infants, choices, variant='midday'){
 const run=at('hospitalHandoff',0,variant,type,children,staff,infants);
 for(const number of choices){
  viaUI(number-1);
  assert(!run.failed, 'unexpected terminal choice in path '+choices.join('>'));
  check('advance()');
 }
 return run;
}

// D1 delay does not remove a teacher; D2 paperwork does not create or remove coverage.
for(const profile of [['preschool',18,2,0],['familySmall',4,1,4],['familySmall',6,1,2]]){
 for(const entry of [1,2,3,4,5]){
  const run=hospitalThrough(...profile,[entry]);
  assert.equal(run.log[0].grade,[3,1,1,0,0][entry-1]);
  assert.equal(run.covered,true,'D1 emergency response must preserve actual group coverage');
  assert.equal(run.staff,profile[2]);
 }
 for(const action of [1,2,3,4]){
  const run=hospitalThrough(...profile,[1]);
  viaUI(action-1);
  assert.equal(run.staff,profile[2]);
  assert.equal(run.failed,false);
  assert.equal(!!run.emsPacketGiven,action<=2);
  assert.equal(run.log[1].grade,[3,3,2,1][action-1]);
  assert.equal(run.log[1].children,profile[1],'D2 decision snapshot is before transport');
  assert.equal(run.covered,true);
  check('advance()');
  assert.equal(run.patientTransferred,true);
  assert.equal(run.children,profile[1]-1);
  assert.equal(run.infants,Math.min(profile[3],profile[1]-1));
  const transferEntry=run.log[1].afterAdvance;
  assert(transferEntry,'D2 history must include the subsequent ambulance handoff');
  assert.equal(transferEntry.children,run.children);
  assert.equal(transferEntry.patientTransferred,true);
  advanceWithPreferred();
  assert.equal(run.children,profile[1]-1,'the patient must be counted out only once');
 }
}

// A single remaining preschool teacher can cover 11 in the model; one cannot cover 17.
// In a sole-provider home, no remaining adult can cover even one other child.
for(const [type,children,staff,infants,grade,terminal] of [
 ['preschool',12,2,0,1,false],['preschool',18,2,0,0,true],
 ['familySmall',4,1,4,0,true]
]){
 const ride=hospitalThrough(type,children,staff,infants,[1]);
 viaUI(4);
 assert.equal(ride.patientTransferred,true);
 assert.equal(ride.log[1].patientTransferred,true);
 assert.equal(ride.log[1].children,children-1);
 assert.equal(ride.last.grade,grade);
 assert.equal(ride.failed,terminal);
 if(!terminal){
  check('advance()');
  assert.equal(ride.children,children-1);
  assert.equal(ride.log[1].afterAdvance.children,children-1);
 }
 for(const action of [4,5]){
  const run=hospitalThrough(type,children,staff,infants,[1,1,1]);
  viaUI(action-1);
  assert.equal(run.children,children-1);
  assert.equal(run.staff,staff-1);
  assert.equal(run.last.grade,grade);
  assert.equal(run.failed,terminal);
  assert.equal(run.covered,!terminal);
 }
}
for(const variant of ['midday','opening','closing']){
 hospitalThrough('preschool',18,2,0,[1,1],variant);
 const notes=stage();
 assert.deepEqual(Array.from(notes.opts,o=>o.g),[3,3,2,1,0]);
 assert.doesNotMatch(notes.body,/both the initial observation and the call matter|meal.to.rest transition/i);
 assert.match(notes.opts[4].t,/original/i);
 assert.doesNotMatch(notes.opts[3].t,/replace|overwrit|delet|remove/i);
}
for(const action of [1,2]){
 const run=hospitalThrough('preschool',18,2,0,[1,1,1]);
 viaUI(action-1);
 assert.equal(run.last.grade,3);
 assert.equal(run.recordsDelivered,true,'actual delivery to the hospital must be recorded');
 assert(!run.backupChecked,'remote records delivery is not a backup-staff check');
 assert.equal(run.staff,2);
}

// D5 can complete the initial phone report. D6 tests the tasks actually outstanding.
for(const profile of [['preschool',18,2,0],['familySmall',4,1,4]]){
 for(const protectiveAction of [1,2,3,4,5]){
  for(const finalAction of protectiveAction===5?[1]:[1,2,3,4,5]){
   const run=hospitalThrough(...profile,[1,1,1,1]);
   assert.doesNotMatch(stage().body,/the investigator/i);
   if(profile[3]===profile[1])assert.match(stage().body,/witness/i);
   viaUI(protectiveAction-1);
   const reported=protectiveAction<=2;
   assert.equal(run.last.grade,[3,3,1,1,0][protectiveAction-1]);
   assert.equal(run.reportFiled,reported);
   assert.equal(run.failed,protectiveAction===5);
   if(run.failed){
    assert.match(run.failureReason,/sole|alone|unsupervised/i);
    continue;
   }
   check('advance()');
   assert.doesNotMatch(stage().body,/gives you reasonable suspicion/i);
   if(reported)assert.match(stage().body,/written/i);
   viaUI(finalAction-1);
   const grades=reported?[3,2,2,1,0]:[3,3,1,0,0];
   assert.equal(run.last.grade,grades[finalAction-1]);
   assert.equal(run.reportFiled,reported||finalAction<=2);
   assert.equal(!!run.writtenReportFiled,reported&&[1,3].includes(finalAction));
   assert.equal(!!run.licensingNotified,reported&&finalAction<=2);
   assert(!run.failed);
   check('advance()');
   const report=check('session.reports[0]');
   assert.equal(report.log.length,6);
   assert.equal(report.score,report.log.reduce((points,row)=>points+row.grade,0));
  }
 }
}
const multiError=hospitalThrough('preschool',18,2,0,[3,4,3,3,3,3]);
assert.equal(multiError.log.length,6);
assert.equal(multiError.children,17);
assert.equal(multiError.staff,2);
assert.equal(multiError.reportFiled,false);
assert(multiError.covered&&!multiError.failed);

for(const variant of ['disclose','staff']){
 const reported=at('bruise',3,variant);
 advanceWithPreferred();
 assert.equal(reported.reportFiled,true,'making the D3 report must persist');
 advanceWithPreferred();
 advanceWithPreferred();
 const nextReport=stage();
 assert.equal(reported.step,10);
 assert(nextReport.opts.filter(o=>o.g===3).some(o=>/written|follow.up|36 hours/i.test(o.t)),
  'after a telephone report, D6 should ask about its written follow-up');
 assert(!nextReport.opts.filter(o=>o.g===3).some(o=>/^Call the county child-abuse hotline now/.test(o.t)),
  'do not teach that the same initial report remains unmade');
 const missed=at('bruise',3,variant);
 viaUI(stage().opts.findIndex(o=>o.g===0));
 check('advance()');
 advanceWithPreferred();
 advanceWithPreferred();
 assert.equal(missed.reportFiled,false);
 assert(stage().opts.filter(o=>o.g===3).some(o=>/call|report.*law enforcement/i.test(o.t)),
  'without an initial report, D6 must still offer direct reporting');
}
for(const choice of [3,4]){
 const run=at('staffingGap',1,null,'preschool',12,2);
 viaUI(choice);
 assert.equal(run.children,13);
 assert.equal(run.failed,true);
}
at('staffingGap',1);
assert.equal(stage().opts[1].g,3);
at('staffingGap',3);
assert.equal(stage().opts[1].g,3);
assert.equal(check("coverage('familyLarge',8,2,2,true).need"),1);
assert.equal(check("coverage('familyLarge',6,1,4,true).need"),2);
assert(!check("eligibleCaseIds('preschool',1,0)").some(id=>['fight','hospitalHandoff'].includes(id)));
at('nose',0,null,'school',12,2);
assert(!stage().body.includes('four-year-old'));
at('parent',7,'alternate');
const preferred=stage().opts[0];
viaUI(2);
assert.equal(check('c().last.comparison.text'),preferred.t);
check('advance()');
assert.match(stage().body,/still supervised/);
console.log('PASS: '+ids.length+' cases, '+full+' optimal runs, '+answers+' answer checks, scoring fix and integration wiring');
