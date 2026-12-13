'use strict';
// Run with node tests/lab-reporting.cjs. Exercise the Lab's form, shuffled
// buttons and rendered feedback, using a fresh in-memory learner for each run.
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const page=fs.readFileSync(path.join(__dirname,'../consequence-lab.html'),'utf8');
const script=new vm.Script(page.match(/<script>\s*([\s\S]+?)<\/script>/)[1]);

function openLab(storage,seed) {
 const nodes={};
 const node=id=>nodes[id]??={value:'',innerHTML:'',dataset:{},classList:{add(){}},focus(){}};
 node('init').elements={namedItem:node};
 node('type').value='preschool';node('children').value='18';node('staff').value='2';node('infants').value='0';
 const context=vm.createContext({
  CWC_ACCESS:{active:()=>true,key:k=>k},URLSearchParams,location:{origin:'https://example.test',search:'?embedded=1'},
  document:{getElementById:node,body:node('body'),addEventListener(){}},addEventListener(){},parent:{postMessage(){}},
  crypto:{getRandomValues:a=>a.fill(seed)},MutationObserver:class{observe(){}},requestAnimationFrame(){},
  localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}
 });
 context.window=context;
 script.runInContext(context);
 const scene=()=>node('app').innerHTML.match(/<section[^>]+id="scene"[^>]*>([\s\S]*?)<\/section>/)[1];
 return {context,node,scene};
}

let runs=0;
for(const [type,children,staff] of [['preschool',8,2],['toddler',8,2],['school',8,2],['familySmall',4,1],['familyLarge',9,2]]) {
 const home=type.startsWith('family');
 // Select real first-case seeds without changing the Lab's session or branching.
 const scout=openLab(new Map(),1).context, variants=vm.runInContext('VARIANTS',scout);
 const eligible=scout.eligibleCaseIds(type,children,0),seeds=new Map();
 for(let i=1;i<=3000;i++){
  const seed=Math.imul(i,0x9e3779b1)>>>0, roll={rng:seed};
  const first=scout.shuffled(roll,eligible)[0];
  if(first==='nose'||first==='ill')seeds.set(first+'/'+scout.choice(roll,variants[first])[0],seed);
 }
 for(const id of ['nose','ill'])for(const [variant] of variants[id]){
  const key=id+'/'+variant, seed=seeds.get(key),storage=new Map();
  assert(seed,type+' '+key+' could not be reached');
  const {context:lab,node,scene}=openLab(storage,seed);
  for(const [field,value] of Object.entries({type,children,staff,infants:0}))node(field).value=String(value);
  lab.startingModelPreview();lab.startFromForm();
  assert.equal(lab.c().id+'/'+lab.c().variant,key);
  for(let i=1;i<=6;i++){
   const s=lab.c(),options=lab.stage(s).opts;
   const slot=s.order.findIndex(index=>options[index].g===3);
   assert(slot>=0);
   lab.answer(slot);
   assert(!s.failed);
   if(i<6)lab.advance();
  }
  const view=scene(),severe=['bleeding','weak','breathing'].includes(variant);
  assert.match(view,/Decision 6 feedback/);
  assert.equal(view.includes('22-CCR-101212'),!home);
  assert.equal(view.includes('22-CCR-102416.2'),home);
  assert.equal(view.includes('1597.467(b)'),home);
  assert.equal(view.includes('seven days'),severe);
  assert.equal(view.includes('LIC 624B'),home&&severe);
  assert.equal(view.includes('same business day'),home&&severe);
  assert.equal(view.includes('For a center,'),!home&&severe);
  if(severe)assert.match(view,/next working day/);
  const resumed=openLab(storage,1);
  resumed.context.resumeLab();
  assert.equal(resumed.scene(),view);
  runs++;
 }
}
console.log('PASS •',runs,'medical case paths across five settings, including both family home sizes. Feedback and citations persist after resume.');
