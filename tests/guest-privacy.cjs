'use strict';
// Exercise the reporting layer with a fake endpoint and an in-memory learner.
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const script=new vm.Script(readFileSync(join(__dirname,'../js/learner-services.js'),'utf8'),{filename:'learner-services.js'});
const complete={evidenceReviewed:true,assessment:{submitted:true}};
const decision={choice:'Continue without an account',at:'2026-12-12T16:05:17Z'};
const guest={name:'Guest',guest:true,guestCode:'0123-4567-89AB',entryDecision:decision};
function session(record){
 const posts=[],tabs=[],listeners={};
 const ctx={
  CWC_ACCESS:{active:()=>true,key:k=>k,isGuest:()=>record.guest===true},
  localStorage:{getItem(){return JSON.stringify(record)},setItem(k,v){record=JSON.parse(v)}},
  CWC_REPORT_ENDPOINT:'https://formspree.io/f/simulated',
  addEventListener(k,fn){listeners[k]=fn},
  async fetch(url,options){posts.push(JSON.parse(options.body));return {ok:true}},
  open(){return {document:{open(){},write(html){tabs.push(html)},close(){}}}}
 };
 ctx.window=ctx;
 script.runInNewContext(ctx);
 listeners.load?.();
 return {posts,tabs,api:ctx.CWC_LEARNER,record:()=>record};
}
async function run(){
 // Even a stale consent flag or old report in a guest record must never send.
 const pending={key:'chapter-1-detailed-v1',status:'pending',kind:'chapter'};
 const s=session({...guest,consent:true,reports:[pending,{key:'assess',kind:'assessment',status:'pending'}]});
 const api=s.api;
 assert(api.ready());
 assert.equal(api.profile().consent,false);
 assert.equal(api.queue('chapter','test','Sample',{}),false);
 assert.equal(api.chapterCompleted({chapter:2}),false);
 assert.equal(await api.submitChapter({chapter:1}),'failed');
 assert.equal(api.assessmentSubmitted({}),false);
 assert.equal(api.facilitatorReviewed({}),false);
 await api.flush(pending.key);
 await api.flush();
 assert.equal(api.profile().reports.length,0);
 assert.equal(s.posts.length,0);
 assert.equal(api.certificateAction(complete,false,true),'');
 assert.match(api.certificateAction(complete,true,true),/data-action="create-account"/);
 assert.equal(api.certificateEligible(complete,true,true),false);
 assert.equal(api.certificatePrint(complete,true,true),false);
 assert.equal(s.tabs.length,0);
 api.resetProgress();
 assert.deepEqual(s.record().entryDecision,decision);
 assert.equal(s.record().guestCode,guest.guestCode);
 // A converted account can claim its certificate and choose to send a report.
 const named=session({name:'Taylor Jordan',entryDecision:decision,consent:false});
 assert(named.api.certificateEligible(complete,true,true));
 assert(named.api.certificatePrint(complete,true,true));
 assert.match(named.tabs[0],/Taylor Jordan/);
 assert.equal(named.posts.length,0);
 assert.equal(await named.api.submitChapter({chapter:1}),'sent');
 assert.equal(named.posts.length,1);
 assert.equal(named.posts[0].name,'Taylor Jordan');
 assert(!JSON.stringify(named.posts).includes(decision.choice));
 console.log('PASS • Guest records stay local, course resets keep the entry receipt, and an account can claim a certificate.');
}
run().catch(error=>{console.error(error);process.exitCode=1});
