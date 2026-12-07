'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/../consequence-lab.html','utf8');
let script=html.match(/<script>([\s\S]*?)<\/script>/)[1];script=script.slice(0,script.lastIndexOf('\nrender();'));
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
const embed=new URL(app.match(/id="consequenceLabFrame" src="([^"]+)"/)[1],'https://example.org/');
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

for(const [id,variant] of [['fight','head'],['ill','breathing'],['ill','weak'],['nose','bleeding'],['arm','fall']]){
 for(const step of [3,7]){
  at(id,step,variant);
  const scene=stage();
  assert(scene.opts.filter(o=>o.g===3).every(o=>/911/.test(o.t)),id+' rewards delaying emergency action');
  assert(['fracture','pediatricEMS'].includes(scene.src));
 }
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
at('hospitalHandoff',7);
assert.match(stage().body,/just told a clinician/);
at('hospitalHandoff',3);
assert.equal(stage().opts[1].g,3);
for(const counts of [[12,2,false],[18,2,true]]){
 const run=at('hospitalHandoff',1,null,'preschool',counts[0],counts[1]);
 viaUI(4);
 assert.equal(run.staff,1);
 assert.equal(run.failed,counts[2],'hospital escort decision must evaluate actual remaining coverage');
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
