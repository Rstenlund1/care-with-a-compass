'use strict';
// Run with node tests/course-navigation.cjs. No browser data or network access.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const course = 'cwc-v92-directors-day-state';
const chapters = 'care-with-a-compass-supervisor-v72-72q';
const lab = 'cwc-consequence-lab-v10.9.1';
const workshops = 'cwc-workshops-11';
const learner = 'cwc-learner-record-v1';
const profile = {name:'Test Learner',consent:true,reports:[]};
const finishedLessons = {done:[1,2,3,4,5,6],capstone:{completed:true}};
const finishedLab = {index:3,case:null,reports:Array.from({length:3},()=>({log:Array(6).fill({}),failed:false}))};

function boot(search='', records={}) {
 const data = new Map(Object.entries(records).map(([k,v])=>[k,JSON.stringify(v)]));
 const store = {getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 const nodes = {}, events = {}, messages=[];
 function listen(type,fn){(events[type]??=[]).push(fn)}
 function fire(type,ev){for(const fn of events[type]||[])fn(ev)}
 function node(id){
  return nodes[id]??={innerHTML:'',dataset:{},style:{},classList:{toggle(){}},
   contentWindow:{postMessage(m){messages.push(m)}},focus(){},setAttribute(){},
   addEventListener(){},querySelector(){return null},showModal(){this.open=true},close(){this.open=false}};
 }
 const location = {search,origin:'https://example.test'};
 const context = {console,location,URLSearchParams,localStorage:store,sessionStorage:store,
  scrollTo(){},confirm:()=>true,requestAnimationFrame(){},setTimeout(){},crypto:global.crypto,
  addEventListener:listen,history:{replaceState(a,b,v){location.search=v}},
  document:{getElementById:node,querySelector:s=>node(s.replace(/^#/,'')),querySelectorAll:()=>[],addEventListener:listen,body:node('body')}};
 context.window=context;
 vm.createContext(context);
 for (const name of ['compass-icons','v92-data','v94-lessons','v96-references','learner-services','budget-planner','v92-app']){
  const file=path.join(__dirname,'../js',name+'.js');
  vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file});
 }
 return {node,context,data,messages,html:()=>node('app').innerHTML,
  click(action,page){fire('click',{target:{closest:s=>s==='button[data-action]'?{dataset:{action,page}}:null}})},
  from(frame,app,kind,origin=location.origin){fire('message',{origin,source:node(frame).contentWindow,data:{app,kind}})}};
}
const guest = boot('',{[course]:{page:'chapters'}});
assert.match(guest.html(),/id="welcome-title">Care with a Compass/);
assert.doesNotMatch(guest.html(),/chaptersFrame|Staff Culture/i);
// Match the visible release to the page metadata on both entry points.
const entry=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const release=entry.match(/name="application-version" content="([0-9.]+)"/)[1];
const releaseLabel='<span class="release-label">Version '+release+'</span>';
assert(guest.html().split('<nav id="mainNav"')[0].includes(releaseLabel));
assert(guest.context.document.title.endsWith(' v'+release));
assert(guest.html().includes('Care with a Compass · v'+release+' ·'));
assert(fs.readFileSync(path.join(__dirname,'../workshops.html'),'utf8').includes(releaseLabel));
// Only the two copies of the master compass are images on Home. Topics use line icons.
const iconFile='images/compass-rose.svg';
const marks=[...guest.html().matchAll(/class="(brand-emblem|welcome-art)"[^>]*><img [^>]*src="([^"]+)"/g)];
assert.deepEqual(marks.map(m=>m[1]),['brand-emblem','welcome-art']);
assert.equal((guest.html().match(/<img\b/g)||[]).length,2);
const iconSrc=marks[0][2];
assert.equal(iconSrc.split('?')[0],iconFile);
assert.equal(marks[1][2],iconSrc);
assert(fs.existsSync(path.join(__dirname,'..',iconFile)));
for(const file of ['index','chapters','consequence-lab','workshops','substitute-readiness-checklist']){
 const html=fs.readFileSync(path.join(__dirname,'..',file+'.html'),'utf8');
 assert.equal(html.match(/<link rel="icon"[^>]*href="([^"]+)"/)[1],iconSrc);
 if(file==='workshops')assert.equal(html.match(/class="brand"[^>]*><img [^>]*src="([^"]+)"/)[1],iconSrc);
}
assert.equal(guest.html().match(/class="step-link/g).length,4);
assert.equal(guest.html().match(/class="topic-icon /g).length,6);
assert(guest.html().indexOf('id="workshop-library"')>guest.html().indexOf('class="path-steps"'));
assert.deepEqual([...guest.html().matchAll(/class="utility-button[^"]*" data-action="([^"]+)"/g)].map(m=>m[1]),['home','start-over','switch-learner']);
guest.click('start-training');
assert(guest.node('course-signup').open);
guest.click('close-registration');
guest.click('nav','cases');
assert.match(guest.html(),/embedded=1&preview=1/);
guest.from('consequenceLabFrame','cwc-consequence-lab','register-lab','https://other.test');
assert(!guest.node('course-signup').open);
guest.from('consequenceLabFrame','cwc-consequence-lab','register-lab');
assert(guest.node('course-signup').open);
guest.click('close-registration');
guest.click('home');
guest.click('nav','staff');
assert.match(guest.html(),/budget/);
assert.match(boot('?page=workshops&class=pests').html(),/workshops\.html\?[^"]*class=pests/);
assert.match(boot('?chapter=5').html(),/chapters\.html\?[^"]*chapter=5/);

const returning = boot('',{[learner]:profile,[chapters]:{chapter:1,done:[1],phase:'chapter-submit'},
 [workshops]:{run:{id:'quake',mode:'end'},queue:['power'],completed:[]}});
assert.match(returning.html(),/Continue with Chapter 2/);
assert.match(returning.html(),/Continue your workshop/);
returning.click('start-training');
assert.match(returning.html(),/chapters\.html\?[^"]*resume=1/);
returning.from('chaptersFrame','care-with-a-compass','open-lab');
assert.match(returning.html(),/id="consequenceLabFrame"/);
assert.doesNotMatch(returning.html(),/preview=1/);
returning.from('consequenceLabFrame','cwc-consequence-lab','open-journal');
assert.match(returning.html(),/data-screen="evidence"/);
returning.click('home');
returning.context.confirm=()=>false;
returning.click('start-over');
returning.click('switch-learner');
assert(returning.data.has(chapters)&&returning.data.has(learner)&&returning.data.has(workshops));
returning.context.confirm=()=>true;
returning.click('start-over');
assert(!returning.data.has(chapters)&&returning.data.has(learner)&&returning.data.has(workshops));
returning.click('switch-learner');
assert(!returning.data.has(workshops)&&!returning.data.has(learner));
const progress = {[learner]:profile,[chapters]:finishedLessons};
assert.match(boot('',progress).html(),/Continue to the Leadership Lab/);
progress[lab]=finishedLab;
const replay=boot('',progress);
assert.match(replay.html(),/Continue to the evidence journal/);
replay.data.delete(lab);
replay.click('home');
assert.match(replay.html(),/Continue to the evidence journal/);
progress[course]={evidenceReviewed:true};
assert.match(boot('',progress).html(),/Continue to the final assessment/);
progress[course].assessment={submitted:true};
const complete=boot('',progress);
assert.match(complete.html(),/4 of 4 steps complete/);
assert.match(complete.html(),/print-completion-certificate/);
complete.click('go-assessment');
assert.match(complete.html(),/data-screen="assessment"/);
console.log('Home, deep links, enrollment, lab preview, handoffs, return visits and learner resets passed.');

// A returning learner can read the introduction without losing a branch or
// changing the shuffled answer order. Exercise the actual inline Lab script.
const labHtml=fs.readFileSync(path.join(__dirname,'../consequence-lab.html'),'utf8');
const labScript=new vm.Script(labHtml.match(/<script>\s*([\s\S]+?)<\/script>/)[1]);
const local=new Map();
function openLab(){
 const nodes={};
 const node=id=>nodes[id]??={innerHTML:'',textContent:'',value:'',dataset:{},focus(){},classList:{add(){}}};
 node('init').elements={namedItem:node};
 node('type').value='preschool';
 node('children').value='18';
 node('staff').value='2';
 node('infants').value='0';
 const ctx=vm.createContext({
  document:{getElementById:node,addEventListener(){},body:node('body')},
  addEventListener(){},parent:{postMessage(){}},confirm:()=>false,
  localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},
  crypto:{getRandomValues:a=>a.fill(1975)},location:{origin:'https://example.test',search:'?embedded=1'},
  MutationObserver:class{observe(){}},requestAnimationFrame(){},URLSearchParams
 });
 ctx.window=ctx;labScript.runInContext(ctx);
 return {ctx,node,html:()=>node('app').innerHTML};
}
const first=openLab();
assert.match(first.html(),/Who stays with the children/);
assert.doesNotMatch(first.html(),/Resume case/);
first.ctx.startFromForm();
assert.match(first.html(),/Decision 1 of 6/);
const original=local.get(lab);
const back=openLab();
assert.match(back.html(),/Resume case/);
for(const [type,limit] of Object.entries({preschool:42,toddler:12,school:42,familySmall:8,familyLarge:14})){
 back.node('type').value=type;
 back.ctx.startingModelPreview();
 assert.equal(back.node('labProfile').dataset.setting,type);
 assert.equal(Number(back.node('children').max),limit);
 assert.equal(back.node('familyFields').hidden,!type.startsWith('family'));
}
back.ctx.startFromForm(); // Cancel the request to replace the saved case.
assert.equal(local.get(lab),original);
back.ctx.resumeLab();
assert.equal(back.html(),first.html());
assert.equal(local.get(lab),original);
console.log('Lab intro, five profile previews, replacement cancellation and exact case resume passed.');
