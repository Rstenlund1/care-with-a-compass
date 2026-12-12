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
   contentWindow:{postMessage(m){messages.push(m)}},focus(){this.focused=true},
   scrollIntoView(){this.scrolled=true},setAttribute(attr,v){this[attr]=v},
   addEventListener(){},querySelector(){return null},showModal(){this.open=true},close(){this.open=false}};
 }
 const location = {origin:'https://example.test'};
 const replace=(_a,_b,url)=>{
  const parts=new URL(url,location.origin);
  location.search=parts.search;
  location.hash=parts.hash;
 };
 replace(null,null,search);
 const context = {console,location,URLSearchParams,localStorage:store,sessionStorage:store,
  scrollTo(){},confirm:()=>true,requestAnimationFrame(fn){fn()},setTimeout(){},crypto:global.crypto,
  addEventListener:listen,history:{replaceState:replace,pushState:replace},
  document:{getElementById:node,querySelector:s=>node(s.replace(/^#/,'')),querySelectorAll:()=>[],addEventListener:listen,body:node('body')}};
 context.window=context;
 vm.createContext(context);
 for (const name of ['compass-icons','v92-data','v94-lessons','v96-references','learner-services','budget-planner','reference-index','v92-app']){
  const file=path.join(__dirname,'../js',name+'.js');
  vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file});
 }
 return {node,context,data,messages,fire,location,html:()=>node('app').innerHTML,
  click(action,page,chapter){fire('click',{target:{closest:s=>s==='button[data-action]'?{dataset:{action,page,chapter,unit:chapter}}:null}})},
  pop(url){replace(null,null,url);fire('popstate',{})},
  from(frame,app,kind,params={},origin=location.origin){fire('message',{origin,source:node(frame).contentWindow,data:{app,kind,...params}})}};
}
const guest = boot('',{[course]:{page:'chapters'}});
assert.match(guest.html(),/id="welcome-title">Care with a Compass/);
assert.doesNotMatch(guest.html(),/chaptersFrame|workshopFrame|workshop library|workshop-library|step-link/i);
assert.match(guest.html(),/0 of 12 complete/);
assert.match(guest.html(),/Start Chapter 1/);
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
// The six topic titles and legacy links must follow the actual catalog order.
const topicContext={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/workshop-cases.js'),'utf8'),topicContext);
const topics=topicContext.window.CWC_WORKSHOPS;
assert.equal(topics.length,6);
function chapterButtons(page){
 const buttons=[...page.html().matchAll(/<button\b[^>]*data-action="chapter"[^>]*data-chapter="(\d+)"[^>]*>/g)];
 assert.deepEqual(buttons.map(m=>Number(m[1])),Array.from({length:12},(_,i)=>i+1));
 assert(buttons.every(m=>!m[0].includes('disabled')));
}
function iframe(page){
 const match=page.html().match(/<iframe\b[^>]*src="([^"]+)"/);
 assert(match,'Expected an embedded lesson');
 return new URL(match[1].replaceAll('&amp;','&'),page.location.origin);
}
function atChapter(page,n){
 assert(!page.node('course-signup').open,'Accessing chapter '+n+' required enrollment');
 assert.match(page.html(),/data-screen="chapters"/);
 const frame=iframe(page);
 if(n<=6){
  assert.equal(frame.pathname,'/chapters.html');
  assert.equal(frame.searchParams.get('chapter'),String(n));
 }else{
  assert.equal(frame.pathname,'/workshops.html');
  assert.equal(frame.searchParams.get('class'),topics[n-7].key);
 }
 assert.match(page.html(),/data-action="all-chapters"/);
}
chapterButtons(guest);
const menu=guest.html().match(/<nav id="mainNav"[^>]*>(.*?)<\/nav>/s)[1];
assert.doesNotMatch(menu,/workshop|evidence journal|leadership lab/i);
assert.match(menu,/All chapters/);
assert.match(menu,/Final assessment/);
assert.match(menu,/id="chapter-toggle"[^>]*aria-expanded="false" aria-controls="chapter-list"/);
assert.match(menu,/id="chapter-list" aria-labelledby="chapter-toggle" hidden/);
const jumps=[...menu.matchAll(/data-action="jump-chapter" data-unit="(\d+)"\s+aria-label="Chapter \d+, ([^"]+)"/g)];
assert.equal(jumps.length,12);
assert.deepEqual(jumps.map(m=>Number(m[1])),Array.from({length:12},(_,i)=>i+1));
// Look up a source as a guest, from each lesson, and on a direct visit.
assert.match(menu,/data-page="references"[^>]*>.*?References/s);
const directory=boot('?page=references');
const index=directory.context.CWC_REFERENCES;
assert(index.length>100&&index.every(s=>s.label&&s.url.startsWith('https://')&&s.chapters.length));
assert.equal(new Set(index.map(s=>s.url)).size,index.length);
assert.match(directory.html(),/data-screen="references"/);
assert.match(directory.html(),/target="_blank" rel="noopener noreferrer"/);
for(const [,n,title] of jumps){
 directory.click('jump-chapter',null,n);
 directory.click('nav','references');
 assert.equal(directory.location.search,'?page=references');
 assert(directory.html().includes('<option value="'+n+'" selected>'+n+' · '+title+'</option>'));
 const found=index.filter(r=>r.chapters.includes(+n));
 assert(found.length&&directory.html().includes('id="ref-count">'+found.length+' sources'));
 directory.pop('?chapter='+n);atChapter(directory,Number(n));
}
directory.click('home');directory.click('nav','references');
assert(directory.html().includes('<option value="" selected>All chapters and resources</option>'));
const refInput=directory.node('ref-search'),refSelect=directory.node('ref-chapter');
const results=()=>directory.node('ref-results').innerHTML;
function findSource(query,n=''){
 Object.assign(refSelect,{id:'ref-chapter',value:n});
 Object.assign(refInput,{id:'ref-search',value:query});
 directory.fire('input',{target:refInput});
}
findSource('BED BUGS','12');
assert.match(results(),/epa.gov/);
assert.match(results(),/bed bug signs/);
refSelect.value='1';directory.fire('change',{target:refSelect});
assert.match(results(),/No matching sources/);
findSource('§ 101229','3');assert.match(results(),/Providing Care and Supervision/);
findSource('Daffron','4');assert.match(results(),/Planning programs for adult learners/);
findSource('PayByTown','0');assert.match(results(),/Tuition planner|Price methodology/);
directory.click('clear-sources');
assert(refInput.focused&&refSelect.value===''&&refInput.value==='');
assert.equal((results().match(/<li>/g)||[]).length,20);
directory.click('more-sources');
assert.equal((results().match(/<li>/g)||[]).length,40);
console.log('PASS • References opens from all 12 chapters and supports guest access, filters, search, clear, paging and Back.');


const drawer=boot('');
const initialMarkup=drawer.html(),initialURL=drawer.location.search;
drawer.click('toggle-chapters');
assert.equal(drawer.node('chapter-list').hidden,false);
assert.equal(drawer.node('chapter-toggle')['aria-expanded'],'true');
assert.equal(drawer.html(),initialMarkup);assert.equal(drawer.location.search,initialURL);
for(const [,n,title] of jumps){
 assert(guest.html().includes('<strong>'+title+'</strong>'));
 drawer.click('jump-chapter',null,n);atChapter(drawer,Number(n));
 const list=drawer.html().split('<ol id="chapter-list"')[1].split('</ol>')[0];
 assert(list.includes('aria-label="Chapter '+n+', '+title+'" aria-current="page"'));
 assert.equal((list.match(/aria-current="page"/g)||[]).length,1);
 const sameFrame=drawer.html(),sameURL=drawer.location.search;
 drawer.click('toggle-chapters');assert.equal(drawer.node('chapter-list').hidden,true);
 drawer.click('toggle-chapters');assert.equal(drawer.node('chapter-list').hidden,false);
 assert.equal(drawer.html(),sameFrame);assert.equal(drawer.location.search,sameURL);
}
drawer.fire('keydown',{key:'Escape',target:{closest:()=>true},preventDefault(){}});
assert(drawer.node('chapter-toggle').focused&&drawer.node('chapter-list').hidden);
console.log('PASS • Sidebar expands in place, opens 12 named chapters, marks the active item and returns focus on Escape.');
assert.deepEqual([...guest.html().matchAll(/class="utility-button[^"]*" data-action="([^"]+)"/g)].map(m=>m[1]),['home','start-over','switch-learner']);
guest.click('start-training');
atChapter(guest,1);
guest.click('all-chapters');
assert.equal(guest.location.hash,'#chapters');
assert(guest.node('chapters').scrolled&&guest.node('chapters').focused);
for(const n of [12,3,8,5,10,1,11,2,9,4,7,6]){
 chapterButtons(guest);
 guest.click('chapter',null,String(n));
 atChapter(guest,n);
 assert.equal(new URLSearchParams(guest.location.search).get('chapter'),String(n));
 atChapter(boot('?chapter='+n),n);
 guest.click('all-chapters');
}
assert(!guest.data.has(learner));
assert(!guest.data.has(chapters)&&!guest.data.has(workshops)&&!guest.data.has(lab));
assert.match(guest.html(),/0 of 12 complete/);
guest.click('go-assessment');
assert(guest.node('course-signup').open);
guest.click('close-registration');
guest.click('nav','staff');
assert.match(guest.html(),/budget/);
// A guest deliberately requesting a report can enroll and return to the same
// chapter. No chapter report is queued merely by navigating or enrolling.
const opted=boot('?chapter=3',{[chapters]:{chapter:3,done:[3]}});
const request={payload:{chapter:3}};
opted.from('chaptersFrame','care-with-a-compass','chapter-submit-request',request,'https://other.test');
assert(!opted.node('course-signup').open);
opted.from('chaptersFrame','care-with-a-compass','chapter-submit-request',request);
assert(opted.node('course-signup').open);
opted.node('cwc-name').value=profile.name;
opted.node('cwc-agree').checked=true;
opted.fire('submit',{target:{id:'cwc-learner-form'},preventDefault(){}});
atChapter(opted,3);
assert.deepEqual(JSON.parse(opted.data.get(learner)).reports,[]);
const earlySix=boot('',{[chapters]:{chapter:6,done:[6],phase:'chapter-submit'},[course]:{lastChapter:6}});
earlySix.click('start-training');
atChapter(earlySix,1);
earlySix.click('all-chapters');
earlySix.click('chapter',null,6);
atChapter(earlySix,6);
assert(!iframe(earlySix).searchParams.has('wrap'));
for(const url of ['#chapters','?page=chapters','?page=workshops','?page=workshops&class=unknown']){
 const index=boot(url);
 chapterButtons(index);
 assert(index.node('chapters').scrolled);
}
for(const url of ['?chapter=-1','?chapter=13','?chapter=3.5','?chapter=bogus'])chapterButtons(boot(url));
for(const [i,topic] of topics.entries()){
 atChapter(boot('?page=workshops&class='+topic.key),i+7);
 for(const c of topic.items){
  const linked=boot('?page=workshops&case='+c.id);
  atChapter(linked,i+7);
  assert.equal(iframe(linked).searchParams.get('case'),c.id);
 }
}
const polluted=iframe(boot('?chapter=12&case=alert&stage=unknown&inject=value'));
for(const name of ['case','stage','inject'])assert(!polluted.searchParams.has(name));

// Embedded chapter changes update reload, forward and Back destinations.
const nav=boot('?chapter=1');
const base=(kind,params,origin)=>nav.from('chaptersFrame','care-with-a-compass',kind,params,origin);
base('chapter-active',{chapter:2,phase:'question'},'https://other.test');
assert.equal(nav.location.search,'?chapter=1');
base('chapter-active',{chapter:2,phase:'question'});
assert.equal(nav.location.search,'?chapter=2&resume=1');
assert.equal(JSON.parse(nav.data.get(course)).lastChapter,2);
assert.match(nav.node('chapter-links').outerHTML,/go-evidence/);
nav.data.set(chapters,JSON.stringify({done:[1,2]}));
base('chapter-progress');
assert.match(nav.node('cwc-progress-text').textContent,/1 of 12 complete/);
base('open-evidence');
assert.match(nav.html(),/data-screen="evidence"/);
assert(!nav.node('course-signup').open);
nav.click('view-lesson');
atChapter(nav,2);
nav.click('go-evidence');
nav.click('complete-lesson');
for(const item of nav.context.CWC_V92_DATA.evidence){
 nav.fire('change',{target:{dataset:{change:'evidence',id:item.id},value:item.answer}});
}
nav.click('review-evidence');
assert.equal(JSON.parse(nav.data.get(course)).evidenceReviewed,true);
assert.match(nav.html(),/2 of 12 complete/);
nav.click('journey-next');
atChapter(nav,3);
nav.pop('?page=overview#chapters');
chapterButtons(nav);
nav.pop('?chapter=6');
atChapter(nav,6);
base('open-lab');
assert.match(nav.html(),/id="consequenceLabFrame"/);
assert.doesNotMatch(nav.html(),/preview=1/);
assert(!nav.node('course-signup').open);
nav.from('consequenceLabFrame','cwc-consequence-lab','next-chapter',{},'https://other.test');
assert.match(nav.html(),/id="consequenceLabFrame"/);
nav.from('consequenceLabFrame','cwc-consequence-lab','next-chapter');
atChapter(nav,7);
const field=(kind,params,origin)=>nav.from('workshopFrame','cwc-workshop',kind,params,origin);
field('route',{query:'class=disaster&stage=guide'});
assert.equal(nav.location.search,'?chapter=7&stage=lesson');
field('route',{query:'class=disaster&stage=scenarios&case=quake&resume=1'});
const browserReload=boot(nav.location.search);
atChapter(browserReload,7);
assert.equal(iframe(browserReload).searchParams.get('case'),'quake');
assert.equal(iframe(browserReload).searchParams.get('resume'),'1');
field('next',{chapter:7},'https://other.test');
field('next',{chapter:8});
atChapter(nav,7);
for(let n=7;n<12;n++){
 field('next',{chapter:n});
 atChapter(nav,n+1);
}
field('next',{chapter:12});
assert(nav.node('course-signup').open);
nav.click('close-registration');
field('chapters');
chapterButtons(nav);
assert.equal(nav.location.hash,'#chapters');

// The home action should pick up the most recent unfinished activity, and
// choosing a different chapter must not change any previously saved attempt.
const draft={id:'quake',mode:'feedback',log:[{grade:2}],seed:7654};
const legacy={run:draft,queue:['power'],completed:[]};
const returning=boot('',{[learner]:profile,[chapters]:{chapter:1,done:[1],phase:'chapter-submit'},
 [workshops]:legacy});
assert.match(returning.html(),/Resume Chapter 7/);
returning.click('start-training');
atChapter(returning,7);
assert.equal(iframe(returning).searchParams.get('case'),'quake');
const legacyLink=boot('?page=workshops&resume=1',{[workshops]:legacy});
atChapter(legacyLink,7);
assert.equal(iframe(legacyLink).searchParams.get('resume'),'1');
const multi={...legacy,runs:{quake:draft,bugs:{id:'bugs',mode:'play',log:[]}},
 lastCase:{disaster:'quake',pests:'bugs'},stages:{disaster:'scenarios',pests:'scenarios'},lastKey:'pests'};
const mixed=boot('',{[workshops]:multi,[chapters]:{chapter:4,phase:'answered',done:[1]},[course]:{lastChapter:4}});
assert.match(mixed.html(),/Resume Chapter 4/);
mixed.click('start-training');
atChapter(mixed,4);
assert.equal(iframe(mixed).searchParams.get('resume'),'1');
for(const [n,id] of [[12,'bugs'],[7,'quake'],[12,'bugs']]){
 mixed.click('all-chapters');
 mixed.click('chapter',null,n);
 atChapter(mixed,n);
 assert.equal(iframe(mixed).searchParams.get('case'),id);
 assert.equal(iframe(mixed).searchParams.get('resume'),'1');
 mixed.click('home');
 assert(mixed.html().includes('Resume Chapter '+n));
}
mixed.click('toggle-chapters');
mixed.click('jump-chapter',null,'12');
assert.equal(iframe(mixed).searchParams.get('case'),'bugs');
assert.equal(iframe(mixed).searchParams.get('resume'),'1');
assert.equal(mixed.data.get(workshops),JSON.stringify(multi));
returning.click('home');
returning.context.confirm=()=>false;
returning.click('start-over');
returning.click('switch-learner');
assert(returning.data.has(chapters)&&returning.data.has(learner)&&returning.data.has(workshops));
returning.context.confirm=()=>true;
returning.click('start-over');
assert(!returning.data.has(chapters)&&returning.data.has(learner)&&!returning.data.has(workshops));
returning.data.set(workshops,JSON.stringify(legacy));
returning.click('switch-learner');
assert(!returning.data.has(workshops)&&!returning.data.has(learner));

// Original leadership credit survives the upgrade. New chapter completion
// depends on all three scenarios, independent of the final assessment.
const progress={[learner]:profile,[chapters]:{done:[1,2,3,4,5,6]}};
let review=boot('',progress);
assert.match(review.html(),/4 of 12 complete/);
review.click('start-training');
assert.match(review.html(),/data-screen="evidence"/);
progress[course]={evidenceReviewed:true};
review=boot('',progress);
review.click('start-training');
assert.equal(iframe(review).searchParams.get('wrap'),'1');
progress[chapters]=finishedLessons;
review=boot('',progress);
assert.match(review.html(),/5 of 12 complete/);
review.click('start-training');
assert.match(review.html(),/id="consequenceLabFrame"/);
progress[lab]=finishedLab;
const replay=boot('',progress);
assert.match(replay.html(),/6 of 12 complete/);
replay.data.delete(lab);
replay.click('home');
assert.match(replay.html(),/6 of 12 complete/);
assert.match(replay.html(),/Start Chapter 7/);
progress[course].assessment={submitted:true};
const complete=boot('',progress);
assert.match(complete.html(),/6 of 12 complete/);
assert.match(complete.html(),/print-completion-certificate/);
complete.click('go-assessment');
assert.match(complete.html(),/data-screen="assessment"/);
const past={};
for(const topic of topics){
 for(const c of topic.items)past[c.id]={done:true};
}
progress[workshops]={past};
const all=boot('',progress);
assert.match(all.html(),/12 of 12 complete/);
assert.match(all.html(),/View my results/);
assert.match(all.html(),/print-completion-certificate/);
past.bugs.done=false;
assert.match(boot('',progress).html(),/11 of 12 complete/);
console.log('All 12 chapter buttons, legacy links, resume, browser history, handoffs, progress, certificate and learner resets passed.');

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
