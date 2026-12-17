'use strict';
// Exhaust every answer sequence for each selectable case and named reveal in these profiles.
// Other generated facts (family reaction, interruption and outcome roll) use a fixed seed.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const html = fs.readFileSync(path.join(__dirname, '../consequence-lab.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const context = vm.createContext({
  window: {location: {search: ''}},
  localStorage: {getItem: () => null},
  document: {body: {classList: {add() {}}}}
});
vm.runInContext(script.slice(0, script.lastIndexOf('\nif(STORAGE&&labAccess.active()){')), context);
const engine = vm.runInContext(`(() => {
  render=()=>{}; save=()=>{}; hashSeed=()=>20261207;
  return {
    variants:VARIANTS, eligible:eligibleCaseIds, stage, choose:answer, advance, finishFailedCase,
    current:()=>session.case, report:()=>session.reports[0], source:key=>SOURCE[key],
    begin(id,variant,type,children,staff,infants){
      window.__cwcInitialInfants=infants;
      prepare(type,children,staff);
      session.order=[id];session.index=0;beginCase();
      [session.case.variant,session.case.reveal]=variant;
      return session.case;
    },
    restore(state){
      // Each sibling gets its own mutable history. Order is fixed so indices match the scene.
      session.case={...state,issues:[...state.issues],log:[...state.log],order:[0,1,2,3,4]};
      session.index=0;session.reports=[];
    }
  };
})()`, context);
const profiles = [
  ['preschool',18,2,0], ['toddler',12,2,0], ['school',28,2,0],
  ['familySmall',6,1,0], ['familyLarge',14,2,3]
];
const counts = {caseProfilesAndReveals:0, answersExecuted:0, sixDecisionPaths:0, criticalFailurePaths:0};
function visit(state, depth) {
  const scene = engine.stage(state);
  assert.equal(scene.opts.length, 5);
  assert.equal(new Set(scene.opts.map(option => option.t)).size, 5);
  assert(engine.source(scene.src), scene.src);
  for (const [index, option] of scene.opts.entries()) {
    assert(option.t && option.w);
    engine.restore(state);
    engine.choose(index);
    counts.answersExecuted++;
    const result = engine.current();
    assert.equal(result.score, state.score + option.g);
    assert.equal(result.log.length, depth);
    assert.equal(result.last.choice, option.t);
    assert.equal(result.last.why, option.w);
    assert(result.children >= 0 && result.staff >= 0);
    if (result.failed) {
      assert(option.g < 2, state.id + ': a defensible answer triggered a critical failure');
      engine.finishFailedCase();
      assert.equal(engine.report().failed, true);
      counts.criticalFailurePaths++;
      continue;
    }
    engine.advance();
    if (depth === 6) {
      assert.equal(engine.report().log.length, 6);
      assert.equal(engine.report().score, result.score);
      counts.sixDecisionPaths++;
    } else {
      visit(engine.current(), depth + 1);
    }
  }
}
for (const [type, children, staff, infants] of profiles) {
  for (const id of engine.eligible(type, children, infants)) {
    for (const variant of engine.variants[id]) {
      visit(engine.begin(id, variant, type, children, staff, infants), 1);
      counts.caseProfilesAndReveals++;
    }
  }
}
console.log('PASS: consequence-lab exhaustive answer paths', JSON.stringify(counts));
