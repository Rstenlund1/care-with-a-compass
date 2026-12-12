// Run offline with Node 18+ via node tests/workshop-state.cjs.
// Simulates storage, tabs, button events and file downloads. This tests UI
// state transitions, not visual layout or actual browser permission prompts.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const scripts=['workshop-cases','workshop-engine','field-lessons','workshops'].map(file=>new vm.Script(fs.readFileSync(path.join(__dirname,'..','js',file+'.js'),'utf8'),{filename:file+'.js'}));
const key='cwc-workshops-11',saved=new Map();
const state=()=>JSON.parse(saved.get(key));
function tab(search='',blocked=false,embedded=true){
 const events={},nodes={},messages=[],files=[];
 const node=id=>nodes[id]??={innerHTML:'',textContent:'',focus(){},querySelector(){return null},addEventListener(k,f){events[k]=f}};
 const ctx=vm.createContext({
  document:{getElementById:node,createElement(){return {click(){files.push([this.download,this.href])}}}},
  URLSearchParams,location:{search,origin:'http://localhost'},history:{replaceState(_a,_b,url){ctx.location.search=url.slice(url.indexOf('?'))}},
  addEventListener(k,f){events[k]=f},scrollTo(){},parent:{postMessage(m,origin){assert.equal(origin,ctx.location.origin);messages.push(m)}},
  localStorage:{getItem:k=>saved.get(k)??null,setItem(k,v){if(blocked)throw Error('Quota');saved.set(k,v)}},
  CompassIcons:{svg:k=>'<svg data-icon="'+k+'"></svg>'},confirm:()=>assert.fail('Case navigation should not ask to replace work'),setTimeout(){},
  URL:{createObjectURL:b=>b.text},Blob:class{constructor(parts){this.text=parts.join('')}}
 });
 ctx.window=ctx;if(!embedded)ctx.parent=ctx;scripts.forEach(s=>s.runInContext(ctx));
 function html(){return node('work').innerHTML}
 function click(act,value=''){
  assert(html().includes('data-act="'+act+'"'),act+' is missing');
  events.click({target:{closest:()=>({dataset:{act,value:String(value)}})}});
 }
 return {ctx,html,click,events,messages,files,node};
}
function finish(p,id,loseHistory=false){
 for(let i=0;i<6;i++){
  const s=state().runs[id];assert.equal(s.mode,'play');
  p.click('pick',s.order[i].indexOf(0));
  assert.match(p.html(),/What supports this decision/);assert.match(p.html(),/https:\/\//);
  if(loseHistory&&i===5){
   const old=state();old.past={};saved.set(key,JSON.stringify(old));
   p=tab('?resume=1');
  }
  p.click('next');
 }
 const {runs,past}=state();
 assert.equal(runs[id].mode,'end');assert.equal(past[id].done,true);
 assert.match(p.html(),/18 \/ 18 points/);
 return p;
}
function download(p,act,name,n){
 p.click(act);const [filename,text]=p.files.at(-1),data=JSON.parse(text);
 assert.equal(filename,name);assert.equal(data.version,'11.2.0');
 assert.equal(data.attempts.length,n);
 assert.equal(new Set(data.attempts.map(a=>a.title)).size,n);
 assert(data.attempts.every(a=>a.score===18));
}
function route(p){
 return p.messages.filter(e=>e.app==='cwc-workshop'&&e.kind==='route').at(-1)?.query;
}
let p=tab('?class=disaster');
assert.equal(route(p),'class=disaster&stage=lesson');
assert.match(p.html(),/Chapter 7/);
assert.match(p.html(),/aria-current="step">Lesson/);
assert.doesNotMatch(p.html(),/Workshop library|Practice by topic|data-act="choose"/i);
assert(p.messages.some(e=>e.kind==='top'));
p.click('guide');assert.match(p.html(),/Teach this chapter/);p.click('home');
p.click('stage','guide');assert.equal(state().stages.disaster,'guide');
assert.equal(route(p),'class=disaster&stage=guide');
p=tab('?class=disaster');assert.match(p.html(),/aria-current="step">Guided practice/);
p.click('stage','scenarios');
assert.equal((p.html().match(/class="tile"/g)||[]).length,3);
p.click('chapters');assert.equal(p.messages.at(-1).kind,'chapters');
p.click('class');p.click('begin');
p=finish(p,state().run.id,true);
const {run,queue}=state();
assert.equal(queue.length,2);
p=tab('?resume=1');assert.equal(route(p),'class=disaster&stage=scenarios&case='+queue[0]);
p=tab(p.ctx.location.search);p.click('begin');assert.equal(state().run.id,queue[0]);
finish(p,queue[0]);
const previous=state().runs[queue[0]];
p.click('again');p.click('review');assert.match(p.html(),/Case review/);
p.click('again');p.click('begin');
assert.notEqual(previous.mask,state().runs[queue[0]].mask);
assert.notEqual(previous.outcome,state().runs[queue[0]].outcome);
assert(state().past[queue[0]].done);
finish(p,queue[0]);
download(p,'save','Compass-practice-'+queue[0]+'.json',1);
download(p,'save-class','Compass-class-disaster.json',2);
p.click('following');p.click('begin');finish(p,queue[1]);
download(p,'save-class','Compass-class-disaster.json',3);
assert.match(tab('?resume=1').html(),/Case review/);
p.click('next-chapter');assert.equal(p.messages.at(-1).chapter,7);assert.equal(p.messages.at(-1).kind,'next');
p.click('home');assert.match(p.html(),/3 of 3 complete/);
saved.delete(key);p.events.storage({key});
assert.match(p.html(),/aria-current="step">Lesson/);assert(!saved.has(key));
const blocked=tab('?case=quake',true);
blocked.click('begin');assert.match(blocked.node('save-note').textContent,/Saving is unavailable/);
assert.doesNotMatch(blocked.html(),/Resume any time/);blocked.click('pick',0);
let warned=false;blocked.events.beforeunload({preventDefault(){warned=true}});assert(warned);
const {make}=p.ctx.CWC11;
const outcomes=Array.from({length:1024},(_,i)=>make('quake',{t:'P',n:13,a:2,i:0},null,i+1).outcome);
assert.deepEqual([...new Set(outcomes)].sort(),[0,1]);
assert(Math.abs(outcomes.filter(Boolean).length-512)<50);
console.log('PASS • Chapter stages, exports, randomized replay, historic links, storage failure, and completion handoff');

// Import a 11.1 save with a pending feedback screen, one review and one queued case.
saved.clear();
p=tab('?case=quake');p.click('begin');finish(p,'quake');
p.click('home');p.click('choose','fire');p.click('begin');
p.click('pick',state().runs.fire.order[0].indexOf(0));
const old=state();
const legacy=Object.fromEntries(['past','recent','run','queue','completed'].map(k=>[k,old[k]]));
saved.set(key,JSON.stringify(legacy));
let other=tab('?class=pests');
assert.deepEqual(state().runs.fire,legacy.run);assert.deepEqual(state().runs.quake,legacy.completed[0]);
assert.deepEqual(state().queues.disaster,['power']);
assert(state().past.quake.done);
other.click('stage','scenarios');other.click('choose','bugs');other.click('begin');
other.click('pick',state().runs.bugs.order[0].indexOf(0));other.click('next');
const bugs=state().runs.bugs;
assert.equal(bugs.mode,'play');assert.equal(bugs.log.length,1);
p=tab('?class=disaster&resume=1');
assert.match(p.html(),/What supports this decision/);
assert.deepEqual(state().runs.fire,legacy.run);
assert.equal(route(p),'class=disaster&stage=scenarios&case=fire&resume=1');
p.click('home');assert.match(p.html(),/Resume feedback for decision 1/);
p.click('choose','power');
assert.doesNotMatch(p.html(),/replace.*unfinished|workshop library/i);
p.click('begin');
p.click('pick',state().runs.power.order[0].indexOf(0));p.click('next');
const power=state().runs.power;
assert.deepEqual(state().runs.fire,legacy.run);assert.deepEqual(state().runs.bugs,bugs);
assert.match(tab('?case=fire').html(),/What supports this decision/);
assert.match(tab('?case=bugs').html(),/Decision 2 of 6/);
p.events.storage({key});assert.match(p.html(),/Decision 2 of 6/);assert.match(p.html(),new RegExp(p.ctx.CWC11.cases.power.title));
assert.deepEqual(state().runs.power,power);
// Other chapters and decisions in other tabs are merged even before the storage event arrives.
other.click('pick',bugs.order[1].indexOf(0));
assert.deepEqual(state().runs.power,power);
assert.deepEqual(state().runs.fire,legacy.run);
p.click('pick',power.order[1].indexOf(0));
assert.equal(state().runs.bugs.log.length,2);assert.equal(state().runs.power.log.length,2);
const mirror=tab('?case=power');p.click('next');
mirror.click('next'); // stale click refreshes, does not also advance
assert.match(mirror.html(),/Decision 3 of 6/);
assert.equal(state().runs.power.mode,'play');
const simultaneous=tab('?case=power');
p.click('pick',power.order[2].indexOf(0));
simultaneous.events.storage({key});
assert.match(simultaneous.html(),/What supports this decision/);
assert.match(simultaneous.html(),/another tab/);
assert.deepEqual(state().runs.fire,legacy.run);
console.log('PASS • Legacy active case, completed records and queue recovered, independent case and chapter saves, two-tab updates');

// Pause all eighteen scenarios. Reopening any case restores its exact
// question order, roster, chosen response, explanation and decision history.
saved.clear();
const allPending={};
for(const id of Object.keys(p.ctx.CWC11.cases)){
 const t=tab('?case='+id);t.click('begin');
 t.click('pick',state().runs[id].order[0].indexOf(0));
 allPending[id]=state().runs[id];
}
assert.deepEqual(state().runs,allPending);
for(const id of Object.keys(allPending).reverse()){
 const t=tab('?case='+id);
 assert.match(t.html(),/What supports this decision/);assert.deepEqual(state().run,allPending[id]);
}
assert.deepEqual(state().runs,allPending);
saved.clear();
const stopped=tab('?case=quake');
stopped.click('begin');
stopped.click('pick',state().runs.quake.order[0].indexOf(2));
stopped.click('next');
assert.match(stopped.html(),/Safety stop/);assert.equal(state().past.quake.done,false);
stopped.click('home');
assert.match(stopped.html(),/0 of 3 complete/);assert.match(stopped.html(),/Review safety stop/);
stopped.click('choose','quake');stopped.click('again');stopped.click('begin');
finish(stopped,'quake');
stopped.click('again');stopped.click('begin');stopped.click('pick',state().runs.quake.order[0].indexOf(2));stopped.click('next');
assert.equal(state().past.quake.done,true);
console.log('PASS • All 18 concurrent saves retained, safety stops require retry, previous completion survives replay');

// Every chapter teaches first and leads through all three cases. A fresh tab
// after any choice must restore the actual scenario, not the global last visit.
saved.clear();
for(const [index,g] of Array.from(p.ctx.CWC_WORKSHOPS).entries()){
 p=tab('?class='+g.key);
 assert.match(p.html(),new RegExp('Chapter '+(index+7)));
 assert.match(p.html(),/aria-current="step">Lesson/);
 assert.match(p.html(),/<h2>/);assert.match(p.html(),/https:\/\//);
 p.click('stage','guide');
 assert.match(p.html(),/aria-current="step">Guided practice/);
 assert.match(p.html(),/<details/);
 assert.doesNotMatch(p.html(),/data-act="pick"/);
 p.click('stage','scenarios');p.click('class');
 const seen=new Set();
 for(let i=0;i<3;i++){
  assert.match(p.html(),/Start scenario/);p.click('begin');
  const id=state().run.id;assert(g.items.some(c=>c.id===id));
  assert(!seen.has(id));seen.add(id);
  finish(p,id);if(i<2)p.click('following');
 }
 download(p,'save-class','Compass-class-'+g.key+'.json',3);
 p.click('next-chapter');
 assert.equal(p.messages.at(-1).kind,'next');assert.equal(p.messages.at(-1).chapter,index+7);
}
assert.equal(Object.values(state().past).filter(record=>record.done).length,18);
const standalone=tab('?class=health',false,false);
standalone.click('chapters');assert.equal(standalone.ctx.location.href,'index.html#chapters');
console.log('PASS • Six complete chapter journeys, 18 distinct cases, 108 explained choices, next chapter and standalone navigation');
saved.clear();
// The facilitation instruction belongs only to the emergency pickup guide.
// Both delivery outcomes must work with the same opening and debrief.
const safetyGuide=tab('?class=safety');
safetyGuide.click('guide');
assert.match(safetyGuide.html(),/Discuss this fictional case with staff/);
const otherGuide=tab('?class=pests');
otherGuide.click('guide');
assert.doesNotMatch(otherGuide.html(),/Leave children out|adults.only/i);
const pickup=tab('?case=alert');
assert.match(pickup.html(),/Can I Pick Up My Child/);
assert.doesNotMatch(pickup.html(),/adults.only|Facilitator note|Leave children out/i);
pickup.click('begin');
assert.match(pickup.html(),/Police report/);
assert.match(pickup.html(),/parent texts you/);
assert.doesNotMatch(pickup.html(),/adults.only|officials|Facilitator note/i);
const engine=pickup.ctx.CWC11, seen=new Set();
for(let mask=0;mask<8;mask++)for(let pick=0;pick<3;pick++){
 const run=engine.make('alert',{t:'P',n:13,a:2,i:0},null,1549107828);
 run.mask=mask;
 for(let step=0;step<6;step++){
  const d=engine.scene(run);
  assert.doesNotMatch([d.lead,d.q,d.hint,...d.choices.flat()].join(' '),/adults.only|emergency officials|officials have not|authorities now permit/i);
  if(step===1)seen.add(d.k);
  if(step===4){
   assert.match(d.q,/police tell you families can return/i);
   assert.match(d.q,/You resume pickup/);
   assert.match(d.q,/named Sam/);
  }
  engine.decide(run,d.order.indexOf(step===0?pick:0));engine.advance(run);
 }
 assert.equal(run.mode,'end');
 assert.equal(engine.total(run),[18,16,15][pick]);
}
assert.equal(seen.size,2);
assert.doesNotMatch(engine.cases.alert.closing.join(' '),/only the second message/);
console.log('PASS • Emergency pickup guide, two delivery paths, eight variations and three opening responses');
