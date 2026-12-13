(()=>{
'use strict';
const access=window.CWC_ACCESS;
if(!access?.active())return;
const VERSION='11.5.2';
const E=window.CWC11, catalog=window.CWC_WORKSHOPS, host=document.getElementById('work'), K=access.key('cwc-workshops-11');
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const btn=(a,t,cl='',v='')=>`<button class="${cl}" data-act="${a}" data-value="${esc(v)}">${t}</button>`;
const refs=ls=>`<div class="refs">${ls.map(([label,url])=>url.startsWith('https://')?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`:'').join('')}</div>`;
const fold=(name,body,css='box',open=false)=>`<details class="${css}" ${open?'open':''}><summary>${name}</summary>${body}</details>`;
const page=(content,wide=false)=>{
 const message=notice||(!canSave?'Saving is unavailable. Keep this tab open and download your review before leaving.':'');
 window.closeGloss(false);
 host.innerHTML=(message?'<p role="status" class="strip">'+esc(message)+'</p>':'')+(wide?content:'<div class="read">'+content+'</div>');
 notice='';
 const head=host.querySelector('#focushead');
 if(head)head.tabIndex=-1;
 (head||host).focus({preventScroll:true});window.scrollTo(0,0);
 if(window.parent&&window.parent!==window&&location.origin!=='null')window.parent.postMessage({app:'cwc-workshop',kind:'top'},location.origin);
};
const roster=p=>`${E.types[p.t][0]} · ${p.n} ${p.t==='I'?'infants':'children'}${'FL'.includes(p.t)?' ('+p.i+' under two)':''} · ${p.a} ${p.a===1?'adult':'adults'}`;
const validId=id=>typeof id==='string'&&Object.hasOwn(E.cases,id);
const chapter=()=>catalog[group],key=()=>chapter().key;
const chapterOf=id=>catalog[E.cases[id].group].key;
const embedded=window.parent&&window.parent!==window&&location.origin!=='null';
const empty=()=>({past:{},recent:{},runs:{},stages:{},lastCase:{},lastKey:null,queues:{},completedByKey:{},reflections:{},run:null,queue:[],completed:[]});
let db=empty(),group=0,tmp,view='chapter',stage='lesson',currentId=null;
let snapshot=null,canSave=true,unsaved=false,notice='';
const current=()=>db.runs[currentId];
const complete=id=>!!db.past[id]?.done;
const pending=id=>db.runs[id]&&db.runs[id].mode!=='end';
const count=()=>chapter().items.filter(c=>complete(c.id)).length;
const completed=()=>db.completedByKey[key()]||[];
const validRun=s=>s&&validId(s.id)&&s.p&&E.cases[s.id].profiles.includes(s.p.t)&&
 Array.isArray(s.order)&&s.order.length===6&&Array.isArray(s.log)&&
 (s.mode==='play'&&s.log.length<6||['feedback','end'].includes(s.mode)&&s.log.length>0&&s.log.length<=6);

// v11.1 saved one live attempt, one queue, plus records for the latest set.
// Recover those exact branches and the earlier completion flags on first read.
function restore(old){
 const data=empty();
 for(const field of ['past','recent','stages','lastCase','reflections']){
  if(old[field]&&typeof old[field]==='object'&&!Array.isArray(old[field]))data[field]=old[field];
 }
 const legacy=!old.runs;
 for(const g of catalog){
  if(data.stages[g.key]==='guide')data.stages[g.key]='lesson';
  const belongs=id=>validId(id)&&chapterOf(id)===g.key;
  const records=legacy?old.completed:old.completedByKey?.[g.key];
  const finished=Array.isArray(records)?records.filter(r=>validRun(r)&&r.mode==='end'&&belongs(r.id)):[];
  data.completedByKey[g.key]=finished;
  for(const r of finished){
   if(!r.log.at(-1).stop)data.past[r.id]={...data.past[r.id],done:true};
   data.runs[r.id]=r;
  }
  for(const {id} of g.items){
   const run=legacy?old.run:old.runs[id];
   if(validRun(run)&&run.id===id)data.runs[id]=run;
  }
  const queue=legacy?old.queue:old.queues?.[g.key];
  data.queues[g.key]=Array.isArray(queue)?[...new Set(queue.filter(belongs))]:[];
 }
 if(validRun(old.run)){
  const {id}=old.run,k=chapterOf(id);
  data.run=data.runs[id]||old.run;
  data.lastCase[k]??=id;
  data.stages[k]??='scenarios';
  data.queue=data.queues[k];
  data.completed=data.completedByKey[k];
 }
 data.lastKey=old.lastKey||(data.run?chapterOf(data.run.id):null);
 return data;
}
function load(){
 if(!access.active()||!canSave)return false;
 let text;
 try{text=localStorage.getItem(K)}catch{noSave();return false}
 if(text===snapshot)return false;
 snapshot=text;db=empty();
 if(text===null)return true;
 try{db=restore(JSON.parse(text))}
 catch{notice='Saved progress could not be read. Your original data is still on this device.';noSave()}
 return true;
}
function noSave(){
 canSave=false;
 document.getElementById('save-note').textContent='Saving is unavailable. Export your review before leaving.';
}
function store(changedAttempt=false){
 if(!access.active())return;
 if(canSave)try{
  const text=JSON.stringify(db);
  if(text!==snapshot)localStorage.setItem(K,text);
  snapshot=text;return;
 }catch{noSave()}
 if(changedAttempt)unsaved=true;
}
window.addEventListener('beforeunload',e=>{if(unsaved&&access.active()){e.preventDefault();e.returnValue=true}});
function markStage(){
 db.lastKey=key();db.stages[key()]=stage;
}
// Keep the active screen separate from the saved "last used" pointer. Another
// open tab can advance an unrelated case without redirecting this one.
function saveAttempt(s,changed=true){
 stage='scenarios';currentId=s.id;markStage();
 db.lastCase[key()]=s.id;db.runs[s.id]=s;
 db.run=s;db.queue=db.queues[key()]||[];db.completed=completed();
 store(changed);
}
function route(suffix=''){
 const q='class='+key()+'&stage='+stage+suffix;
 try{history.replaceState(null,'','workshops.html?'+q)}catch{}
 if(embedded)window.parent.postMessage({app:'cwc-workshop',kind:'route',query:q},location.origin);
}
function leave(kind){
 if(embedded)return window.parent.postMessage({app:'cwc-workshop',kind,chapter:group+7},location.origin);
 location.href=kind==='chapters'?'index.html#chapters':group===5?'index.html?page=assessment':'index.html?chapter='+(group+8);
}
const onward=()=>btn('next-chapter',group<5?'Chapter '+(group+8)+' · '+esc(catalog[group+1].title)+' →':'Continue to final assessment →','action lesson-next-button');
function nextId(){
 const ids=chapter().items.map(c=>c.id),last=db.lastCase[key()];
 return ids.find(id=>id===last&&pending(id))||ids.find(pending)||
  (db.queues[key()]||[]).find(id=>!complete(id))||ids.find(id=>!complete(id));
}
const UI=window.CompassChapter,Lessons=window.CompassFieldLessons;
const number=()=>group+7,lessonData=()=>window.CompassDirectorLessons[key()];
const stageLabel=name=>window.parent===window?'Chapter '+number()+' of 12 · '+name:name;
function progress(){
 const decisions=chapter().items.reduce((n,c)=>n+(complete(c.id)?6:Math.min(5,db.runs[c.id]?.log.length||0)),0);
 const hint=count()+' of 3 scenarios complete';
 return UI.progress(number(),Math.round(100*decisions/18),hint,false,view==='run');
}
function scenarioList(){
 return fold('Choose or revisit a scenario · '+count()+' of 3 complete',
  '<div class="list">'+chapter().items.map((c,i)=>{
   const s=db.runs[c.id],status=pending(c.id)?(s.mode==='feedback'?'Resume feedback for decision '+s.log.length:'Resume at decision '+(s.log.length+1)):s?.log.at(-1)?.stop?'Review safety stop':complete(c.id)?(s?'Review':'Complete'):'Start';
   return `<button class="tile" data-act="choose" data-value="${c.id}"><i>0${i+1}</i><span><span class="label">${esc(c.topic)} · ${status}</span><strong>${esc(c.title)}</strong></span><b aria-hidden="true">›</b></button>`;
  }).join('')+'</div>'+(canSave?'<p class="meta">Each scenario saves separately on this device.</p>':''),'scenario-index');
}
function showChapter(remember=true){
 // Older bookmarks for the guidance step now open the complete lesson.
 stage='lesson';view='chapter';currentId=null;
 if(remember){markStage();store()}
 route();
 const g=chapter(),ch=number(),l=lessonData(),next=nextId(),done=count()===3;
 document.title='Chapter '+ch+' · '+g.title+' | Care with a Compass v'+VERSION;
 const hasPractice=g.items.some(c=>db.runs[c.id]),resume=next&&pending(next);
 const label=(hasPractice?'Resume':'Start')+' Chapter '+ch+' practice';
 const action=done&&!resume?onward():btn('class',label+' →','action lesson-next-button');
 const quick=hasPractice?`<div class="lesson-quick-start"><p>${resume?'You paused during “'+esc(E.cases[next].title)+'”':done?'You can review each scenario below.':'Return to this lesson at any time during practice.'}</p>${action}</div>`:'';
 const html=UI.lesson({
  chapter:ch,stage:stageLabel('Lesson'),title:g.title,subtitle:l.subtitle,progress:progress(),quick,
  content:Lessons.content(g),
  action:UI.nextStep({
   kicker:done?'LESSON COMPLETE':'CHAPTER PRACTICE',
   title:done?'You’ve completed all three scenarios.':'Put your judgment to work',
   copy:done?'Revisit your decisions or try a different path.':'Make six decisions in each of three scenarios. What you choose changes what happens next.',
   button:action
  }),
  sources:scenarioList()+Lessons.sources(g)
 });
 page('<div class="standalone-links">'+btn('chapters','← All chapters','flat')+'</div>'+html+
  '<div class="facilitator-link">'+btn('guide','Facilitator notes for this chapter','flat')+'</div>',true);
}
function guide(){
 view='facilitator';const x=catalog[group];
 page(`<div class="row">${btn('home','← Back to chapter','flat')}${btn('print','Print guide')}</div>
 <span class="label">Facilitator guide · ${x.title}</span><h1>Teach this chapter</h1>
 <div class="panel"><h2>What participants will practice</h2><p>${x.desc}</p><p>Use made-up names and remove identifying details from the plan. Give everyone a moment to decide what they would do. Then ask one person to lead, another to check the source and a third to listen for anything the team missed in the handoff. Rotate roles between cases.</p>
 <h3>Suggested two-hour session</h3><ol><li>15 minutes to introduce the policy and assign roles.</li><li>60 minutes for three cases. Explain each choice aloud before opening the feedback.</li><li>20 minutes to compare the decisions with your site’s procedures.</li><li>15 minutes to replay a case with different facts.</li><li>10 minutes to agree on a change, who will make it and when you’ll check the result.</li></ol>
 <p>Listen for the decision, the reason behind it and who takes responsibility next. If someone misses a step, practice it together and try again with a different case.</p></div>
 ${x.items.map(c=>`<div class="panel"><span class="label">${c.topic}</span><h2>${esc(c.title)}</h2>${c.facilitatorNote?'<p class="tip"><b>Facilitator note</b><br>'+esc(c.facilitatorNote)+'</p>':''}<p>${esc(c.principle)}</p><p><b>Ask the group</b><br>${esc(c.prompt)}</p><p><b>Take back to work</b><br>${esc(c.output)}</p>${refs(c.links)}</div>`).join('')}
 <div class="panel"><h2>California training requirements</h2><p>From January 1, 2027, train new staff and volunteers on your plan before starting and annually. Practice at least quarterly on every shift. Vary the emergency type by quarter. For actual drills, record the date, type and participating staff and volunteer names. Keep the shift and time in your log. Review the plan every year and document the review with a signature and date.</p>
 <p>From October 1, 2027, covered caregivers need 12 annual hours across nine topics through qualified sources. These scenarios are supplemental exercises. Their scores do not certify competence, count as a facility drill or replace required courses. Obtain qualified review before adopting an exercise at your site.</p>
 <p>In a real emergency, follow your site plan and the instructions of emergency responders. Contact emergency services if anyone is in immediate danger.</p>
 ${refs([['CDSS · PIN 26-11-CCP, pp. 4–6','https://www.cdss.ca.gov/Portals/9/CCLD/PINs/2026/CCP/PIN%2026-11-CCP.pdf#page=4'],['California · HSC §1596.868','https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=HSC&sectionNum=1596.868.'],['AB 190 · §16, annual topics','https://legiscan.com/CA/text/AB190/id/3459471'],['CDSS · Training sources','https://www.cdss.ca.gov/inforesources/cdss-programs/community-care-licensing/child-care-licensing/resources-for-providers/training-and-educational-resources']])}</div>`);
}
function openCase(id){
 if(!validId(id))return;
 group=E.cases[id].group;
 const s=db.runs[id];
 if(s){saveAttempt(s,false);return display()}
 setup(id);
}
function nextCase(){
 const id=nextId();
 if(!id)return showChapter();
 if(db.runs[id]?.mode==='end'&&!complete(id))return setup(id,db.runs[id].p.t);
 openCase(id);
}
// Start in the first decision. Roster controls are optional and remain
// editable until a response is recorded. Keep a valid saved roster on disk.
function setup(id,t){
 const c=E.cases[id];group=c.group;
 if(pending(id))return openCase(id);
 const seed=E.fresh(),p=E.profile(id,t||c.profiles[0],seed),b=E.bounds(id,p.t);
 const previous=db.past[id]?.p;
 if(previous&&p.n===previous.n&&p.t===previous.t){
  const alt={...p,n:p.n===b.max?p.n-1:p.n+1};if(alt.t==='I')alt.i=alt.n;
  if(E.check(id,alt).ok)Object.assign(p,alt);else if(p.a<8)p.a++;
 }
 const s=E.make(id,p,db.recent[id],seed);
 if([0,1].includes(db.past[id]?.outcome))s.outcome=1-db.past[id].outcome;
 const earlier=db.runs[id];
 if(earlier&&support(earlier).active)s.needsReview=true;
 db.recent[id]=s.mask;db.past[id]={...db.past[id],p,outcome:s.outcome};
 const todo=chapter().items.map(c=>c.id).filter(v=>v!==id&&!complete(v));
 const queue=(db.queues[key()]||[]).filter(v=>todo.includes(v));
 const fresh=todo.filter(v=>!queue.includes(v));
 db.queues[key()]=queue.concat(fresh.length>1?E.shuffle(fresh,E.random(seed)):fresh);
 saveAttempt(s);display();
}
function settings(s){
 const {id}=s,p=tmp.p,b=E.bounds(id,p.t),c=E.cases[id];
 function slider(k,name,lo,hi){
  return `<label class="slider"><span>${name} <output id="val${k}">${p[k]}</output></span><input type="range" min="${lo}" max="${hi}" value="${p[k]}" data-field="${k}"></label>`;
 }
 return `<details id="config"><summary>Adjust the setting and staffing</summary><label>Program type<select id="site">${[...c.profiles].map(k=>`<option ${k===p.t?'selected':''} value="${k}">${E.types[k][0]}</option>`).join('')}</select></label>
 <p class="meta">You’re the director at a center or the licensee in a family child care home. Choose from the settings that fit this case. Assume the adults listed here are qualified for their roles.</p>
 <div class="values">${slider('n',p.t==='I'?'Infants':'Total children',b.min,b.max)}${slider('a','Eligible adults',b.minStaff,8)}${b.home?slider('i','Under two',b.minInf,4):''}</div>
 <p class="notice" id="status" role="status"></p>
 <p id="expanded" class="meta" hidden>Expanded capacity assumes qualifying school-age children and all required notices and permissions.</p>
 ${refs([['Staffing rule · §'+E.types[p.t][2],'https://www.law.cornell.edu/regulations/california/22-CCR-'+E.types[p.t][2]]])}</details>`;
}
function update(changed=false){
 const s=current();if(!s||s.log.length||s.mode!=='play')return;
 const {id,p}=tmp;if(p.t==='I')p.i=p.n;
 const v=E.check(id,p),status=document.getElementById('status');
 status.textContent=(v.ok?'':v.need?'Increase the number of adults or reduce attendance. ':'')+v.reason;
 document.getElementById('expanded').hidden=!(v.ok&&'FL'.includes(p.t)&&(p.n>12||p.n>6&&v.need===1));
 status.className='notice'+(v.ok?'':' bad');
 for(const el of host.querySelectorAll('[data-act="pick"]'))el.disabled=!v.ok;
 document.getElementById('roster').textContent=roster(p);
 if(changed&&v.ok){s.p={...p};(db.past[id]??={}).p=s.p;saveAttempt(s)}
}
function support(s){
 // Reconstruct the same coaching after reload. Two misses bring back
 // the lesson. Two sound decisions fade the extra prompts.
 let active=!!s.needsReview,misses=0,sound=0;
 for(const entry of s.log){
  if(entry.stop||entry.grade<2){
   sound=0;misses++;if(entry.stop||misses>=2)active=true;
  }else{misses=0;if(++sound>=2)active=false}
 }
 return {active,nudge:misses>0||active};
}
function reviewLesson(){
 return UI.review(Lessons.content(chapter()))+UI.glossaryBox;
}
function relatedLesson(c,d){
 return `<details open class="v8-worked-example focused-review"><summary>Review this part of the lesson</summary><div class="lesson">${Lessons.reminder(chapter(),c.id,(d.k||d.key)==='staffing',d.links)}</div></details>`;
}
function display(){
 const s=current();if(!s)return showChapter(false);
 view='run';group=E.cases[s.id].group;stage='scenarios';route('&case='+s.id+'&resume=1');
 const c=E.cases[s.id],n=s.log.length,ans=s.mode==='feedback',last=s.log.at(-1),end=s.mode==='end',help=support(s);
 document.title=c.title+' | Care with a Compass v'+VERSION;
 const back=btn('home','← Back to Chapter '+number(),'flat');
 if(end)return review(s,c,back);
 const step=ans?n-1:n;
 const intro=UI.heading(stageLabel('Practice scenario'),chapter().title)+progress();
 const tag=`<span class="tag">${'FL'.includes(s.p.t)?'You are the licensee':'You are the director'}</span><span class="tag">Decision ${step+1} of 6</span>
 <span class="tag" id="roster">${esc(roster(s.p))}</span>`;
 if(ans){
  const result=last.stop?'Safety stop':last.grade===3?'A well-supported decision':last.grade===2?'Defensible, with conditions':last.grade===1?'Partly effective':'Consider the consequences';
  page(intro+`<section class="card">${tag}<h2>${esc(c.title)}</h2>
  <div class="feedback ${last.grade<2?'review':last.grade===2?'acceptable':''}" role="status">
  <div class="row"><h3>${result}</h3><strong>${last.grade} / 3</strong></div>
  <p><strong>Your decision</strong></p><p>${esc(last.selected)}</p><p>${esc(last.why)}</p>
  ${last.grade!==3?'<h3>A stronger response</h3><p>'+esc(last.better)+'</p>':''}
  ${last.stop?'<p class="bad">This safety issue ends the scenario. Review the lesson before trying again.</p>':''}
  <div class="scenario-references"><strong>What supports this decision</strong>${refs(last.links)}</div></div>
  ${help.active&&(last.grade<2||last.stop)?relatedLesson(c,last):''}
  ${fold('Compare the other responses',last.alternatives.map(([t,w])=>`<p><strong>${esc(t)}</strong><br>${esc(w)}</p>`).join(''),'advice')}
  <div class="actions">${btn('next',(n===6||last.stop)?'Review this case →':'Next decision →','action')}</div>
  </section>`+reviewLesson()+back,true);
  return;
 }
 tmp={id:s.id,p:{...s.p}};
 const d=E.scene(s),hint=fold(help.nudge?'Before you choose':'Need a hint?',`<p>${esc(d.hint)}</p>`,'v8-guide decision-hint',help.nudge);
 page(intro+`<section class="card">${tag}
 <h2>${esc(c.title)}</h2>${d.lead?'<p>'+esc(d.lead)+'</p>':''}
 <p class="decision-question"><strong>${esc(d.q)}</strong></p>
 ${!n?settings(s):''}
 ${help.active?(d.k==='staffing'?relatedLesson(c,d):'<aside class="concept-card"><strong>Think about your next decision</strong><p>'+esc(lessonData().topics.find(t=>t.id===s.id).check)+'</p></aside>'):''}
 ${hint}
 <div class="choices">${d.order.map((ix,j)=>btn('pick','<span class="letter">'+String.fromCharCode(65+j)+'</span><span>'+esc(d.choices[ix][0])+'</span>','choice',j)).join('')}</div>
 <p class="meta">You can use a hint or review the lesson without losing points.</p>
 </section>`+reviewLesson()+back,true);
 if(!n)update();
}
function reflectionHtml(){
 const saved=db.reflections[key()]||{},l=lessonData();
 return `<section class="card"><h2>What would you do at your program?</h2><p>${esc(l.reflection)}</p>
 <label for="reflection">Write your response</label>
 <textarea id="reflection" rows="4" maxlength="3000" placeholder="Use a fictional example. Leave out names and private details.">${esc(saved.text||'')}</textarea>
 <div class="actions">${btn('compare','Compare with an example','action secondary')}</div>
 <div class="note" tabindex="-1" id="reflection-example" ${saved.compared?'':'hidden'}><strong>One director’s approach</strong><p>${esc(l.sample)}</p></div></section>`;
}
function review(s,c,back){
 const stop=s.log.at(-1).stop,weak=s.log.find(v=>v.grade<3);
 page(UI.heading(stageLabel(stop?'Safety stop':'Case review'),c.title)+progress()+`<section class="card">
 <span class="tag">${s.log.length} of 6 decisions</span>
 <div class="row"><h2>${E.total(s)} / 18 points</h2><span class="dim">Full points on ${s.log.filter(v=>v.grade===3).length} of ${s.log.length}</span></div>
 <p>${esc(stop?s.log.at(-1).why:c.principle)}</p>
 ${weak&&!stop?'<div class="tip"><h3>Try this on a replay</h3>'+esc(weak.better)+'</div>':''}
 <h3>${stop?'Before you try again':'What happens next?'}</h3><p>${esc(stop?c.prompt:c.closing[(s.outcome+s.log.filter(v=>v.grade<3).length)%2])}</p>
 <h3>Back at your site</h3><p>${esc(c.output)}</p>
 ${stop||support(s).active?relatedLesson(c,s.log.at(-1)):''}
 </section>
 ${count()===3&&!stop?reflectionHtml():''}
 <div class="actions">${stop?'':count()===3?onward():btn('following','Next scenario →','action')}${btn('again',stop?'Try again with new facts':'Replay with new facts',stop?'action':'action secondary')}${back}</div>
 ${reviewLesson()}
 ${completed().length>1?'<section class="panel"><h2>Chapter progress</h2>'+completed().map(r=>'<p>'+esc(E.cases[r.id].title)+' · '+E.total(r)+'/18'+(r.log.at(-1).stop?' · Safety stop':'')+'</p>').join('')+'</section>':''}
 ${fold('Review each decision',s.log.map((v,i)=>`<div class="review"><span class="label">Decision ${i+1} · ${v.grade}/3</span><p>${esc(v.question)}</p><div class="quote">${esc(v.selected)}</div><p>${esc(v.why)}</p>${v.grade===3?'':'<p><b>Try instead</b> '+esc(v.better)+'</p>'}${refs(v.links)}</div>`).join(''))}
 <div class="actions">${btn('save','Download this case')}${completed().length>1?btn('save-class','Download chapter record'):''}${btn('print','Print review')}</div>
 <p class="notice">Your score reflects your choices in this scenario. Keep the review for practice. It doesn’t count as a certificate, a drill record or proof of state training hours.</p>`,true)
}
function exportRecord(wholeClass){
 const records=wholeClass?completed():[current()];
 const data={program:'Care with a Compass',version:VERSION,purpose:'Anonymous chapter practice only',attempts:records.map(s=>({title:E.cases[s.id].title,score:E.total(s),maximum:18,setting:roster(s.p),seed:s.seed,variation:s.mask,safetyStop:s.log.at(-1).stop,decisions:s.log,siteTask:E.cases[s.id].output}))};
 const a=document.createElement('a');a.download=wholeClass?'Compass-class-'+catalog[group].key+'.json':'Compass-practice-'+current().id+'.json';
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
 if(!Object.values(db.reflections).some(r=>r.text)&&!Object.values(db.runs).some(s=>s.mode!=='end'||!records.some(r=>r.id===s.id&&r.seed===s.seed)))unsaved=false;
}
function sync(){
 if(!access.active())return true;
 const before=JSON.stringify(current());
 if(!load())return false;
 if(!snapshot){showChapter(false);return true}
 if(before!==JSON.stringify(current())&&view==='run'){
  notice='This scenario changed in another tab. Here is your latest saved step.';
  display();return true;
 }
 if(view==='chapter')showChapter(false);
 return false;
}
window.addEventListener('storage',e=>{if(e.key===K||e.key===null)sync()});
host.addEventListener('input',e=>{
 if(e.target.id==='reflection'){
  const text=e.target.value;
  if(sync())return;
  db.reflections[key()]={text,compared:false};store(true);
  document.getElementById('reflection-example').hidden=true;return;
 }
 let k=e.target.dataset.field;if(!k||sync())return;
 tmp.p[k]=Number(e.target.value);document.getElementById('val'+k).textContent=tmp.p[k];update(true);
});
host.addEventListener('change',e=>{
 if(e.target.id!=='site'||sync())return;
 const s=current(),t=e.target.value;
 if(s.log.length||!E.cases[s.id].profiles.includes(t))return;
 s.p=E.profile(s.id,t,s.seed);(db.past[s.id]??={}).p=s.p;saveAttempt(s);display();
 document.getElementById('config').open=true;document.getElementById('site').focus();
});
host.addEventListener('click',e=>{
 const el=e.target.closest('button[data-act]');if(!el)return;
 const a=el.dataset.act,v=el.dataset.value;
 if(a==='chapters')return leave('chapters');
 if(a==='next-chapter')return leave('next');
 // Re-read before any write, including clicks that beat the storage event.
 if(sync())return;
 const s=current();
 if(a==='compare'){
  const el=document.getElementById('reflection'),text=el.value;
  if(!text.trim()){el.focus();return}
  db.reflections[key()]={text,compared:true};store(true);
  const note=document.getElementById('reflection-example');note.hidden=false;note.focus();return;
 }
 if(a==='home')return showChapter();
 if(a==='choose')return openCase(v);
 if(a==='guide')return guide();
 if(a==='class'){
  const fresh=chapter().items.map(c=>c.id).filter(id=>!complete(id));
  if(!fresh.length||chapter().items.some(c=>pending(c.id))||(db.queues[key()]||[]).length)return nextCase();
  if(fresh.length===1)return nextCase();
  return openCase(E.shuffle(fresh,E.random(E.fresh()))[0]);
 }
 if(a==='following')return nextCase();
 if(a==='again')return setup(s.id,s.p.t);
 if(a==='pick'){
  if(!s||s.mode!=='play'||!s.log.length&&!E.check(s.id,tmp.p).ok)return;
  if(!E.decide(s,Number(v),!!host.querySelector('.decision-hint[open]')))return;
  saveAttempt(s);return display();
 }
 if(a==='next'){
  E.advance(s);
  if(s.mode==='end'){
   const r=db.past[s.id]??={p:s.p,outcome:s.outcome};
   r.done=!!r.done||!s.log.at(-1).stop;
   db.completedByKey[key()]=completed().filter(v=>v.id!==s.id).concat(s);
  }
  saveAttempt(s);return display();
 }
 if(a==='save'||a==='save-class')return exportRecord(a==='save-class');
 if(a==='print'){for(const d of host.querySelectorAll('details'))d.open=true;return window.print()}
});
function init(){
 if(!access.active())return;
 load();
 const q=new URLSearchParams(location.search),id=q.get('case'),k=q.get('class');
 if(validId(id))return openCase(id);
 const target=catalog.findIndex(g=>g.key===k);
 group=target<0?0:target;
 if(q.get('stage')==='scenarios'||q.has('resume')&&!q.get('stage')){
  if(target<0&&db.run)group=E.cases[db.run.id].group;
  const previous=db.lastCase[key()];
  const active=chapter().items.find(c=>pending(c.id));
  if(validId(previous)&&chapterOf(previous)===key()&&pending(previous))return openCase(previous);
  if(active)return openCase(active.id);
  if(validId(previous)&&chapterOf(previous)===key()&&db.runs[previous]){
   if(db.queues[key()]?.length&&!db.runs[previous].log.at(-1).stop)return nextCase();
   return openCase(previous);
  }
 }
 showChapter();
}
window.addEventListener('pageshow',e=>{if(e.persisted)init()});init()
})();
