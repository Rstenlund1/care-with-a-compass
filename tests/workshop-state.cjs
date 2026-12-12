// Run offline with Node 18+ via node tests/workshop-state.cjs.
// Simulates storage, tabs, button events and file downloads. This tests UI
// state transitions, not visual layout or actual browser permission prompts.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const scripts=['workshop-cases','workshop-engine','workshops'].map(file=>new vm.Script(fs.readFileSync(path.join(__dirname,'..','js',file+'.js'),'utf8'),{filename:file+'.js'}));
const key='cwc-workshops-11',saved=new Map();
const state=()=>JSON.parse(saved.get(key));
function tab(search='',blocked=false){
 const events={},nodes={},messages=[],files=[];
 const node=id=>nodes[id]??={innerHTML:'',textContent:'',focus(){},querySelector(){return null},addEventListener(k,f){events[k]=f}};
 const ctx=vm.createContext({
  document:{getElementById:node,createElement(){return {click(){files.push([this.download,this.href])}}}},
  URLSearchParams,location:{search,origin:'http://localhost'},history:{replaceState(_a,_b,url){ctx.location.search=url.slice(url.indexOf('?'))}},
  addEventListener(k,f){events[k]=f},scrollTo(){},parent:{postMessage(m,origin){assert.equal(origin,ctx.location.origin);messages.push(m)}},
  localStorage:{getItem:k=>saved.get(k)??null,setItem(k,v){if(blocked)throw Error('Quota');saved.set(k,v)}},
  CompassIcons:{svg:k=>'<svg data-icon="'+k+'"></svg>'},confirm:()=>true,setTimeout(){},
  URL:{createObjectURL:b=>b.text},Blob:class{constructor(parts){this.text=parts.join('')}}
 });
 ctx.window=ctx;scripts.forEach(s=>s.runInContext(ctx));
 function html(){return node('work').innerHTML}
 function click(act,value=''){
  assert(html().includes('data-act="'+act+'"'),act+' is missing');
  events.click({target:{closest:()=>({dataset:{act,value:String(value)}})}});
 }
 return {ctx,html,click,events,messages,files,node};
}
function finish(p,loseHistory=false){
 for(let i=0;i<6;i++){
  const s=state().run;assert.equal(s.mode,'play');
  p.click('pick',s.order[i].indexOf(0));
  if(loseHistory&&i===5){
   const old=state();old.past={};saved.set(key,JSON.stringify(old));
   p=tab('?resume=1');
  }
  p.click('next');
 }
 const {run,past}=state();
 assert.equal(run.mode,'end');assert.equal(past[run.id].done,true);
 return p;
}
function download(p,act,name,n){
 p.click(act);const [filename,text]=p.files.at(-1),data=JSON.parse(text);
 assert.equal(filename,name);assert.equal(data.version,'11.1.0');
 assert.equal(data.attempts.length,n);
 assert.equal(new Set(data.attempts.map(a=>a.title)).size,n);
 assert(data.attempts.every(a=>a.score===18));
}
let p=tab('?class=disaster');
const other=tab();
assert.match(p.html(),/banner-symbol/);
assert(p.messages.some(e=>e.app==='cwc-workshop'&&e.kind==='route'&&e.query==='class=disaster'));
assert(p.messages.some(e=>e.kind==='top'));
p.click('class');p.click('begin');
other.events.storage({key});
assert.match(other.html(),/In progress/);other.click('guide');assert.match(other.html(),/Run a workshop/);
p=finish(p,true);
const {run,queue}=state();
assert.equal(queue.length,2);
p=tab('?resume=1');
assert.match(p.html(),/Case 2 of 3/);
p=tab(p.ctx.location.search);
p.click('review');assert.equal(state().run.id,run.id);
p.click('home');p.click('resume');p.click('begin');
assert.equal(state().run.id,queue[0]);
finish(p);p.click('again');p.click('begin');finish(p);
download(p,'save','Compass-practice-'+queue[0]+'.json',1);
download(p,'save-class','Compass-class-disaster.json',2);
p.click('following');p.click('begin');finish(p);
download(p,'save-class','Compass-class-disaster.json',3);
assert.match(tab('?resume=1').html(),/Case review/);
saved.delete(key);p.events.storage({key});
assert.match(p.html(),/<h1>Practice by topic<\/h1>/);assert.doesNotMatch(p.html(),/data-act="resume"/);
const blocked=tab('?case=quake',true);
blocked.click('begin');assert.match(blocked.node('save-note').textContent,/Saving is unavailable/);
assert.doesNotMatch(blocked.html(),/Resume any time/);blocked.click('pick',0);
let warned=false;blocked.events.beforeunload({preventDefault(){warned=true}});assert(warned);
const {make}=p.ctx.CWC11;
const outcomes=Array.from({length:1024},(_,i)=>make('quake',{t:'P',n:13,a:2,i:0},null,i+1).outcome);
assert.deepEqual([...new Set(outcomes)].sort(),[0,1]);
assert(Math.abs(outcomes.filter(Boolean).length-512)<50);
console.log('PASS • Workshop tab sync, class resume and replay, missing history, JSON scope, frame messages, storage failure, debrief balance');
