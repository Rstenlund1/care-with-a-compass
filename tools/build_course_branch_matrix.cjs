'use strict';

// Export the public chapter and competency branches exactly as presented by the two course engines.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const window = { addEventListener() {}, location: { search: '' } };
const document = { addEventListener() {} };
const localStorage = { getItem() { return null; } };
const context = vm.createContext({ window, document, localStorage, URLSearchParams });
const run = code => vm.runInContext(code, context);
for (const name of ['data', 'branching', 'question-followups', 'v92-data']) run(read('js/' + name + '.js'));

// Keep data initialization and event registration; skip only the DOM startup.
function beforeBoot(name, marker) {
  const code = read('js/' + name + '.js');
  const start = code.lastIndexOf(marker);
  assert(start > 0, 'Cannot locate startup of ' + name);
  return code.slice(0, start);
}
run(beforeBoot('app', 'state=load()||fresh();'));
run(beforeBoot('v92-app', 'if(!canOpen(state.page))') +
    'Object.assign(globalThis,{resolveAssessment:assessmentStage, pointsFor:assessmentPoints, scoreAnswers(answers){state.assessment.capstone=answers;return assessScores();}});})();');
const { TRAILS, FINAL_CHALLENGE, gradeResponse, labFollow, capstoneStage, capstoneScore, resolveAssessment, pointsFor, scoreAnswers } =
  run('({TRAILS,FINAL_CHALLENGE,gradeResponse,labFollow,capstoneStage,capstoneScore,resolveAssessment,pointsFor,scoreAnswers})');
const { COMPASS_QUESTION_FOLLOWUPS: followups, CWC_V92_DATA: director, LWM_DATA: foundation } = window;

const columns = ['surface', 'node_id', 'predecessor', 'parent_answers', 'title', 'lead', 'question',
  'option_key', 'answer', 'quality_0_to_2', 'assessment_points', 'safety_gate_miss',
  'feedback', 'narrative_consequence', 'next_node'];
const rows = [];
const counts = {};
function add(surface, node, predecessor, parentAnswers, title, lead, question,
  key, answer, level, points, critical, feedback, consequence, next) {
  assert(node && predecessor && lead && question && answer && feedback && next, node);
  assert([0, 1, 2].includes(level), node);
  rows.push([surface, node, predecessor, parentAnswers, title, lead, question,
    key, answer, level, points, critical, feedback, consequence, next]);
  counts[surface] = (counts[surface] || 0) + 1;
}

for (const [id, f] of Object.entries(followups)) {
  const q = foundation.questions.find(item => item.id === id);
  assert(q, id);
  const letters = q.choices.map((_, i) => String.fromCharCode(65 + i));
  // The learner can submit each nonempty subset for a multi-select item.
  const inputs = q.multi ? Array.from({length: (2 ** letters.length) - 1}, (_, idx) =>
    letters.filter((_, bit) => ((idx + 1) & (1 << bit)) !== 0).join('|')) : letters;
  for (const [kind, lead] of [['preferred', f.correctLead], ['repair', f.repairLead]]) {
    const admissions = inputs.filter(answer => (gradeResponse(q, answer) === 2) === (kind === 'preferred'));
    assert(admissions.length, id + ' empty ' + kind);
    const node = 'followup/' + id + '/' + kind;
    f.options.forEach((opt, idx) => add('Question follow-up', node, id, admissions.join('; '),
      id, lead, f.prompt, idx, opt.text, opt.level, '', '', opt.why, '', 'adaptive chapter sequence'));
  }
}

for (const [chapter, trail] of Object.entries(TRAILS)) {
  const entry = 'chapter-lab/' + chapter + '/1';
  trail.first.options.forEach((opt, idx) => {
    const next = 'chapter-lab/' + chapter + '/2/' + idx;
    add('Chapter lab', entry, 'chapter ' + chapter + ' lab entry', '', trail.title,
      trail.intro, trail.first.prompt, idx, opt.text, opt.level, '', '', opt.why, '', next);
    const branch = labFollow(chapter, {first: idx});
    assert.equal(branch, window.COMPASS_BRANCHING.labs[chapter][idx], next);
    branch.options.forEach((choice, key) => add('Chapter lab', next, entry,
      idx, trail.title, branch.lead, branch.prompt, key, choice.text, choice.level, '', '',
      choice.why, '', 'chapter ' + chapter + ' practice'));
  });
}

for (let stage = 0; stage < FINAL_CHALLENGE.length; stage++) {
  const previousKeys = stage ? FINAL_CHALLENGE[stage - 1].choices.map((_, i) => i) : ['entry'];
  for (const previousKey of previousKeys) {
    const choices = [];
    if (stage) choices[stage - 1] = previousKey;
    const q = capstoneStage(stage, {choices});
    if (stage) assert.equal(q, window.COMPASS_BRANCHING.capstone[stage][previousKey]);
    const node = 'foundation/' + (stage + 1) + '/' + previousKey;
    q.choices.forEach(([answer, why, level], key) => add('Foundation capstone', node,
      stage ? 'foundation/' + stage + '/*' : 'six completed chapters', previousKey, q.head,
      q.lead, q.question, key, answer, level, '', '', why, '', stage + 1 < FINAL_CHALLENGE.length ?
        'foundation/' + (stage + 2) + '/' + key : 'foundation reflection'));
  }
}

const stages = director.assessment.stages;
for (let stage = 0; stage < stages.length; stage++) {
  const base = stages[stage];
  const parents = stage ? stages[stage - 1].options : [{ id: 'entry' }];
  for (const parent of parents) {
    const answers = stage ? {[stages[stage - 1].title]: parent.id} : {};
    const q = resolveAssessment(stage, answers);
    if (stage) assert.equal(q.lead, base.branches[parent.id].lead);
    const node = 'competency/' + (stage + 1) + '/' + parent.id;
    q.options.forEach(opt => {
      const next = stage + 1 < stages.length ? 'competency/' + (stage + 2) + '/' + opt.id : 'transfer plan / submit';
      const points = pointsFor(q, opt);
      add('Competency capstone', node, stage ? 'competency/' + stage + '/*' : 'competency entry',
        parent.id, q.title, q.lead, 'Choose your next response.', opt.id, opt.text, opt.quality,
        points, opt.critical, opt.feedback, opt.consequence, next);
    });
  }
}

// All three finite case families are small enough to walk exhaustively.
function walkFoundation(choices = []) {
  if (choices.length === FINAL_CHALLENGE.length) return 1;
  const i = choices.length;
  const current = capstoneStage(i, {choices});
  return current.choices.reduce((paths, option, key) => {
    const next = [...choices, key];
    assert.equal(capstoneScore(i, {choices: next}), option[2]);
    return paths + walkFoundation(next);
  }, 0);
}
function walkCompetency(stage = 0, answers = {}, earned = 0, misses = 0) {
  if (stage === stages.length) {
    const score = scoreAnswers(answers);
    assert.equal(score.partB, earned);
    assert.equal(score.critical, misses);
    return 1;
  }
  const current = resolveAssessment(stage, answers);
  return current.options.reduce((paths, option) => paths + walkCompetency(stage + 1,
    {...answers, [current.title]: option.id}, earned + pointsFor(current, option),
    misses + Number(option.critical)), 0);
}
const chapterPaths = Object.entries(TRAILS).reduce((count, [chapter, trail]) =>
  count + trail.first.options.reduce((n, _, i) => n + labFollow(chapter, {first: i}).options.length, 0), 0);
const paths = {chapterLabs: chapterPaths, foundation: walkFoundation(), competency: walkCompetency()};
assert.deepEqual(paths, {chapterLabs: 96, foundation: 256, competency: 243});
const keys = rows.map(row => row[1] + '|' + row[7]);
assert.equal(new Set(keys).size, rows.length, 'Duplicate node and option key');
console.log('Complete paths checked:', paths);

const escape = value => '"' + String(value).replaceAll('"', '""') + '"';
const csv = [columns, ...rows].map(row => row.map(escape).join(',')).join('\n') + '\n';
const target = path.join(root, 'COURSE_BRANCH_MATRIX.csv');
if (process.argv.includes('--check')) assert.equal(read('COURSE_BRANCH_MATRIX.csv'), csv, 'Rebuild the course branch matrix.');
else fs.writeFileSync(target, csv);
console.log(counts, 'Total answer rows:', rows.length);
