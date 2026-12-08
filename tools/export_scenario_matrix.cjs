'use strict';

// Run with Node from any directory. All exercise and scoring logic stays in the published lab.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'docs', 'audit');
const html = fs.readFileSync(path.join(root, 'consequence-lab.html'), 'utf8');
const scripts = [...html.matchAll(/<script(?: [^>]*)?>([\s\S]*?)<\/script>/gi)].map(match => match[1]);
const lab = scripts.find(script => script.includes('function beginCase('));
assert(lab, 'Cannot locate the lab script');
const startRender = lab.lastIndexOf('\nrender();');
assert(startRender >= 0, 'Review the lab initialization before exporting');
const context = vm.createContext({
  window: {location: {search: ''}},
  document: {body: {classList: {add() {}}}},
  localStorage: {getItem() { return null; }, setItem() {}}
});
vm.runInContext(lab.slice(0, startRender), context);
// Use real answer(), including its feedback, score changes, and critical-failure behavior.
// Only UI rendering, persistence and the random seed are replaced for repeatable exports.
const engine = vm.runInContext(`(() => {
  render = () => {};
  hashSeed = () => 20261207;
  return {
    version: VERSION, cases: CASES, variants: VARIANTS, reactions: PARENTS, interruptions,
    steps: SIX_STAGES, eligible: eligibleCaseIds, stage: () => stage(c()),
    current: () => c(), coverage: state => currentCoverage(state), choose: answer, advance, source: code => SOURCE[code].u,
    restore(saved) { session.case=JSON.parse(saved); },
    start(profile, id, variant, factors) {
      window.__cwcInitialInfants = profile.infants;
      prepare(profile.type, profile.children, profile.staff);
      session.order = [id]; session.index = 0; beginCase();
      Object.assign(c(), {variant:variant[0], reveal:variant[1]}, factors);
    }
  };
})()`, context);

const profile = (id, type, children, staff, infants = 0) => ({id, type, children, staff, infants});
const profiles = [
  profile('preschool-18', 'preschool', 18, 2), profile('toddler-12', 'toddler', 12, 2),
  profile('school-28', 'school', 28, 2), profile('small-home-6', 'familySmall', 6, 1),
  profile('large-home-10', 'familyLarge', 10, 2),
  profile('preschool-12', 'preschool', 12, 2), profile('small-home-8', 'familySmall', 8, 1, 2),
  profile('small-home-infants', 'familySmall', 4, 1, 4), profile('large-home-14', 'familyLarge', 14, 2, 3)
];
const baselineProfiles = profiles.slice(0, 5);
const baseFactors = {parent: 'cooperative', interruption: engine.interruptions[0],
  unfortunate: false, complicationRoll: 0.75, hasHivDisclosure: false};
const sampleFactors = (id, n) => ({
  parent: engine.reactions[n % engine.reactions.length],
  interruption: engine.interruptions[n % engine.interruptions.length],
  unfortunate: n % 2 === 0, complicationRoll: n % 2 === 0 ? 0.2 : 0.75,
  hasHivDisclosure: id === 'nose' && n % 2 === 0
});

const details = ['Heading', 'Scenario prompt', 'Answer', 'Points', 'Rationale', 'Observed consequence',
  'Terminal failure', 'Failure reason', 'Next decision or result', 'Operational state changes',
  'On-site after answer (children/adults/infants)', 'Modeled coverage after answer',
  'Operational changes on advance', 'On-site at next decision (children/adults/infants)',
  'Modeled coverage at next decision', 'Stage source', 'Stage source note'];
const identity = ['Baseline key', 'Profile', 'Scenario', 'Case title', 'Decision', 'Source option',
  'Named variant', 'Parent reaction', 'Interruption', 'External adverse outcome', 'Complication roll',
  'HIV disclosure', 'Prior source options', 'Current children', 'Current adults', 'Current infants'];
const baselines = new Map(), seen = new Set();
const primary = [], branches = [], coverage = [];
let applications = 0;
function snapshot() { return JSON.stringify(engine.current()); }
function writeCsv(file, header, rows) {
  const field = v => {
    const text = String(v ?? '');
    return /[",\n\r]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  };
  fs.writeFileSync(path.join(output, file), [header, ...rows].map(row => row.map(field).join(',')).join('\n') + '\n');
}
function operationalChanges(before, after) {
  const omit = new Set(['step','score','last','answered','log','issues','correct','critical','nonoptimal','unsafe',
    'repair','failed','failureReason','order','coverageBreachOpen']);
  return Object.keys(after).filter(key => !omit.has(key) && before[key] !== after[key] &&
    JSON.stringify(before[key]) !== JSON.stringify(after[key]))
    .sort().map(key => key + ': ' + (before[key] ?? 'unset') + ' → ' + after[key]).join(' | ');
}
function roster(state) {
  return [state.children, state.staff, state.infants].join('/');
}
function modeledCoverage(state) {
  const coverage = engine.coverage(state);
  return (coverage.ok ? 'Meets model' : 'Outside model') + ' | minimum adults: ' + coverage.need + ' | ' + coverage.reason;
}
function record(p, scenario, decision, history, slot, before, scene, afterAnswer, afterAdvance, base) {
  const s = afterAnswer, feedback = s.last, choice = scene.opts[slot];
  assert.equal(feedback.choice, choice.t);
  assert.equal(s.score - before.score, feedback.grade);
  const loggedAnswer = s.log.at(-1);
  assert.equal(loggedAnswer.children, s.children);
  assert.equal(loggedAnswer.staff, s.staff);
  const loggedTransition = afterAdvance?.log.at(-1)?.afterAdvance;
  if (loggedTransition) {
    for (const field of ['children','staff','infants','patientTransferred']) {
      assert.equal(loggedTransition[field], afterAdvance[field], 'Saved transition disagrees with live case: ' + field);
    }
  }
  const next = s.failed ? 'Case ends: critical failure' : afterAdvance ? 'D' + (decision+1) : 'Case debrief';
  const sourceCodes = feedback.sourceCodes || scene.sourceCodes || [feedback.source];
  assert(sourceCodes.length && sourceCodes[0] === feedback.source, 'Primary source mismatch');
  const sourceUrls = [...new Set(sourceCodes.map(engine.source))].join(' | ');
  const key = [p.type, scenario.id, 'D'+decision, 'O'+(slot+1)].join('/');
  const data = [scene.title, scene.body, feedback.choice, feedback.grade, feedback.why, feedback.consequence,
    s.failed ? 'YES' : 'NO', s.failureReason, next, operationalChanges(before, s), roster(s), modeledCoverage(s),
    afterAdvance ? operationalChanges(s, afterAdvance) : '', afterAdvance ? roster(afterAdvance) : '',
    afterAdvance ? modeledCoverage(afterAdvance) : '', sourceUrls, feedback.sourceNote ?? scene.sourceNote ?? ''];
  const prefix = [key, p.id, scenario.id, scenario.title, decision, slot+1, s.variant, s.parent, s.interruption,
    s.unfortunate, s.complicationRoll, s.hasHivDisclosure, history.join('>') || 'entry', before.children, before.staff, before.infants];
  if (base) {
    assert(!baselines.has(key), 'Duplicate baseline: ' + key);
    baselines.set(key, data);
    primary.push([...prefix, ...data]);
  } else {
    const original = baselines.get(key);
    assert(original, 'Missing matching baseline: ' + key);
    const changed = data.flatMap((v,i) => v === original[i] ? [] : [i]);
    if (!changed.length) return;
    const signature = JSON.stringify([key, changed.map(i => [i, data[i]])]);
    if (seen.has(signature)) return;
    seen.add(signature);
    branches.push([...prefix, changed.map(i => details[i]).join(' | '),
      ...data.map((v,i) => v === original[i] ? '' : v === '' ? '[empty]' : v)]);
  }
}
// A source option is the one-based position in the authored set. The screen shuffles these positions.
function traverse(p, scenario, from, history, base, deviations) {
  for (let decision = from; decision <= engine.steps.length; decision++) {
    const before = engine.current();
    assert.equal(before.step, engine.steps[decision-1]);
    const scene = engine.stage(), saved = snapshot();
    assert.equal(scene.opts.length, 5);
    assert.equal(new Set(scene.opts.map(o => o.t)).size, scene.opts.length);
    const best = scene.opts.findIndex(o => o.g === 3);
    assert(best >= 0, scenario.id + ' lacks a highest-score action');
    let preferredNext;
    for (let slot = 0; slot < scene.opts.length; slot++) {
      engine.restore(saved);
      engine.choose(slot);
      applications++;
      // advance() mutates the case in place. Freeze the immediate answer before observing its transition.
      const afterAnswer = JSON.parse(snapshot());
      let afterAdvance;
      if (!afterAnswer.failed && decision < engine.steps.length) {
        engine.advance();
        afterAdvance = engine.current();
        assert.equal(afterAdvance.step, engine.steps[decision], 'Unexpected next decision');
        if (slot === best) preferredNext = snapshot();
        else if (deviations) deviations.push({saved: snapshot(), from:decision+1, history:[...history,slot+1]});
      }
      record(p, scenario, decision, history, slot, before, scene, afterAnswer, afterAdvance, base);
      if (slot === best) assert(!afterAnswer.failed, 'Preferred action ended case: ' + scenario.id + '/' + decision);
    }
    if (decision === engine.steps.length) break;
    engine.restore(preferredNext);
    history = [...history, best+1];
  }
}
function eligibleCases(p) {
  const ids = engine.eligible(p.type, p.children, p.infants);
  return engine.cases.filter(c => ids.includes(c.id));
}
function replay(p, scenario, variant, factors, base, sampleDeviations) {
  engine.start(p, scenario.id, variant, factors);
  const deviations = sampleDeviations ? [] : null;
  traverse(p, scenario, 1, [], base, deviations);
  for (const d of deviations || []) {
    engine.restore(d.saved);
    traverse(p, scenario, d.from, d.history, false, null);
  }
}
for (const p of baselineProfiles) for (const scenario of eligibleCases(p)) {
  replay(p, scenario, engine.variants[scenario.id][0], baseFactors, true, false);
}
for (const p of profiles) for (const scenario of eligibleCases(p)) {
  const variants = engine.variants[scenario.id], start = applications;
  for (const [n, variant] of variants.entries()) {
    replay(p, scenario, variant, sampleFactors(scenario.id, n), false, true);
  }
  // Cross every parent reaction in the nosebleed case so urgent vs nonurgent parent-dependent choices are represented.
  if (scenario.id === 'nose') for (const [n, reaction] of engine.reactions.entries()) {
    for (const variant of variants.filter(v => v[0] === 'dry' || v[0] === 'bleeding')) {
      replay(p, scenario, variant, {...sampleFactors('nose', n), parent: reaction}, false, false);
    }
  }
  coverage.push([p.id,p.type,p.children,p.staff,p.infants,scenario.id,variants.map(v=>v[0]).join(' | '),applications-start]);
}
fs.mkdirSync(output, {recursive:true});
writeCsv('scenario-answer-matrix.csv', [...identity,...details], primary);
writeCsv('scenario-branch-differences.csv', [...identity,'Changed fields',...details], branches);
writeCsv('scenario-coverage.csv', ['Profile','Program type','Starting children','Starting adults','Starting infants','Eligible case','Tested named variants','Answer applications beyond baseline'], coverage);
console.log('Lab ' + engine.version + ': ' + primary.length + ' baseline answers, ' + branches.length +
  ' distinct differences, ' + coverage.length + ' eligible case/profile pairs, ' + applications + ' answer applications.');
