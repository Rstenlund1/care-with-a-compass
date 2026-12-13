/* Run offline with: node tests/workshops-v11.cjs
 * Calendar rules here are test fixtures for this training model. This suite
 * validates the simulator, decision references and score records. It does
 * not visit links or evaluate the medical or legal accuracy of their text.
 */
'use strict';
const assert = require('node:assert/strict');
global.window = globalThis;
require('../js/workshop-cases.js');
require('../js/workshop-engine.js');

const { cases, profile, bounds, check, make, scene, decide, advance, total } = CWC11;
const groups = CWC_WORKSHOPS;
const rows = groups.flatMap(g => g.items);
const settings = { P: [12,24], S: [14,28], I: [4,12], F: [0,8], L: [0,14] };
const pairs = new Set(['meal','sick','water','lot','spill','lice','bugs','rodent']);
const questions = new Set(), urls = new Set(), stops = new Set(), seenStops = new Set();
const count = { profiles:0, rosterChecks:0, seeds:0, replays:0, transitions:0,
  fullRuns:0, safetyStops:0, representedSequences:0 };
const nonempty = s => assert(typeof s === 'string' && s.trim(), 'Empty or missing text');
function validateLink(link) {
  assert.equal(link.length,2);
  link.forEach(nonempty);
  const url = new URL(link[1]);
  assert.equal(url.protocol,'https:');
  assert(!url.username && !url.password && url.hostname.includes('.'));
  urls.add(url.href);
}
function validateDecision(c, key, d) {
  nonempty(d.q); nonempty(d.hint);
  assert(!questions.has(d.q), 'Duplicated prompt ' + c.id + ' ' + key);
  questions.add(d.q);
  assert.equal(d.choices.length,3);
  for (const choice of d.choices) {
    assert.equal(choice.length,2);
    choice.forEach(nonempty);
  }
  assert.equal(new Set(d.choices.map(x=>x[0])).size,3);
  assert(d.refs.length);
  for (const i of d.refs) assert(Number.isInteger(i) && i>=0 && i<c.links.length);
  for (const pick of d.stop || []) {
    assert(pick === 1 || pick === 2);
    stops.add(c.id + '/' + key + '/' + pick);
  }
}
assert.equal(groups.length,6);
assert.equal(new Set(groups.map(g => g.key)).size,6);
for (const g of groups) assert.equal(g.items.length,3);
assert.equal(rows.length,18);
assert.equal(Object.keys(cases).length,18);
for (const c of rows) {
  assert.equal(cases[c.id],c);
  [c.id,c.title,c.principle,c.hook,c.prompt,c.output].forEach(nonempty);
  assert(c.profiles.length && c.profiles.length === new Set(c.profiles).size);
  assert.equal(c.decisions.length,3);
  assert.equal(c.extra.length,2);
  c.links.forEach(validateLink);
  c.decisions.forEach((d,i) => {
    validateDecision(c, 'core-'+i, d);
    if (i) { assert.equal(d.after.length,3); d.after.forEach(nonempty); }
  });
  c.extra.forEach((pair,i) => {
    assert.equal(pair.length,2);
    pair.forEach((d,j) => validateDecision(c, 'branch-'+i+'-'+j,d));
  });
  validateDecision(c,'transfer',c.transfer);
}

// Each seed actually yields its mask through make(). No scene is patched.
const seedForMask = new Map();
const seedAt = n => Math.imul(n,0x9e3779b9) >>> 0;
for (let j=1; j<=1000 && seedForMask.size<8; j++) {
  const seed=seedAt(j);
  const s=make('quake',profile('quake','P',seed),null,seed);
  seedForMask.set(s.mask,seed);
}
assert.equal(seedForMask.size,8);
function requirements(id,p) {
  const {t,n,i}=p, [ratio,max]=settings[t];
  if (n<2 || n>max || i<0 || i>n) return Infinity;
  if (ratio) return i===(t==='I'?n:0) ? Math.ceil(n/ratio) : Infinity;
  if ((id==='sleep'||id==='cry') ? i===0 : i===n) return Infinity;
  if (n<=4 || (n<=6 && i<=3) || (n<=8 && i<=2)) return 1;
  if (t==='L' && ((n<=12 && i<=4) || (n<=14 && i<=3))) return 2;
  return Infinity;
}
function mustReject(id,p) {
  assert.throws(() => make(id,p,null,123), /[Rr]oster/, id+' accepted '+JSON.stringify(p));
}
function testRosters(c,t) {
  const id=c.id, [ratio,max]=settings[t];
  const b=bounds(id,t), minimum=pairs.has(id)?2:1;
  assert.equal(b.minStaff,minimum);
  assert.equal(b.min,2); assert.equal(b.max,max);
  const fixed=profile(id,t,seedAt(1));
  for (const bad of [{n:1},{n:max+1},{n:2.2},{a:0},{a:9},{a:1.2},{i:-1},{i:0.1},{i:fixed.n+1}]) {
    mustReject(id,{...fixed,...bad});
  }
  for(let n=2;n<=max;n++) {
    const counts=Array.from({length:n+1},(_,k)=>k);
    for(const i of counts) for(let a=1;a<=8;a++) {
      const p={t,n,i,a}, need=requirements(id,p);
      const eligible=a>=need && a>=minimum;
      const chk=check(id,p);
      count.rosterChecks++;
      if (eligible) {
        assert(chk.ok, id+' rejected '+JSON.stringify(p));
        assert.equal(chk.need,need);
        make(id,p,null,332);
      } else {
        if (a<need) assert(!chk.ok,id+' bad check '+JSON.stringify(p));
        mustReject(id,p);
      }
    }
  }
  for (let j=1;j<=128;j++) {
    const seed=seedAt(j), p=profile(id,t,seed);
    assert.deepEqual(profile(id,t,seed),p);
    assert(p.a>=requirements(id,p) && p.a>=minimum);
    const initial=make(id,p,null,seed);
    assert.deepEqual(initial,make(id,p,null,seed));
    assert.equal(initial.log.length,0);
    assert.equal(initial.mode,'play');
    assert.equal(initial.order.length,6);
    for (const o of initial.order) assert.equal(o.slice().sort().join(''),'012');
    assert.equal(decide(initial,-1),false); assert.equal(decide(initial,3),false);
    assert.equal(decide(initial,'0'),false); assert.equal(initial.log.length,0);
    advance(initial); assert.equal(initial.mode,'play');
    count.seeds++;
  }
  // Exercise both sides of the last staffing decision with a fixed prompt.
  const n=ratio ? ratio+1 : (t==='L'?12:4);
  const i=t==='I'?n: (id==='sleep'||id==='cry'?1:0);
  const need=requirements(id,{t,n,i});
  for(const a of new Set([Math.max(minimum,need),Math.max(minimum,need+1)])) {
    const s=make(id,{t,n,i,a},null,seedForMask.get(4));
    for(let j=0;j<5;j++) {decide(s,scene(s).order.indexOf(0));advance(s);}
    const d=scene(s);
    assert.equal(d.k,'staffing');
    assert(!d.q.includes('undefined'));
    assert.match(d.q,/out of sight|can’t see the children/);
    assert.doesNotMatch(d.q,/on another day back|all remaining qualifications|need one teacher away/i);
    if(id==='sleep'){
      assert.match(d.q,/parent.*sleep record in private/);
      assert(d.q.includes(t==='I'?'the office':'a separate room'));
      assert.match(d.q,/meet with the parent now/);
    }
    d.links.forEach(validateLink);
    assert.equal(d.stop.includes(2),a-1<need);
    assert.equal(d.middle,a-1<need?1:2);
    assert.match(d.choices[0][0],a-1<need?/^Keep /:/^Release /);
  }
}

// Walk the answer tree once per distinct prefix. A safety stop closes the
// attempt. It represents all possible suffixes without playing through a stop.
function visit(c,s,score,covered) {
  const step=s.log.length;
  assert.equal(s.mode,'play');
  const d=scene(s), prev=s.log.at(-1);
  let key, item;
  if (step%2===0) {
    key='core-'+step/2;
    item=c.decisions[step/2];
    if (!step) assert.equal(d.lead,c.hook);
  } else if (step<5) {
    const ix=step===1?0:1;
    const branch=(s.mask & (1<<ix)) ? Number(prev.pick===0) : Number(prev.pick!==0);
    key='branch-'+ix+'-'+branch;
    item=c.extra[ix][branch];
    assert.equal(d.lead,c.decisions[ix+1].after[prev.pick]);
  } else {
    const roster=(s.mask>=4)===(prev.pick===0);
    key=roster?'staffing':'transfer';
    if (!roster) item=c.transfer;
  }
  assert.equal(d.k,key);
  covered.add(key);
  if (item) {
    assert.equal(d.q,item.q);
    assert.equal(d.hint,item.hint);
    assert.deepEqual(d.stop,item.stop||[]);
    assert.deepEqual(d.links,item.refs.map(i=>c.links[i]));
    assert.equal(d.middle,item.middle??1);
  } else {
    assert.equal(d.stop.includes(2),s.p.a<=requirements(c.id,s.p));
  }
  assert(d.links.length>0);
  for (let slot=0;slot<3;slot++) {
    const child={...s,log:s.log.slice()};
    const pick=s.order[step][slot], hint=(slot+step)%2===1;
    const expected=(item||d).choices;
    const e=decide(child,slot,hint);
    assert.equal(child.mode,'feedback');
    assert.equal(child.log.length,step+1);
    assert.equal(child.log.at(-1),e);
    assert.equal(e.pick,pick); assert.equal(e.key,key);
    assert.equal(e.lead,d.lead); assert.equal(e.question,d.q);
    assert.equal(e.selected,expected[pick][0]); assert.equal(e.why,expected[pick][1]);
    assert.equal(e.better,expected[0][0]);
    assert.equal(e.usedHint,hint);
    assert.deepEqual(e.links,d.links);
    assert.deepEqual(e.alternatives,expected.filter((_,i)=>i!==pick));
    const stop=d.stop.includes(pick);
    const points=stop?0:[3,d.middle,0][pick];
    assert.equal(e.stop,stop); assert.equal(e.grade,points);
    assert.equal(total(child),score+points);
    assert.equal(decide(child,slot),false); assert.equal(child.log.length,step+1);
    advance(child); count.transitions++;
    if (stop || step===5) {
      assert.equal(child.mode,'end'); assert.equal(decide(child,slot),false);
      advance(child); assert.equal(child.mode,'end');
      assert.equal(child.log.length,step+1); assert.equal(total(child),score+points);
      assert.equal(total(child)===18,child.log.length===6 && child.log.every(x=>x.pick===0));
      if (stop) {
        count.safetyStops++;
        if (key!=='staffing') seenStops.add(c.id+'/'+key+'/'+pick);
      } else count.fullRuns++;
      count.representedSequences+=3**(5-step);
    } else visit(c,child,score+points,covered);
  }
}
for (const c of rows) {
  for (const t of Object.keys(settings)) {
    if (!c.profiles.includes(t)) {
      mustReject(c.id,{t,n:2,i:t==='I'?2:0,a:2});
      continue;
    }
    count.profiles++;
    testRosters(c,t);
    const covered=new Set();
    for (const [mask,seed] of seedForMask) {
      const p=profile(c.id,t,seed), s=make(c.id,p,null,seed);
      assert.equal(s.mask,mask);
      for(let previous=0;previous<8;previous++) {
        const replay=make(c.id,p,previous,seed);
        assert(replay.mask>=0 && replay.mask<8 && Number.isInteger(replay.mask));
        assert.notEqual(replay.mask%4,previous%4,'Same follow-up pair on replay');
        count.replays++;
      }
      visit(c,s,0,covered);
    }
    assert.equal(covered.size,9,c.id+'/'+t+' missed a branch');
  }
}
assert.deepEqual(seenStops,stops);
assert.equal(count.representedSequences,count.profiles*8*3**6);
console.log('PASS • Workshop simulator v11');
console.log({ cases:rows.length, writtenQuestions:questions.size, sourceURLs:urls.size,
  writtenSafetyChoices:stops.size, ...count });

// The first draw selecting a route used to select the group size as well.
// For every case and eligible setting, check that either closing question can
// follow both small and large groups after a fully supported fifth decision.
const sample=CWC11.random(0x602dc04);
for(const item of rows)for(const t of item.profiles){
  const max=bounds(item.id,t).max, sizes=[new Set(),new Set()];
  for(let i=0;i<2048;i++){
    const seed=Math.floor(sample()*4294967296);
    const p=profile(item.id,t,seed);
    const run=make(item.id,p,null,seed);
    sizes[run.mask>>2].add(p.n);
  }
  for(const set of sizes)assert.equal(set.size,max-1,item.id+' '+t+' enrollment linked to branch');
}
// A release option should not signal that relief is possible.
function rosterChoices(n){
  const s=make('quake',{n,t:'P',a:2,i:0},null,seedForMask.get(4));
  for(let j=0;j<5;j++){decide(s,scene(s).order.indexOf(0));advance(s);}
  return scene(s).choices.map(([text])=>text);
}
const below=rosterChoices(12),above=rosterChoices(13);
assert.notEqual(below[0],above[0]);
assert.deepEqual(below.sort(),above.sort());
console.log('PASS • All group sizes reach both closing paths across all 46 settings.');
