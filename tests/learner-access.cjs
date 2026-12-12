'use strict';
// Run with node tests/learner-access.cjs. Real Web Crypto, isolated stores, no network.
const assert=require('node:assert/strict');
const {webcrypto}=require('node:crypto');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const script=new vm.Script(readFileSync(join(__dirname,'../js/learner-access.js'),'utf8'),{filename:'learner-access.js'});
const learner='cwc-learner-record-v1', session='cwc-learner-session-v1';
const shell='cwc-v92-directors-day-state', core='care-with-a-compass-supervisor-v72-72q';
const lab='cwc-consequence-lab-v10.9.1', practice='cwc-workshops-11', budget='cwc-budget-planner-v1';
const older='care-with-a-compass-supervisor-v63-60q';
const alice={name:'Zoë Diaz',pin:'018294'}, ben={name:'Ben Fox',pin:'827364'};
const create=(user,extra={})=>({...user,create:true,repeat:user.pin,...extra});

function storage(initial=[]){
 const data=new Map(initial);
 return {data,getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
}
function page(local=storage(),tab=storage(),url='index.html',options={}){
 const replacements=[], events={}, style={};
 const on=(k,f)=>(events[k]??=[]).push(f);
 const location=new URL(url,'https://example.test/course/');
 location.replace=dest=>replacements.push(dest);
 const ctx={crypto:options.noCrypto?{}:webcrypto,TextEncoder,URLSearchParams,location,
  document:{addEventListener:on,documentElement:{style}},addEventListener:on,localStorage:local,sessionStorage:tab};
 ctx.window=ctx;ctx.parent=options.embedded?{}:ctx;
 script.runInNewContext(ctx);
 const access=ctx.CWC_ACCESS;
 return {access,style,replacements,fire(k,arg={}){for(const fn of events[k]||[])fn(arg)},
  read:k=>JSON.parse(local.getItem(access.key(k))),write:(k,v)=>local.setItem(access.key(k),JSON.stringify(v))};
}
function locked(p){
 assert.equal(p.access.active(),false);
 assert.throws(()=>p.access.key(shell),/sign in/i);
}
async function sign(p,form,target='index.html'){
 assert.equal(await p.access.signIn(form),'');
 assert.deepEqual(p.replacements,[target]);
}

async function profiles(){
 const disk=storage(), tab=storage();
 const start=page(disk,tab,'index.html?signin=1');
 locked(start);
 assert.equal(start.access.options().existing,false);
 assert.equal(start.access.options().legacy,false);
 for(const form of [create(alice,{name:' '}),create(alice,{pin:'12345x'}),create(alice,{repeat:'111111'}),alice]){
  assert(await start.access.signIn(form));locked(start);
 }
 assert.equal(disk.data.size,0);assert.deepEqual(start.replacements,[]);
 await sign(start,create(alice,{name:' Zoë   Diaz ',org:' Green Tree '}));
 const a=page(disk,tab);
 assert(a.access.active());assert(a.access.options().existing);
 const r=a.read(learner);
 assert.equal(r.name,alice.name);assert.equal(r.organization,'Green Tree');assert.equal(r.consent,false);
 assert.equal(r.loginCount,1);assert(Number.isFinite(Date.parse(r.lastLoginAt)));
 const credential=[...disk.data].find(([k])=>k.startsWith('cwc-pin-v1:'));
 assert(credential);assert(!credential[0].includes('Diaz'));
 const proof=JSON.parse(credential[1]);
 assert.match(proof.proof,/^[0-9a-f]{64}$/);assert(proof.salt);assert(!('pin' in proof));
 assert(!('pin' in r));assert(!('pin' in JSON.parse(tab.getItem(session))));
 const saved={[shell]:{lastChapter:12},[core]:{done:[1,3]},[lab]:{index:2},[practice]:{runs:{bugs:{step:3}}},[budget]:{values:{students:8}}};
 for(const [k,v] of Object.entries(saved))a.write(k,v);
 a.write(learner,{...r,reports:[{status:'pending',key:'saved'}],completedAt:'2026-01-01'});
 const firstKey=a.access.key(core);
 const reload=page(disk,tab);
 assert.equal(reload.access.key(core),firstKey);assert.deepEqual(reload.read(core),saved[core]);
 locked(page(disk,storage())); // A new tab without the session cannot silently inherit it.
 // Login needs a valid local profile and matching session values in both stores.
 const noRecord=storage(disk.data);noRecord.removeItem(a.access.key(learner));
 locked(page(noRecord,storage(tab.data)));
 const invalid=storage(tab.data);invalid.setItem(session,'not valid JSON');locked(page(disk,invalid));
 assert(a.access.active());
 const duplicateTab=storage(tab.data), other=page(disk,duplicateTab);
 assert(other.access.active());
 reload.fire('pagehide',{persisted:true});reload.fire('pageshow',{persisted:true});
 assert(reload.access.active());assert.equal(reload.style.visibility,'');
 const cached=page(disk,tab);
 cached.fire('pagehide',{persisted:true});assert.equal(cached.style.visibility,'hidden');
 a.access.switchLearner();a.access.switchLearner();
 locked(a);assert.equal(a.style.visibility,'hidden');
 assert.deepEqual(a.replacements,['index.html?signin=1']);
 assert.equal(tab.getItem(session),null);assert.equal(disk.getItem(session),null);
 assert.deepEqual(JSON.parse(disk.getItem(firstKey)),saved[core]);
 locked(page(disk,tab));
 other.fire('storage',{key:session});locked(other);assert.equal(other.style.visibility,'hidden');
 const gate=page(disk,tab);
 assert(await gate.access.signIn({...alice,pin:'123456'}));
 assert(await gate.access.signIn(create(alice,{name:' ZOE\u0308  diaz '})));
 assert.deepEqual(gate.replacements,[]);assert.equal(tab.getItem(session),null);
 await sign(gate,create(ben,{share:true}));
 const b=page(disk,tab);
 assert(b.access.active());assert.notEqual(b.access.key(core),firstKey);
 assert.equal(b.read(learner).name,ben.name);assert.equal(b.read(learner).consent,true);
 assert.equal(b.read(learner).reports?.length||0,0);
 for(const k of Object.keys(saved))assert.equal(b.read(k),null);
 b.write(core,{done:[2]});
 // A page restored from the back/forward cache must stay locked and leave Ben signed in.
 cached.fire('pageshow',{persisted:true});locked(cached);assert.equal(cached.style.visibility,'hidden');
 assert(b.access.active(),'stale page invalidated a newer login');
 b.access.switchLearner();
 await sign(page(disk,tab),{name:' ZOE\u0308  diaz ',pin:alice.pin});
 const resumed=page(disk,tab);
 assert.equal(resumed.access.key(core),firstKey);
 for(const [k,v] of Object.entries(saved))assert.deepEqual(resumed.read(k),v);
 assert.equal(resumed.read(learner).loginCount,2);
 assert.equal(resumed.read(learner).sessionId,r.sessionId);
 assert.equal(resumed.read(learner).reports[0].key,'saved');
 assert.equal(resumed.read(learner).completedAt,'2026-01-01');
 assert.equal(resumed.read(learner).consent,false);
 console.log('PASS • Local PIN, switch, two isolated profiles, saved decisions, restored sessions and stale tabs');
}

async function simultaneous(){
 const disk=storage(),tabs=[storage(),storage()];
 const pages=tabs.map(t=>page(disk,t));
 const responses=await Promise.all(pages.map(p=>p.access.signIn(create(alice))));
 assert.equal(responses.filter(r=>r==='').length,1);
 const win=responses.indexOf(''),other=1-win;
 assert.deepEqual(pages[other].replacements,[]);
 const old=page(disk,tabs[win]);assert(old.access.active());
 locked(page(disk,tabs[other]));
 const key=old.access.key(core);
 await sign(page(disk,tabs[other]),alice);
 const current=page(disk,tabs[other]);
 assert.equal(current.access.key(core),key);
 old.fire('storage',{key:session});locked(old);
 assert(current.access.active());
 console.log('PASS • Simultaneous profile creation and superseded sessions');
}

async function migration(){
 const raw={[learner]:{name:alice.name,consent:true,organization:'Acorn',sessionId:'earlier',reports:[{status:'pending'}]},
  [shell]:{lastChapter:11},[lab]:{index:1},[practice]:{lastKey:'pests'},[budget]:{touched:true},[older]:{chapter:3}};
 const disk=storage(Object.entries(raw).map(([k,v])=>[k,JSON.stringify(v)]));
 const tab=storage([[core,JSON.stringify({done:[1,4]})]]);
 const entry=page(disk,tab);
 assert(entry.access.options().legacy);
 assert(await entry.access.signIn(create(ben,{importOld:true})));
 assert.equal(tab.getItem(session),null);assert(disk.getItem(shell));
 await sign(entry,create(ben)); // Explicitly starting fresh must leave the earlier work available.
 const fresh=page(disk,tab);
 assert.equal(fresh.read(core),null);assert.equal(fresh.read(shell),null);
 assert(fresh.access.options().legacy);fresh.access.switchLearner();
 const owner=page(disk,tab);
 await sign(owner,create(alice,{importOld:true}));
 const restored=page(disk,tab);
 assert.equal(restored.access.options().legacy,false);
 assert.equal(restored.read(learner).sessionId,'earlier');assert.equal(restored.read(learner).consent,false);
 assert.equal(restored.read(learner).organization,'Acorn');assert.equal(restored.read(learner).reports.length,1);
 for(const [k,v] of Object.entries(raw)){
  if(k!==learner)assert.deepEqual(restored.read(k),v);
  assert.equal(disk.getItem(k),null);
 }
 assert.deepEqual(restored.read(core),{done:[1,4]});assert.equal(tab.getItem(core),null);
 restored.access.switchLearner();
 assert(await page(disk,tab).access.signIn(create({...alice,name:'Third User'},{importOld:true})));
 for(const [k,owner] of [[shell,{assessment:{name:alice.name}}],[core,{certificateName:alice.name}]]){
  const legacy=storage([[k,JSON.stringify(owner)]]);
  assert(await page(legacy).access.signIn(create(ben,{importOld:true})));
  assert.equal(legacy.getItem(k),JSON.stringify(owner));
 }
 console.log('PASS • Opt-in migration, owner matching, session fallback, fresh consent and single import');
}

async function unavailable(){
 const denied=()=>{throw Error('Storage denied')};
 for(const store of [{...storage(),getItem:denied},{...storage(),setItem:denied}]){
  for(const p of [page(store),page(storage(),store)]){locked(p);assert.equal(p.access.options(),null)}
 }
 assert.equal(page(storage(),storage(),'index.html',{noCrypto:true}).access.options(),null);
 const raw=JSON.stringify({done:[1,2]}),disk=storage([[core,raw]]),tab=storage();
 const set=disk.setItem;
 disk.setItem=(k,v)=>{if(k===session)throw Error('Quota reached');set(k,v)};
 const attempt=page(disk,tab);
 await assert.rejects(attempt.access.signIn(create(ben,{importOld:true})),/Quota reached/);
 assert.equal(disk.getItem(core),raw);assert.equal(tab.getItem(session),null);
 assert.equal(attempt.replacements.length,0);
 assert(![...disk.data.keys()].some(k=>k.startsWith('cwc-pin-v1:')||k.startsWith('cwc-profile-v1:')));
 disk.setItem=set;
 await sign(page(disk,tab),create(ben,{importOld:true}));
 assert.deepEqual(page(disk,tab).read(core),{done:[1,2]});
 console.log('PASS • Blocked storage, unavailable crypto, interrupted migration and retry');
}

async function routes(){
 for(const [path,redirect] of [
  ['chapters.html?chapter=4&resume=1&name=unused','index.html?chapter=4&resume=1'],
  ['chapters.html?chapter=500','index.html?chapter=1'],
  ['chapters.html?wrap=1','index.html?chapter=6&wrap=1'],
  ['workshops.html?case=bugs&class=pests&stage=scenarios','index.html?page=workshops&class=pests&case=bugs&stage=scenarios'],
  ['workshops.html','index.html?page=workshops&chapter=7'],
  ['consequence-lab.html','index.html?page=cases'],
  ['substitute-readiness-checklist.html','index.html?resource=checklist']
 ]){
  const p=page(storage(),storage(),path);locked(p);
  assert.deepEqual(p.replacements,[redirect]);
 }
 const disk=storage(),tab=storage();
 await sign(page(disk,tab,'index.html?chapter=12&resume=1&return=https://example.org/&pin=no&name=unused'),create(alice),'index.html?chapter=12&resume=1');
 const open=page(disk,tab,'workshops.html?class=pests',{embedded:true});
 assert(open.access.active());assert.deepEqual(open.replacements,[]);
 open.access.switchLearner();
 await sign(page(disk,tab,'index.html?resource=checklist'),alice,'substitute-readiness-checklist.html');
 console.log('PASS • Direct lesson, lab and printable URLs, preserved destinations and safe return URLs');
}

(async()=>{await profiles();await simultaneous();await migration();await unavailable();await routes()})()
 .catch(e=>{console.error(e);process.exitCode=1});
