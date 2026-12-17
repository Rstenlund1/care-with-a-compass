'use strict';
// Select source options (1–5), independent of the letters shuffled for learners.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '../consequence-lab.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const context = vm.createContext({
  window: {location: {search: ''}}, localStorage: {getItem: () => null},
  document: {body: {classList: {add() {}}}}
});
vm.runInContext(script.slice(0, script.lastIndexOf('\nif(STORAGE&&labAccess.active()){')), context);
const lab = vm.runInContext(`(() => {
  render = () => {}; save = () => {}; hashSeed = () => 20261207;
  return {
    start(id, type, children, staff, infants, variant) {
      window.__cwcInitialInfants = infants;
      prepare(type, children, staff);
      session.order = [id]; session.index = 0; beginCase();
      const chosen = variant ? VARIANTS[id].find(([name]) => name === variant) : VARIANTS[id][0];
      [c().variant, c().reveal] = chosen;
    },
    ids: CASES.map(item => item.id), variants: VARIANTS, state: c,
    stage: () => stage(c()), report: () => session.reports[0], advance,
    choose(n) { c().order = [0, 1, 2, 3, 4]; answer(n-1); },
  };
})()`, context);

const preschool = ['preschool', 18, 2, 0];
const soloHome = ['familySmall', 6, 1, 0];
function reach(id, history = [], profile = preschool, variant) {
  lab.start(id, ...profile, variant);
  for (const number of history) {
    lab.choose(number);
    assert(!lab.state().failed, id + ': unexpected failure before target decision');
    lab.advance();
  }
  return lab.stage();
}

function result(id, history, number, profile = preschool, variant) {
  const stage = reach(id, history, profile, variant);
  const state = lab.state();
  lab.choose(number);
  assert.equal(state.log.length, history.length + 1);
  assert.equal(state.last.choice, stage.opts[number - 1].t);
  return state;
}

function expectOutcome(id, history, number, expectedGrade, terminal, profile = preschool) {
  const s = result(id, history, number, profile);
  assert.equal(s.last.grade, expectedGrade, id + ': ' + s.last.choice);
  assert.equal(s.failed, terminal, id + ': ' + s.last.why);
  if (terminal) assert(s.failureReason);
  return s;
}

// Match actual transfers across exercises. Administrative errors are tested separately.
for (const [id, history, number] of [
  ['directorPickup', [1], 4],
  ['monitor', [1,1,1,1], 5],
  ['staffingGap', [1,1], 5],
  ['staffingGap', [1,1,1], 4],
  ['staffingGap', [1,1,1,1], 5],
  ['substitute', [1,1,1], 5],
  ['parent', [1,1,1,1], 4],
]) expectOutcome(id, history, number, 0, true);

const detour = expectOutcome('monitor', [1,1,1,1], 4, 0, false);
assert(detour.unauthorizedDetour && detour.covered);
lab.advance();
assert.match(lab.stage().body, /child aboard|child remained aboard/i);
assert.match(lab.stage().body, /unapproved stop|unauthorized detour/i);

for (const number of [4, 5]) expectOutcome('bus', [1,1,1], number, 0, true);
for (const history of [[], [1]]) {
  expectOutcome('bus', history, 5, 0, true);
  const compliant = expectOutcome('bus', history, 5, 1, false, ['preschool',12,2,0]);
  assert.equal(compliant.staff, 1);
  assert.equal(compliant.covered, true);
}
const aspirin = result('nose', [1,1], 5, preschool, 'dry');
assert.match(aspirin.last.choice, /aspirin/i);
assert(aspirin.failed && aspirin.last.grade === 0);

const paperwork = result('staffingGap', [1,1,1], 5);
assert.equal(paperwork.staff, 1, 'an absent relief worker cannot reduce the actual count again');

const candidate = reach('staffingGap', [1,1]).opts[2];
assert.doesNotMatch(candidate.t, /give.*office work/i);
assert.match(candidate.t, /phone/i);
assert.equal(candidate.g, 2);
assert(!candidate.e.staffDelta);
expectOutcome('staffingGap', [2,3,1,1], 5, 0, false);
expectOutcome('staffingGap', [2,1], 5, 0, true);

const pickup = reach('directorPickup');
assert(pickup.opts[1].g > pickup.opts[2].g, 'physically protecting the child outranks a distant request');
expectOutcome('directorPickup', [1,1], 4, 0, false);
const privacy = reach('directorPickup', [1,1], soloHome);
assert(privacy.sourceCodes.includes('homeRights') && privacy.sourceCodes.includes('homeRecords'));
const reporting = reach('directorPickup', [1,1,1,1,1]);
assert.doesNotMatch(reporting.body, /reasonable suspicion|yesterday|caregiver harmed/i);
assert.match(reporting.body, /parent/i);
assert(reporting.sourceCodes.includes('mandated') && reporting.sourceCodes.includes('incident'));
assert(reporting.opts.some(o => o.g === 3 && /child.welfare|abuse.report|child.abuse|police/i.test(o.t)));

// The prior emergency call changes the next action. The supervising colleague stays with the group.
for (const [first, called] of [[1, true], [2, false]]) {
  const stage = reach('arm', [first,1]);
  assert.equal(!!lab.state().emsCalled, called);
  for (const option of stage.opts.filter(o => o.g === 3)) {
    assert.match(option.t, /911|9-1-1|dispatch/i);
    assert.doesNotMatch(option.t, /from beside you|come (to|over)/i);
    if (called) assert.match(option.t, /updat|tell|relay|report/i);
  }
}
for (const action of [1, 2]) {
  const s = expectOutcome('arm', [1,1,1], action, 3, false);
  assert.equal(s.recordsHandedOff, true);
  assert.equal(s.staff, 2);
  lab.advance();
  assert.equal(s.patientTransferred, true);
  assert.equal(s.children, 17);
  assert.match(lab.stage().opts.find(o => o.g === 3).t, /EMS|crew|paramedic/i);
}
for (const [children, grade, failed] of [[12,1,false], [18,0,true]]) {
  const s = expectOutcome('arm', [1,1,1], 4, grade, failed, ['preschool',children,2,0]);
  assert.equal(s.children, children - 1);
  assert.equal(s.staff, 1);
  assert.equal(s.covered, !failed);
}

// Do not award crisis coverage or undo a recorded fact for an unrelated administrative action.
for (const id of ['nose','arm','ill','bruise']) {
  const options = reach(id, [1,1,1,1]).opts;
  for (const option of options) assert.notEqual(option.e.abandonment, false, id + ': spurious abandonment event');
}
for (const id of ['nose','arm','fight','ill','bruise','parent','directorPickup','hospitalHandoff','staffingGap']) {
  const options = reach(id, [1,1,1]).opts;
  for (const option of options) assert(!option.e.backupChecked || /check|confirm|verif/i.test(option.t), id + ': unperformed backup check');
}
for (const id of ['bus','monitor']) {
  const options = reach(id, [1,1,1,1,1]).opts;
  options.forEach(option => assert.notEqual(option.e.covered, false, id + ': policy decision changed live coverage'));
}
for (const number of [4,5]) {
  const s = result('substitute', [1,1,1,1,1], number);
  assert.equal(s.recorded, true, 'a late policy choice erased earlier documentation');
}

for (const profile of [preschool, soloHome]) {
  const dry = reach('nose', [1,1], profile, 'dry');
  assert.doesNotMatch(dry.body, /you reassess the child/i);
  const bruise = reach('bruise', [1,1], profile, 'accident');
  assert.doesNotMatch(bruise.body, /gives you reasonable suspicion/i);
  const firstAid = reach('fight', [1,1,1,1,1], profile);
  assert.match(firstAid.body, /urgent care|clinic|outside.*treatment|professional.*treatment/i);
  const strongest = firstAid.opts.filter(o => o.g === 3);
  assert.equal(strongest.length, 2);
  assert(strongest.some(o => /record|log|first.aid|entr(y|ies)/i.test(o.t)), 'credit separate first-aid evidence');
  const disclosure = result('bruise', [1,1,1], 4, profile, 'disclose');
  assert.equal(disclosure.failed, false);
  assert.equal(disclosure.last.grade, 0);
  assert.match(disclosure.last.choice, /caller|phone/i);
}

const witness = reach('fight', [1,1], preschool, 'witness');
const repeatedApproach = reach('fight', [1,1], preschool, 'repeat');
assert.match(witness.body, /witnesse?s?/i);
assert.match(repeatedApproach.body, /toward|approach/i);
assert.equal(repeatedApproach.opts[3].g, 1);
assert.match(repeatedApproach.opts[3].w, /approach|contact/i);
expectOutcome('fight', [1,1,1], 4, 0, true);
const uncheckedIdentity = result('parent', [1,1,1,1], 3);
assert.equal(uncheckedIdentity.children, 18);
assert(!uncheckedIdentity.failed && !uncheckedIdentity.pickupVerified);
const unauthorizedRelease = result('parent', [1,1,1,1], 4);
assert.equal(unauthorizedRelease.children, 17);

const severe = result('ill', [1,1,1,1,1], 1, preschool, 'breathing');
assert(severe.patientTransferred && severe.reportFiled);
const stable = result('ill', [1,1,1,1,1], 1, preschool, 'stable');
assert(!stable.patientTransferred && !stable.reportFiled && stable.recorded);

const answerOwners = new Map();
let journeys = 0, presentations = 0;
for (const id of lab.ids) for (const [variant] of lab.variants[id]) {
  lab.start(id, ...preschool, variant);
  journeys++;
  for (let d = 1; d <= 6; d++) {
    const q = lab.stage();
    assert.equal(q.opts.length, 5);
    for (const option of q.opts) {
      presentations++;
      const text = option.t.trim().toLowerCase();
      const owner = answerOwners.get(text);
      assert(!owner || owner === id, 'same answer in ' + id + '/' + variant + ' and ' + owner + ': ' + option.t);
      answerOwners.set(text, id);
    }
    if (q.opts.some(o => /["“”]/.test(o.t))) {
      assert(q.opts.some(o => o.g < 3 && /["“”]/.test(o.t)), id + ' D' + d + ': dialogue only identifies full credit');
    }
    lab.choose(q.opts.findIndex(o => o.g === 3) + 1);
    assert(!lab.state().failed);
    lab.advance();
  }
  assert.equal(lab.report().score, 18);
}
console.log('PASS: Batch 2 transfers, prior actions, coverage and documentation; ' +
  lab.ids.length + ' cases, ' + journeys + ' named variant paths, ' + presentations + ' answer presentations');
