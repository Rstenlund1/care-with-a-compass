(()=>{
'use strict';
const VERSION='11.2.0';
const E=window.CWC11, catalog=window.CWC_WORKSHOPS, host=document.getElementById('work'), K='cwc-workshops-11';
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const btn=(a,t,cl='',v='')=>`<button class="${cl}" data-act="${a}" data-value="${esc(v)}">${t}</button>`;
const refs=ls=>`<div class="refs">${ls.map(([label,url])=>url.startsWith('https://')?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`:'').join('')}</div>`;
const fold=(name,body,css='box',open=false)=>`<details class="${css}" ${open?'open':''}><summary>${name}</summary>${body}</details>`;
const page=(content,wide=false)=>{
 const message=notice||(!canSave?'Saving is unavailable. Keep this tab open and download your review before leaving.':'');
 host.innerHTML=(message?'<p role="status" class="strip">'+esc(message)+'</p>':'')+(wide?content:'<div class="read">'+content+'</div>');
 notice='';host.focus({preventScroll:true});window.scrollTo(0,0);
 if(window.parent&&window.parent!==window&&location.origin!=='null')window.parent.postMessage({app:'cwc-workshop',kind:'top'},location.origin);
};
const labels=['First response','A new detail','Reassess','Change one fact','Follow through','Apply it at work'];
const roster=p=>`${E.types[p.t][0]} · ${p.n} ${p.t==='I'?'infants':'children'}${'FL'.includes(p.t)?' ('+p.i+' under two)':''} · ${p.a} ${p.a===1?'adult':'adults'}`;
const steps={lesson:'Lesson',guide:'Guided practice',scenarios:'Scenarios'};
const validId=id=>typeof id==='string'&&Object.hasOwn(E.cases,id);
const isStage=value=>Object.hasOwn(steps,value);
const chapter=()=>catalog[group],key=()=>chapter().key;
const chapterOf=id=>catalog[E.cases[id].group].key;
const embedded=window.parent&&window.parent!==window&&location.origin!=='null';
const empty=()=>({past:{},recent:{},runs:{},stages:{},lastCase:{},lastKey:null,queues:{},completedByKey:{},run:null,queue:[],completed:[]});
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
 for(const field of ['past','recent','stages','lastCase']){
  if(old[field]&&typeof old[field]==='object'&&!Array.isArray(old[field]))data[field]=old[field];
 }
 const legacy=!old.runs;
 for(const g of catalog){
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
 if(!canSave)return false;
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
 if(canSave)try{
  const text=JSON.stringify(db);
  if(text!==snapshot)localStorage.setItem(K,text);
  snapshot=text;return;
 }catch{noSave()}
 if(changedAttempt)unsaved=true;
}
window.addEventListener('beforeunload',e=>{if(unsaved){e.preventDefault();e.returnValue=true}});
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
const onward=()=>btn('next-chapter',group<5?'Chapter '+(group+8)+' · '+esc(catalog[group+1].title)+' →':'Continue to final assessment →','primary');
function nextId(){
 const ids=chapter().items.map(c=>c.id),last=db.lastCase[key()];
 return ids.find(id=>id===last&&pending(id))||ids.find(pending)||
  (db.queues[key()]||[]).find(id=>!complete(id))||ids.find(id=>!complete(id));
}
function scenarios(){
 const done=count(),next=nextId();
 const go=done===3?onward():next&&pending(next)?
  btn('choose','Resume '+esc(E.cases[next].title)+' →','primary',next):
  btn('class',done?'Continue scenarios →':'Start scenarios →','primary');
 return `<div class="row"><h2>Practice your decisions</h2><span class="dim">${done} of 3 complete</span></div>
 <p>Each scenario has six decisions. Your choices change what happens next. If a safety concern ends a scenario early, review the feedback and try again.</p>
 <div class="list">${chapter().items.map((c,i)=>{
   const s=db.runs[c.id],status=pending(c.id)?(s.mode==='feedback'?'Resume feedback for decision '+s.log.length:'Resume at decision '+(s.log.length+1)):s?.log.at(-1)?.stop?'Review safety stop':complete(c.id)?(s?'Review':'Complete'):'Start';
   return `<button class="tile" data-act="choose" data-value="${c.id}"><i>0${i+1}</i><span><span class="label">${esc(c.topic)} · ${status}</span><strong>${esc(c.title)}</strong><small>${esc(c.hook)}</small></span><b aria-hidden="true">›</b></button>`;
 }).join('')}</div>
 ${canSave?'<p class="fine">Each scenario saves separately. You can pause one and come back to it later on this device.</p>':''}
 <div class="actions">${go}${btn('stage','Back to guided practice','flat','guide')}</div>`;
}
function showChapter(target,remember=true){
 stage=isStage(target)?target:'lesson';view='chapter';currentId=null;
 if(remember){markStage();store()}
 route();
 const g=chapter();
 document.title='Chapter '+(group+7)+' · '+g.title+' | Care with a Compass v'+VERSION;
 const heading=`<div class="field-heading">
 ${btn('chapters','← All chapters','flat field-back')}
 <div class="field-title"><span class="label">Chapter ${group+7}</span><h1>${esc(g.title)}</h1></div>
 <nav class="field-stages" aria-label="Chapter activities">${Object.entries(steps).map(([k,label])=>`<button data-act="stage" data-value="${k}"${stage===k?' aria-current="step"':''}>${label}</button>`).join('')}</nav></div>`;
 const body=stage==='scenarios'?scenarios():window.CompassFieldLessons.render(g.key,stage,g)+
  '<div class="actions">'+(stage==='lesson'?btn('stage','Guided practice →','primary','guide'):btn('stage','Choose a scenario →','primary','scenarios')+btn('stage','Back to lesson','flat','lesson'))+'</div>';
 page(heading+body+btn('guide','Facilitator guide','flat facilitator-link'));
}
function guide(){
 view='guide';const x=catalog[group];
 page(`<div class="row">${btn('home','← Back to chapter','flat')}${btn('print','Print guide')}</div>
 <span class="label">Facilitator guide · ${x.title}</span><h1>Teach this chapter</h1>
 <div class="panel"><h2>What participants will practice</h2><p>${x.desc}</p><p>Use fictional names and a redacted plan. Have one person lead, another check the source and a third listen for a missing handoff. Rotate the roles. Give participants a moment to choose privately before discussing.</p>
 <h3>Suggested two-hour session</h3><ol><li>15 minutes to introduce the policy and assign roles.</li><li>60 minutes for three cases. Explain each choice aloud before opening the feedback.</li><li>20 minutes to compare the decisions with your site’s procedures.</li><li>15 minutes to replay a case with different facts.</li><li>10 minutes to name one change, its owner and the date you’ll check it.</li></ol>
 <p>Assess three things. Can the participant choose a safe action, explain the reason and identify the next responsible adult? Rehearse any missing step and check again with a new situation.</p></div>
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
 if(!id)return showChapter('scenarios');
 if(db.runs[id]?.mode==='end'&&!complete(id))return setup(id,db.runs[id].p.t);
 openCase(id);
}
function setup(id,t){
 const c=E.cases[id];
 group=c.group;view='setup';currentId=id;stage='scenarios';
 markStage();store();route('&case='+id);
 document.title=c.title+' | Care with a Compass v'+VERSION;
 const seed=E.fresh(),p=E.profile(id,t||c.profiles[0],seed),b=E.bounds(id,p.t);
 let previous=db.past[id]?.p;
 if(previous&&p.n===previous.n&&p.t===previous.t){const alt={...p,n:p.n===b.max?p.n-1:p.n+1};if(alt.t==='I')alt.i=alt.n;if(E.check(id,alt).ok)Object.assign(p,alt);else if(p.a<8)p.a++}
 tmp={id,p,seed};
 function slider(k,name,lo,hi){return `<label class="slider"><span>${name} <output id="val${k}">${p[k]}</output></span><input type="range" min="${lo}" max="${hi}" value="${p[k]}" data-field="${k}"></label>`}
 page(`<div class="row">${btn('home','← Scenarios','flat')}<span class="dim">6 decisions</span></div>
 <span class="label">${c.topic}</span><h1>${esc(c.title)}</h1>
 <section class="panel"><p class="situation">${esc(c.hook)}</p><p class="dim">You’re the lead caregiver in this fictional case. Choose what you would do with the information you have. You’ll see the reasoning and sources after each decision.</p>
 <div class="strip"><span id="roster">${roster(p)}</span></div>
 <p id="expanded" class="fine" hidden>This practice assumes qualifying school-age children and all required notices and permissions for expanded capacity.</p>
 <details id="config"><summary>Adjust the setting and staffing</summary><label>Program type<select id="site">${[...c.profiles].map(k=>`<option ${k===p.t?'selected':''} value="${k}">${E.types[k][0]}</option>`).join('')}</select></label><p class="fine">This case uses only the settings that fit its ages and licensing rules. The model assumes qualified staff. In a home, the licensee is present.</p>
 <div class="values">${slider('n',p.t==='I'?'Infants':'Total children',b.min,b.max)}${slider('a','Eligible adults',b.minStaff,8)}${b.home?slider('i','Under two',b.minInf,4):''}</div><p class="notice" id="status" role="status"></p>
 ${refs([['Staffing rule · §'+E.types[p.t][2],'https://www.law.cornell.edu/regulations/california/22-CCR-'+E.types[p.t][2]]])}</details>
 <div class="actions"><button class="primary" id="begin" data-act="begin">Start scenario &nbsp; →</button>${db.runs[id]?btn('review','View last attempt'):''}</div></section>
 ${fold('Review the lesson before you start','<p>'+esc(c.principle)+'</p>'+refs(c.links))}<p class="fine">You can use hints at any point. A critical safety error ends the case early. Follow your site’s current procedures and official directions in a real emergency.</p>`);
 update();
}
function update(){
 const {id,p}=tmp;if(p.t==='I')p.i=p.n;
 const v=E.check(id,p),status=document.getElementById('status');
 const message=(v.ok?'':v.need?'Increase the number of adults or reduce attendance. ':'')+v.reason;
 if(status.textContent!==message)status.textContent=message;
 document.getElementById('expanded').hidden=!(v.ok&&'FL'.includes(p.t)&&(p.n>12||p.n>6&&v.need===1));
 status.className='notice'+(v.ok?'':' bad');document.getElementById('begin').disabled=!v.ok;
 document.getElementById('roster').textContent=roster(p);
}
function start(){
 const {id,p,seed}=tmp;
 // A second tab may have begun this scenario during setup.
 if(pending(id))return openCase(id);
 const s=E.make(id,p,db.recent[id],seed);
 if([0,1].includes(db.past[id]?.outcome))s.outcome=1-db.past[id].outcome;
 db.recent[id]=s.mask;db.past[id]={...db.past[id],p,outcome:s.outcome};
 // Only shuffle new work. Switching cases cannot remove a pending branch.
 const todo=chapter().items.map(c=>c.id).filter(v=>v!==id&&!complete(v));
 const queue=(db.queues[key()]||[]).filter(v=>todo.includes(v));
 const fresh=todo.filter(v=>!queue.includes(v));
 db.queues[key()]=queue.concat(fresh.length>1?E.shuffle(fresh,E.random(seed)):fresh);
 saveAttempt(s);display();
}
function display(){
 const s=current();if(!s)return showChapter('scenarios',false);
 view='run';group=E.cases[s.id].group;stage='scenarios';route('&case='+s.id+'&resume=1');
 const c=E.cases[s.id],n=s.log.length,ans=s.mode==='feedback',last=s.log.at(-1),end=s.mode==='end';
 document.title=c.title+' | Care with a Compass v'+VERSION;
 const back=`<div class="row">${btn('home','← Scenarios','flat')}<span class="dim">${esc(roster(s.p))}</span></div>`;
 if(end)return review(s,c,back);
 const step=ans?n-1:n;
 const intro=back+`<div class="steps" aria-hidden="true">${labels.map((_,i)=>`<span class="${i<n?'done':i===n?'current':''}"></span>`).join('')}</div><span class="label">Decision ${step+1} of 6 &nbsp; / &nbsp; ${ans?'Feedback':labels[step]}</span><h1>${esc(c.title)}</h1>`;
 if(ans){
  const result=last.stop?'Safety stop':last.grade===3?'Sound decision':last.grade===2?'Safe, with a trade-off':last.grade===1?'Partly effective':'Reconsider this choice';
  page(intro+`<section class="panel flag ${last.stop?'fail':last.grade===3?'ok':''}"><div class="row"><h2>${result}</h2><strong>${last.grade} / 3</strong></div>
  <div class="quote">${esc(last.selected)}</div><p>${esc(last.why)}</p>
  ${last.grade!==3?`<div class="tip"><h3>A stronger response</h3>${esc(last.better)}</div>`:''}
  ${last.stop?'<p class="bad">This choice ends the scenario. Review the safety issue before trying again.</p>':''}
  ${btn('next',(n===6||last.stop)?'Review this case →':'Next decision →','primary')}
  <div class="review"><b>What supports this decision</b>${refs(last.links)}
  ${fold('Compare the other responses',last.alternatives.map(([t,w])=>`<p><strong>${esc(t)}</strong><br>${esc(w)}</p>`).join(''),'advice')}</div></section>`);
  return
 }
 const d=E.scene(s),guided=last&&last.grade<2;
 page(intro+`<section class="panel">${d.lead?'<p class="lead">'+esc(d.lead)+'</p>':''}<p class="situation">${esc(d.q)}</p>
 <div class="answers">${d.order.map((ix,j)=>btn('pick','<span aria-hidden="true">'+String.fromCharCode(65+j)+'</span>'+esc(d.choices[ix][0]),'',j)).join('')}</div>
 ${fold(guided?'Coaching for this step':'Need a hint?',esc(d.hint),'advice',guided)}
 </section>${fold('Case lesson and sources','<p>'+esc(c.principle)+'</p>'+refs(c.links))}
 <p class="fine">Your choices shape the next scene. Hints won’t lower your score.${canSave?' Resume any time on this device.':''}</p>`);
}
function review(s,c,back){
 const stop=s.log.at(-1).stop,weak=s.log.find(v=>v.grade<3);
 page(back+`<span class="label">${stop?'Safety stop':'Case review'} · ${s.log.length} of 6 decisions</span>
 <h1>${esc(c.title)}</h1><section class="panel">
 <div class="row"><h2>${E.total(s)} / 18 points</h2><span class="dim">${s.log.filter(v=>v.grade===3).length} strongest choices</span></div>
 <p>${esc(stop?s.log.at(-1).why:c.principle)}</p>
 ${weak&&!stop?'<div class="tip"><h3>Try this on a replay</h3>'+esc(weak.better)+'</div>':''}
 <h3>${stop?'Before you try again':'What happens next?'}</h3><p>${esc(stop?c.prompt:c.closing[(s.outcome+s.log.filter(v=>v.grade<3).length)%2])}</p>
 <h3>Back at your site</h3><p>${esc(c.output)}</p>
 <div class="actions">${count()===3?onward():stop?'':btn('following','Next scenario →','primary')}${btn('again',stop?'Try again with new facts':'Replay with new facts',stop&&count()<3?'primary':'')}${btn('home','View scenarios','flat')}</div></section>
 ${completed().length>1?'<section class="panel"><h2>Chapter progress</h2>'+completed().map(r=>'<p>'+esc(E.cases[r.id].title)+' · '+E.total(r)+'/18'+(r.log.at(-1).stop?' · Safety stop':'')+'</p>').join('')+'</section>':''}
 ${fold('Review each decision',s.log.map((v,i)=>`<div class="review"><span class="label">Decision ${i+1} · ${v.grade}/3</span><p>${esc(v.question)}</p><div class="quote">${esc(v.selected)}</div><p>${esc(v.why)}</p>${v.grade===3?'':'<p><b>Try instead</b> '+esc(v.better)+'</p>'}${refs(v.links)}</div>`).join(''))}
 <div class="actions">${btn('save','Download this case')}${completed().length>1?btn('save-class','Download chapter record'):''}${btn('print','Print review')}</div>
 <p class="notice">Scores reflect the decisions made with the facts available. A practice record is separate from a certificate, a drill record or proof of state training hours.</p>`)
}
function exportRecord(wholeClass){
 const records=wholeClass?completed():[current()];
 const data={program:'Care with a Compass',version:VERSION,purpose:'Anonymous chapter practice only',attempts:records.map(s=>({title:E.cases[s.id].title,score:E.total(s),maximum:18,setting:roster(s.p),seed:s.seed,variation:s.mask,safetyStop:s.log.at(-1).stop,decisions:s.log,siteTask:E.cases[s.id].output}))};
 const a=document.createElement('a');a.download=wholeClass?'Compass-class-'+catalog[group].key+'.json':'Compass-practice-'+current().id+'.json';
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
 if(!Object.values(db.runs).some(s=>s.mode!=='end'||!records.some(r=>r.id===s.id&&r.seed===s.seed)))unsaved=false;
}
function sync(){
 const before=JSON.stringify(current());
 if(!load())return false;
 if(!snapshot){showChapter('lesson',false);return true}
 if(before!==JSON.stringify(current())&&['run','setup'].includes(view)){
  notice='This scenario changed in another tab. Here is your latest saved step.';
  display();return true;
 }
 if(view==='chapter'&&stage==='scenarios')showChapter(stage,false);
 return false;
}
window.addEventListener('storage',e=>{if(e.key===K||e.key===null)sync()});
host.addEventListener('input',e=>{let k=e.target.dataset.field;if(!k)return;tmp.p[k]=Number(e.target.value);document.getElementById('val'+k).textContent=tmp.p[k];update()});
host.addEventListener('change',e=>{if(e.target.id==='site'&&!sync()){setup(tmp.id,e.target.value);document.getElementById('config').open=true;document.getElementById('site').focus()}});
host.addEventListener('click',e=>{
 const el=e.target.closest('button[data-act]');if(!el)return;
 const a=el.dataset.act,v=el.dataset.value;
 if(a==='chapters')return leave('chapters');
 if(a==='next-chapter')return leave('next');
 // Re-read before any write, including clicks that beat the storage event.
 if(sync())return;
 const s=current();
 if(a==='stage')return showChapter(v);
 if(a==='home')return showChapter(stage);
 if(a==='choose')return openCase(v);
 if(a==='guide')return guide();
 if(a==='class'){
  const fresh=chapter().items.map(c=>c.id).filter(id=>!complete(id));
  if(!fresh.length||fresh.some(pending)||(db.queues[key()]||[]).length)return nextCase();
  if(fresh.length===1)return nextCase();
  return openCase(E.shuffle(fresh,E.random(E.fresh()))[0]);
 }
 if(a==='following')return nextCase();
 if(a==='begin')return start();
 if(a==='again')return setup(s.id,s.p.t);
 if(a==='review')return openCase(currentId);
 if(a==='pick'){if(!E.decide(s,Number(v),!!host.querySelector('.advice[open]')))return;saveAttempt(s);return display()}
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
 load();
 const q=new URLSearchParams(location.search),id=q.get('case'),k=q.get('class');
 if(validId(id))return openCase(id);
 const target=catalog.findIndex(g=>g.key===k);
 group=target<0?0:target;
 if(q.has('resume')){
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
 showChapter(q.get('stage')||db.stages[key()]||'lesson');
}
window.addEventListener('pageshow',e=>{if(e.persisted)init()});init()
})();
