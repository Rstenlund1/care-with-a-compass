// Export all chapter questions and verify each legal submission through the learner's handlers.
'use strict';
const assert = require('node:assert/strict');
const { loadChapterAudit, submissions, writeOrCheck } = require('./chapter_audit_runtime.cjs');

const app = loadChapterAudit();
const { questions, sourceMap } = app.window.LWM_DATA;
const rows = [['question_id','chapter','objective','question','selection_mode','choice_id','choice_text',
  'quality_if_chosen_alone_0_to_2','full_credit_key','key_rule','feedback_for_choice',
  'question_rationale','followup_id','sources','learner_heading_if_chosen_alone',
  'counts_toward_chapter_mastery_if_chosen_alone','source_ids']];
let checked = 0;
const questionIds = new Set();
for (const q of questions) {
  assert(!questionIds.has(q.id), 'Repeated question ' + q.id);
  questionIds.add(q.id);
  const preferred = Array.from(app.context.preferredChoices(q));
  const letters = q.choices.map((_, index) => String.fromCharCode(65 + index));
  assert.deepEqual([...preferred].sort(), Array.from(letters).filter(key => q.feedback[key].type === 'preferred'), q.id);
  assert(preferred.every(key => !q.acceptable?.[key]), q.id + ' assigns two grades to a choice');
  const sources = Array.from(q.refs, id => {
    const ref = sourceMap[id];
    assert(ref?.url || ref?.label, q.id + ': unknown source ' + id);
    return ref.url || ref.label;
  });
  assert.equal(new Set(sources).size, sources.length, q.id + ' repeats a reference');
  const solo = new Map();
  for (const selection of submissions(q)) {
    const selected = selection.split('|');
    const allSupported = selected.every(key => preferred.includes(key));
    const expected = q.multi
      ? (allSupported ? (selected.length === preferred.length ? 2 : 1) : 0)
      : (allSupported ? 2 : (q.acceptable?.[selection] ? 1 : 0));
    const result = app.submit(q, selection);
    assert.equal(result.quality, expected, q.id + ' ' + selection);
    assert.equal(result.correct, q.multi ? expected === 2 : expected > 0, q.id + ' ' + selection);
    assert.equal(result.label, ['Consider the consequences', 'Defensible, with conditions', 'A well-supported decision'][expected]);
    for (const key of selected) {
      const why = !q.multi && expected === 1 ? q.acceptable[key] : q.feedback[key].text;
      assert(why && result.html.includes(app.context.esc(why)), q.id + ' ' + selection + ' omits feedback for ' + key);
    }
    if (selected.length === 1) solo.set(selection, result);
    checked++;
  }
  for (const [index, key] of letters.entries()) {
    const result = solo.get(key);
    rows.push([q.id, q.chapter, q.objective, q.scenario, q.multi ? 'multiple' : 'single', key, q.choices[index],
      result.quality, preferred.join(q.multi ? ' AND ' : ' OR '),
      q.multi ? 'Full set earns 2; a nonempty proper subset earns 1; any extra earns 0.' : 'Choose one response.',
      !q.multi && result.quality === 1 ? q.acceptable[key] : q.feedback[key].text, q.rationale,
      app.window.COMPASS_QUESTION_FOLLOWUPS[q.id] ? q.id : '', sources.join(' | '),
      result.label, result.correct, q.refs.join(' | ')]);
  }
}
writeOrCheck('docs/audit/foundation-question-matrix.csv', rows);
console.log('Verified ' + checked + ' learner submissions and ' + (rows.length - 1) + ' choices across ' + questions.length + ' questions.');
