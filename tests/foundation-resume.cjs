// Exercise chapter switching and handoffs in isolated frames without sending reports.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const checkLessonImages=require('./lesson-images.js');
const scripts=['data','branching','question-followups','concepts','chapter-images','chapter-ui','app','chapter-report-bridge'].map(file=>
 new vm.Script(fs.readFileSync(path.join(__dirname,'../js',file+'.js'),'utf8'),{filename:file+'.js'}));
const storageKey='care-with-a-compass-supervisor-v72-72q',saved=new Map();
const state=()=>JSON.parse(saved.get(storageKey));
function frame(query,embedded=true,access={active:()=>true,key:k=>k}){
 const nodes={},messages=[],io=[];
 const storage={getItem(k){io.push(k);return saved.get(k)||null},setItem(k,v){io.push(k);saved.set(k,v)}};
 const node=id=>nodes[id]??={innerHTML:'',value:'',focus(){},scrollIntoView(){},querySelector(){return null},remove(){},insertAdjacentHTML(){}};
 const ctx=vm.createContext({
  CWC_ACCESS:access,
  URLSearchParams,localStorage:storage,sessionStorage:storage,
  location:{origin:'https://example.test',search:embedded?'?embedded=1&'+query:'?'+query},
  parent:{postMessage(msg,origin){
   assert.equal(origin,'https://example.test');
   assert.equal(msg.app,'care-with-a-compass');
   assert.notEqual(msg.kind,'chapter-submit-request');
   messages.push(msg);
  }},
  document:{getElementById:node,querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){}},
  addEventListener(){},scrollTo(){}
 });
 ctx.window=ctx;
 if(!embedded)ctx.parent=ctx;
 if(!access)delete ctx.CWC_ACCESS;
 scripts.forEach(script=>script.runInContext(ctx));
 return {ctx,io,html:()=>node('main').innerHTML,node,messages,
  active:()=>messages.filter(x=>x.kind==='chapter-active').at(-1)};
}
// A pointer into one chapter must not affect another chapter’s randomized branch.
let page=frame('chapter=1');
assert.equal(page.active().chapter,1);
assert.equal(page.active().phase,'lesson');
assert.equal(page.node('nav').innerHTML,'');
for(let ch=1;ch<=6;ch++){
 page=frame('chapter='+ch);
 assert.equal(page.active().chapter,ch);
 checkLessonImages(page.html(),ch);
 page.ctx.continueFromLesson();
 assert.equal(page.active().phase,'question');
}
for(let ch=1;ch<=6;ch++){
 const before=state().practiceDrafts[ch];
 page=frame('chapter='+ch+'&resume=1');
 assert.equal(state().current,before.current);
 assert.deepEqual(state().order,before.order);
}
// Seed one known multi-answer question to check partial input, feedback and a follow-up.
saved.clear();
page=frame('chapter=1');
vm.runInContext("state.current='C1Q02';state.order=[0,1,2,3,4];showQuestion()",page.ctx);
page.ctx.toggleMulti('A');
// Direct URLs and embedded frames must stay idle without an active session,
// even with a saved question ready to resume. The report bridge stays off.
for(const access of [null,{active:()=>false,key:k=>k}])for(const embedded of [true,false]){
 const locked=frame('chapter=1&resume=1',embedded,access);
 assert.equal(locked.html(),'');
 assert.equal(locked.ctx.CWC_CHAPTER_REPORT,undefined);
 assert.deepEqual(locked.io,[]);
 assert.deepEqual(locked.messages,[]);
}
const other={active:()=>true,key:k=>'other/'+k};
const otherFrame=frame('chapter=1&resume=1',true,other);
assert.equal(otherFrame.active().phase,'lesson');
assert(otherFrame.io.length>0&&otherFrame.io.every(k=>k.startsWith('other/')));
assert.deepEqual(state().selectedMulti,['A']);
const resumeOne=()=>{
 frame('chapter=5');
 return frame('chapter=1&resume=1');
};
page=resumeOne();
assert.deepEqual(state().selectedMulti,['A']);
page.ctx.submitMulti();
const feedback=page.node('response').innerHTML;
assert(feedback);
page=resumeOne();
assert.equal(page.node('response').innerHTML,feedback);
assert.equal(page.active().phase,'answered');
assert.equal(state().history[1].length,1);
page.ctx.nextDecision();
const firstBranch=page.html();
page=resumeOne();
assert.equal(page.active().phase,'followup');
assert.equal(page.html(),firstBranch);
page.ctx.chooseQuestionBranch(1);
const resolvedBranch=page.html();
assert.notEqual(resolvedBranch,firstBranch);
page=frame('chapter=1');
assert.equal(page.active().phase,'lesson');
page.ctx.continueFromLesson();
assert.equal(page.html(),resolvedBranch);
page.ctx.continueAfterBranch();
page.ctx.trainingLab();
page.ctx.labChoose(1,1,0);
const savedLab=state().lab[1];
page=resumeOne();
assert.equal(page.active().phase,'lab');
assert.deepEqual(state().lab[1],savedLab);
page.ctx.reflection();
page.ctx.saveReflection('Keep this reflection.');
page=resumeOne();
assert.equal(page.active().phase,'reflection');
assert.match(page.html(),/Keep this reflection/);
// Chapter 2 has an embedded documentation exercise. Other chapters remain reachable.
page=frame('chapter=2');
page.ctx.reflection();
page.node('reflection').value='Review the incident note.';
page.ctx.compareReflection();
page.ctx.finishChapter();
assert.match(page.html(),/Practice documenting evidence/);
page.ctx.continueAfterChapterSubmit();
assert.equal(page.messages.at(-1).kind,'open-evidence');
page=frame('chapter=2&resume=1');
assert.equal(page.active().phase,'chapter-submit');
assert(!frame('wrap=1').active().wrap);
saved.set(storageKey,JSON.stringify({...state(),done:[1,2,3,4,5,6]}));
page=frame('wrap=1');
assert.equal(page.active().chapter,6);
assert.equal(page.active().wrap,true);
page.ctx.chooseCapstone(0);
page.ctx.nextCapstone();
page.ctx.chooseCapstone(2);
const wrap=state().capstone;
frame('chapter=3');
page=frame('chapter=6&resume=1');
assert.deepEqual(state().capstone,wrap);
assert.equal(page.active().wrap,true);
page.ctx.nextCapstone();
page.ctx.chooseCapstone(0);
page.ctx.nextCapstone();
page.ctx.chooseCapstone(0);
page.ctx.nextCapstone();
page.ctx.saveCapstoneReflection('Protect supervision.');
frame('chapter=1');
page=frame('wrap=1');
assert.match(page.html(),/Protect supervision/);
page.node('capstoneReflection').value='Protect supervision.';
page.ctx.completeCapstone();
const completedWrap=state().capstone;
assert.equal(page.active().phase,'finished');
page.ctx.openLeadershipLab();
assert.equal(page.messages.at(-1).kind,'open-lab');
page=frame('chapter=2',false);
assert.match(page.node('nav').innerHTML,/Open Chapter 6/);
assert.match(page.html(),/Chapter 2 of 12/);
assert.equal(page.messages.length,0);
// Guests see results and next steps locally without a report form or a
// printable certificate. Saving to an account keeps the same chapter state.
saved.clear();
const guest={active:()=>true,key:k=>k,isGuest:()=>true};
page=frame('chapter=1',true,guest);
page.ctx.reflection();
page.node('reflection').value='Guest coaching notes';
page.ctx.compareReflection();
page.ctx.finishChapter();
assert.match(page.html(),/Chapter 1 results/);
assert.match(page.html(),/guest progress/i);
assert.doesNotMatch(page.html(),/Send results|share your results|chapter report/i);
assert(page.messages.some(m=>m.kind==='chapter-progress'&&m.done.includes(1)));
assert.equal(page.ctx.CWC_CHAPTER_REPORT.summary(1),null);
page.ctx.submitChapterResults(1);
assert.deepEqual(state().chapterReporting.status,{});
page.ctx.continueAfterChapterSubmit();
assert.equal(page.active().chapter,2);
assert.doesNotMatch(page.html(),/Optional chapter reports/);
page=frame('chapter=2');
assert.match(page.html(),/Optional chapter reports/);
assert.equal(page.ctx.CWC_CHAPTER_REPORT.summary(1).chapter,1);
assert.equal(state().reflection[1],'Guest coaching notes');
saved.set(storageKey,JSON.stringify({...state(),done:[1,2,3,4,5,6],capstone:completedWrap}));
page=frame('wrap=1',false,guest);
page.ctx.certificateView();
assert.doesNotMatch(page.html(),/View lesson certificate|Print certificate/);
page.ctx.printCertificate();
page=frame('wrap=1',false);
assert.match(page.html(),/View lesson certificate/);
console.log('PASS • Six illustrated lessons, signed-out isolation, learner-specific drafts, answers, feedback, lab, wrap-up, guest privacy and embedded handoffs.');
