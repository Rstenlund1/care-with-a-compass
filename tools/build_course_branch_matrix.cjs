'use strict';

// Export the public chapter and competency branches exactly as presented by the two course engines.
const assert = require('node:assert/strict');
const { read, beforeBoot, loadChapterAudit, submissions, writeOrCheck } = require('./chapter_audit_runtime.cjs');
const app = loadChapterAudit();
const {window, context, run} = app;
run(read('js/v92-data.js'));
run(beforeBoot('v92-app', 'if(!canOpen(state.page))') +
    'Object.assign(globalThis,{resolveAssessment:assessmentStage, pointsFor:assessmentPoints, scoreAnswers(answers){state.assessment.capstone=answers;return assessScores();}});})();');
const { TRAILS, FINAL_CHALLENGE, LABELS, labFollow, capstoneRoute, capstoneStage, capstoneScore, resolveAssessment, pointsFor, scoreAnswers } =
  run('({TRAILS,FINAL_CHALLENGE,LABELS,labFollow,capstoneRoute,capstoneStage,capstoneScore,resolveAssessment,pointsFor,scoreAnswers})');
const { COMPASS_QUESTION_FOLLOWUPS: followups, CWC_V92_DATA: director, LWM_DATA: foundation } = window;

const columns = ['surface', 'node_id', 'predecessor', 'parent_answers', 'title', 'lead', 'question',
  'option_key', 'answer', 'quality_0_to_2', 'assessment_points', 'safety_gate_miss',
  'feedback', 'narrative_consequence', 'next_node', 'learner_grade_label', 'grading_use',
  'stronger_response_shown', 'chapter_lab_takeaway'];
const rows = [];
const counts = {};
function add(surface, node, predecessor, parentAnswers, title, lead, question,
  key, answer, level, points, critical, feedback, consequence, next, label = LABELS[level], stronger = '', takeaway = '') {
  assert(node && predecessor && lead && question && answer && feedback && next, node);
  assert([0, 1, 2].includes(level), node);
  rows.push([surface, node, predecessor, parentAnswers, title, lead, question,
    key, answer, level, points, critical, feedback, consequence, next, label,
    surface === 'Competency capstone' ? 'Weighted Part B points and critical safety gate. Learners see consequences during play and aggregate scores upon submission. Feedback is the authored rubric.' :
      'Formative practice with immediate feedback.', stronger, takeaway]);
  counts[surface] = (counts[surface] || 0) + 1;
}

// Enter through a real base question for every legal predecessor, including partial multi-selects.
// A route may group several inputs only if their rendered prompt, choices, labels and feedback agree.
let followupEntries = 0;
let followupResponses = 0;
assert.equal(Object.keys(followups).length, 44, 'Check the number of authored question follow-ups.');
for (const id of Object.keys(followups)) {
  const q = foundation.questions.find(item => item.id === id);
  assert(q, id);
  const routes = new Map();
  for (const selection of submissions(q)) {
    const quality = context.gradeResponse(q, selection);
    const scene = context.resolveQuestionFollowup(id, quality, selection);
    const {route, lead, prompt, options} = scene;
    assert(route && options.length === 3, id + ' ' + selection);
    const verified = [];
    for (const [key, option] of options.entries()) {
      const origin = app.submit(q, selection);
      assert.equal(origin.quality, quality);
      context.nextDecision();
      const signature = id + ' [' + selection + '] ' + route + ' answer ' + key;
      const pending = app.state().branchPending;
      assert.equal(app.state().phase, 'followup', signature);
      assert.equal(pending.id, id, signature);
      assert.equal(pending.selected, null, signature);
      const shown = app.screen();
      assert(shown.includes(context.esc(lead)) && shown.includes(context.esc(prompt)), signature);
      for (const [index, choice] of options.entries()) {
        const button = shown.match(new RegExp('onclick="chooseQuestionBranch\\(' + index + '\\)"[^>]*>([\\s\\S]*?)</button>'));
        assert(button && button[1].includes(context.esc(choice.text)), signature + ' displayed option ' + index);
      }
      context.chooseQuestionBranch(key);
      const feedback = app.screen();
      const label = feedback.match(/role="status"[^>]*><h3>([^<]+)<\/h3>/)?.[1];
      assert.equal(label, ['Consider the consequences', 'A partial response', 'Strong follow-through'][option.level], signature);
      assert(feedback.includes(context.esc(option.why)), signature + ' explanation');
      assert(app.state().branchDone[id] && pending.selected === key, signature + ' completion');
      const stronger = option.level < 2 ? options.find(other => other.level === 2).text : '';
      if (stronger) assert(feedback.includes('<strong>A stronger approach:</strong> ' + context.esc(stronger)), signature);
      // Re-selecting the completed follow-up may not change the saved selection.
      context.chooseQuestionBranch((key + 1) % options.length);
      assert.equal(pending.selected, key, signature);
      verified.push({text: option.text, why: option.why, level: option.level, label, stronger});
      followupResponses++;
    }
    const variant = {lead, prompt, options: verified};
    if (!routes.has(route)) routes.set(route, {variant, inputs: []});
    assert.deepEqual(routes.get(route).variant, variant, id + ' incompatible content assigned one route: ' + route);
    routes.get(route).inputs.push(selection);
    followupEntries++;
  }
  assert(routes.has('preferred') && routes.has('repair'), id + ' standard entries unreachable');
  for (const [group, aliases] of Object.entries(followups[id].selectionRoutes || {})) {
    for (const [input, route] of Object.entries(aliases)) {
      const expected = context.gradeResponse(q, input) === 2 ? 'preferred' : 'repair';
      assert(group === expected && routes.get(route)?.inputs.includes(input), id + ' unreachable route for ' + input);
    }
  }
  for (const [route, {variant, inputs}] of routes) {
    const node = 'followup/' + id + '/' + route;
    variant.options.forEach((opt, key) => add('Question follow-up', node, id, inputs.join('; '),
      id, variant.lead, variant.prompt, key, opt.text, opt.level, '', '', opt.why, '',
      'adaptive chapter sequence', opt.label, opt.stronger));
  }
}

let chapterPaths = 0;
for (const [chapter, trail] of Object.entries(TRAILS)) {
  const entry = 'chapter-lab/' + chapter + '/1';
  trail.first.options.forEach((opt, idx) => {
    const next = 'chapter-lab/' + chapter + '/2/' + idx;
    add('Chapter lab', entry, 'chapter ' + chapter + ' lab entry', '', trail.title,
      trail.intro, trail.first.prompt, idx, opt.text, opt.level, '', '', opt.why, '', next);
    const branch = labFollow(chapter, {first: idx});
    assert.equal(branch, window.COMPASS_BRANCHING.labs[chapter][idx], next);
    branch.options.forEach((choice, key) => {
      app.state().chapter = Number(chapter);
      context.labChoose(Number(chapter), 1, idx);
      context.labChoose(Number(chapter), 2, key);
      const selection = app.state().lab[chapter];
      assert.equal(selection.first, idx);
      assert.equal(selection.second, key);
      const html = context.labRevealHtml(chapter, selection);
      for (const answer of [opt, choice]) assert(html.includes(context.trailFeedback(answer)), next + ' feedback');
      assert(html.includes(context.esc(branch.takeaway)), next + ' takeaway');
      add('Chapter lab', next, entry, idx, trail.title, branch.lead, branch.prompt, key, choice.text,
        choice.level, '', '', choice.why, '', 'chapter ' + chapter + ' practice', LABELS[choice.level], '', branch.takeaway);
      chapterPaths++;
    });
  });
}

// Discover actual routes from complete predecessor prefixes, not only the immediately preceding answer.
let prefixes = [[]];
for (let stage = 0; stage < FINAL_CHALLENGE.length; stage++) {
  const routes = new Map(), nextPrefixes = [];
  for (const choices of prefixes) {
    const route = capstoneRoute(stage, {choices});
    const q = capstoneStage(stage, {choices});
    const next = q.choices.map((_, key) => stage + 1 < FINAL_CHALLENGE.length ?
      'foundation/' + (stage + 2) + '/' + capstoneRoute(stage + 1, {choices: [...choices, key]}) : 'foundation reflection');
    if (!routes.has(route)) routes.set(route, {q, next, prefixes: []});
    const group = routes.get(route);
    assert.deepEqual(group.q, q, route + ' content');
    assert.deepEqual(group.next, next, route + ' transitions');
    group.prefixes.push(choices.join('>'));
    q.choices.forEach((_, key) => nextPrefixes.push([...choices, key]));
  }
  for (const [route, {q, next, prefixes: prior}] of [...routes.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    const node = 'foundation/' + (stage + 1) + '/' + route;
    q.choices.forEach(([answer, why, level], key) => add('Foundation capstone', node,
      stage ? 'foundation/' + stage + '/*' : 'six completed chapters',
      stage ? prior.join('; ') : 'entry', q.head, q.lead, q.question, key, answer, level, '', '', why, '', next[key]));
  }
  prefixes = nextPrefixes;
}
assert.equal(prefixes.length, 256);
for (const key of [2, 3]) {
  assert.equal(capstoneRoute(2, {choices: [0, key]}), key + '-coverage');
  assert.equal(capstoneRoute(3, {choices: [0, key, 2]}), '2-coverage');
  assert.equal(capstoneRoute(3, {choices: [0, key, 0]}), '0');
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
      const original = base.options.find(item => item.id === opt.id);
      const branch = base.branches?.[parent.id];
      assert.equal(opt.text, branch?.optionText?.[opt.id] ?? original.text, node + ' answer');
      assert.equal(opt.feedback, branch?.optionFeedback?.[opt.id] ?? original.feedback, node + ' rationale');
      assert.equal(points, [0, Math.round(base.points / 2), base.points][opt.quality], node + ' weighted score');
      if (stage === 3 && opt.id === 'wait') assert.equal(opt.critical, true, node + ' evidence/reporting safety gate');
      add('Competency capstone', node, stage ? 'competency/' + stage + '/*' : 'competency entry',
        parent.id, q.title, q.lead, 'Choose your next response. Your decision will change the situation that follows.', opt.id, opt.text, opt.quality,
        points, opt.critical, opt.feedback, opt.consequence, next, '');
    });
  }
}

// All three finite case families are small enough to walk exhaustively.
function walkFoundation(choices = []) {
  if (choices.length === FINAL_CHALLENGE.length) {
    const html = context.capstoneJourney({choices});
    choices.forEach((key, stage) => {
      const [answer, feedback, level] = capstoneStage(stage, {choices}).choices[key];
      assert(html.includes(context.esc(answer)) && html.includes(context.esc(feedback)), 'Missing decision in final trail');
      assert(html.includes('<strong>' + LABELS[level] + '</strong>'), 'Missing grade in final trail');
    });
    return 1;
  }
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
const paths = {chapterLabs: chapterPaths, foundation: walkFoundation(), competency: walkCompetency()};
assert.deepEqual(paths, {chapterLabs: 96, foundation: 256, competency: 243});
const keys = rows.map(row => row[1] + '|' + row[7]);
assert.equal(new Set(keys).size, rows.length, 'Duplicate node and option key');
console.log('Complete paths checked:', paths);

writeOrCheck('COURSE_BRANCH_MATRIX.csv', [columns, ...rows]);
console.log('Follow-up entries verified:', followupEntries, 'follow-up choices submitted:', followupResponses);
console.log(counts, 'Total answer rows:', rows.length);
