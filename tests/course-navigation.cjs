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
const profile = {name:'Test Learner',sessionId:'demo-1',consent:false,reports:[]};
const finishedLessons = {done:[1,2,3,4,5,6],capstone:{completed:true}};
const finishedLab = {index:3,case:null,reports:Array.from({length:3},()=>({log:Array(6).fill({}),failed:false}))};

// Test the shell on both sides of the entry dialog. The real access layer has
// separate tests for login, migration and learner-specific storage keys.
function boot(search='', records={}, visitor=false) {
 const data = new Map(Object.entries({[learner]:profile,...records}).map(([k,v])=>[k,JSON.stringify(v)]));
 const entries=[],io=[];
 const store = {
  getItem(k){io.push(['read',k]);return data.get(k)||null},
  setItem(k,v){io.push(['write',k]);data.set(k,v)},
  removeItem(k){io.push(['remove',k]);data.delete(k)}
 };
 const nodes = {}, events = {}, messages=[], switches=[];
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
  CWC_ACCESS:{active:()=>!visitor,isGuest:()=>!visitor&&records[learner]?.guest===true,
   hasGuests:()=>records[learner]?.guest===true,
   key(k){if(visitor){io.push(['key',k]);throw Error('No active learner')}return k},
   switchLearner(){switches.push('switch-learner')}},
  CWC_ENTRY:{open(options){entries.push(options)},close(){}},
  scrollTo(){},confirm:()=>true,requestAnimationFrame(fn){fn()},setTimeout(){},crypto:global.crypto,
  addEventListener:listen,history:{replaceState:replace,pushState:replace},
  document:{getElementById:node,querySelector:s=>node(s.replace(/^#/,'')),querySelectorAll:()=>[],addEventListener:listen,body:node('body')}};
 context.window=context;
 vm.createContext(context);
 for (const name of ['compass-icons','v92-data','v94-lessons','v96-references','learner-services','budget-planner','reference-index','v92-app']){
  const file=path.join(__dirname,'../js',name+'.js');
  vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file});
 }
 return {node,context,data,messages,switches,entries,io,fire,location,html:()=>node('app').innerHTML,
  click(action,page,chapter){fire('click',{target:{closest:s=>s==='button[data-action]'?{dataset:{action,page,chapter,unit:chapter}}:null}})},
  pop(url){replace(null,null,url);fire('popstate',{})},
  from(frame,app,kind,params={},origin=location.origin){fire('message',{origin,source:node(frame).contentWindow,data:{app,kind,...params}})}};
}
const dashboard = boot('',{[course]:{page:'chapters'}});
assert.match(dashboard.html(),/id="welcome-title">Care with a Compass/);
assert.doesNotMatch(dashboard.html(),/chaptersFrame|workshopFrame|workshop library|workshop-library|step-link/i);
assert.match(dashboard.html(),/0 of 12 complete/);
assert.match(dashboard.html(),/Start Chapter 1/);
// Match the visible release to the page metadata on both entry points.
const entry=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const release=entry.match(/name="application-version" content="([0-9.]+)"/)[1];
const releaseLabel='<span class="release-label">Version '+release+'</span>';
assert(dashboard.html().split('<nav id="mainNav"')[0].includes(releaseLabel));
assert(dashboard.context.document.title.endsWith(' v'+release));
assert(dashboard.html().includes('Care with a Compass · v'+release+' ·'));
assert(fs.readFileSync(path.join(__dirname,'../workshops.html'),'utf8').includes(releaseLabel));
// Both decorative marks use one compass background. Chapter cards keep their line icons.
const iconFile='images/compass-rose.svg';
const marks=[...dashboard.html().matchAll(/class="(brand-emblem|welcome-art)"[^>]*><span [^>]*url\(([^)]+)\)/g)];
assert.deepEqual(marks.map(m=>m[1]),['brand-emblem','welcome-art']);
assert.doesNotMatch(dashboard.html(),/<img\b/);
const iconSrc=marks[0][2];
assert.equal(iconSrc.split('?')[0],iconFile);
assert.equal(marks[1][2],iconSrc);
assert(fs.existsSync(path.join(__dirname,'..',iconFile)));
for(const file of ['index','chapters','consequence-lab','workshops','substitute-readiness-checklist']){
 const html=fs.readFileSync(path.join(__dirname,'..',file+'.html'),'utf8');
 assert.equal(html.match(/<link rel="icon"[^>]*href="([^"]+)"/)[1],iconSrc);
 if(file==='workshops')assert(html.match(/class="brand"[^>]*>.*?<\/a>/s)[0].includes(iconSrc));
 if(file==='workshops'||file==='chapters'){
  assert(html.includes('js/chapter-images.js'));
  assert(html.indexOf('js/chapter-images.js')<html.indexOf('js/chapter-ui.js'));
 }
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
 assert.doesNotMatch(page.html(),/course-signup|cwc-learner-form/);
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
chapterButtons(dashboard);
const menu=dashboard.html().match(/<nav id="mainNav"[^>]*>(.*?)<\/nav>/s)[1];
assert.doesNotMatch(menu,/workshop|evidence journal|leadership lab/i);
assert.match(menu,/All chapters/);
assert.match(menu,/Final assessment/);
assert.match(menu,/id="chapter-toggle"[^>]*aria-expanded="false" aria-controls="chapter-list"/);
assert.match(menu,/id="chapter-list" aria-labelledby="chapter-toggle" hidden/);
const jumps=[...menu.matchAll(/data-action="jump-chapter" data-unit="(\d+)"\s+aria-label="Chapter \d+, ([^"]+)"/g)];
assert.equal(jumps.length,12);
assert.deepEqual(jumps.map(m=>Number(m[1])),Array.from({length:12},(_,i)=>i+1));

// Signed-out visitors can browse the catalog and sources without touching
// another learner's work, even when this browser holds a complete course.
const otherWork={[learner]:profile,[chapters]:finishedLessons,[lab]:finishedLab,
 [course]:{evidenceReviewed:true,assessment:{submitted:true,transfer:'Sensitive plan'}}};
const visit=url=>boot(url,otherWork,true);
function publicOnly(page){
 assert.equal(page.context.CWC_LEARNER,undefined);
 assert.doesNotMatch(page.html(),/<iframe|Test Learner|Sensitive plan|My progress log|data-action="(?:start-over|switch-learner|print-completion-certificate)"/);
 assert.deepEqual(page.io,[]);
}
function entryFor(page,params){
 publicOnly(page);
 assert.equal(page.entries.length,1);
 const {mode,label,target}=page.entries.pop();
 assert.equal(mode,'choose');
 assert(label);
 const q=new URLSearchParams(target);
 for(const [key,value] of Object.entries(params))assert.equal(q.get(key),String(value));
}
const visitor=visit('');
publicOnly(visitor);
assert.match(visitor.html(),/id="welcome-title">Care with a Compass/);
chapterButtons(visitor);
assert.deepEqual(visitor.entries,[]);
assert.doesNotMatch(visitor.html(),/data-action="resume-guest"/);
for(const [action,mode] of [['sign-in','signin'],['create-account','create']]){
 assert(visitor.html().includes('data-action="'+action+'"'));
 visitor.click(action);
 assert.equal(visitor.entries.pop().mode,mode);
}
visitor.click('all-chapters');
visitor.click('toggle-chapters');
assert.equal(visitor.node('chapter-list').hidden,false);
assert.deepEqual(visitor.entries,[]);
for(const [,n] of jumps){
 for(const action of ['chapter','jump-chapter']){
  visitor.click(action,null,n);entryFor(visitor,{chapter:n});
 }
 entryFor(visit('?chapter='+n),{chapter:n});
}
visitor.click('start-training');entryFor(visitor,{chapter:1});
visitor.click('go-assessment');entryFor(visitor,{page:'assessment'});
for(const page of ['assessment','staff','facilitator','evidence','cases']){
 visitor.click('nav',page);entryFor(visitor,{page});
 entryFor(visit('?page='+page),{page});
}
entryFor(visit('?page=workshops&chapter=7'),{chapter:7});
entryFor(visit('?chapter=6&wrap=1'),{chapter:6,wrap:1});
entryFor(visit('?page=workshops&case=bugs&resume=1'),{case:'bugs',resume:1});
entryFor(visit('?resource=checklist'),{resource:'checklist'});
visitor.click('nav','references');
publicOnly(visitor);
assert.match(visitor.html(),/data-screen="references"/);
assert.deepEqual(visitor.entries,[]);
visitor.pop('?chapter=8');entryFor(visitor,{chapter:8});
visitor.pop('?page=overview');publicOnly(visitor);chapterButtons(visitor);
const switchedOut=visit('?signin=1');
publicOnly(switchedOut);
assert.equal(switchedOut.entries.length,1);
assert.equal(switchedOut.entries[0].mode,'signin');
console.log('PASS • Visitors see Home and References. Chapter buttons, direct links and history offer entry before opening private work.');

// Guests keep their progress while viewing a return code or starting an
// account. Navigation between chapters should not ask for a second choice.
const decision={choice:'Continue without an account',chapter:3,at:'2026-12-12T18:00:00Z',version:'11.4.1'};
const guestProfile={...profile,name:'Guest',guest:true,entryDecision:decision,guestCode:'0AA1-AAB2-BCC3'};
const previousGuest=boot('',{[learner]:guestProfile},true);
publicOnly(previousGuest);
assert(!previousGuest.html().includes(guestProfile.guestCode));
assert.match(previousGuest.html(),/data-action="resume-guest"/);
previousGuest.click('resume-guest');
assert.equal(previousGuest.entries.pop().mode,'resume');
const upgraded=boot('',{[learner]:{...profile,entryDecision:decision,
 lastEntryDecision:{...decision,choice:'Create an account',at:'2026-12-12T19:00:00Z'}}});
assert(upgraded.html().includes(decision.choice)&&upgraded.html().includes('Create an account'));
assert.doesNotMatch(upgraded.html(),/data-action="(?:guest-code|create-account)"/);
const guest=boot('',{[learner]:guestProfile,[chapters]:{chapter:3,done:[3]}});
assert.match(guest.html(),/My progress log/);
assert(guest.html().includes(decision.choice)&&guest.html().includes(decision.at));
assert.match(guest.html(),/1 of 12 complete/);
for(const [,n] of jumps){
 guest.click('jump-chapter',null,n);atChapter(guest,+n);
 assert.match(guest.html(),/data-action="create-account"/);
 assert.match(guest.html(),/data-action="guest-code"/);
}
assert.deepEqual(guest.entries,[]);
guest.from('workshopFrame','cwc-workshop','route',{query:'class=pests&case=bugs&stage=scenarios&resume=1'});
const savedGuest=new Map(guest.data);
for(const [action,mode] of [['guest-code','code'],['create-account','create'],['switch-learner','switch']]){
 guest.click(action);
 const dialog=guest.entries.pop();
 assert.equal(dialog.mode,mode);
 if(mode==='create')assert.equal(dialog.target,guest.location.search);
 assert.deepEqual(guest.data,savedGuest);assert.deepEqual(guest.switches,[]);
}
guest.click('go-assessment');
guest.click('complete-lesson');
assert.match(guest.html(),/You can finish the assessment as a guest/);
assert.match(guest.html(),/data-action="submit-assessment"/);
assert.deepEqual(guest.entries,[]);
const guestReview=boot('?chapter=3',{[learner]:guestProfile,[chapters]:{chapter:3,done:[3]}});
guestReview.context.confirm=()=>assert.fail('Guests should never receive a reporting prompt');
guestReview.from('chaptersFrame','care-with-a-compass','chapter-submit-request',{payload:{chapter:3}});
assert.deepEqual(JSON.parse(guestReview.data.get(learner)).reports,[]);
const guestDone=boot('',{...otherWork,[learner]:guestProfile});
assert.doesNotMatch(guestDone.html(),/print-completion-certificate/);
assert.match(guestDone.html(),/data-action="create-account"/);
console.log('PASS • Guest reminders, recorded choice, return code, upgrading mid-scenario, switching and report privacy.');

// Look up a source from each lesson and on a direct visit.
assert.match(menu,/data-page="references"[^>]*>.*?References/s);
const directory=boot('?page=references');
const index=directory.context.CWC_REFERENCES;
assert(index.length>100&&index.every(s=>s.label&&s.url.startsWith('https://')&&(s.chapters.length||s.lab)));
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
findSource('nosebleed','6');assert.match(results(),/No matching sources/);
findSource('nosebleed','lab');assert.match(results(),/Leadership Lab/);
const labDirectory=boot('?chapter=6');
labDirectory.from('chaptersFrame','care-with-a-compass','open-lab');
assert.match(labDirectory.html(),/id="consequenceLabFrame"/);
labDirectory.click('nav','references');
assert.match(labDirectory.html(),/<option value="lab" selected>Leadership Lab/);
assert(labDirectory.html().includes('id="ref-count">'+index.filter(r=>r.lab).length+' sources'));
directory.click('clear-sources');
assert(refInput.focused&&refSelect.value===''&&refInput.value==='');
assert.equal((results().match(/<li>/g)||[]).length,20);
directory.click('more-sources');
assert.equal((results().match(/<li>/g)||[]).length,40);
console.log('PASS • References opens from all 12 chapters and supports direct access, filters, search, clear, paging and Back.');


const drawer=boot('');
const initialMarkup=drawer.html(),initialURL=drawer.location.search;
drawer.click('toggle-chapters');
assert.equal(drawer.node('chapter-list').hidden,false);
assert.equal(drawer.node('chapter-toggle')['aria-expanded'],'true');
assert.equal(drawer.html(),initialMarkup);assert.equal(drawer.location.search,initialURL);
for(const [,n,title] of jumps){
 assert(dashboard.html().includes('<strong>'+title+'</strong>'));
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
assert.deepEqual([...dashboard.html().matchAll(/class="utility-button[^"]*" data-action="([^"]+)"/g)].map(m=>m[1]),['home','start-over','switch-learner']);
dashboard.click('start-training');
atChapter(dashboard,1);
dashboard.click('all-chapters');
assert.equal(dashboard.location.hash,'#chapters');
assert(dashboard.node('chapters').scrolled&&dashboard.node('chapters').focused);
for(const n of [12,3,8,5,10,1,11,2,9,4,7,6]){
 chapterButtons(dashboard);
 dashboard.click('chapter',null,String(n));
 atChapter(dashboard,n);
 assert.equal(new URLSearchParams(dashboard.location.search).get('chapter'),String(n));
 atChapter(boot('?chapter='+n),n);
 dashboard.click('all-chapters');
}
assert.equal(dashboard.context.CWC_LEARNER.ready(),true);
assert.equal(JSON.parse(dashboard.data.get(learner)).name,profile.name);
assert(!dashboard.data.has(chapters)&&!dashboard.data.has(workshops)&&!dashboard.data.has(lab));
assert.match(dashboard.html(),/0 of 12 complete/);
dashboard.click('go-assessment');
assert.match(dashboard.html(),/data-screen="assessment"/);
dashboard.click('nav','staff');
assert.match(dashboard.html(),/budget/);
// Instructor reporting is separate from sign-in. The tests use no endpoint,
// so even approved reports remain in the learner-specific local queue.
const request={payload:{chapter:3}};
const lessonRecord={[chapters]:{chapter:3,done:[3]}};
const localOnly=boot('?chapter=3',lessonRecord);
assert.equal(localOnly.context.CWC_LEARNER.ready(),true);
localOnly.context.confirm=()=>false;
localOnly.from('chaptersFrame','care-with-a-compass','chapter-submit-request',request);
atChapter(localOnly,3);
assert.deepEqual(JSON.parse(localOnly.data.get(learner)).reports,[]);
assert.equal(JSON.parse(localOnly.data.get(learner)).consent,false);
assert.equal(localOnly.messages.at(-1).status,'ready');
localOnly.context.confirm=()=>true;
localOnly.from('chaptersFrame','care-with-a-compass','chapter-submit-request',request);
assert.equal(localOnly.context.CWC_LEARNER.profile().consent,false);
assert.equal(localOnly.context.CWC_LEARNER.assessmentSubmitted({}),false);
assert.equal(localOnly.context.CWC_LEARNER.facilitatorReviewed({}),false);
assert.deepEqual(JSON.parse(localOnly.data.get(learner)).reports.map(r=>r.kind),['chapter']);
const opted=boot('?chapter=3',{...lessonRecord,[learner]:{...profile,consent:true}});
opted.context.confirm=()=>assert.fail('The learner already opted in to reporting');
opted.from('chaptersFrame','care-with-a-compass','chapter-submit-request',request,'https://other.test');
opted.from('workshopFrame','care-with-a-compass','chapter-submit-request',request);
assert.deepEqual(JSON.parse(opted.data.get(learner)).reports,[]);
opted.from('chaptersFrame','care-with-a-compass','chapter-submit-request',request);
atChapter(opted,3);
assert.deepEqual(JSON.parse(opted.data.get(learner)).reports.map(r=>r.key),['chapter-3-detailed-v1']);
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
assert.match(nav.html(),/data-screen="assessment"/);
nav.pop('?chapter=12');
atChapter(nav,12);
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
// Start Over is the sole destructive control. Switch Learner signs out
// immediately and leaves every record intact, even if work is pending.
const beforeReset=new Map(returning.data);
returning.context.confirm=()=>false;
returning.click('start-over');
assert.deepEqual(returning.data,beforeReset);
returning.context.confirm=()=>true;
returning.click('start-over');
assert(!returning.data.has(chapters)&&returning.data.has(learner)&&!returning.data.has(workshops));
assert.equal(JSON.parse(returning.data.get(learner)).name,profile.name);
assert.deepEqual(returning.switches,[]);
const switchPage=boot('?chapter=7',{
 [learner]:{...profile,reports:[{kind:'assessment',status:'pending'}]},
 [course]:{evidenceReviewed:true,assessment:{transfer:'Incomplete plan'}},
 [chapters]:finishedLessons,[workshops]:legacy,[lab]:finishedLab,
 'cwc-budget-planner-v1':{touched:true}
});
assert(Number.isFinite(Date.parse(JSON.parse(switchPage.data.get(course)).opened[7])));
const log=boot('',{[course]:JSON.parse(switchPage.data.get(course)),[chapters]:{done:[1]}});
assert.match(log.html(),/My progress log/);
assert.match(log.html(),/1\. Staff culture and supervision<\/th><td>Complete/);
assert.match(log.html(),/7\. Natural disasters<\/th><td>Opened<\/td><td><time datetime=/);
assert.match(log.html(),/12\. Lice and other pests<\/th><td>Not started/);
assert.match(log.html(),/1 of 12 complete/);
const beforeSwitch=new Map(switchPage.data);
switchPage.context.confirm=()=>assert.fail('Switching learners should not prompt for a reset');
switchPage.click('switch-learner');
assert.deepEqual(switchPage.switches,['switch-learner']);
assert.deepEqual(switchPage.data,beforeSwitch);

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
console.log('All 12 chapter buttons, legacy links, resume, browser history, handoffs, progress, certificate, learner switching and Start Over passed.');

// A returning learner can read the introduction without losing a branch or
// changing the shuffled answer order. Exercise the actual inline Lab script.
const labHtml=fs.readFileSync(path.join(__dirname,'../consequence-lab.html'),'utf8');
const labScript=new vm.Script(labHtml.match(/<script>\s*([\s\S]+?)<\/script>/)[1]);
const local=new Map();
function openLab(access={active:()=>true,key:k=>k},embedded=true){
 const nodes={},io=[];
 const node=id=>nodes[id]??={innerHTML:'',textContent:'',value:'',dataset:{},focus(){},classList:{add(){}}};
 node('init').elements={namedItem:node};
 node('type').value='preschool';
 node('children').value='18';
 node('staff').value='2';
 node('infants').value='0';
 const ctx=vm.createContext({
  CWC_ACCESS:access,
  document:{getElementById:node,addEventListener(){},body:node('body')},
  addEventListener(){},parent:{postMessage(){}},confirm:()=>false,
  localStorage:{getItem(k){io.push(k);return local.get(k)||null},
   setItem(k,v){io.push(k);local.set(k,v)},removeItem(k){io.push(k);local.delete(k)}},
  crypto:{getRandomValues:a=>a.fill(1975)},location:{origin:'https://example.test',search:embedded?'?embedded=1':''},
  MutationObserver:class{observe(){}},requestAnimationFrame(){},URLSearchParams
 });
 ctx.window=ctx;
 if(!embedded)ctx.parent=ctx;
 if(!access)delete ctx.CWC_ACCESS;
 labScript.runInContext(ctx);
 return {ctx,node,io,html:()=>node('app').innerHTML};
}
const first=openLab();
assert.match(first.html(),/Who stays with the children/);
assert.doesNotMatch(first.html(),/Resume case/);
first.ctx.startFromForm();
assert.match(first.html(),/Decision 1 of 6/);
const original=local.get(lab);
// Even with a saved case on the device, a closed or unavailable session
// must never display or read it, including when the Lab is opened directly.
for(const access of [null,{active:()=>false,key:k=>k}])for(const embedded of [true,false]){
 const locked=openLab(access,embedded);
 assert.equal(locked.html(),'');
 assert.deepEqual(locked.io,[]);
}
assert.equal(local.get(lab),original);
const otherLab=openLab({active:()=>true,key:k=>'other/'+k});
assert.doesNotMatch(otherLab.html(),/Resume case/);
assert(otherLab.io.length>0&&otherLab.io.every(k=>k==='other/'+lab));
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

// Check the critical safety rule against a 90-point result and an actual
// rendered branch. The joint-report reminder belongs to the escort path.
assert.match(guest.html(),/Missing any critical safety step in Part B/);
const exam=guest.context.CWC_V92_DATA.assessment;
function examResult(second,third){
 const diagnostic=Object.fromEntries(exam.diag.map(({id,skill,cause})=>[id,{skill,cause}]));
 const picks=exam.stages.map(s=>s.options.find(o=>o.quality===2).id);
 picks[1]=second;picks[2]=third;
 const capstone=Object.fromEntries(exam.stages.map((s,i)=>[s.title,picks[i]]));
 return boot('?page=assessment',{[course]:{introSeen:{assessment:true},assessment:{
  diagnostic,capstone,submitted:true,transfer:'Practice plan',facilitatorScore:10}}}).html();
}
const safeResult=examResult('plan','report');
assert.match(safeResult,/100\/100/);
assert.match(safeResult,/met all three criteria/);
const missedStep=examResult('plan','prove');
assert.match(missedStep,/90\/100/);
assert.match(missedStep,/Review the missed criteria/);
const escortResult=examResult('solo','report');
assert.match(escortResult,/failed to report, you must report it yourself/);
assert.match(escortResult,/101226/);
assert.doesNotMatch(escortResult,/Food allergy guidelines/);
console.log('PASS • Assessment feedback, reporting sources, full marks and a critical miss at 90 points.');


// Each first decision must lead to a concrete coverage problem.
for(const choice of exam.stages[0].options){
 const page=boot('?page=assessment',{[course]:{introSeen:{assessment:true},assessment:{
  capstone:{[exam.stages[0].title]:choice.id}
 }}}).html();
 assert.match(page,/DECISION 2 OF 5/);
 assert.match(page,/only qualified (?:teacher|person) available/);
 assert.doesNotMatch(page,/may fall below|may leave insufficient coverage/);
}
for(const [values,phrase] of [
 [{students:0},'No children entered.'],
 [{students:1},'1 child · 1 staff member available.'],
 [{students:0,infantFull:1},'1 child · 1 staff member available.'],
 [{students:2,staffCount:1},'2 children · 2 staff members available.']
]){
 const page=boot('?page=staff',{'cwc-budget-planner-v1':{touched:true,staffManual:true,values}}).context.CWC_BUDGET.view();
 assert(page.includes(phrase),phrase);
 assert.doesNotMatch(page,/\b1 children ·/);
}
console.log('PASS • Three medical handoffs and four tuition planner enrollment examples.');
