// Run chapter entry, grading and follow-up handlers with their normal state and an in-memory display.
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

function beforeBoot(name, marker) {
  const code = read('js/' + name + '.js');
  const start = code.lastIndexOf(marker);
  assert(start > 0, 'Cannot locate startup of ' + name);
  return code.slice(0, start);
}

function loadChapterAudit() {
  const response = {};
  const nav = {};
  const window = { addEventListener() {}, location: { search: '' } };
  const document = {
    addEventListener() {}, querySelectorAll() { return []; }, querySelector() { return null; },
    getElementById(id) { return id === 'response' ? response : id === 'nav' ? nav : null; },
  };
  const localStorage = { getItem() { return null; }, setItem() {} };
  const context = vm.createContext({ window, document, localStorage, URLSearchParams });
  const run = code => vm.runInContext(code, context);
  for (const name of ['data', 'branching', 'question-followups']) run(read('js/' + name + '.js'));
  assert(JSON.stringify(window.LWM_DATA) === JSON.stringify(JSON.parse(read('data/questions.json'))),
    'Foundation bank differs from the learner data. Run python tools/build_data_js.py first.');
  assert(JSON.stringify(window.COMPASS_BRANCHING) === JSON.stringify(JSON.parse(read('data/branching.json'))),
    'Chapter paths differ from the learner data. Run python tools/build_branching_js.py first.');
  run(beforeBoot('app', 'state=load()||fresh();'));
  // Capture generated screens without running browser layout or native focus/scroll.
  let screen = '';
  context.render = html => { screen = html; };
  const reset = run('(q) => {state=fresh(); state.chapter=q.chapter; state.current=q.id; state.phase="question";}');
  const state = run('() => state');
  function submit(q, selection) {
    screen = '';
    response.innerHTML = '';
    reset(q);
    if (q.multi) {
      for (const key of selection.split('|')) context.toggleMulti(key);
      context.submitMulti();
    } else {
      context.answer(selection);
    }
    const history = state().history[q.chapter];
    assert.equal(history.length, 1, q.id);
    assert.equal(history[0].option, selection, q.id);
    assert.equal(history[0].quality, context.gradeResponse(q, selection), q.id);
    const html = response.innerHTML;
    const label = html.match(/<h3>([^<]+)<\/h3>/)?.[1];
    assert(label, q.id + ' missing learner feedback heading');
    return { html, label, quality: history[0].quality, correct: history[0].correct };
  }
  return { window, context, run, submit, state, screen: () => screen };
}

function submissions(q) {
  const letters = q.choices.map((_, i) => String.fromCharCode(65 + i));
  if (!q.multi) return letters;
  return Array.from({length: 2 ** letters.length - 1}, (_, i) =>
    letters.filter((_, bit) => ((i + 1) & (1 << bit)) !== 0).join('|'));
}

function writeOrCheck(name, rows) {
  const escape = value => '"' + String(value).replaceAll('"', '""') + '"';
  const width = rows[0].length;
  assert(rows.every(row => row.length === width && row.every(value => value !== undefined && value !== null)), name);
  const csv = rows.map(row => row.map(escape).join(',')).join('\n') + '\n';
  if (process.argv.includes('--check')) {
    // Compare boolean values to avoid printing entire answer banks if a CSV is stale.
    assert(read(name) === csv, 'Rebuild ' + name);
  } else {
    fs.writeFileSync(path.join(root, name), csv);
  }
}

module.exports = { read, beforeBoot, loadChapterAudit, submissions, writeOrCheck };
