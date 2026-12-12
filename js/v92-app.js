(function DirectorDeskApp(){
/* North star, ROT13: Evpuneq Ynjerapr Fgrayhaq · left here for anyone who looks closely. */
"use strict";
const D=window.CWC_V92_DATA;
if(D)D.version="11.1.1";
const L=window.CWC_V94_LESSONS||{modules:{},glossary:{}};
const R=window.CWC_V96_REFERENCES||{sources:{},stages:{},lab:{}};
if(!D){document.body.innerHTML="<p>The scenario data could not be loaded.</p>";return;}
const KEY="cwc-v92-directors-day-state";
const LAB_STORAGE="cwc-consequence-lab-v10.9.1"; // Compatible six-decision sessions survive the content revision.
const CHAPTER_STORAGE="care-with-a-compass-supervisor-v72-72q";
let facilitatorDemoUnlocked=false; // Display-only reviewer workflow. This is not identity verification.
const pages=["overview","chapters","cases","evidence","assessment","facilitator","staff","workshops"];
const publicPages=["overview","chapters","staff","cases","workshops"];
const navLabels={overview:"Course home",chapters:"Lessons",cases:"Leadership Lab",staff:"Tuition planner",evidence:"Evidence journal",assessment:"Final assessment",facilitator:"Facilitator review",workshops:"Workshop library"};
function initial(){return {page:"overview",caseId:"pickup",variants:{pickup:"afternoon",hospital:"midday",staff:"open"},caseWork:{},evidence:{},evidenceReviewed:false,staffing:{plan:"minimum",disruption:"none",wage:23,attendance:1,qualifiedTeachers:1,window:"during",staffWeeklyHours:40,activeTab:"coverage"},simulationMode:"random",completedSimulations:{guided:false,random:false},assessment:{diagnostic:{},capstone:{},transfer:"",name:"",submitted:false,facilitatorScore:null,facilitatorNote:"",reviewer:""},menu:false,introSeen:{},sequence:{staffCompleted:false,staffTouched:false},orderSeed:Math.floor(Math.random()*2147483647)};}
function restore(){try{const raw=JSON.parse(localStorage.getItem(KEY)||"null");if(!raw||typeof raw!=="object")return initial();const z=initial();return {...z,...raw,variants:{...z.variants,...raw.variants},caseWork:raw.caseWork||{},completedSimulations:{...z.completedSimulations,...raw.completedSimulations},orderSeed:Number.isFinite(raw.orderSeed)?raw.orderSeed:z.orderSeed,introSeen:raw.introSeen||{},sequence:{...z.sequence,...raw.sequence},evidence:raw.evidence||{},staffing:{...z.staffing,...raw.staffing,...(!raw.sequence?.staffTouched?{attendance:1,disruption:"none"}:{})},assessment:{...z.assessment,...raw.assessment,diagnostic:raw.assessment?.diagnostic||{},capstone:raw.assessment?.capstone||{}}};}catch(e){return initial();}}
let state=restore();
// Launch on the dashboard. Explicit page, case and lesson links still take priority.
state.page="overview";
let pendingChapterJump=null; // Navigation-only preview, never grants completion credit.
try{const direct=new URLSearchParams(window.location.search);const requested=direct.get("case");if(requested&&D.cases.some(c=>c.id===requested)){state.caseId=requested;state.page="cases";}const page=direct.get("page");if(page&&pages.includes(page))state.page=page;const chapter=Number(direct.get("chapter"));if(Number.isInteger(chapter)&&chapter>=1&&chapter<=6){pendingChapterJump=chapter;state.page="chapters";}}catch(e){}
const $=sel=>document.querySelector(sel);
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){const n=$("#storageNote");if(n)n.textContent="Local progress could not be saved on this device.";}}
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
 if(state.page==="cases"){
  if(!allCasesDone())return go("cases");
  return go("evidence");
 }
 if(state.page==="staff")return go("evidence");
 if(state.page==="evidence"){if(!state.evidenceReviewed)return;return go("assessment");}
 if(state.page==="assessment")return go("facilitator");
 return go("chapters");
}
function journeyButton(){
 if(state.page==="cases"){
  const text=allCasesDone()?"Continue to Evidence Journal →":"Continue Applied Simulations →";
  return hButton("journey-next",text,"primary");
 }
 if(state.page==="staff")return hButton("go-evidence","Go to Evidence Journal →","secondary");
 if(state.page==="evidence")return hButton("journey-next","Continue to the final assessment →","primary");
 return "";
}

function introductoryLesson(key){
 const info=L.modules?.[key];
 if(!info)return "<div class='note'>The lesson for this activity is unavailable.</div>";
 return '<section class="panel module-lesson" aria-label="Course introduction"><span class="eyebrow">'+esc(({evidence:"Step 3 · Evidence journal",assessment:"Step 4 · Final assessment",facilitator:"For instructors"})[key]||info.kicker)+'</span><h2>'+esc(({evidence:"What counts as evidence?",assessment:"How the final assessment works",facilitator:"How to review a learner’s plan"})[key]||info.title)+'</h2><div class="lesson-text">'+info.paragraphs.map(p=>'<p>'+termHtml(p)+'</p>').join("")+'</div><div class="learning-check"><h3>What you will practice</h3><ul>'+info.focus.map(p=>'<li>'+termHtml(p)+'</li>').join("")+'</ul></div><div class="lesson-question"><strong>Before you decide</strong><p>'+termHtml(info.question)+'</p></div><p class="tiny muted">Select an underlined term for its definition.</p>'+sourceHtml(key,undefined,true)+'<div class="actions">'+hButton("complete-lesson","Continue to "+(key.startsWith("case:")?"the case":key==="staff"?"the staffing lab":key==="evidence"?"the evidence journal":key==="facilitator"?"facilitator review":"the assessment")+" →","primary")+'</div></section>';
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
function courseProgress(){try{const raw=localStorage.getItem(CHAPTER_STORAGE)||sessionStorage.getItem(CHAPTER_STORAGE);if(!raw)return {done:0,capstone:false};const s=JSON.parse(raw);return {done:Array.isArray(s.done)?new Set(s.done.filter(n=>Number.isInteger(n)&&n>=1&&n<=6)).size:0,capstone:!!s.capstone?.completed};}catch(e){return {done:0,capstone:false};}}
function courseReady(){const p=courseProgress();return p.capstone&&p.done===6;}
function completedLabFromStorage(){
 try{const lab=JSON.parse(localStorage.getItem(LAB_STORAGE)||'null');return !!(lab&&lab.index===3&&lab.case===null&&Array.isArray(lab.reports)&&lab.reports.length===3&&lab.reports.every(r=>!r.failed&&Array.isArray(r.log)&&r.log.length===6));}
 catch(_){return false;}
}
function allCasesDone(){
 // Replaying a completed lab should preserve course credit for this learner.
 if(!state.completedSimulations.random&&completedLabFromStorage()){state.completedSimulations.random=true;save();}
 return !!(state.completedSimulations.guided||state.completedSimulations.random);
}
function nextRequired(){
 if(!courseReady())return {page:"chapters"};
 if(!allCasesDone())return {page:"cases"};
 if(!state.evidenceReviewed)return {page:"evidence"};
 return {page:"assessment"};
}
function canOpen(page){
 // All sidebar sections are available for review; the guided Continue path
 // still uses nextRequired() to resume actual unfinished work.
 return pages.includes(page);
}
function canOpenCase(id){
 return D.cases.some(c=>c.id===id);
}
function resumeLinear(){
 const next=nextRequired();
 if(next.page==="cases")state.simulationMode="random";
 return go(next.page,true);
}
function hButton(action,label,kind="secondary",extra=""){return `<button type="button" data-action="${esc(action)}" class="btn ${kind}" ${extra}>${label}</button>`;}
function label(title,body){return `<div class="kicker">${esc(title)}</div>${body}`;}
function overallProgress(){
 const p=courseProgress();
 const percent=Math.min(100,p.done*7+(p.capstone?8:0)+(allCasesDone()?25:0)+(state.evidenceReviewed?10:0)+(state.assessment.submitted?15:0));
 return {percent,chapters:p.done};
}
function iconCard(value,name,small=""){return `<div class="metric"><strong>${esc(value)}</strong><span>${esc(name)}</span>${small?`<small>${esc(small)}</small>`:""}</div>`;}
const glyph=window.CompassIcons.svg;
const courseSteps=[
 ['chapters','book','Lessons','Practice one skill at a time in six chapters, then review what you learned.'],
 ['cases','lab','Leadership Lab','Choose a setting, then lead your team through three cases that change as you make decisions.'],
 ['evidence','journal','Evidence journal','Sort six statements by what you saw, what you heard and what you inferred.'],
 ['assessment','assessment','Final assessment','Apply what you learned to new cases and write a 30-day plan.']
];
const workshops=[
 ['disaster','Natural disasters','Earthquakes, wildfire and power loss'],
 ['safety','Pickup and transport','Safe pickup, reunification and car seats'],
 ['health','Health and nutrition','Allergies, medication and illness'],
 ['infants','Infant and child protection','Sleep, caregiver stress and reporting'],
 ['premises','Safe spaces','Pools, traffic and hazardous materials'],
 ['pests','Lice and other pests','Head lice, bed bugs and rodents']
];
function nav(){
 const links={overview:['home','Home'],staff:['calculator','Tuition planner'],facilitator:['users','Facilitator review'],workshops:['workshops','Workshop library']};
 function entry(p,ic,label){
  const [name,text]=ic?[ic,label]:links[p];
  const selected=state.page===p;
  return `<button type="button" data-action="nav" data-page="${p}" class="navbtn${selected?' active':''}" ${selected?'aria-current="page"':''}>${glyph(name,19)}<span>${text}</span></button>`;
 }
 return entry('overview')+'<div class="nav-group">Leadership course</div>'+courseSteps.map(([p,i,t])=>entry(p,i,t)).join('')+
  '<div class="nav-group">Optional resources</div>'+entry('workshops')+entry('staff')+
  '<div class="nav-group">Instructor</div>'+entry('facilitator');
}
function registration(){
 return window.CWC_LEARNER?.ready()?'':`<dialog id="course-signup" aria-label="Course enrollment"><button type="button" class="xclose" data-action="close-registration" aria-label="Close enrollment">×</button>${window.CWC_LEARNER?.enrollHero()||''}<p>Just practicing? <a href="index.html?page=workshops">Open the workshop library.</a></p></dialog>`;
}
let registerTarget='';
function register(page){
 registerTarget=page||'';
 const dlg=$('#course-signup');
 if(!dlg||dlg.open)return;
 const back=document.activeElement;
 dlg.addEventListener('close',()=>{if(back?.isConnected)back.focus({preventScroll:true})},{once:true});
 dlg.showModal();$('#cwc-name')?.focus();
}
function homeStatus(){
 const progress=courseProgress(),lab=allCasesDone();
 let ch={},practice={};
 try{ch=JSON.parse(localStorage.getItem(CHAPTER_STORAGE)||sessionStorage.getItem(CHAPTER_STORAGE)||'{}')||{}}catch{}
 try{practice=JSON.parse(localStorage.getItem('cwc-workshops-11')||'{}')||{}}catch{}
 const ix=Number(ch.chapter),done=Array.isArray(ch.done)?ch.done:[];
 const chapter=Number.isInteger(ix)&&ix>0&&ix<=6&&!done.includes(ix)?ix:[1,2,3,4,5,6].find(n=>!done.includes(n));
 const complete=[courseReady(),lab,state.evidenceReviewed,state.assessment.submitted];
 const next=complete.findIndex(x=>!x);
 const begun=!!(progress.done||Object.keys(ch.history||{}).length||ch.phase&&ch.phase!=='welcome');
 const titles=['Chapter '+chapter,'the Leadership Lab','the evidence journal','the final assessment'];
 if(!chapter)titles[0]='the chapter wrap-up';
 const button=next<0?'View my results':next===0&&!begun?'Start course':(next===0&&chapter?'Continue with ':'Continue to ')+titles[next];
 return {next,button,complete,begun,resumeWorkshop:!!(practice.run?.id&&(practice.run.mode!=='end'||practice.queue?.length))};
}
function overview(){
 const h=homeStatus();

 const certificate=window.CWC_LEARNER?.certificateAction(state,courseReady(),allCasesDone())||'';
 const label=h.next<0?'Course complete':h.next===0&&!h.begun?'Start course':h.button;
 return `<div class="course-home">
 <section class="welcome" aria-labelledby="welcome-title">
  <div class="welcome-art" aria-hidden="true">${glyph('compass',160)}</div>
  <div class="welcome-copy">
   <div class="welcome-kicker">Child care leadership</div>
   <h2 id="welcome-title">Care with a Compass</h2>
   <p>${h.next<0?'You’ve completed the leadership course. Review your decisions or print your certificate.':"Practice the decisions a child care director makes every day, from coaching a teacher to keeping a classroom safely staffed."}</p>
   <div class="welcome-actions">
    ${certificate||hButton('start-training',(h.next<0?'View my results':label)+glyph('arrow',18),'primary-light')}
    ${h.next<0?hButton('go-assessment','Review my results','welcome-link'):'<a href="#workshop-library" data-jump="library">Explore workshops '+glyph('chevron',16)+'</a>'}
   </div>
  </div>
 </section>
 <section class="path-section" aria-labelledby="path-title">
  <div class="home-heading"><h2 id="path-title">Your course</h2><span class="path-progress">${h.complete.filter(Boolean).length} of 4 steps complete</span></div>
  <p class="home-caption">The first three steps give you practice and feedback. Only the final assessment counts toward your 100-point score.</p>
  <ol class="path-steps">${courseSteps.map(([p,icon,name,desc],idx)=>{
    const status=h.complete[idx]?'Complete':h.next===idx?(idx===0&&!h.begun?'Start here':'Up next'):'';
    return `<li><button type="button" class="step-link${h.complete[idx]?' earned':''}" data-action="nav" data-page="${p}" ${idx===h.next?'aria-current="step"':''}>
     <span class="step-marker">${glyph(h.complete[idx]?'check':icon,22)}</span>
     <span class="step-copy"><span class="step-num">Step ${idx+1}${status?' <span>· '+status+'</span>':''}</span><strong>${name}</strong><span class="step-text">${desc}</span></span>
    </button></li>`;
  }).join('')}</ol>
 </section>
 <section id="workshop-library" aria-labelledby="shelf-name" tabindex="-1" class="workshop-shelf">
  <div class="home-heading"><h2 id="shelf-name">Workshop library</h2><a class="shelf-all" href="index.html?page=workshops">View all ${glyph('arrow',17)}</a></div>
  <p class="home-caption">Practice on your own or lead a three-case staff workshop. These optional activities need no sign-in and leave your course score unchanged.</p>
  ${h.resumeWorkshop?'<a class="resumeCase" href="index.html?page=workshops&amp;resume=1">Continue your workshop '+glyph('arrow',17)+'</a>':''}
  <div class="topic-list">${workshops.map(([key,title,topics])=>`<a href="index.html?page=workshops&amp;class=${key}"><span class="topic-icon topic-${key}">${glyph(key,25)}</span><span><strong>${title}</strong><small>${topics}</small></span>${glyph('chevron',18)}</a>`).join('')}</div>
 </section>

 <details class="course-about"><summary>About the course and its sources</summary>
 <p>Created by Richard Lawrence Stenlund for EDACE 830 at Kansas State University. The course includes six lessons, a leadership lab, a journal and an assessment. Staff workshops are separate practice activities. This academic project does not confer California licensure or state continuing education credit.</p>
 <section class="training-rationale" aria-labelledby="training-rationale-title"><div class="rationale-eyebrow">Why supervisory preparation matters · EDACE 830</div><h2 id="training-rationale-title">Experience is not the same as preparation.</h2><p>California's Child Development Permit pathways recognize education and professional experience, and some require administration or adult-supervision coursework. Those qualifications are important, but they do not automatically demonstrate the judgment needed when child safety, staff supervision, family concerns, and licensing obligations collide (California Department of Social Services, n.d.).</p><p>Drawing on Katz's (1974) technical, human, and conceptual leadership skills, and on adult learning through application and reflection (Daffron & Caffarella, 2021; Knowles et al., 2015), <em>Care with a Compass</em> moves beyond knowing what a leader should do. Learners evaluate evidence, make consequential choices, confront unexpected developments, and consider how to transfer those lessons to their own programs.</p><p class="rationale-bottom"><strong>The goal is not simply to find the right answer. It is to make a responsible decision, then know how to lead when the next problem begins.</strong></p></section>
 ${sourceHtml("overview",undefined,true)}</details></div>`;
}
function chaptersView(){
 return `<p class="chapter-summary">In each chapter, read the lesson, make decisions and reflect on your choices. One wrap-up brings all six chapters together.</p>
 <div class="chapter-embed-wrap"><iframe id="chaptersFrame" class="chapter-frame" src="chapters.html?embedded=1&v=11.1.1${pendingChapterJump?"&chapter="+pendingChapterJump:resumeChapter?"&resume=1":""}" loading="eager" title="Six leadership lessons with guided practice"></iframe></div>`;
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
 const guest=window.CWC_LEARNER&&!window.CWC_LEARNER.ready();
 return '<iframe id="consequenceLabFrame" class="course-frame" src="consequence-lab.html?v=11.1.1&intro=1&embedded=1'+(guest?'&preview=1':'')+'" title="Leadership Lab settings and three cases" loading="eager"></iframe>'+
 '<div class="actions">'+(guest?'':'<a href="consequence-lab.html?v=11.1.1" target="_blank" rel="noopener noreferrer">Open the lab in a larger window</a>')+'</div>';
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
const clsOptions=[["","Choose classification"],["observed","Directly observed"],["recorded","Recorded evidence"],["alleged","Reported allegation"],["inference","Inference"],["forecast","Prediction"]];
function evidenceView(){
 let answered=D.evidence.filter(x=>state.evidence[x.id]).length,correct=D.evidence.filter(x=>state.evidence[x.id]===x.answer).length;
 return `<div class="section-top"><div><div class="kicker">Step 3 · Evidence journal</div><h2>What do you know for sure?</h2><p>Classify each statement, then compare your reasoning with the feedback. This step counts toward completion and carries no assessment points.</p></div><span class="pill neutral">${answered} of ${D.evidence.length} classified</span></div><div class="actions lesson-revisit">${hButton("review-lesson","Review the evidence lesson","outline")}</div><div class="panel"><div class="evidence-list">${D.evidence.map((e,i)=>`<div class="evidence-item"><div><small>ITEM ${String(i+1).padStart(2,"0")}</small><p>${termHtml(e.text)}</p></div><div><label for="ev${e.id}">Evidence type</label><select id="ev${e.id}" data-change="evidence" data-id="${e.id}" ${state.evidenceReviewed?"disabled":""}>${clsOptions.map(([v,t])=>`<option value="${v}" ${state.evidence[e.id]===v?"selected":""}>${esc(t)}</option>`).join("")}</select>${state.evidenceReviewed?`<div class="evidence-feedback ${state.evidence[e.id]===e.answer?"good":"bad"}"><strong>${state.evidence[e.id]===e.answer?"Supported classification":"Reconsider this classification"}</strong><p>${termHtml(e.why)}</p></div>`:""}</div></div>`).join("")}</div><div class="actions">${state.evidenceReviewed?`${journeyButton()}`:hButton("review-evidence","Review classifications →","primary",answered<D.evidence.length?"disabled":"")}</div>${state.evidenceReviewed?`<div class="status-banner ${correct===D.evidence.length?"good":"neutral"}">${correct} of ${D.evidence.length} classifications match the information provided. An allegation can still create a reasonable-suspicion reporting duty; a classification is not a substitute for safeguarding judgment.</div>${sourceHtml("evidence")}<details class="optional-review"><summary>Optional: repeat the evidence exercise</summary>${hButton("reset-evidence","Practice again","outline")}</details>`:""}</div>`;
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
function assessmentView(){
 const a=state.assessment,r=assessScores();
 if(a.submitted)return `<div class="section-top"><div><div class="kicker">Step 4 · Final assessment</div><h2>Your decisions have been recorded.</h2><p>The assessment is a demonstration of the proposed scoring process, not an accredited certification.</p></div></div><div class="panel"><h3>Assessment breakdown</h3><div class="score-grid">${iconCard(r.partA+"/20","Diagnostic vignettes")}${iconCard(r.partB+"/70","Five-stage case")}${iconCard(r.manual===null?"Pending":r.manual+"/10","Facilitator transfer review")}${iconCard(r.manual===null?"Pending":r.total+"/100","Total")}</div><div class="gate-grid"><div><strong>${r.skillCorrect}/5</strong><span>Management-skills classification</span></div><div><strong>${r.causeCorrect}/5</strong><span>Training vs. structural analysis</span></div><div><strong>${r.critical}</strong><span>Critical safety indicators missed</span></div></div><div class="status-banner ${r.manual===null?"neutral":r.pass?"good":"bad"}">${r.manual===null?"Transfer reflection awaits facilitator review; no competency status has been assigned.":r.pass?"All three proposed mastery gates are satisfied in this local demonstration.":"One or more proposed mastery gates are not satisfied; remediation and equivalent reassessment would be required."}</div><div class="actions">${hButton("go-facilitator","Continue to facilitator review →","primary")}</div></div><div class="panel"><h3>Review your five decisions</h3>${D.assessment.stages.map((s,i)=>{const active=assessmentStage(i,a.capstone),o=optionFor(active,a.capstone[s.title]);const points=assessmentPoints(s,o);return `<div class="audit-row"><div><strong>${esc(s.title)}</strong><p class="tiny muted"><strong>Conditions faced:</strong> ${termHtml(active.lead)}</p><p>${termHtml(o.feedback)}</p>${sourceHtml("assessment",i)}</div><span>${points}/${s.points} ${o.critical?" · Safety gate failed":""}</span></div>`}).join("")}</div>`;
 const diag=D.assessment.diag.map((d,i)=>`<div class="question-card"><span class="eyebrow">DIAGNOSTIC ${i+1} OF 5</span><p><strong>${esc(d.story)}</strong></p><div class="question-grid"><div><label for="skill${d.id}">Primary management skill</label><select id="skill${d.id}" data-change="diagnostic-skill" data-id="${d.id}"><option value="">Choose</option>${[["technical","Technical"],["human","Human"],["conceptual","Conceptual"]].map(([v,t])=>`<option value="${v}" ${a.diagnostic[d.id]?.skill===v?"selected":""}>${t}</option>`).join("")}</select></div><div><label for="cause${d.id}">Primary intervention needed</label><select id="cause${d.id}" data-change="diagnostic-cause" data-id="${d.id}"><option value="">Choose</option>${[["training","Training"],["policy","Policy correction"],["resources","Qualified staffing or other resources"]].map(([v,t])=>`<option value="${v}" ${a.diagnostic[d.id]?.cause===v?"selected":""}>${t}</option>`).join("")}</select></div></div></div>`).join("");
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
  cap=`<div class="capstone-sequence" id="capstone-active"><span class="eyebrow">CONSEQUENCE PATH · STAGE ${stageIndex+1} OF ${D.assessment.stages.length} · ${stage.points} POINTS</span>${previous?`<div class="capstone-consequence"><strong>What happened next</strong><p>${esc(previous.consequence)}</p></div>`:""}<h4>${esc(stage.title)}</h4><p>${termHtml(stage.lead)}</p><p><strong>Choose your next response. Your decision will change the situation that follows.</strong></p><div class="radio-stack">${options}</div></div>${past}`;
 }else{
  const last=assessmentStage(D.assessment.stages.length-1,a.capstone),o=optionFor(last,a.capstone[last.title]);
  cap=`<div class="capstone-sequence" id="capstone-active"><span class="eyebrow">ALL FIVE STAGES COMPLETED</span><h4>Your decision trail is ready for submission</h4><p>${esc(o?.consequence||"")}</p><p>Review your choices below. Scoring and critical safety indicators remain hidden until submission. You may revise a stage, which will reset the later stages because their conditions depend on that decision.</p></div>${past}`;
 }
 return `<div class="section-top"><div><div class="kicker">Step 4 · Final assessment</div><h2>Can you handle an unfamiliar case?</h2><p>This is the only activity that contributes to your 100-point score. Complete all three parts, then submit for review.</p></div><span class="pill neutral">100 points</span></div><div class="actions lesson-revisit">${hButton("review-lesson","Review the assessment lesson","outline")}</div><div class="note"><strong>Assessment integrity:</strong> This is a locally scored pilot prototype. A real cohort would require equivalent reassessment forms, specialist review of answer keys, trained second readers, and controlled assessment administration.</div><section class="panel"><h3>Part A · Diagnostic reasoning</h3><p>Five cases, two separate judgments each, 20 points total. At least four correct judgments are required for each objective.</p>${diag}</section><section class="panel"><h3>Part B · Five-stage case</h3><p>Work through five decisions worth 70 points in total. Your choices shape what happens next. You’ll see scores and feedback after you submit.</p>${cap}</section><section class="panel"><h3>Part C · Workplace transfer plan</h3><p>Describe one realistic workplace change, the resource or barrier involved, and observable evidence that implementation occurred. A facilitator must award 0–10 points.</p><p class="assessment-participant"><strong>Participant:</strong> ${esc(window.CWC_LEARNER?.profile()?.name||"Name required at enrollment")}</p><label for="assessTransfer">Your 30-day plan (at least 40 characters)</label><textarea id="assessTransfer" data-change="assess-transfer" rows="5" placeholder="In my workplace I would ...">${esc(a.transfer)}</textarea><p id="assessTransferCount" class="muted tiny" role="status">${a.transfer.trim().length}/40 characters minimum</p><div class="actions">${hButton("submit-assessment","Submit and continue to facilitator review →","primary",assessmentReady()?"":"disabled")}</div><p class="muted tiny">Changes save on this device. Submitting sends a results summary to the instructor through the reporting service you agreed to at enrollment.</p></section>`;
}
function facilitatorView(){
 const a=state.assessment,r=assessScores();
 if(!a.submitted)return `<div class="section-top"><div><div class="kicker">For instructors</div><h2>How the facilitator evaluates transfer.</h2><p>This is a read-only preview of the human-scored component. A completed assessment is required before scoring or exporting a learner record.</p></div></div><div class="panel"><h3>Transfer-plan scoring rubric</h3><p>${termHtml("The 30-day workplace transfer plan is worth 10 points and requires a human facilitator assessment rather than automatic software grading.")}</p><div class="rubric">${[["0–2","No actionable change or specific evidence"],["3–5","Action identified but obstacles or verification are weak"],["6–8","Feasible action, obstacle, and reasonable observable evidence"],["9–10","Specific ownership, feasible resources, measurable evidence, and follow-up"]].map(([score,desc])=>`<div><strong>${score}</strong><span>${desc}</span></div>`).join("")}</div><div class="callout"><strong>Three proposed mastery requirements</strong><p>At least 90/100 overall, at least four of five correct diagnostic judgments for each of two objectives, and no unresolved critical safety errors. Learner responses and facilitator feedback appear here after assessment submission.</p></div><p class="tiny muted">Previewing this page does not submit an assessment, assign a score, or award competency recognition.</p></div>`;
 if(!facilitatorDemoUnlocked)return `<div class="section-top"><div><div class="kicker">Facilitator review · Demonstration only</div><h2>Independent scoring requires a real facilitator.</h2><p>Your assessment has been saved. The final 10 points are designed for independent human review, which this public prototype cannot authenticate.</p></div></div><div class="panel"><h3>Submitted 30-day workplace plan</h3><p class="prewrap">${esc(a.transfer)}</p><h3>How the facilitator will score it</h3><div class="rubric">${[["0–2","No actionable change or specific evidence"],["3–5","Action identified but obstacles or verification are weak"],["6–8","Feasible action, obstacle, and reasonable observable evidence"],["9–10","Specific ownership, feasible resources, measurable evidence, and follow-up"]].map(([points,desc])=>`<div><strong>${points}</strong><span>${desc}</span></div>`).join("")}</div><p class="note">For a classroom presentation, you may enable the local facilitator simulation below. It demonstrates scoring mechanics only. It does not establish that a reviewer independently assessed this work or award a verified competency credential.</p><div class="actions">${hButton("enable-facilitator-demo","Enable facilitator scoring simulation","primary")}</div>${a.facilitatorScore!==null?`<p><strong>Previously saved simulated score:</strong> ${r.total}/100. This is not independently authenticated.</p>`:""}</div><div class="actions">${window.CWC_LEARNER?.certificateAction(state,courseReady(),allCasesDone())||""}</div>`;
 return `<div class="section-top"><div><div class="kicker">For instructors · Practice review</div><h2>Review the 30-day plan</h2><p>Review open-ended work, identify missed critical indicators, and export a locally generated record.</p></div></div><div class="layout-main"><section class="panel"><h3>Submitted learner response</h3><p><strong>Participant:</strong> ${esc(a.name||"Anonymous local participant")}</p><div class="callout"><strong>30-day implementation plan</strong><p class="prewrap">${esc(a.transfer)}</p></div><h4>Facilitator's anchored rubric</h4><div class="rubric">${[["0–2","No actionable change or specific evidence"],["3–5","Action identified but obstacles or verification are weak"],["6–8","Feasible action, obstacle, and reasonable observable evidence"],["9–10","Specific ownership, feasible resources, measurable evidence, and follow-up"]].map(([score,desc])=>`<div><strong>${score}</strong><span>${desc}</span></div>`).join("")}</div><label for="reviewer">Facilitator initials or review code (optional)</label><input id="reviewer" maxlength="80" value="${esc(a.reviewer||"")}" placeholder="Reviewer code"><label for="transferScore">Transfer-plan score (0–10)</label><input id="transferScore" type="number" min="0" max="10" step="1" value="${a.facilitatorScore===null?"":a.facilitatorScore}" placeholder="Enter score"><label for="reviewNote">Feedback and remediation notes</label><textarea id="reviewNote" rows="4" placeholder="Explain how the plan meets the rubric or needs further work.">${esc(a.facilitatorNote||"")}</textarea><div class="actions">${hButton("save-review","Save facilitator assessment","primary")}</div><div class="note tiny">This screen has no authentication and cannot verify that an independent facilitator actually reviewed the work. It is a demonstration of a human-scored workflow, not an official credentialing system.</div></section><aside class="sidepanel"><h3>Assessment gates</h3><div class="score-list"><div>Part A <strong>${r.partA}/20</strong></div><div>Part B <strong>${r.partB}/70</strong></div><div>Part C <strong>${r.manual===null?"Not reviewed":r.manual+"/10"}</strong></div><div>Total <strong>${r.manual===null?"Pending":r.total+"/100"}</strong></div></div><div class="separator"></div><p>Objective 1: <strong>${r.skillCorrect}/5</strong> (requires 4/5)</p><p>Objective 4: <strong>${r.causeCorrect}/5</strong> (requires 4/5)</p><p>Missed critical safety indicators: <strong>${r.critical}</strong> (requires zero)</p><div class="status-banner ${r.manual===null?"neutral":r.pass?"good":"bad"}">${r.manual===null?"Awaiting scored transfer plan":r.pass?"All pilot gates satisfied":"Remediation / reassessment needed"}</div><h4>Export this record</h4><div class="vertical-actions">${hButton("export-json","Download JSON report")}${hButton("export-csv","Download CSV summary")}${hButton("print","Print this page")}</div><p class="muted tiny">Reports contain learner names and scores only when the instructor-owned email service is configured. No identifying child or family information should be entered.</p></aside></div><div class="actions">${window.CWC_LEARNER?.certificateAction(state,courseReady(),allCasesDone())||""}</div>`;
}
function render(){
 const app=$('#app');
 const needsEnrollment=window.CWC_LEARNER&&!window.CWC_LEARNER.ready()&&!publicPages.includes(state.page);
 const requested=state.page;
 if(needsEnrollment)state.page='overview';
 const views={overview,chapters:chaptersView,cases:casesView,workshops:workshopsView,staff:staffView,evidence:evidenceView,assessment:assessmentView,facilitator:facilitatorView};
 const progress=overallProgress(),key=moduleKey();
 const content=['evidence','assessment','facilitator'].includes(key)&&L.modules?.[key]&&!state.introSeen[key]?introductoryLesson(key):views[state.page]();
 const showProgress=courseSteps.some(([p])=>p===state.page);
 app.innerHTML=`<div class="layout" data-screen="${state.page}"><aside class="sidebar">
 <a class="brand" href="index.html?page=overview"><span class="brand-emblem"><svg width="42" height="42" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19" fill="none" stroke="currentColor" stroke-width="1.5"/><path fill="#edc384" d="M36 9 28 28 12 39l8-19z"/><path fill="#fff" d="m12 39 8-19 8 8z"/><circle cx="24" cy="24" r="2.4" fill="#241c37"/></svg></span><span>CARE WITH<br><strong>A COMPASS</strong></span></a>
 <div class="sidebar-sub">The Director’s Desk</div>
 <button type="button" class="mobilemenu" data-action="toggle-menu" aria-controls="mainNav" aria-expanded="false">${glyph('menu',18)} Menu</button>
 <nav id="mainNav" aria-label="Course navigation">${nav()}</nav>
 <div class="sidebar-bottom"><small>Created by</small><strong>Richard Lawrence Stenlund</strong><small id="storageNote">Progress saves on this device.</small></div>
 </aside><div class="workspace">
 <header class="topbar"><div><span class="top-eyebrow">Kansas State University · EDACE 830</span><h1>${esc(navLabels[state.page])}</h1></div>
 <div class="topbar-right"><div class="utility-actions" role="group" aria-label="Training controls"><button type="button" class="utility-button" data-action="home" aria-label="Home, retain my training progress"><span aria-hidden="true">⌂</span> Home</button><button type="button" class="utility-button utility-reset" data-action="start-over" aria-label="Start Over, reset all training progress after confirmation"><span aria-hidden="true">↻</span> Start Over</button><button type="button" class="utility-button" data-action="switch-learner" aria-label="Switch learner and clear this browser's training data"><span aria-hidden="true">⇄</span> Switch Learner</button></div></div>
 </header>
 ${showProgress?`<div class="course-progress" aria-label="Course progress"><div class="course-progress-label"><strong>Course progress</strong><span id="cwc-progress-text" aria-live="polite">${progress.percent}% complete · ${progress.chapters} of 6 chapters</span></div><div class="course-progress-track" role="progressbar" aria-label="Overall training completed" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress.percent}"><span style="width:${progress.percent}%"></span></div></div>`:''}
 <main id="main" tabindex="-1">${content}</main>${state.page==='workshops'?'':window.CWC_LEARNER?.notice()||""}
 <footer><span>Care with a Compass · v11.1.1 · Richard Lawrence Stenlund</span><span>K-State · EDACE 830 · Independent academic project</span></footer>
 </div></div>${registration()}`;
 document.title=navLabels[state.page]+' | Care with a Compass';
 if(needsEnrollment)register(requested);
}


function returnHome(){go("overview");}
function clearTrainingRecords(){
 const keys=[KEY,CHAPTER_STORAGE,LAB_STORAGE,"care-with-a-compass-supervisor-v63-60q","cwc-consequence-lab-v10","cwc-consequence-lab-v10.7.19","cwc-consequence-lab-completed","cwc-consequence-lab-guided-v10"];
 try{
  for(const store of [localStorage,sessionStorage])for(const key of keys)store.removeItem(key);
  return true;
 }catch(e){window.alert("Could not clear the training records. Check this browser's storage settings before starting another learner.");return false;}
}
function startOverTraining(){
 if(!window.confirm("Start the course over? This clears your course work, planner, certificate date and unsent reports. Your enrollment and separate workshop practice will stay on this device.")||!clearTrainingRecords())return;
 window.CWC_LEARNER?.resetProgress();
 window.CWC_BUDGET?.reset();
 state=initial();facilitatorDemoUnlocked=false;
 updateRoute();render();
 window.scrollTo({top:0,behavior:"auto"});
}
// The course and workshop library share navigation but have separate records.
function workshopQuery(raw){
 const params=new URLSearchParams(raw);
 if(params.has('resume'))return 'resume=1';
 for(const key of ['class','case']){
  const value=params.get(key);
  if(value&&/^[a-z]{1,24}$/.test(value))return key+'='+value;
 }
 return '';
}
let workshopRoute=workshopQuery(window.location.search),resumeChapter=false;
function workshopsView(){
 const query=workshopRoute?'&amp;'+workshopRoute:'';
 return `<iframe id="workshopFrame" class="course-frame" src="workshops.html?v=11.1.1${query}" title="Optional workshops and practice scenarios"></iframe>`;
}
function updateRoute(){
 try{
  const params=new URLSearchParams(state.page==='workshops'?workshopRoute:'');
  params.set('page',state.page);
  if(pendingChapterJump&&state.page==='chapters')params.set('chapter',String(pendingChapterJump));
  history.replaceState(null,'','?'+params.toString());
 }catch{}
}
function go(page,continuing=false){
 if(!canOpen(page))return;
 if(window.CWC_LEARNER&&!window.CWC_LEARNER.ready()&&!publicPages.includes(page))return register(page);
 if(page==='cases'&&!canOpenCase(state.caseId))state.caseId=D.cases[0].id;
 resumeChapter=page==='chapters'&&continuing;
 pendingChapterJump=null;
 if(page==='workshops')workshopRoute='';
 state.page=page;save();updateRoute();render();
 $('#main')?.focus({preventScroll:true});
 window.scrollTo({top:0,behavior:'auto'});
}
function frameTop(frame){
 if(frame.getBoundingClientRect().top<0)frame.scrollIntoView({block:'start',behavior:'instant'});
}
window.addEventListener('message',e=>{
 const frame=$('#workshopFrame');
 if(!frame||e.source!==frame.contentWindow||e.origin!==window.location.origin||e.data?.app!=='cwc-workshop')return;
 if(e.data.kind==='top'){frameTop(frame);return}
 if(e.data.kind==='route'){workshopRoute=workshopQuery(e.data.query);updateRoute();return}
 const height=Number(e.data.height);
 if(e.data.kind==='height'&&Number.isFinite(height)&&height>60&&height<50000)frame.style.height=Math.ceil(height+5)+'px';
});

function download(name,body,type){const blob=new Blob([body],{type}),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download=name;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function report(){
 const a=state.assessment,r=assessScores();
 return {application:"Care with a Compass",version:"11.1.1",generatedAt:new Date().toISOString(),participant:a.name||"Anonymous local participant",scores:{diagnostic:r.partA,capstone:r.partB,transfer:r.manual,total:r.manual===null?null:r.total},mastery:{objective1:r.skillCorrect,objective4:r.causeCorrect,criticalSafetyErrors:r.critical,provisionalStatus:r.manual===null?"facilitator review pending":r.pass?"all pilot gates met":"remediation required"},responses:{diagnostic:a.diagnostic,capstone:a.capstone,transferPlan:a.transfer},facilitator:{reviewer:a.reviewer,notes:a.facilitatorNote,reviewMode:"Unverified local scoring simulation"},warning:"This browser cannot authenticate the scorer, verify first attempts, or issue an accredited/verified competency credential."};
}
function csv(x){return '"'+String(x??"").replace(/"/g,'""')+'"';}
document.addEventListener("submit",e=>{if(e.target?.id!=="cwc-learner-form")return;e.preventDefault();if(window.CWC_LEARNER?.enroll()){state.assessment.name=window.CWC_LEARNER.profile().name;save();
 if(registerTarget==='lab-start'){
  const frame=$('#consequenceLabFrame');$('#course-signup')?.close();
  if(frame){frame.contentWindow.postMessage({app:'cwc-course',kind:'begin-lab'},location.origin);return;}
  return go('cases');
 }
 if(registerTarget)return go(registerTarget);resumeLinear();}});
document.addEventListener("click",e=>{
 const scrollLink=e.target.closest('a[data-jump="library"]');
 if(scrollLink){e.preventDefault();const shelf=$('#workshop-library');shelf.focus({preventScroll:true});shelf.scrollIntoView({block:'start'});return;}
 const btn=e.target.closest("button[data-action]");if(!btn)return;
 const action=btn.dataset.action;
 if(action==="toggle-menu"){const isOpen=$('#mainNav').classList.toggle('expanded');btn.setAttribute('aria-expanded',String(isOpen));return;}
 if(action==="open-registration")return register(btn.dataset.page);
 if(action==="close-registration")return $('#course-signup').close();
 if(action==="term"){const wasOpen=btn.getAttribute("aria-expanded")==="true";hideDefinitions();if(!wasOpen)btn.setAttribute("aria-expanded","true");return;}
 if(action==="complete-lesson"){const key=moduleKey();if(!L.modules?.[key])return;state.introSeen[key]=true;save();render();$("#main")?.focus({preventScroll:true});return window.scrollTo(0,0);}
 if(action==="print-completion-certificate")return window.CWC_LEARNER?.certificatePrint(state,courseReady(),allCasesDone());
 if(action==="enable-facilitator-demo"){if(!state.assessment.submitted)return;facilitatorDemoUnlocked=true;return render();}
 if(action==="start-training"){if(window.CWC_LEARNER&&!window.CWC_LEARNER.ready()){register();return;}return resumeLinear();}
 if(action==="home")return returnHome();
 if(action==="start-over")return startOverTraining();
 if(action==="switch-learner"){if(!window.confirm("Switch learner? This clears the current learner’s course, planner, workshop practice, unsent reports and certificate from this browser. Continue?"))return;if(!clearTrainingRecords())return;try{localStorage.removeItem("cwc-workshops-11")}catch{}window.CWC_LEARNER?.forgetLearner();window.CWC_BUDGET?.reset();state=initial();facilitatorDemoUnlocked=false;updateRoute();window.scrollTo(0,0);return render();}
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
 if(action==="export-json"){if(!state.assessment.submitted)return;return download("Care_with_a_Compass_v11.1.1_Assessment_Report.json",JSON.stringify(report(),null,2),"application/json;charset=utf-8");}
 if(action==="export-csv"){if(!state.assessment.submitted)return;const r=report(),s=r.scores,m=r.mastery;const fields=["version","participant","diagnostic","capstone","transfer","total","objective1","objective4","criticalSafetyErrors","status","reviewer"];const values=[r.version,r.participant,s.diagnostic,s.capstone,s.transfer,s.total,m.objective1,m.objective4,m.criticalSafetyErrors,m.provisionalStatus,r.facilitator.reviewer];return download("Care_with_a_Compass_v11.1.1_Assessment_Summary.csv",fields.map(csv).join(",")+"\n"+values.map(csv).join(",")+"\n","text/csv;charset=utf-8");}
 if(action==="print")return window.print();
});
document.addEventListener("keydown",e=>{if(e.key==="Escape")hideDefinitions();});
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
 if(label)label.textContent=progress.percent+"% complete · "+progress.chapters+" of 6 chapters";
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
 if(e.key===null||e.key===LAB_STORAGE||e.key===CHAPTER_STORAGE||e.key==="cwc-workshops-11"){if(state.page==="overview"&&!$("#course-signup")?.open)render();else refreshProgress();}
});
window.addEventListener("message",e=>{const frame=document.getElementById("consequenceLabFrame");if(!frame||e.source!==frame.contentWindow||e.origin!==window.location.origin||e.data?.app!=="cwc-consequence-lab")return;if(e.data.kind==="lab-completed"){refreshProgress();return;}
 if(e.data.kind==="open-journal")return go("evidence");
 if(e.data.kind==="register-lab")return register('lab-start');
 if(e.data.kind==="top")return frameTop(frame);
 if(e.data.kind!=="lab-height")return;const h=Number(e.data.height);if(Number.isFinite(h)&&h>200)frame.style.height=Math.min(30000,Math.ceil(h+20))+"px";});
 window.addEventListener("message",e=>{const frame=document.getElementById("chaptersFrame");if(!frame||e.source!==frame.contentWindow||e.origin!==window.location.origin)return;const data=e.data;if(data?.app!=="care-with-a-compass")return;if(data.kind==="open-lab")return go('cases');
 if(data.kind==="top")return frameTop(frame);
 if(data.kind==="chapter-progress"){refreshProgress();return;}
if(data.kind==="chapter-submit-request"){
 const payload=data.payload||{},ch=Number(payload.chapter);
 const actual=courseProgress().done;
 if(!Number.isInteger(ch)||ch<1||ch>6||actual<1)return;
 if(!window.CWC_LEARNER?.ready()){
  frame.contentWindow.postMessage({app:"care-with-a-compass",kind:"chapter-submit-status",chapter:ch,status:"failed",error:"To send a report, return Home and enroll with the course button. Your work stays on this device."},window.location.origin);return;
 }
 Promise.resolve(window.CWC_LEARNER.submitChapter(payload)).then(status=>{
  if(frame.contentWindow===e.source)frame.contentWindow.postMessage({app:"care-with-a-compass",kind:"chapter-submit-status",chapter:ch,status,error:status==="sent"?"":(window.CWC_LEARNER.reportError(ch)||"")},window.location.origin);
 }).catch(()=>{
  if(frame.contentWindow===e.source)frame.contentWindow.postMessage({app:"care-with-a-compass",kind:"chapter-submit-status",chapter:ch,status:"failed",error:"The result could not be confirmed. Check Formspree submissions before retrying."},window.location.origin);
 });
 return;
}if(data.kind==="course-height"&&Number.isFinite(Number(data.height))){const wanted=Math.max(240,Math.min(25000,Math.ceil(Number(data.height)+10)));if(Math.abs(frame.getBoundingClientRect().height-wanted)>2)frame.style.height=wanted+"px";}});
if(!canOpen(state.page))state.page="overview";
 if(state.page==="cases"&&!canOpenCase(state.caseId))state.caseId=D.cases[0].id;
 render();
})();
