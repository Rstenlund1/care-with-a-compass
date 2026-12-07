// Export the chapter practice bank, using the same grading function as the learner UI.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const ctx = vm.createContext({window: {addEventListener() {}}, document: {addEventListener() {}}});
for (const file of ['data', 'branching', 'question-followups', 'app']) {
  const script = fs.readFileSync(path.join(root, 'js', file + '.js'), 'utf8');
  const source = file === 'app' ? script.split('\nstate=load()||fresh();')[0] : script;
  vm.runInContext(source, ctx, {filename: file + '.js'});
}
const {questions, sourceMap} = ctx.window.LWM_DATA;
const rows = [['question_id','chapter','objective','question','selection_mode','choice_id','choice_text',
  'quality_if_chosen_alone_0_to_2','full_credit_key','key_rule','feedback_for_choice',
  'question_rationale','followup_id','sources']];
let checked = 0;
for (const q of questions) {
  const preferred = Array.from(ctx.preferredChoices(q));
  const letters = q.choices.map((_, index) => String.fromCharCode(65 + index));
  for (let mask = 1; mask < 2 ** letters.length; mask++) {
    const selected = letters.filter((_, index) => (mask & (1 << index)) !== 0);
    if (!q.multi && selected.length !== 1) continue;
    const allSupported = selected.every(key => q.feedback[key].type === 'preferred');
    const expected = q.multi
      ? (allSupported ? (selected.length === preferred.length ? 2 : 1) : 0)
      : (allSupported ? 2 : (q.acceptable[selected[0]] ? 1 : 0));
    assert.equal(ctx.gradeResponse(q, selected.join('|')), expected, q.id + ' ' + selected);
    checked++;
  }
  for (const [index, key] of letters.entries()) {
    rows.push([q.id, q.chapter, q.objective, q.scenario, q.multi ? 'multiple' : 'single', key, q.choices[index],
      ctx.gradeResponse(q, key), preferred.join(q.multi ? ' AND ' : ' OR '),
      q.multi ? 'Full set earns 2; a nonempty proper subset earns 1; any extra earns 0.' : 'Choose one response.',
      q.acceptable[key] || q.feedback[key].text, q.rationale,
      ctx.window.COMPASS_QUESTION_FOLLOWUPS[q.id] ? q.id : '',
      q.refs.map(ref => sourceMap[ref].url || sourceMap[ref].label).join(' | ')]);
  }
}
const csvField = value => '"' + String(value).replace(/"/g, '""') + '"';
const output = path.join(root, 'docs/audit/foundation-question-matrix.csv');
fs.writeFileSync(output, rows.map(row => row.map(csvField).join(',')).join('\n') + '\n');
console.log('Verified ' + checked + ' legal response combinations and exported ' + (rows.length - 1) + ' choices across ' + questions.length + ' questions.');
