(function DirectorDeskApp(){
/* North star, ROT13: Evpuneq Ynjerapr Fgrayhaq · left here for anyone who looks closely. */
"use strict";
const access=window.CWC_ACCESS;
if(!access)return;
// Home and the reference directory are public. Delay every learner read,
// progress write and activity frame until the visitor makes a choice.
const visitor=!access.active(),guest=!visitor&&!!access.isGuest?.();
if(!visitor&&!window.CWC_LEARNER?.ready())return;
const scoped=base=>visitor?null:access.key(base);
const D=window.CWC_V92_DATA;
if(D)D.version="11.6.0";
const L=window.CWC_V94_LESSONS||{modules:{},glossary:{}};
const R=window.CWC_V96_REFERENCES||{sources:{},stages:{},lab:{}};
if(!D){document.body.innerHTML="<p>The scenario data could not be loaded.</p>";return;}
const KEY=scoped("cwc-v92-directors-day-state");
const LAB_STORAGE=scoped("cwc-consequence-lab-v10.9.1"); // Compatible six-decision sessions survive the content revision.
const CHAPTER_STORAGE=scoped("care-with-a-compass-supervisor-v72-72q");
let facilitatorDemoUnlocked=false; // Display-only reviewer workflow. This is not identity verification.
const pages=["overview","references","chapters","cases","evidence","assessment","facilitator","staff"];
const navLabels={references:"References",overview:"Course home",chapters:"Chapters",cases:"Leadership Lab",staff:"Tuition planner",evidence:"Evidence journal",assessment:"Final assessment",facilitator:"Facilitator review"};
function initial(){return {page:"overview",caseId:"pickup",variants:{pickup:"afternoon",hospital:"midday",staff:"open"},caseWork:{},evidence:{},evidenceReviewed:false,staffing:{plan:"minimum",disruption:"none",wage:23,attendance:1,qualifiedTeachers:1,window:"during",staffWeeklyHours:40,activeTab:"coverage"},simulationMode:"random",completedSimulations:{guided:false,random:false},assessment:{diagnostic:{},capstone:{},transfer:"",name:"",submitted:false,facilitatorScore:null,facilitatorNote:"",reviewer:""},menu:false,introSeen:{},sequence:{staffCompleted:false,staffTouched:false},orderSeed:Math.floor(Math.random()*2147483647)};}
function restore(){if(visitor)return initial();try{const raw=JSON.parse(localStorage.getItem(KEY)||"null");if(!raw||typeof raw!=="object")return initial();const z=initial();return {...z,...raw,variants:{...z.variants,...raw.variants},caseWork:raw.caseWork||{},completedSimulations:{...z.completedSimulations,...raw.completedSimulations},orderSeed:Number.isFinite(raw.orderSeed)?raw.orderSeed:z.orderSeed,introSeen:raw.introSeen||{},sequence:{...z.sequence,...raw.sequence},evidence:raw.evidence||{},staffing:{...z.staffing,...raw.staffing,...(!raw.sequence?.staffTouched?{attendance:1,disruption:"none"}:{})},assessment:{...z.assessment,...raw.assessment,diagnostic:raw.assessment?.diagnostic||{},capstone:raw.assessment?.capstone||{}}};}catch(e){return initial();}}
let state=restore();
// Launch on the dashboard. Explicit page, case and lesson links still take priority.
state.page="overview";
const $=sel=>document.querySelector(sel);
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function save(){if(visitor||!access.active())return;try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){const n=$("#storageNote");if(n)n.textContent="Local progress could not be saved on this device.";}}
function termHtml(raw){
 const source=esc(raw);
 const words=Object.keys(L.glossary||{}).sort((a,b)=>b.length-a.length);
 if(!words.length)return source;
 const pattern=String.raw`\b(${words.join("|")})\b`;
 const re=new RegExp(pattern,"gi");
 return source.replace(re,(matched)=>{
   const key=words.find(w=>w.toLowerCase()===matched.toLowerCase());
   const info=L.glossary[key]||"";
   return '<span class="term-wrap"><button type="button" class="term-button" data-action="term" aria-expanded="false" aria-label="'+esc(matched)+', show definition" title="'+esc(info)+'">'+esc(matched)+'<span aria-hidden="true"> ⓘ</span></button><span class="term-definition" role="note">'+esc(info)+'</span></span>';
 });
}
function moduleKey(){if(state.page==="cases")return "case:"+state.caseId;return state.page;}
function continueJourney(){
 if(state.page==="cases")return allCasesDone()?openChapter(7):go('cases');
 if(state.page==="evidence"&&state.evidenceReviewed)return openChapter(3);
 if(state.page==="assessment")return go("facilitator");
 return allChapters();
}
function journeyButton(){
 if(state.page==="evidence")return hButton("journey-next","Continue to Chapter 3 →","primary");
 if(state.page==="cases")return hButton("journey-next","Continue to Chapter 7 →","primary");
 return "";
}

function introductoryLesson(key){
 const info=L.modules?.[key];
 if(!info)return "<div class='note'>The lesson for this activity is unavailable.</div>";
 return '<section class="panel module-lesson" aria-label="Course introduction"><span class="eyebrow">'+esc(({evidence:"Evidence journal",assessment:"Final assessment",facilitator:"For instructors"})[key]||info.kicker)+'</span><h2>'+esc(({evidence:"What counts as evidence?",assessment:"How the final assessment works",facilitator:"How to review a learner’s plan"})[key]||info.title)+'</h2><div class="lesson-text">'+info.paragraphs.map(p=>'<p>'+termHtml(p)+'</p>').join("")+'</div><div class="learning-check"><h3>What you will practice</h3><ul>'+info.focus.map(p=>'<li>'+termHtml(p)+'</li>').join("")+'</ul></div><div class="lesson-question"><strong>Before you decide</strong><p>'+termHtml(info.question)+'</p></div><p class="tiny muted">Select an underlined term for its definition.</p>'+sourceHtml(key,undefined,true)+'<div class="actions">'+hButton("complete-lesson","Continue to "+(key.startsWith("case:")?"the case":key==="staff"?"the staffing lab":key==="evidence"?"the evidence journal":key==="facilitator"?"facilitator review":"the assessment")+" →","primary")+'</div></section>';
}

function realCaseAfterword(c){
 const info=L.modules?.["case:"+c.id]?.afterword;
 if(!info)return "";
 return '<section class="afterword" aria-label="Origin of this training scenario"><div class="afterword-kicker">AFTER THE SCENARIO · THE REAL-WORLD FOUNDATION</div><h3>'+esc(info.label)+'</h3><div class="afterword-paragraphs">'+(info.paragraphs||[info.text]).map(p=>"<p>"+termHtml(p)+"</p>").join("")+'</div>'+(info.question?'<div class="afterword-question"><strong>Now that you know what happened</strong><p>'+termHtml(info.question)+'</p></div>':'')+'<p class="tiny muted">Names and identifying locations have been withheld; fictional branches are identified above and are not findings about actual people.</p></section>';
}

function hideDefinitions(){
 document.querySelectorAll(".term-button[aria-expanded='true']").forEach(btn=>{
  btn.setAttribute("aria-expanded","false");
  // Visibility is managed by hover/focus CSS and aria-expanded.
 });
}
function sourceHtml(topic,stageIndex,collapsed=false){
 const keys=Number.isInteger(stageIndex)?(R.stages?.[topic]?.[stageIndex]||[]):(R.lab?.[topic]||[]);
 if(!keys.length)return "";
 const links=keys.map(key=>{
  const r=R.sources?.[key];if(!r)return "";
  return '<li><a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+esc(r.label)+'</a><span class="source-kind">'+esc(r.kind)+'</span><p>'+esc(r.note)+'</p></li>';
 }).filter(Boolean).join("");
 return '<details class="scenario-sources"'+(collapsed?'':' open')+'><summary>'+(collapsed?'References for this lesson':'Why this decision? Laws, standards, and sources')+'</summary><ul>'+links+'</ul><p class="tiny muted">Sources explain the governing requirements or professional rationale. A recommended practice is not automatically a legal mandate; check current rules for the program’s license type.</p></details>';
}
function inlineTerms(raw){
 const source=esc(raw);
 const words=Object.keys(L.glossary||{}).sort((a,b)=>b.length-a.length);
 if(!words.length)return source;
 const re=new RegExp("\\b("+words.join("|")+")\\b","gi");
 return source.replace(re,(matched)=>{
   const key=words.find(w=>w.toLowerCase()===matched.toLowerCase());
   const definition=L.glossary[key]||"";
   return '<span class="hover-term" title="'+esc(definition)+'" aria-label="'+esc(matched)+': '+esc(definition)+'">'+esc(matched)+'<span class="hover-definition" role="note">'+esc(definition)+'</span></span>';
 });
}
function orderedOptions(options,key){
 let hash=(state.orderSeed||1)>>>0;
 for(const c of String(key))hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;
 const arr=options.slice();
 for(let i=arr.length-1;i>0;i--){hash=(Math.imul(hash,1664525)+1013904223)>>>0;const j=hash%(i+1);[arr[i],arr[j]]=[arr[j],arr[i]];}
 return arr;
}
function getCase(id){return D.cases.find(c=>c.id===id)||D.cases[0];}
function work(id){return state.caseWork[id]||(state.caseWork[id]={step:0,chosen:[]});}
function optionFor(stage,id){return stage.options.find(o=>o.id===id);}
function doneCount(){return allCasesDone()?3:0;}
function courseProgress(){if(visitor)return {done:0,capstone:false};try{const raw=localStorage.getItem(CHAPTER_STORAGE)||sessionStorage.getItem(CHAPTER_STORAGE);if(!raw)return {done:0,capstone:false};const s=JSON.parse(raw);return {done:Array.isArray(s.done)?new Set(s.done.filter(n=>Number.isInteger(n)&&n>=1&&n<=6)).size:0,capstone:!!s.capstone?.completed};}catch(e){return {done:0,capstone:false};}}
function courseReady(){const p=courseProgress();return p.capstone&&p.done===6;}
function completedLabFromStorage(){
 if(visitor)return false;
 try{const lab=JSON.parse(localStorage.getItem(LAB_STORAGE)||'null');return !!(lab&&lab.index===3&&lab.case===null&&Array.isArray(lab.reports)&&lab.reports.length===3&&lab.reports.every(r=>!r.failed&&Array.isArray(r.log)&&r.log.length===6));}
 catch(_){return false;}
}
function allCasesDone(){
 // Replaying a completed lab should preserve course credit for this learner.
 if(!state.completedSimulations.random&&completedLabFromStorage()){state.completedSimulations.random=true;save();}
 return !!(state.completedSimulations.guided||state.completedSimulations.random);
}
function canOpen(page){return pages.includes(page)}
function canOpenCase(id){
 return D.cases.some(c=>c.id===id);
}
function hButton(action,label,kind="secondary",extra=""){return `<button type="button" data-action="${esc(action)}" class="btn ${kind}" ${extra}>${label}</button>`;}
function label(title,body){return `<div class="kicker">${esc(title)}</div>${body}`;}
function iconCard(value,name,small=""){return `<div class="metric"><strong>${esc(value)}</strong><span>${esc(name)}</span>${small?`<small>${esc(small)}</small>`:""}</div>`;}
const glyph=window.CompassIcons.svg;
// A single table of contents for both lesson engines. Keep old topic links working.
const FIELD_STORAGE=scoped('cwc-workshops-11');
const units=[
 ['users','Staff culture and supervision','Coach a teacher and resolve a conflict.'],
 ['journal','Reporting concerns and supporting families','Handle allegations and document what you know.'],
 ['school','Licensing, staffing and daily operations','Plan staffing and check ratios.'],
 ['shield','Medical emergencies and family communication','Coordinate care and keep parents informed.'],
 ['lab','Leading your team','Support staff and improve daily routines.'],
 ['family','Fairness, bias and belonging','Recognize bias and lead an inclusive team.'],
 ['disaster','Natural disasters','Prepare each shift for earthquakes, wildfire and outages.',['quake','fire','power']],
 ['safety','Pickup and transport','Set release rules and verify trip plans.',['pickup','alert','ride']],
 ['health','Health and nutrition','Oversee meals, medication and illness response.',['meal','med','sick']],
 ['infants','Infant and child protection','Plan sleep checks, staff relief and reporting.',['sleep','cry','tell']],
 ['premises','Safe spaces','Prevent hazards in the yard, parking lot and classroom.',['water','lot','spill']],
 ['pests','Lice and other pests','Prevent and respond to lice, bed bugs and rodents.',['lice','bugs','rodent']]
];
function readLocal(key){
 if(visitor||!key)return {};
 try{const o=JSON.parse(localStorage.getItem(key)||sessionStorage.getItem(key)||'{}');return o&&typeof o==='object'?o:{}}catch{return {}}
}
const validChapter=n=>Number.isInteger(n)&&n>=1&&n<=units.length;
const fieldForCase=id=>units.findIndex(u=>u[3]?.includes(id))+1;
const fieldForKey=key=>units.findIndex(u=>u[3]&&u[0]===key)+1;
function statusList(){
 const c=readLocal(CHAPTER_STORAGE), f=readLocal(FIELD_STORAGE), lab=allCasesDone();
 const finished=Array.isArray(c.done)?c.done:[];
 const wrap=!!c.capstone?.completed;
 const rows=units.map(([key,title,description,ids],index)=>{
  const n=index+1;
  let done,started,activity='',detail='';
  if(!ids){
   done=finished.includes(n);
   started=!!(c.chapter===n&&c.phase&&c.phase!=='welcome'||c.history?.[n]?.length||c.practiceDrafts?.[n]||c.lab?.[n]||c.reflection?.[n]);
   if(n===2&&done&&!state.evidenceReviewed){done=false;started=true;activity='evidence';detail='Evidence journal'}
   if(n===6&&done&&(!wrap||!lab)){
    done=false;started=true;
    if(!wrap){activity='wrap';detail=courseProgress().done===6?'Chapter wrap-up':'Wrap-up after Chapters 1–5'}
    else{activity='cases';detail='Leadership Lab'}
   }
  }else{
   const count=ids.filter(id=>f.past?.[id]?.done).length;
   done=count===ids.length;
   const active=ids.some(id=>f.runs?.[id]&&f.runs[id].mode!=='end'||f.run?.id===id&&f.run.mode!=='end');
   started=!!(active||count||f.stages?.[key]||f.lastCase?.[key]||ids.includes(f.run?.id));
   if(started&&!done)detail=count||active||f.stages?.[key]==='scenarios'?count+' of 3 scenarios':'Lesson';
  }
  return {n,key,title,description,done,started,activity,detail};
 });
 return rows;
}
function homeStatus(){
 const rows=statusList(), ch=readLocal(CHAPTER_STORAGE), f=readLocal(FIELD_STORAGE);
 const count=rows.filter(row=>row.done).length;
 let last=Number(state.lastChapter);
 if(!validChapter(last))last=fieldForKey(f.lastKey)||fieldForCase(f.run?.id)||ch.chapter;
 let next=rows.find(r=>r.n===last&&!r.done&&r.started&&!(r.activity==='wrap'&&courseProgress().done<6));
 if(!next)next=rows.find(row=>!row.done);
 const finished=!next&&state.assessment.submitted;
 const button=next?(next.started?'Resume':'Start')+' Chapter '+next.n:finished?'View my results':'Go to final assessment';
 return {rows,next,count,finished,button};
}
function overallProgress(){
 const chapters=statusList().filter(r=>r.done).length;
 return {percent:Math.round(chapters*100/units.length),chapters};
}
function activeNumber(){
 return state.page==='evidence'?2:state.page==='cases'?6:state.page==='chapters'?chapterNumber:0;
}
function screenTitle(){
 const number=activeNumber();
 return number?'Chapter '+number:navLabels[state.page];
}
// Navigation state is separate from the learner's progress. Toggling the
// chapter list leaves the current iframe and its in-progress work mounted.
let chapterListOpen=false;
function sidebarChapters(){
 const current=activeNumber();
 const items=units.map(([,title],i)=>{
  const n=i+1;
  return `<li><button type="button" class="chapter-jump" data-action="jump-chapter" data-unit="${n}"
   aria-label="Chapter ${n}, ${esc(title)}"${current===n?' aria-current="page"':''}>
   <span aria-hidden="true">${String(n).padStart(2,'0')}</span><span>${esc(title)}</span></button></li>`;
 }).join('');
 return `<button type="button" id="chapter-toggle" class="navbtn${current?' active':''}" data-action="toggle-chapters"
  aria-expanded="${chapterListOpen}" aria-controls="chapter-list">${glyph('book',19)}<span>All chapters</span>${glyph('chevron',16)}</button>
  <ol id="chapter-list" aria-labelledby="chapter-toggle"${chapterListOpen?'':' hidden'}>${items}</ol>`;
}
function revealCurrentChapter(){
 const list=$('#chapter-list'),current=list?.querySelector('[aria-current="page"]');
 if(!list?.clientHeight||!current)return;
 const top=current.offsetTop,bottom=top+current.offsetHeight;
 if(top<list.scrollTop||bottom>list.scrollTop+list.clientHeight){
  list.scrollTop=Math.max(0,top-(list.clientHeight-current.offsetHeight)/2);
 }
}
function setChapterList(open){
 const control=$('#chapter-toggle'),list=$('#chapter-list');
 if(!control||!list)return;
 chapterListOpen=open;
 control.setAttribute('aria-expanded',String(open));
 list.hidden=!open;
 if(open)revealCurrentChapter();
}
// Opening the directory from a lesson starts with that chapter's sources.
// These filters are view state only. They never update a learner's record.
const sources=window.CWC_REFERENCES||[];
let referenceChapter='',referenceLimit=20;
function refText(text){
 return text.toLowerCase().replace(/\bbed\s*bugs?\b/g,'bed bug').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9.]+/g,' ').trim();
}
const sourceText=sources.map(r=>refText([r.label,r.keywords,r.url.split('/')[2]].join(' ')));
function referenceMatches(query){
 const words=refText(query).split(/\s+/);
 const matches=sources.filter((r,i)=>(referenceChapter===''||(referenceChapter==='lab'?r.lab:r.chapters.includes(Number(referenceChapter))))&&words.every(word=>sourceText[i].includes(word)));
 // Direct title matches come before sources that support a related scenario.
 const direct=r=>words.every(word=>refText(r.label).includes(word));
 return query?matches.sort((a,b)=>Number(direct(b))-Number(direct(a))):matches;
}
function sourceCount(count){
 return count===1?'1 source':count+' sources';
}
function referenceRows(matches){
 if(!matches.length)return '<p class="ref-empty">No matching sources. Try a shorter search or choose all chapters.</p>';
 const rows=matches.slice(0,referenceLimit).map(r=>{
  const chapters=r.chapters.filter(n=>n>0);
  const scope=chapters.length===units.length?'All chapters':chapters.length?(chapters.length===1?'Chapter ':'Chapters ')+chapters.join(', '):'';
  const locations=[scope,r.lab?'Leadership Lab':''].filter(Boolean).join(' · ')||'Course resources';
  const host=r.url.split('/')[2].replace(/^www\./,'');
  return `<li><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.label)}${glyph('external',15)}</a>
   <div>${esc(host)} <span aria-hidden="true">·</span> ${locations}</div></li>`;
 }).join('');
 return `<ul class="ref-list">${rows}</ul>`+(matches.length>referenceLimit?
  `<button type="button" data-action="more-sources" class="btn ref-more">Show ${Math.min(matches.length-referenceLimit,20)} more sources</button>`:'');
}
function referencesView(){
 const matches=referenceMatches('');
 const option=(n,name)=>`<option value="${n}"${referenceChapter===String(n)?' selected':''}>${esc(name)}</option>`;
 return `<section class="ref-directory" aria-labelledby="ref-title">
  <div class="section-top"><div><h2 id="ref-title">Find a source</h2>
   <p>Look up a law, agency guideline or course reading. Each link opens in a new tab.</p></div></div>
  <div class="panel ref-panel">
   <div class="ref-filters">
    <label>Search references<input id="ref-search" type="search" placeholder="Try bed bugs, CDSS or 101229" aria-controls="ref-results"></label>
    <label>Chapter or activity<select id="ref-chapter" aria-controls="ref-results">
     ${option('','All chapters and resources')}${units.map(([,title],i)=>option(i+1,(i+1)+' · '+title)).join('')}${option('lab','Leadership Lab')}${option(0,'Other course resources')}
    </select></label>
   </div>
   <div class="ref-meta"><strong role="status" id="ref-count">${sourceCount(matches.length)}</strong>
    <button type="button" data-action="clear-sources">Clear filters</button></div>
   <div id="ref-results">${referenceRows(matches)}</div>
  </div>
 </section>`;
}
function filterReferences(more=false){
 const search=$('#ref-search'),chapter=$('#ref-chapter');
 referenceChapter=chapter.value;
 const previous=referenceLimit;
 referenceLimit=more?previous+20:20;
 const matches=referenceMatches(search.value);
 $('#ref-count').textContent=sourceCount(matches.length);
 const results=$('#ref-results');
 results.innerHTML=referenceRows(matches);
 if(more)results.querySelector('li:nth-child('+(previous+1)+') a')?.focus();
}
document.addEventListener('input',e=>{if(e.target.id==='ref-search')filterReferences()});
document.addEventListener('change',e=>{if(e.target.id==='ref-chapter')filterReferences()});

function nav(){
 function entry(p,ic,label){
  const selected=state.page===p;
  return `<button type="button" data-action="nav" data-page="${p}" class="navbtn${selected?' active':''}" ${selected?'aria-current="page"':''}>${glyph(ic,19)}<span>${label}</span></button>`;
 }
 return entry('overview','home','Home')+sidebarChapters()+
  entry('assessment','assessment','Final assessment')+entry('references','references','References')+'<div class="nav-group">Tools</div>'+
  entry('staff','calculator','Tuition planner')+entry('facilitator','users','Facilitator review');
}
function chapterCard(row,next){
 const {n,key,title,description,done,started,detail}=row;
 const status=done?'Complete':detail|| (started?'In progress':next?'Up next':'');
 return `<li><button type="button" class="chapter-card${done?' complete':''}" data-action="chapter" data-chapter="${n}" ${next?'aria-current="step"':''}>
  <span class="topic-icon topic-${key}">${glyph(key,24)}</span>
  <span class="chapter-copy"><span class="chapter-id">Chapter ${n}${status?`<span> · ${status}</span>`:''}</span>
   <strong>${title}</strong><span class="chapter-teaser">${description}</span></span>
  ${glyph(done?'check':'chevron',17)}</button></li>`;
}
// The dashboard reads actual completion from each lesson engine. Visiting
// a page records an opening time only. It can never award credit.
function learnerLog(h){
 const learner=window.CWC_LEARNER.profile();
 const date=raw=>raw&&Number.isFinite(Date.parse(raw))?
  '<time datetime="'+esc(raw)+'">'+esc(new Date(raw).toLocaleString(undefined,{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'}))+'</time>':'';
 const row=(label,entry,status)=>`<tr><th scope="row">${esc(label)}</th><td>${esc(status)}</td><td>${date(entry)||'No date recorded'}</td></tr>`;
 const chapters=h.rows.map(r=>{
  const opened=state.opened?.[r.n];
  const status=r.done?'Complete':r.detail||(r.started?'In progress':opened?'Opened':'Not started');
  return row(r.n+'. '+r.title,opened,status);
 }).join('');
 const decision=learner.entryDecision;
 const choice=d=>d?`“${esc(d.choice)}”${validChapter(d.chapter)?' for Chapter '+d.chapter:''} on ${date(d.at)} (v${esc(d.version)})`:'';
 const a=state.assessment;
 const finalStatus=a.submitted?'Submitted':a.transfer||Object.keys(a.diagnostic||{}).length||Object.keys(a.capstone||{}).length?'In progress':state.opened?.assessment?'Opened':'Not started';
 return `<details class="course-about learner-log"><summary>My progress log</summary>
  <p>${guest?'You’re learning as a <strong>guest</strong>':'Signed in as <strong>'+esc(learner.name)+'</strong>'}. This record stays in this browser. Opening a lesson does not count toward completion.</p>
  ${decision?`<p>First choice · ${choice(decision)}.${learner.lastEntryDecision&&learner.lastEntryDecision.at!==decision.at?'<br>Most recent choice · '+choice(learner.lastEntryDecision)+'.':''}</p>`:''}
  ${guest?'<p>Keep your guest code to return after closing this tab. You can also create an account here and keep everything you’ve completed.</p>':''}
  <table><caption>Course progress</caption><thead><tr><th scope="col">Activity</th><th scope="col">Status</th><th scope="col">Last opened</th></tr></thead>
  <tbody>${chapters}${row('Final assessment',state.opened?.assessment,finalStatus)}</tbody></table>
 </details>`;
}

function overview(){
 const h=homeStatus();
 const certificate=window.CWC_LEARNER?.certificateAction(state,courseReady(),allCasesDone())||'';
 return `<div class="course-home">
 <section class="welcome" aria-labelledby="welcome-title">
  <div class="welcome-art" aria-hidden="true">${glyph('compass',160)}<span class="book-ornament"></span></div>
  <div class="welcome-copy">
   <div class="welcome-kicker">The Director’s Desk</div>
   <h2 id="welcome-title">Care with a Compass</h2>
   <p>${h.finished?'You’ve completed all 12 chapters and the final assessment. Return to any chapter to try a new path.':h.next?.started?'Continue with “'+h.next.title+'” or choose another chapter below.':'You called the ambulance. A teacher went with the child. Who’s watching the children still at your center?'}</p>
   <div class="welcome-actions">
    ${hButton('start-training',h.button+glyph('arrow',18),'primary-light')}
    ${hButton('all-chapters','All chapters '+glyph('list',17),'welcome-link')}
   </div>
  </div>
 </section>
 <section class="path-section" id="chapters" tabindex="-1" aria-labelledby="path-title">
  <div class="home-heading"><h2 id="path-title">Chapters</h2><span class="path-progress">${visitor?'12 chapters':h.count+' of 12 complete'}</span></div>
  <p class="home-caption">${visitor?'Start with any chapter. You can practice as a guest without an account.':'Start anywhere. Read the lesson, then lead your team through scenarios that change with your decisions.'}</p>
  <h3 class="part-title" id="part-one"><span>Part I</span> Leading a child care program</h3>
  <ol class="chapter-grid" aria-labelledby="part-one">${h.rows.slice(0,6).map(r=>chapterCard(r,h.next?.n===r.n)).join('')}</ol>
  <h3 class="part-title" id="part-two"><span>Part II</span> Health, safety and emergencies</h3>
  <ol class="chapter-grid" start="7" aria-labelledby="part-two">${h.rows.slice(6).map(r=>chapterCard(r,h.next?.n===r.n)).join('')}</ol>
  <button type="button" class="chapter-card final-card" data-action="go-assessment"><span class="topic-icon">${glyph('assessment',24)}</span>
    <span class="chapter-copy"><strong>${state.assessment.submitted?'Final assessment results':'Final assessment'}</strong><span class="chapter-teaser">New cases and a 30-day plan. Only this assessment counts toward your 100-point score.</span></span>
    ${glyph('arrow',19)}</button>
  ${certificate?'<div class="actions">'+certificate+'</div>':''}
 </section>
 ${visitor?'':learnerLog(h)}
 <details class="course-about"><summary>About the course and its sources</summary>
 <p>Created by Richard Lawrence Stenlund. Choose any chapter and work at your own pace. The leadership certificate covers Chapters 1–6, including the evidence journal and Leadership Lab, and the final assessment. Chapters 7–12 extend that practice to health and safety. Their results stay on this device. This course does not confer California licensure or state continuing education credit.</p>
 <section class="training-rationale" aria-labelledby="training-rationale-title"><div class="rationale-eyebrow">Why supervisory preparation matters</div><h2 id="training-rationale-title">Experience is not the same as preparation.</h2><p>California's Child Development Permit pathways recognize education and professional experience, and some require administration or adult-supervision coursework. Those qualifications are important, but they do not automatically demonstrate the judgment needed when child safety, staff supervision, family concerns, and licensing obligations collide (California Department of Social Services, n.d.).</p><p>Drawing on Katz's (1974) technical, human, and conceptual leadership skills, and on adult learning through application and reflection (Daffron & Caffarella, 2021; Knowles et al., 2015), <em>Care with a Compass</em> moves beyond knowing what a leader should do. Learners evaluate evidence, make consequential choices, confront unexpected developments, and consider how to transfer those lessons to their own programs.</p><p class="rationale-bottom"><strong>The goal is not simply to find the right answer. It is to make a responsible decision, then know how to lead when the next problem begins.</strong></p></section>
 ${sourceHtml("overview",undefined,true)}</details></div>`;
}
function chaptersView(){
 if(chapterNumber>6){
  return `<iframe id="workshopFrame" class="course-frame" src="workshops.html?v=${D.version}&amp;${esc(fieldRoute)}" title="Chapter ${chapterNumber} · ${esc(units[chapterNumber-1][1])}" loading="eager"></iframe>`;
 }
 return `<div class="chapter-embed-wrap"><iframe id="chaptersFrame" class="chapter-frame" src="chapters.html?embedded=1&amp;v=${D.version}&amp;chapter=${chapterNumber}${resumeChapter?'&amp;resume=1':''}${wrapRequested?'&amp;wrap=1':''}" loading="eager" title="Leadership lesson and chapter review"></iframe></div>`;
}
function caseConditions(c,w){
 const out={safety:"Under review",coverage:"Under review",family:"Under review",evidence:"Not yet reviewed",finance:"Not reviewed"};
 w.chosen.forEach((id,i)=>{const o=optionFor(c.stages[i],id);if(o?.updates)Object.assign(out,o.updates);});
 return out;
}
function caseTrail(c,w){if(!w.chosen.length)return `<p class="muted">The decision trail begins when you choose an action.</p>`;
 return `<ol class="trail">${w.chosen.map((id,i)=>{const s=caseStage(c,i),o=optionFor(s,id);return `<li><span class="trail-dot ${o.critical?"alert":o.quality===2?"good":"caution"}"></span><div><small>Stage ${i+1}: ${esc(s.title)}</small><strong>${esc(o.text)}</strong><p>${esc(o.consequence)}</p>${o.critical?'<span class="flag">Critical safety concern</span>':""}</div></li>`}).join("")}</ol>`;
}
function signalsPanel(c,w){const conditions=caseConditions(c,w);return `<aside class="signals"><h3>Facility condition</h3>${Object.entries(conditions).filter(([k,v])=>!["Not reviewed","Not yet reviewed"].includes(v)).map(([k,v])=>`<div class="signal"><span>${esc(k[0].toUpperCase()+k.slice(1))}</span><strong>${esc(v)}</strong></div>`).join("")}<p class="tiny muted">Conditions describe case facts and consequences, not invented numerical risk scores.</p></aside>`;}
function selectedVariant(c){return c.variants.find(v=>v.id===state.variants[c.id])||c.variants[0];}
function caseStage(c,index){
 const base=c.stages[index],adjustment=selectedVariant(c).overrides?.[index];
 if(!adjustment)return base;
 return {...base,lead:adjustment.lead||base.lead,question:adjustment.question||base.question,
  options:base.options.map(o=>({...o,text:adjustment.optionText?.[o.id]||o.text}))};
}
function casesView(){
 return `<iframe id="consequenceLabFrame" class="course-frame" src="consequence-lab.html?v=${D.version}&amp;intro=1&amp;embedded=1" title="Leadership Lab settings and three cases" loading="eager"></iframe>
 <div class="actions"><a href="consequence-lab.html?v=${D.version}" target="_top">Open the lab full screen</a></div>`;
}
function guidedCasesView(){
 const c=getCase(state.caseId),w=work(c.id),finished=w.step>=c.stages.length,variant=selectedVariant(c);
 if(!state.introSeen["case:"+c.id])return `<div class="section-top"><div><div class="kicker">Supervisor applied case · Lesson first</div><h2>${esc(c.title)}</h2><p>${esc(c.subtitle)}</p></div></div>${introductoryLesson("case:"+c.id)}`;
 const casePosition=D.cases.findIndex(x=>x.id===c.id)+1;
 const variantInput=`<div class="case-select"><label for="variantSelect">Starting conditions</label><select id="variantSelect" data-change="variant-select">${c.variants.map(v=>`<option value="${v.id}" ${v.id===variant.id?"selected":""}>${esc(v.label)}</option>`).join("")}</select></div>`;
 const header=`<div class="section-top"><div><div class="kicker">Applied case ${casePosition} of ${D.cases.length} · Director's Day</div><h2>${esc(c.title)}</h2><p>${esc(c.subtitle)}</p></div><span class="pill neutral">${c.minutes} min · ${c.stages.length} stages</span></div>${!finished&&w.step===0&&!w.chosen.length?`<div class="toolbar">${variantInput}</div>`:""}`;
 if(finished) {
  const full=w.chosen.reduce((n,id,i)=>n+(optionFor(c.stages[i],id).quality===2?1:0),0);
  const critical=w.chosen.filter((id,i)=>optionFor(c.stages[i],id).critical).length;
  const safe=full===c.stages.length&&critical===0;
  return `${header}<div class="layout-main"><div class="panel"><span class="eyebrow">After-action review</span><h3>${safe?"You acted, but the next day still matters.":"Your earlier choices remain part of the case."}</h3><p>You made ${w.chosen.length} connected decisions, ${full} of which represented the strongest modeled response. ${critical?`${critical} choice(s) triggered critical safety concerns that a later good choice cannot erase.`:"No choices triggered a designated critical safety concern."}</p><div class="status-banner ${critical?"bad":"good"}">${critical?"The response needs targeted safety remediation.":"Review the operational changes before declaring the incident resolved."}</div><h4>Your decision trail</h4>${caseTrail(c,w)}<div class="callout"><strong>Transfer question</strong><p>What would you change before the next shift starts? Identify a qualified owner, a resource, and an observable way to verify the correction.</p></div><details class="optional-review"><summary>Optional: review or replay this case</summary><div class="actions">${hButton("reset-case","Replay this case","outline")} ${hButton("export-case","Download decision trail","outline")} ${hButton("review-lesson","Review the lesson","outline")}</div></details></div>${realCaseAfterword(c)}<div class="actions journey-next">${journeyButton()}</div></div>${signalsPanel(c,w)}</div>`;
 }
 const s=caseStage(c,w.step),selectedId=w.chosen[w.step],selected=selectedId?optionFor(s,selectedId):null,prev=w.step?optionFor(caseStage(c,w.step-1),w.chosen[w.step-1]):null;
 const branch=s.branchLead?.[prev?.id]||"";
 const priorCritical=w.chosen.some((id,i)=>optionFor(c.stages[i],id)?.critical);
 const scenarioText=w.step===0?variant.start+" "+s.lead:s.lead;
 const options=orderedOptions(s.options,c.id+":"+w.step).map((o,i)=>`<button type="button" class="answer ${selectedId===o.id?"selected":""}" data-action="case-answer" data-option="${o.id}" ${selected?"disabled":""}><span class="answer-letter">${String.fromCharCode(65+i)}</span><span>${inlineTerms(o.text)}</span></button>`).join("");
 return `${header}<div class="layout-main"><div class="panel"><div class="progress-heading"><span>DECISION ${w.step+1} OF ${c.stages.length}</span><strong>${Math.round((w.step/c.stages.length)*100)}% explored</strong></div><div class="progress-track"><span style="width:${(w.step/c.stages.length)*100}%"></span></div><div class="stage-eyebrow">Your next decision</div><h3>${esc(s.title)}</h3><p class="scenario-lead">${termHtml(scenarioText)}</p>${branch?`<div class="branch-note"><strong>Because of your previous decision:</strong> ${esc(branch)}</div>`:""}${priorCritical?'<p class="safety-warning">An earlier critical safety concern remains in the record, even if later choices are stronger.</p>':""}<h4>${termHtml(s.question)}</h4><div class="answers">${options}</div>${selected?`<div class="feedback ${selected.critical?"unsafe":selected.quality===2?"strong":"partial"}"><strong>${selected.critical?"Critical safety concern":selected.quality===2?"Defensible response":selected.quality===1?"Partly defensible":"Response needs correction"}</strong><p>${termHtml(selected.feedback)}</p><div class="consequence"><span>WHAT HAPPENS NEXT</span><p>${termHtml(selected.consequence)}</p></div>${sourceHtml(c.id,w.step)}</div><div class="actions">${hButton("case-next",w.step===c.stages.length-1?"Open after-action review →":"Continue the incident →","primary")}</div>`:""}</div><div><div class="sticky">${signalsPanel(c,w)}<div class="sidepanel"><h3>Incident timeline</h3>${caseTrail(c,w)}</div></div></div></div>`;
}
function staffView(){
 return '<section class="operations-unified">'+
  '<div class="operations-simple-header"><div class="kicker">Optional budget tool</div><h2>Tuition, expenses &amp; staff availability</h2><p>Explore enrollment, operating costs, director pay, and what happens when a staff member is temporarily unavailable. This optional tool does not affect course completion.</p></div>'+
  (window.CWC_BUDGET?.view()||'<p role="alert">Financial calculator unavailable.</p>')+
  '</section>';
}
const clsOptions=[["","Choose a type"],["observed","Directly observed"],["recorded","Recorded evidence"],["alleged","Reported allegation"],["inference","Inference"],["forecast","Prediction"]];
function evidenceView(){
 let answered=D.evidence.filter(x=>state.evidence[x.id]).length,correct=D.evidence.filter(x=>state.evidence[x.id]===x.answer).length;
 return `<div class="section-top"><div><div class="kicker">Evidence journal</div><h2>What do you know for sure?</h2><p>For each statement, decide how the information reached you. Did you see it yourself, read it in a record or hear it from someone else? Look for conclusions and predictions, too. This Chapter 2 exercise is ungraded.</p></div><span class="pill neutral">${answered} of ${D.evidence.length} classified</span></div><div class="actions lesson-revisit">${hButton("review-lesson","Review the evidence lesson","outline")}</div><div class="panel"><div class="evidence-list">${D.evidence.map((e,i)=>`<div class="evidence-item"><div><small>ITEM ${String(i+1).padStart(2,"0")}</small><p>${termHtml(e.text)}</p></div><div><label for="ev${e.id}">Evidence type</label><select id="ev${e.id}" data-change="evidence" data-id="${e.id}" ${state.evidenceReviewed?"disabled":""}>${clsOptions.map(([v,t])=>`<option value="${v}" ${state.evidence[e.id]===v?"selected":""}>${esc(t)}</option>`).join("")}</select>${state.evidenceReviewed?`<div class="evidence-feedback ${state.evidence[e.id]===e.answer?"good":"bad"}"><strong>${state.evidence[e.id]===e.answer?"That fits the evidence":"Take another look"}</strong><p>${termHtml(e.why)}</p></div>`:""}</div></div>`).join("")}</div><div class="actions">${state.evidenceReviewed?`${journeyButton()}`:hButton("review-evidence","Check my answers →","primary",answered<D.evidence.length?"disabled":"")}</div>${state.evidenceReviewed?`<div class="status-banner ${correct===D.evidence.length?"good":"neutral"}">${correct} of ${D.evidence.length} answers match the information provided. A concern someone reports to you can still give you reasonable suspicion. Follow your reporting duties without waiting for proof.</div>${sourceHtml("evidence")}<details class="optional-review"><summary>Review the statements again</summary>${hButton("reset-evidence","Practice again","outline")}</details>`:""}</div>`;
}
function diagCount(){return D.assessment.diag.filter(d=>state.assessment.diagnostic[d.id]?.skill&&state.assessment.diagnostic[d.id]?.cause).length;}
function assessmentStage(index,answers){
 const base=D.assessment.stages[index];
 if(!base||index===0)return base;
 const previous=D.assessment.stages[index-1];
 const decision=answers?.[previous.title];
 const branch=base.branches?.[decision];
 if(!branch)return base;
 return {...base,lead:branch.lead,options:base.options.map(o=>({...o,
  text:branch.optionText?.[o.id]||o.text,
  feedback:branch.optionFeedback?.[o.id]||o.feedback}))};
}
function assessmentPoints(stage,option){return option.quality===2?stage.points:option.quality===1?Math.round(stage.points/2):0;}
function assessScores(){
 const a=state.assessment;
 let skillCorrect=0,causeCorrect=0;
 D.assessment.diag.forEach(d=>{if(a.diagnostic[d.id]?.skill===d.skill)skillCorrect++;if(a.diagnostic[d.id]?.cause===d.cause)causeCorrect++;});
 const partA=(skillCorrect+causeCorrect)*2;
 let partB=0,critical=0;
 D.assessment.stages.forEach((s,i)=>{const scenario=assessmentStage(i,a.capstone),o=optionFor(scenario,a.capstone[s.title]);if(o){partB+=assessmentPoints(s,o);if(o.critical)critical++;}});
 const manual=a.facilitatorScore===null?null:Number(a.facilitatorScore),total=partA+partB+(manual||0),gates=skillCorrect>=4&&causeCorrect>=4&&critical===0,pass=a.submitted&&manual!==null&&total>=90&&gates;
 return {skillCorrect,causeCorrect,partA,partB,critical,manual,total,gates,pass};
}
function assessmentReady(){const a=state.assessment;return diagCount()===D.assessment.diag.length&&D.assessment.stages.every((s,i)=>!!optionFor(assessmentStage(i,a.capstone),a.capstone[s.title]))&&a.transfer.trim().length>=40;}
function guestReminder(){
 if(!guest)return '';
 return `<div class="entry-reminder"><strong>Still learning as a guest?</strong>
 <p>You can finish the assessment as a guest. Save your code before you leave, or create an account to keep this work under your name.</p>
 <div class="actions">${hButton('guest-code','Save guest code')}${hButton('create-account','Create an account')}</div></div>`;
}
function assessmentView(){
 const a=state.assessment,r=assessScores();
 if(a.submitted)return `<div class="section-top"><div><div class="kicker">Final assessment</div><h2>Your results</h2><p>This practice score shows how you applied the material in these cases. It does not confer a professional credential.</p></div></div><div class="panel"><h3>Assessment breakdown</h3><div class="score-grid">${iconCard(r.partA+"/20","Short cases")}${iconCard(r.partB+"/70","Five-stage case")}${iconCard(r.manual===null?"Pending":r.manual+"/10","30-day plan")}${iconCard(r.manual===null?"Pending":r.total+"/100","Total")}</div><div class="gate-grid"><div><strong>${r.skillCorrect}/5</strong><span>Management skills</span></div><div><strong>${r.causeCorrect}/5</strong><span>Choosing what to change</span></div><div><strong>${r.critical}</strong><span>Critical safety indicators missed</span></div></div><div class="status-banner ${r.manual===null?"neutral":r.pass?"good":"bad"}">${r.manual===null?"Your 30-day plan is ready for facilitator review. Your total is pending.":r.pass?"You met all three criteria in this simulation.":"Review the missed criteria below with your facilitator before trying a new case."}</div><div class="actions">${hButton("go-facilitator","Continue to facilitator review →","primary")}</div></div><div class="panel"><h3>Review your five decisions</h3>${D.assessment.stages.map((s,i)=>{const active=assessmentStage(i,a.capstone),o=optionFor(active,a.capstone[s.title]);const points=assessmentPoints(s,o);return `<div class="audit-row"><div><strong>${esc(s.title)}</strong><p class="tiny muted"><strong>What happened</strong> · ${termHtml(active.lead)}</p><p>${termHtml(o.feedback)}</p>${sourceHtml("assessment",i)}</div><span>${points}/${s.points} ${o.critical?" · Critical safety step missed":""}</span></div>`}).join("")}</div>`;
 const diag=D.assessment.diag.map((d,i)=>`<div class="question-card"><span class="eyebrow">DIAGNOSTIC ${i+1} OF 5</span><p><strong>${esc(d.story)}</strong></p><div class="question-grid"><div><label for="skill${d.id}">Primary management skill</label><select id="skill${d.id}" data-change="diagnostic-skill" data-id="${d.id}"><option value="">Choose</option>${[["technical","Technical"],["human","Human"],["conceptual","Conceptual"]].map(([v,t])=>`<option value="${v}" ${a.diagnostic[d.id]?.skill===v?"selected":""}>${t}</option>`).join("")}</select></div><div><label for="cause${d.id}">What needs to change first?</label><select id="cause${d.id}" data-change="diagnostic-cause" data-id="${d.id}"><option value="">Choose</option>${[["training","Training"],["policy","Policy correction"],["resources","Qualified staffing or other resources"]].map(([v,t])=>`<option value="${v}" ${a.diagnostic[d.id]?.cause===v?"selected":""}>${t}</option>`).join("")}</select></div></div></div>`).join("");
 const stageIndex=D.assessment.stages.findIndex((s,i)=>!optionFor(assessmentStage(i,a.capstone),a.capstone[s.title]));
 const completeStages=stageIndex<0?D.assessment.stages.length:stageIndex;
 const history=D.assessment.stages.slice(0,completeStages).map((s,i)=>{
  const variant=assessmentStage(i,a.capstone),o=optionFor(variant,a.capstone[s.title]);
  return `<div class="capstone-history-item"><div><strong>Stage ${i+1} · ${esc(s.title)}</strong><p>${esc(o?.text||"")}</p></div>${hButton("revise-capstone","Revise this stage","small",`data-stage="${i}"`)}</div>`;
 }).join("");
 const past=completeStages>0?`<details class="capstone-history"><summary>Review or revise earlier decisions (${completeStages})</summary>${history}</details>`:"";
 let cap;
 if(stageIndex>=0){
  const stage=assessmentStage(stageIndex,a.capstone);
  const previous=stageIndex>0?optionFor(assessmentStage(stageIndex-1,a.capstone),a.capstone[D.assessment.stages[stageIndex-1].title]):null;
  const options=orderedOptions(stage.options,"assessment:"+stageIndex+":"+(stageIndex?String(a.capstone[D.assessment.stages[stageIndex-1].title]):"entry")).map((o,j)=>`<label class="radio-line"><input type="radio" name="cap-${stageIndex}" value="${o.id}" data-change="capstone" data-stage="${esc(stage.title)}"><span>${String.fromCharCode(65+j)}. ${inlineTerms(o.text)}</span></label>`).join("");
  cap=`<div class="capstone-sequence" id="capstone-active"><span class="eyebrow">DECISION ${stageIndex+1} OF ${D.assessment.stages.length} · ${stage.points} POINTS</span>${previous?`<div class="capstone-consequence"><strong>What happened next</strong><p>${esc(previous.consequence)}</p></div>`:""}<h4>${esc(stage.title)}</h4><p>${termHtml(stage.lead)}</p><p><strong>Choose your next response. Your decision will change the situation that follows.</strong></p><div class="radio-stack">${options}</div></div>${past}`;
 }else{
  const last=assessmentStage(D.assessment.stages.length-1,a.capstone),o=optionFor(last,a.capstone[last.title]);
  cap=`<div class="capstone-sequence" id="capstone-active"><span class="eyebrow">ALL FIVE STAGES COMPLETED</span><h4>Review your five decisions</h4><p>${esc(o?.consequence||"")}</p><p>You can change an answer before you submit. If you do, you’ll replay the decisions that follow because the circumstances may change. You’ll see your score and any missed safety steps after submitting.</p></div>${past}`;
 }
 return `<div class="section-top"><div><div class="kicker">Final assessment</div><h2>How would you lead the next shift?</h2><p>Your score comes from the five short cases, one longer case and your 30-day plan. Submit all three parts together.</p></div><span class="pill neutral">100 points</span></div><div class="actions lesson-revisit">${hButton("review-lesson","Review the assessment lesson","outline")}</div><div class="note"><strong>How scoring works</strong> · Part A is worth 20 points and Part B is worth 70. A facilitator scores your 30-day plan in Part C for up to 10 points. To pass, you need at least 90 points overall and four of five correct answers in each Part A category. <strong>Missing any critical safety step in Part B prevents a passing result, even with 90 points.</strong> You can try the facilitator rubric here for practice.</div><section class="panel"><h3>Part A · Diagnostic reasoning</h3><p>For each case, choose the management skill you would use and the change you would make. Each correct answer earns two points.</p>${diag}</section><section class="panel"><h3>Part B · Five-stage case</h3><p>Your choices shape the next decision. The first four decisions each test a critical safety step. The fifth allows partial credit. You’ll see scores and feedback after you submit.</p>${cap}</section><section class="panel"><h3>Part C · Workplace transfer plan</h3><p>Name one change you can make at your center in the next 30 days. What might get in the way? What support will you need? Describe what a colleague could see or hear that would show the change is working.</p><p class="assessment-participant"><strong>Participant:</strong> ${esc(window.CWC_LEARNER?.profile()?.name||"Name required at enrollment")}</p><label for="assessTransfer">Your 30-day plan (at least 40 characters)</label><textarea id="assessTransfer" data-change="assess-transfer" rows="5" placeholder="In my workplace I would ...">${esc(a.transfer)}</textarea><p id="assessTransferCount" class="muted tiny" role="status">${a.transfer.trim().length}/40 characters minimum</p>${guestReminder()}<div class="actions">${hButton("submit-assessment","Submit and continue to facilitator review →","primary",assessmentReady()?"":"disabled")}</div><p class="muted tiny">${window.CWC_LEARNER.profile().consent?'Submitting shares a results summary with your instructor through Formspree.':'Your assessment saves in this browser. Instructor reporting is off.'}</p></section>`;
}
function facilitatorView(){
 const a=state.assessment,r=assessScores();
 if(!a.submitted)return `<div class="section-top"><div><div class="kicker">For instructors</div><h2>How to review a 30-day plan</h2><p>Use this rubric to preview how to score a plan. After a learner submits the assessment, you can review the plan and export the results.</p></div></div><div class="panel"><h3>Transfer-plan scoring rubric</h3><p>${termHtml("Read the plan and decide what someone visiting the classroom in 30 days could verify. Use the descriptions below to assign up to 10 points.")}</p><div class="rubric">${[["0–2","No actionable change or specific evidence"],["3–5","Action identified but obstacles or verification are weak"],["6–8","Feasible action, obstacle, and reasonable observable evidence"],["9–10","Specific ownership, feasible resources, measurable evidence, and follow-up"]].map(([score,desc])=>`<div><strong>${score}</strong><span>${desc}</span></div>`).join("")}</div><div class="callout"><strong>What counts as meeting the goal?</strong><p>The learner needs at least 90 points overall, four of five answers correct in each category of Part A and no missed critical safety errors.</p></div><p class="tiny muted">Viewing the rubric leaves the learner’s results unchanged.</p></div>`;
 if(!facilitatorDemoUnlocked)return `<div class="section-top"><div><div class="kicker">Facilitator review · Demonstration only</div><h2>Review the plan with your facilitator</h2><p>Your assessment is saved. Ask your facilitator to read your plan and explain how they would score it using the rubric below.</p></div></div><div class="panel"><h3>Submitted 30-day workplace plan</h3><p class="prewrap">${esc(a.transfer)}</p><h3>How the facilitator will score it</h3><div class="rubric">${[["0–2","No actionable change or specific evidence"],["3–5","Action identified but obstacles or verification are weak"],["6–8","Feasible action, obstacle, and reasonable observable evidence"],["9–10","Specific ownership, feasible resources, measurable evidence, and follow-up"]].map(([points,desc])=>`<div><strong>${points}</strong><span>${desc}</span></div>`).join("")}</div><p class="note">You can try scoring the plan yourself to see how the rubric works. This demo cannot verify who reviewed the plan.</p><div class="actions">${hButton("enable-facilitator-demo","Try scoring the plan","primary")}</div>${a.facilitatorScore!==null?`<p><strong>Previously saved simulated score:</strong> ${r.total}/100. This is not independently authenticated.</p>`:""}</div><div class="actions">${window.CWC_LEARNER?.certificateAction(state,courseReady(),allCasesDone())||""}</div>`;
 return `<div class="section-top"><div><div class="kicker">For instructors · Practice review</div><h2>Review the 30-day plan</h2><p>Review open-ended work, identify missed critical indicators, and export a locally generated record.</p></div></div><div class="layout-main"><section class="panel"><h3>Submitted learner response</h3><p><strong>Participant:</strong> ${esc(window.CWC_LEARNER.profile().name||"Anonymous local participant")}</p><div class="callout"><strong>30-day implementation plan</strong><p class="prewrap">${esc(a.transfer)}</p></div><h4>Scoring rubric</h4><div class="rubric">${[["0–2","No actionable change or specific evidence"],["3–5","Action identified but obstacles or verification are weak"],["6–8","Feasible action, obstacle, and reasonable observable evidence"],["9–10","Specific ownership, feasible resources, measurable evidence, and follow-up"]].map(([score,desc])=>`<div><strong>${score}</strong><span>${desc}</span></div>`).join("")}</div><label for="reviewer">Facilitator initials or review code (optional)</label><input id="reviewer" maxlength="80" value="${esc(a.reviewer||"")}" placeholder="Reviewer code"><label for="transferScore">Transfer-plan score (0–10)</label><input id="transferScore" type="number" min="0" max="10" step="1" value="${a.facilitatorScore===null?"":a.facilitatorScore}" placeholder="Enter score"><label for="reviewNote">Feedback and remediation notes</label><textarea id="reviewNote" rows="4" placeholder="Explain how the plan meets the rubric or needs further work.">${esc(a.facilitatorNote||"")}</textarea><div class="actions">${hButton("save-review","Save facilitator assessment","primary")}</div><div class="note tiny">The review saves in this browser. This demo cannot verify the reviewer’s identity or award a professional credential.</div></section><aside class="sidepanel"><h3>Scoring criteria</h3><div class="score-list"><div>Part A <strong>${r.partA}/20</strong></div><div>Part B <strong>${r.partB}/70</strong></div><div>Part C <strong>${r.manual===null?"Not reviewed":r.manual+"/10"}</strong></div><div>Total <strong>${r.manual===null?"Pending":r.total+"/100"}</strong></div></div><div class="separator"></div><p>Management skills · <strong>${r.skillCorrect}/5</strong> (requires 4/5)</p><p>Choosing what to change · <strong>${r.causeCorrect}/5</strong> (requires 4/5)</p><p>Missed critical safety indicators: <strong>${r.critical}</strong> (requires zero)</p><div class="status-banner ${r.manual===null?"neutral":r.pass?"good":"bad"}">${r.manual===null?"Awaiting review of the 30-day plan":r.pass?"All three criteria met":"Review missed criteria with a facilitator"}</div><h4>Export this record</h4><div class="vertical-actions">${hButton("export-json","Download JSON report")}${hButton("export-csv","Download CSV summary")}${hButton("print","Print this page")}</div><p class="muted tiny">Downloads include your name and results. Keep identifying details about children and families out of your responses.</p></aside></div><div class="actions">${window.CWC_LEARNER?.certificateAction(state,courseReady(),allCasesDone())||""}</div>`;
}
function entry(mode='choose',target=currentUrl(),label=screenTitle()){
 return window.CWC_ENTRY.open({mode,target,label});
}
function chapterLabel(n){return 'Chapter '+n+' · '+units[n-1][1]}
function guestBar(){
 if(!guest)return '';
 return `<aside class="guest-strip" aria-label="Guest progress"><div class="guest-bar">
  <span><strong>Guest</strong> · Saved only in this browser</span>
  <div><button type="button" data-action="guest-code">Save guest code</button>
  <button type="button" data-action="create-account">Create an account</button></div>
 </div></aside>`;
}
function render(){
 const app=$('#app');
 if(visitor && !['overview','references'].includes(state.page))return;
 if(!visitor && !access.active())return;
 const views={overview,references:referencesView,chapters:chaptersView,cases:casesView,staff:staffView,evidence:evidenceView,assessment:assessmentView,facilitator:facilitatorView};
 const progress=overallProgress(),key=moduleKey();
 const content=['evidence','assessment','facilitator'].includes(key)&&L.modules?.[key]&&!state.introSeen[key]?introductoryLesson(key):views[state.page]();
 const showProgress=!!activeNumber()||state.page==='assessment';
 app.innerHTML=`<div class="layout" data-screen="${state.page}"><aside class="sidebar">
 <div class="course-brand"><a class="brand" href="index.html?page=overview"><span class="brand-emblem">${glyph('compass',42)}</span><span>CARE WITH<br><strong>A COMPASS</strong></span></a>
 <div class="course-id"><div class="sidebar-sub">The Director’s Desk</div><span class="release-label">Version ${D.version}</span></div></div>
 <button type="button" class="mobilemenu" data-action="toggle-menu" aria-controls="mainNav" aria-expanded="false">${glyph('menu',18)} Menu</button>
 <nav id="mainNav" aria-label="Course navigation">${nav()}</nav>
 ${visitor?'':`<div class="sidebar-bottom"><small>${guest?'Learning as':'Signed in as'}</small><strong>${esc(window.CWC_LEARNER.profile().name)}</strong><small id="storageNote">Progress saves in this browser.</small></div>`}
 </aside><div class="workspace">
 <header class="topbar"><div><span class="top-eyebrow">California child care</span><h1 id="page-title">${esc(screenTitle())}</h1></div>
 <div class="topbar-right"><div class="utility-actions" role="group" aria-label="Training controls">
 ${visitor?`${access.hasGuests?.()?'<button type="button" class="utility-button" data-action="resume-guest">Use guest code</button>':''}
 <button type="button" class="utility-button" data-action="sign-in">Sign in</button>
 <button type="button" class="utility-button entry-new" data-action="create-account">Create an account</button>`:`<button type="button" class="utility-button" data-action="home" aria-label="Home, retain my training progress"><span aria-hidden="true">⌂</span> Home</button><button type="button" class="utility-button utility-reset" data-action="start-over" aria-label="Start Over, reset all training progress after confirmation"><span aria-hidden="true">↻</span> Start Over</button><button type="button" class="utility-button" data-action="switch-learner" aria-label="Switch learner and return to sign-in. Keep progress saved."><span aria-hidden="true">⇄</span> Switch Learner</button>`}</div></div>
 </header>
 ${guestBar()}
 ${showProgress?`<div class="course-progress" aria-label="Course progress"><div class="course-progress-label"><strong>Course progress</strong><span id="cwc-progress-text" aria-live="polite">${progress.chapters} of 12 complete</span></div><div class="course-progress-track" role="progressbar" aria-label="Chapters completed" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress.percent}"><span style="width:${progress.percent}%"></span></div></div>`:''}
 <main id="main" tabindex="-1">${chapterLinks()}${content}</main>${window.CWC_LEARNER?.notice()||""}
 <footer><span>Care with a Compass · v${D.version} · Richard Lawrence Stenlund</span><span>Independent training · No state credit</span></footer>
 </div></div>`;
 document.title=screenTitle()+' | Care with a Compass v'+D.version;
 if(chapterListOpen)revealCurrentChapter();
}


function returnHome(){go("overview");}
function clearTrainingRecords(){
 const keys=[KEY,CHAPTER_STORAGE,LAB_STORAGE,FIELD_STORAGE,access.key("care-with-a-compass-supervisor-v63-60q")];
 try{
  for(const store of [localStorage,sessionStorage])for(const key of keys)store.removeItem(key);
  return true;
 }catch(e){window.alert("Could not clear the training records. Check this browser's storage settings before starting another learner.");return false;}
}
function startOverTraining(){
 if(visitor)return;
 if(!window.confirm("Start over? This clears progress in all 12 chapters, saved scenarios, the final assessment, planner, certificate date and unsent reports. "+(guest?"You’ll stay in guest mode.":"You’ll stay signed in.")+" Other learners will keep their work.")||!clearTrainingRecords())return;
 window.CWC_LEARNER?.resetProgress();
 window.CWC_BUDGET?.reset();
 state=initial();facilitatorDemoUnlocked=false;chapterListOpen=false;
 updateRoute();render();
 window.scrollTo({top:0,behavior:"auto"});
}
// Use chapter numbers for new links. Old class, case and resume links are accepted.
let chapterNumber=1, fieldRoute='', resumeChapter=false, wrapRequested=false;
function fieldQuery(raw,n){
 const input=new URLSearchParams(raw),out=new URLSearchParams();
 out.set('class',units[n-1][0]);
 const stage=input.get('stage'),id=input.get('case');
 if(['lesson','guide','scenarios'].includes(stage))out.set('stage',stage==='guide'?'lesson':stage);
 if(fieldForCase(id)===n)out.set('case',id);
 if(input.get('resume')==='1')out.set('resume','1');
 return out.toString();
}
function chapterRoute(n,{resume=false,wrap=false,query=''}={}){
 chapterNumber=n;resumeChapter=resume;wrapRequested=wrap&&n===6;
 fieldRoute=n>6?fieldQuery(query,n):'';
 state.page='chapters';
}
function readRoute(){
 const q=new URLSearchParams(location.search);
 let page=q.get('page'),n=Number(q.get('chapter'));
 if(page==='references'){referenceChapter='';referenceLimit=20}
 if(page==='workshops'||!page&&q.has('class')){
  const f=readLocal(FIELD_STORAGE);
  n=fieldForCase(q.get('case'))||fieldForKey(q.get('class'))||(validChapter(n)&&n>6?n:0)||
    (q.has('resume')&&(fieldForKey(f.lastKey)||fieldForCase(f.run?.id)));
  if(!validChapter(n)){state.page='overview';return true}
 }
 if(validChapter(n))chapterRoute(n,{resume:q.get('resume')==='1',wrap:q.get('wrap')==='1',query:q.toString()});
 else if(page==='chapters'){state.page='overview';return true}
 else if(page&&pages.includes(page))state.page=page;
 else if(q.has('case')&&canOpenCase(q.get('case'))){state.caseId=q.get('case');state.page='cases'}
 else state.page='overview';
 return state.page==='overview'&&location.hash==='#chapters';
}
function currentUrl(){
 if(state.page!=='chapters')return '?page='+state.page;
 const params=new URLSearchParams();
 params.set('chapter',String(chapterNumber));
 if(chapterNumber>6){
  const q=new URLSearchParams(fieldRoute);
  for(const k of ['stage','case','resume'])if(q.has(k))params.set(k,q.get(k));
 }else if(wrapRequested)params.set('wrap','1');
 else if(resumeChapter)params.set('resume','1');
 return '?'+params.toString();
}
function updateRoute(push=false,hash=''){
 const url=currentUrl()+hash;
 try{
  if(push&&history.pushState&&url!==location.search+(location.hash||''))history.pushState(null,'',url);
  else history.replaceState(null,'',url);
 }catch{}
}
function rememberChapter(){
 if(visitor)return;
 const n=activeNumber();
 const activity=n||(state.page==='assessment'?'assessment':'');
 if(!activity)return;
 if(n)state.lastChapter=n;
 state.opened={...state.opened,[activity]:new Date().toISOString()};
 save();
}
function showPage(push=true,index=false){
 rememberChapter();save();updateRoute(push,index?'#chapters':'');render();
 if(index)return focusChapters();
 $('#main')?.focus({preventScroll:true});
 window.scrollTo({top:0,behavior:'auto'});
}
function focusChapters(){
 const section=$('#chapters');
 if(section){section.focus({preventScroll:true});section.scrollIntoView?.({block:'start',behavior:'auto'})}
}
function allChapters(){
 state.page='overview';showPage(true,true);
}
function openChapter(n,lessonOnly=false){
 if(!validChapter(n))return;
 if(visitor)return entry('choose','?chapter='+n,chapterLabel(n));
 const row=statusList()[n-1];
 if(!lessonOnly&&row.activity){
  if(row.activity==='evidence'||row.activity==='cases')return go(row.activity);
  if(row.activity==='wrap'&&courseProgress().done===6)return openWrap();
 }
 let query='';
 if(n>6){
  const f=readLocal(FIELD_STORAGE),id=f.lastCase?.[row.key]||f.run?.id;
  const run=f.runs?.[id]||(f.run?.id===id?f.run:null);
  if(lessonOnly)query='stage=lesson';
  else if((!f.stages?.[row.key]||f.stages[row.key]==='scenarios')&&fieldForCase(id)===n&&run&&run.mode!=='end')query='case='+id+'&resume=1';
 }
 chapterRoute(n,{resume:!lessonOnly&&row.started&&!row.done,query});showPage();
}
function openWrap(){if(visitor)return entry('choose','?chapter=6&wrap=1',chapterLabel(6));chapterRoute(6,{wrap:true});showPage()}
function resumeLinear(){
 const next=homeStatus().next;
 return next?openChapter(next.n):go('assessment');
}
function go(page){
 if(page==='chapters')return allChapters();
 if(page==='references'){referenceChapter=state.page==='cases'?'lab':String(activeNumber()||'');referenceLimit=20}
 if(!canOpen(page))return;
 if(visitor&&!['overview','references'].includes(page))return entry('choose','?page='+page,navLabels[page]);
 if(page==='cases'&&!canOpenCase(state.caseId))state.caseId=D.cases[0].id;
 state.page=page;showPage();
}
function chapterLinks(){
 const n=activeNumber();
 if(!n)return '';
 const button=(a,label)=>`<button type="button" data-action="${a}">${label}</button>`;
 return `<div class="chapter-links" id="chapter-links">${button('all-chapters',glyph('list',17)+' All chapters')}
  ${state.page==='evidence'||state.page==='cases'||wrapRequested?button('view-lesson','Chapter '+n+' lesson'):''}
  ${n===2&&state.page!=='evidence'?button('go-evidence','Evidence journal'):''}
  ${n===6&&!wrapRequested&&courseProgress().done===6?button('wrap','Chapter wrap-up'):''}
  ${n===6&&state.page!=='cases'?button('enter-cases','Leadership Lab'):''}
 </div>`;
}
function syncChapterHeading(){
 const heading=$('#page-title'),links=$('#chapter-links');
 if(heading)heading.textContent=screenTitle();
 if(links)links.outerHTML=chapterLinks();
 // The original lessons can advance inside their frame without a shell render.
 for(const item of document.querySelectorAll('#chapter-list .chapter-jump')){
  if(Number(item.dataset.unit)===activeNumber())item.setAttribute('aria-current','page');
  else item.removeAttribute('aria-current');
 }
 if(chapterListOpen)revealCurrentChapter();
 document.title=screenTitle()+' | Care with a Compass v'+D.version;
}
function showRoute(){
 const index=readRoute();
 if(!canOpen(state.page))state.page='overview';
 if(state.page==='cases'&&!canOpenCase(state.caseId))state.caseId=D.cases[0].id;
 if(visitor){
  const q=new URLSearchParams(location.search);
  const checklist=q.get('resource')==='checklist',signIn=q.get('signin')==='1';
  if(checklist||signIn||!['overview','references'].includes(state.page)){
   const target=checklist?'?resource=checklist':currentUrl();
   const label=checklist?'Substitute readiness checklist':state.page==='chapters'?chapterLabel(chapterNumber):screenTitle();
   // Cancel returns to a clean Home. The pending link lives only in the dialog.
   state.page='overview';updateRoute();render();
   return entry(signIn?'signin':'choose',target,label);
  }
 }
 rememberChapter();render();
 if(index)requestAnimationFrame(focusChapters);
}
window.addEventListener('popstate',()=>{
 window.CWC_ENTRY?.close?.();showRoute();
 if(location.hash!=='#chapters')window.scrollTo(0,0);
});
function frameTop(frame){
 if(frame.getBoundingClientRect().top<0)frame.scrollIntoView({block:'start',behavior:'instant'});
}
window.addEventListener('message',e=>{
 const frame=$('#workshopFrame');
 if(!frame||e.source!==frame.contentWindow||e.origin!==window.location.origin||e.data?.app!=='cwc-workshop'||state.page!=='chapters'||chapterNumber<7)return;
 const {kind}=e.data;
 if(kind==='top'){refreshProgress();frameTop(frame);return}
 if(kind==='chapters')return allChapters();
 if(kind==='next'&&Number(e.data.chapter)===chapterNumber)return chapterNumber===12?go('assessment'):openChapter(chapterNumber+1);
 if(kind==='route'){fieldRoute=fieldQuery(e.data.query,chapterNumber);updateRoute();refreshProgress();return}
 const height=Number(e.data.height);
 if(kind==='height'&&Number.isFinite(height)&&height>60&&height<50000)frame.style.height=Math.ceil(height+5)+'px';
});

function download(name,body,type){const blob=new Blob([body],{type}),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download=name;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function report(){
 const a=state.assessment,r=assessScores();
 return {application:"Care with a Compass",version:D.version,generatedAt:new Date().toISOString(),participant:window.CWC_LEARNER.profile().name,scores:{diagnostic:r.partA,capstone:r.partB,transfer:r.manual,total:r.manual===null?null:r.total},mastery:{objective1:r.skillCorrect,objective4:r.causeCorrect,criticalSafetyErrors:r.critical,provisionalStatus:r.manual===null?"facilitator review pending":r.pass?"all pilot gates met":"remediation required"},responses:{diagnostic:a.diagnostic,capstone:a.capstone,transferPlan:a.transfer},facilitator:{reviewer:a.reviewer,notes:a.facilitatorNote,reviewMode:"Unverified local scoring simulation"},warning:"This browser cannot authenticate the scorer, verify first attempts, or issue an accredited/verified competency credential."};
}
function csv(x){return '"'+String(x??"").replace(/"/g,'""')+'"';}
document.addEventListener("click",e=>{
 const btn=e.target.closest("button[data-action]");if(!btn)return;
 const action=btn.dataset.action;
 if(action==="toggle-menu"){
  const isOpen=$('#mainNav').classList.toggle('expanded');
  btn.setAttribute('aria-expanded',String(isOpen));
  if(isOpen&&chapterListOpen)revealCurrentChapter();
  return;
 }
 if(action==="clear-sources"){
  $('#ref-search').value='';$('#ref-chapter').value='';filterReferences();$('#ref-search').focus();return;
 }
 if(action==="more-sources")return filterReferences(true);
 if(action==="toggle-chapters")return setChapterList(!chapterListOpen);
 if(action==="jump-chapter")return openChapter(Number(btn.dataset.unit));
 if(action==="term"){const wasOpen=btn.getAttribute("aria-expanded")==="true";hideDefinitions();if(!wasOpen)btn.setAttribute("aria-expanded","true");return;}
 if(action==="complete-lesson"){const key=moduleKey();if(!L.modules?.[key])return;state.introSeen[key]=true;save();render();$("#main")?.focus({preventScroll:true});return window.scrollTo(0,0);}
 if(action==="print-completion-certificate")return window.CWC_LEARNER?.certificatePrint(state,courseReady(),allCasesDone());
 if(action==="enable-facilitator-demo"){if(!state.assessment.submitted)return;facilitatorDemoUnlocked=true;return render();}
 if(action==="start-training")return resumeLinear();
 if(action==="all-chapters")return allChapters();
 if(action==="chapter")return openChapter(Number(btn.dataset.chapter));
 if(action==="view-lesson")return openChapter(activeNumber(),true);
 if(action==="wrap")return openWrap();
 if(action==="home")return returnHome();
 if(action==="start-over")return startOverTraining();
 if(action==="sign-in"&&visitor)return entry('signin');
 if(action==="resume-guest"&&visitor)return entry('resume');
 if(action==="create-account"&&(visitor||guest))return entry('create');
 if(action==="guest-code"&&guest)return entry('code');
 if(action==="switch-learner")return guest?entry('switch'):access.switchLearner();
 if(action==="journey-next")return continueJourney();
 if(action==="review-lesson"){const key=moduleKey();delete state.introSeen[key];save();render();return window.scrollTo(0,0);}
 if(action==="nav")return go(btn.dataset.page);
 if(action==="simulation-mode"){if(!["random","guided"].includes(btn.dataset.mode))return;state.simulationMode=btn.dataset.mode;save();return render();}
  if(action==="enter-cases")return go("cases");
 if(action==="go-chapters")return go("chapters");
 if(action==="go-staff")return go("staff");
 if(action==="go-evidence")return go("evidence");
 if(action==="go-assessment")return go("assessment");
 if(action==="go-facilitator")return go("facilitator");
 if(action==="open-case"){if(!canOpenCase(btn.dataset.id))return;state.caseId=btn.dataset.id;return go("cases");}
 if(action==="case-answer"){
  const c=getCase(state.caseId),w=work(c.id);if(w.step>=c.stages.length||w.chosen[w.step])return;
  if(!optionFor(caseStage(c,w.step),btn.dataset.option))return;
  w.chosen[w.step]=btn.dataset.option;save();return render();
 }
 if(action==="case-next"){const c=getCase(state.caseId),w=work(c.id);if(!w.chosen[w.step])return;w.step=Math.min(w.step+1,c.stages.length);save();return render();}
 if(action==="reset-case"){if(!window.confirm("Restart this scenario and clear its local decision trail?"))return;state.caseWork[state.caseId]={step:0,chosen:[]};save();return render();}
 if(action==="review-evidence"){if(D.evidence.some(x=>!state.evidence[x.id]))return;state.evidenceReviewed=true;save();return render();}
 if(action==="reset-evidence"){state.evidence={};state.evidenceReviewed=false;save();return render();}
 if(action==="export-case"){const c=getCase(state.caseId),w=work(c.id);if(w.step<c.stages.length)return;const record={application:"Care with a Compass",version:D.version,caseTitle:c.title,startingConditions:selectedVariant(c).label,generatedAt:new Date().toISOString(),decisionTrail:w.chosen.map((id,i)=>{const active=caseStage(c,i),o=optionFor(active,id);return {stage:active.title,scenario:active.lead,question:active.question,decision:o.text,feedback:o.feedback,consequence:o.consequence,criticalSafetyConcern:o.critical}}),facilityConditions:caseConditions(c,w),notice:"Fictional local practice; not a professional competency certificate."};return download("CWC_v1070_"+c.id+"_Decision_Trail.json",JSON.stringify(record,null,2),"application/json;charset=utf-8");}
 if(action==="revise-capstone"){const idx=Number(btn.dataset.stage);if(!Number.isInteger(idx)||idx<0||idx>=D.assessment.stages.length||state.assessment.submitted)return;for(let j=idx;j<D.assessment.stages.length;j++)delete state.assessment.capstone[D.assessment.stages[j].title];save();render();document.getElementById("capstone-active")?.scrollIntoView({block:"start",behavior:"auto"});return;}
 if(action==="submit-assessment"){if(!assessmentReady())return;state.assessment.submitted=true;state.assessment.facilitatorScore=null;state.assessment.name=window.CWC_LEARNER?.profile()?.name||"";save();window.CWC_LEARNER?.assessmentSubmitted(report());return go("facilitator");}
 if(action==="reset-assessment"){if(!window.confirm("Clear this local practice assessment, including facilitator feedback?"))return;state.assessment=initial().assessment;facilitatorDemoUnlocked=false;save();return render();}
 if(action==="save-review"){
  if(!facilitatorDemoUnlocked||!state.assessment.submitted)return;
  const input=$("#transferScore"),score=input?.value.trim(),note=$("#reviewNote")?.value||"",reviewer=$("#reviewer")?.value||"";
  if(!/^(10|[0-9])$/.test(score||"")){window.alert("Enter a whole-number transfer score between 0 and 10.");return;}
  state.assessment.facilitatorScore=Number(score);state.assessment.facilitatorNote=note;state.assessment.reviewer=reviewer;save();window.CWC_LEARNER?.facilitatorReviewed(report());return render();
 }
 if(action==="export-json"){if(!state.assessment.submitted)return;return download("Care_with_a_Compass_v11.6.0_Assessment_Report.json",JSON.stringify(report(),null,2),"application/json;charset=utf-8");}
 if(action==="export-csv"){if(!state.assessment.submitted)return;const r=report(),s=r.scores,m=r.mastery;const fields=["version","participant","diagnostic","capstone","transfer","total","objective1","objective4","criticalSafetyErrors","status","reviewer"];const values=[r.version,r.participant,s.diagnostic,s.capstone,s.transfer,s.total,m.objective1,m.objective4,m.criticalSafetyErrors,m.provisionalStatus,r.facilitator.reviewer];return download("Care_with_a_Compass_v11.6.0_Assessment_Summary.csv",fields.map(csv).join(",")+"\n"+values.map(csv).join(",")+"\n","text/csv;charset=utf-8");}
 if(action==="print")return window.print();
});
document.addEventListener("keydown",e=>{
 if(e.key!=="Escape")return;
 hideDefinitions();
 if(chapterListOpen&&e.target?.closest?.('#chapter-list, #chapter-toggle')){
  e.preventDefault();setChapterList(false);$('#chapter-toggle').focus({preventScroll:true});
 }
});
 document.addEventListener("change",e=>{
 const el=e.target,type=el.dataset.change;if(!type)return;
 if(type==="variant-select"){if(state.variants[state.caseId]!==el.value&&work(state.caseId).chosen.length&&!window.confirm("Switching starting conditions restarts this scenario. Continue?"))return render();state.variants[state.caseId]=el.value;state.caseWork[state.caseId]={step:0,chosen:[]};}
 else if(type==="evidence"){if(!state.evidenceReviewed)state.evidence[el.dataset.id]=el.value;}
 else if(type==="diagnostic-skill"||type==="diagnostic-cause"){state.assessment.diagnostic[el.dataset.id]??={};state.assessment.diagnostic[el.dataset.id][type==="diagnostic-skill"?"skill":"cause"]=el.value;}
 else if(type==="capstone"){
   const idx=D.assessment.stages.findIndex(s=>s.title===el.dataset.stage);
   const selected=assessmentStage(idx,state.assessment.capstone);
   if(idx<0||!selected.options.some(o=>o.id===el.value))return;
   state.assessment.capstone[el.dataset.stage]=el.value;
   for(let j=idx+1;j<D.assessment.stages.length;j++)delete state.assessment.capstone[D.assessment.stages[j].title];
   save();render();document.getElementById("capstone-active")?.scrollIntoView({block:"start",behavior:"auto"});return;
  }
 else if(type==="assess-name"){state.assessment.name=el.value;}
 else return;
 save();render();
});
function refreshProgress(){
 const progress=overallProgress(),bar=document.querySelector(".course-progress-track"),fill=bar?.querySelector("span"),label=document.getElementById("cwc-progress-text");
 if(bar)bar.setAttribute("aria-valuenow",String(progress.percent));
 if(fill)fill.style.width=progress.percent+"%";
 if(label)label.textContent=progress.chapters+" of 12 complete";
}

document.addEventListener("input",e=>{
 if(e.target?.dataset?.change==="assess-transfer"){
  state.assessment.transfer=e.target.value;save();
  const count=$("#assessTransferCount");if(count)count.textContent=state.assessment.transfer.trim().length+"/40 characters minimum";
  const button=$('button[data-action="submit-assessment"]');if(button)button.disabled=!assessmentReady();
 }
});
window.addEventListener("pageshow",e=>{if(e.persisted&&state.page==="overview")render()});
window.addEventListener("storage",e=>{
 if(e.key===null||e.key===LAB_STORAGE||e.key===CHAPTER_STORAGE||e.key===FIELD_STORAGE){if(state.page==="overview")render();else refreshProgress();}
});
window.addEventListener("message",e=>{const frame=document.getElementById("consequenceLabFrame");if(!frame||e.source!==frame.contentWindow||e.origin!==window.location.origin||e.data?.app!=="cwc-consequence-lab")return;if(e.data.kind==="lab-completed"){refreshProgress();return;}
 if(e.data.kind==="next-chapter"||e.data.kind==="open-journal")return openChapter(7);

 if(e.data.kind==="top")return frameTop(frame);
 if(e.data.kind!=="lab-height")return;const h=Number(e.data.height);if(Number.isFinite(h)&&h>200)frame.style.height=Math.min(30000,Math.ceil(h+20))+"px";});
 window.addEventListener("message",e=>{const frame=document.getElementById("chaptersFrame");if(!frame||e.source!==frame.contentWindow||e.origin!==window.location.origin)return;const data=e.data;if(data?.app!=="care-with-a-compass")return;if(data.kind==="open-lab")return go('cases');
 if(data.kind==="open-evidence")return go('evidence');
 if(data.kind==='chapter-active'&&Number.isInteger(data.chapter)&&data.chapter>=1&&data.chapter<=6){
  const changed=chapterNumber!==data.chapter||wrapRequested!==!!data.wrap;
  chapterNumber=data.chapter;wrapRequested=!!data.wrap;
  resumeChapter=data.phase!=='lesson';rememberChapter();updateRoute();
  if(changed)syncChapterHeading();
  refreshProgress();return;
 }
 if(data.kind==="top")return frameTop(frame);
 if(data.kind==="chapter-progress"){refreshProgress();return;}
if(data.kind==="chapter-submit-request"){
 const payload=data.payload||{},ch=Number(payload.chapter);
 const actual=courseProgress().done;
 if(!Number.isInteger(ch)||ch<1||ch>6||actual<1)return;
 if(visitor||guest||!window.CWC_LEARNER.ready())return;
 if(!window.CWC_LEARNER.profile().consent&&!window.confirm("Send this chapter report to the instructor through Formspree? It includes your learner name, organization if provided, answers and results. This sends only this report.")){
  frame.contentWindow.postMessage({app:"care-with-a-compass",kind:"chapter-submit-status",chapter:ch,status:"ready"},window.location.origin);
  return;
 }
 Promise.resolve(window.CWC_LEARNER.submitChapter(payload)).then(status=>{
  if(frame.contentWindow===e.source)frame.contentWindow.postMessage({app:"care-with-a-compass",kind:"chapter-submit-status",chapter:ch,status,error:status==="sent"?"":(window.CWC_LEARNER.reportError(ch)||"")},window.location.origin);
 }).catch(()=>{
  if(frame.contentWindow===e.source)frame.contentWindow.postMessage({app:"care-with-a-compass",kind:"chapter-submit-status",chapter:ch,status:"failed",error:"The result could not be confirmed. Check Formspree submissions before retrying."},window.location.origin);
 });
 return;
}if(data.kind==="course-height"&&Number.isFinite(Number(data.height))){const wanted=Math.max(240,Math.min(25000,Math.ceil(Number(data.height)+10)));if(Math.abs(frame.getBoundingClientRect().height-wanted)>2)frame.style.height=wanted+"px";}});
showRoute();
})();
