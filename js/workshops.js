(()=>{
'use strict';
const VERSION='11.1.3';
const E=window.CWC11, catalog=window.CWC_WORKSHOPS, host=document.getElementById('work'), K='cwc-workshops-11';
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const btn=(a,t,cl='',v='')=>`<button class="${cl}" data-act="${a}" data-value="${esc(v)}">${t}</button>`;
const refs=ls=>`<div class="refs">${ls.map(([label,url])=>url.startsWith('https://')?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`:'').join('')}</div>`;
const fold=(name,body,css='box',open=false)=>`<details class="${css}" ${open?'open':''}><summary>${name}</summary>${body}</details>`;
const page=(content,wide=false)=>{
 const message=canSave?notice:'Saving is unavailable. Keep this tab open and download your review before leaving.';
 host.innerHTML=(message?'<p role="status" class="strip">'+esc(message)+'</p>':'')+(wide?content:'<div class="read">'+content+'</div>');
 notice='';host.focus({preventScroll:true});window.scrollTo(0,0);
 if(window.parent&&window.parent!==window&&location.origin!=='null')window.parent.postMessage({app:'cwc-workshop',kind:'top'},location.origin);
};
const labels=['First response','A new detail','Reassess','Change one fact','Follow through','Apply it at work'];
const roster=p=>`${E.types[p.t][0]} · ${p.n} ${p.t==='I'?'infants':'children'}${'FL'.includes(p.t)?' ('+p.i+' under two)':''} · ${p.a} ${p.a===1?'adult':'adults'}`;
const keyFor=key=>Math.max(0,catalog.findIndex(x=>x.key===key));
const empty=()=>({past:{},recent:{},run:null,queue:[],completed:[]});
let db=empty(),group=0,tmp,queue=[],view='library';
let snapshot=null,canSave=true,unsaved=false,notice='';
function load(){
 if(!canSave)return false;
 let text;
 try{text=localStorage.getItem(K)}catch{noSave();return false}
 if(text===snapshot)return false;
 snapshot=text;db=empty();
 if(text===null)return true;
 try{
  const old=JSON.parse(text);
  if(!Array.isArray(old.completed)||!Array.isArray(old.queue)||old.run&&!Object.hasOwn(E.cases,old.run.id))throw Error();
  old.queue=old.queue.filter(id=>Object.hasOwn(E.cases,id));
  old.past??={};old.recent??={};db=old;
 }catch{notice='The saved workshop could not be read. Choose a scenario to start again.'}
 return true;
}
function noSave(){
 canSave=false;
 document.getElementById('save-note').textContent='Saving is unavailable. Export your review before leaving.';
}
function store(){
 if(canSave)try{let text=JSON.stringify(db);localStorage.setItem(K,text);snapshot=text;return}catch{noSave()}
 unsaved=true;
}
window.addEventListener('beforeunload',e=>{if(unsaved){e.preventDefault();e.returnValue=true}});
function active(){return db.run&&db.run.mode!=='end'}
function unfinished(){return active()||db.queue.length>0}
function resume(){
 if(db.run?.mode==='end'&&db.queue.length)return setup(db.queue[0],db.queue.slice(1),true);
 return display();
}
function route(q){
 try{history.replaceState(null,'','workshops.html?'+q)}catch{}
 if(window.parent&&window.parent!==window&&location.origin!=='null')window.parent.postMessage({app:'cwc-workshop',kind:'route',query:q},location.origin);
}
function library(){
 view='library';let x=catalog[group];route('class='+x.key);
 document.title=x.title+' | Care with a Compass v'+VERSION;
 const last=db.run?`<div class="strip"><b>${active()?'In progress':'Last practice'} · ${esc(E.cases[db.run.id].title)}</b>${btn('resume',active()?'Resume →':db.queue.length?'Continue class →':'Review','')}</div>`:'';
 page(`<div class="row"><h1>${window.parent&&window.parent!==window?'Practice by topic':'Workshop library'}</h1>${btn('guide','Facilitator guide','flat')}</div>
 <p>Try a case on your own or use the guide to lead a staff session. Workshops require no sign-in and carry no course or continuing education credit.</p>${last}
 <div class="split"><nav aria-label="Workshops"><span class="label">Choose a topic</span>
 ${catalog.map((g,i)=>`<button data-act="tab" data-value="${i}" aria-pressed="${group===i}">${g.title}</button>`).join('')}
 <p class="note">Each scenario has six decisions. A serious safety error can end it early.</p></nav>
 <section><div class="banner"><div><span class="label">Three scenarios</span><h2>${x.title}</h2><p>${x.desc}</p>${btn('class','Run all three &nbsp; →','gold')}</div><div class="banner-symbol" aria-hidden="true">${window.CompassIcons?.svg(x.key,100)||''}</div></div>
 <div class="list">${x.items.map((c,i)=>`<button class="tile" data-act="choose" data-value="${c.id}"><i>0${i+1}</i><span><span class="label">${c.topic}${db.past[c.id]?.done?' · Practiced':''}</span><strong>${esc(c.title)}</strong><small>${esc(c.hook)}</small></span><b aria-hidden="true">›</b></button>`).join('')}</div>
 <p class="fine">Choose one scenario or run all three in a shuffled order.</p></section></div>`,true);
}
function guide(){
 view='guide';const x=catalog[group];
 page(`<div class="row">${btn('home','← Workshop library','flat')}${btn('print','Print guide')}</div>
 <span class="label">Facilitator guide · ${x.title}</span><h1>Run a workshop</h1>
 <div class="panel"><h2>What participants will practice</h2><p>${x.desc}</p><p>Use fictional names and a redacted plan. Have one person lead, another check the source and a third listen for a missing handoff. Rotate the roles. Give participants a moment to choose privately before discussing.</p>
 <h3>Suggested two-hour session</h3><ol><li>15 minutes to introduce the policy and assign roles.</li><li>60 minutes for three cases. Explain each choice aloud before opening the feedback.</li><li>20 minutes to compare the decisions with your site’s procedures.</li><li>15 minutes to replay a case with different facts.</li><li>10 minutes to name one change, its owner and the date you’ll check it.</li></ol>
 <p>Assess three things. Can the participant choose a safe action, explain the reason and identify the next responsible adult? Rehearse any missing step and check again with a new situation.</p></div>
 ${x.items.map(c=>`<div class="panel"><span class="label">${c.topic}</span><h2>${esc(c.title)}</h2>${c.facilitatorNote?'<p class="tip"><b>Facilitator note</b><br>'+esc(c.facilitatorNote)+'</p>':''}<p>${esc(c.principle)}</p><p><b>Ask the group</b><br>${esc(c.prompt)}</p><p><b>Take back to work</b><br>${esc(c.output)}</p>${refs(c.links)}</div>`).join('')}
 <div class="panel"><h2>California training requirements</h2><p>From January 1, 2027, train new staff and volunteers on your plan before starting and annually. Practice at least quarterly on every shift. Vary the emergency type by quarter. For actual drills, record the date, type and participating staff and volunteer names. Keep the shift and time in your log. Review the plan every year and document the review with a signature and date.</p>
 <p>From October 1, 2027, covered caregivers need 12 annual hours across nine topics through qualified sources. These workshops are supplemental exercises. Their scores do not certify competence, count as a facility drill or replace required courses. Obtain qualified review before adopting an exercise at your site.</p>
 <p>In a real emergency, follow your site plan and the instructions of emergency responders. Contact emergency services if anyone is in immediate danger.</p>
 ${refs([['CDSS · PIN 26-11-CCP, pp. 4–6','https://www.cdss.ca.gov/Portals/9/CCLD/PINs/2026/CCP/PIN%2026-11-CCP.pdf#page=4'],['California · HSC §1596.868','https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=HSC&sectionNum=1596.868.'],['AB 190 · §16, annual topics','https://legiscan.com/CA/text/AB190/id/3459471'],['CDSS · Training sources','https://www.cdss.ca.gov/inforesources/cdss-programs/community-care-licensing/child-care-licensing/resources-for-providers/training-and-educational-resources']])}</div>`);
}
function setup(id,rest=[],continuing=false,t){
 const c=E.cases[id],following=continuing&&db.queue[0]===id;
 const inClass=rest.length||continuing&&db.completed.some(r=>r.id!==id);
 group=c.group;view='setup';queue=rest;route(following?'resume=1':'case='+id);
 document.title=c.title+' | Care with a Compass v'+VERSION;
 const seed=E.fresh(),p=E.profile(id,t||c.profiles[0],seed),b=E.bounds(id,p.t);
 let previous=db.past[id]?.p;
 if(previous&&p.n===previous.n&&p.t===previous.t){const alt={...p,n:p.n===b.max?p.n-1:p.n+1};if(alt.t==='I')alt.i=alt.n;if(E.check(id,alt).ok)Object.assign(p,alt);else if(p.a<8)p.a++}
 tmp={id,p,seed,continuing};
 function slider(k,name,lo,hi){return `<label class="slider"><span>${name} <output id="val${k}">${p[k]}</output></span><input type="range" min="${lo}" max="${hi}" value="${p[k]}" data-field="${k}"></label>`}
 page(`<div class="row">${btn('home','← '+catalog[group].title,'flat')}<span class="dim">${inClass?'Case '+(3-rest.length)+' of 3 · ':''}6 decisions</span></div>
 <span class="label">${c.topic}</span><h1>${esc(c.title)}</h1>
 <section class="panel"><p class="situation">${esc(c.hook)}</p><p class="dim">You’re the lead caregiver in this fictional case. Choose what you would do with the information you have. You’ll see the reasoning and sources after each decision.</p>
 <div class="strip"><span id="roster">${roster(p)}</span></div>
 <p id="expanded" class="fine" hidden>This practice assumes qualifying school-age children and all required notices and permissions for expanded capacity.</p>
 <details id="config"><summary>Adjust the setting and staffing</summary><label>Program type<select id="site">${[...c.profiles].map(k=>`<option ${k===p.t?'selected':''} value="${k}">${E.types[k][0]}</option>`).join('')}</select></label><p class="fine">This case uses only the settings that fit its ages and licensing rules. The model assumes qualified staff. In a home, the licensee is present.</p>
 <div class="values">${slider('n',p.t==='I'?'Infants':'Total children',b.min,b.max)}${slider('a','Eligible adults',b.minStaff,8)}${b.home?slider('i','Under two',b.minInf,4):''}</div><p class="notice" id="status" role="status"></p>
 ${refs([['Staffing rule · §'+E.types[p.t][2],'https://www.law.cornell.edu/regulations/california/22-CCR-'+E.types[p.t][2]]])}</details>
 <div class="actions"><button class="primary" id="begin" data-act="begin">Start scenario &nbsp; →</button>${following?btn('review','Review previous case'):db.run?.id===id?btn('review',active()?'Resume previous attempt':'View last attempt'):''}</div>
 ${unfinished()&&!continuing?'<p class="notice">Starting a new case replaces your unfinished practice. To continue it, return to the workshop library.</p>':''}</section>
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
 const {id,p,seed,continuing}=tmp;
 if(unfinished()&&!continuing&&!confirm('Replace your unfinished workshop practice? Your leadership course is unaffected.'))return;
 const s=E.make(id,p,db.recent[id],seed);
 if(!continuing)db.completed=[];
 if([0,1].includes(db.past[id]?.outcome))s.outcome=1-db.past[id].outcome;
 db.run=s;db.recent[id]=s.mask;db.queue=queue.slice();db.past[id]={...db.past[id],p,outcome:s.outcome};
 store();display()
}
function display(){
 const s=db.run;if(!s)return library();
 view='run';group=E.cases[s.id].group;route('resume=1');
 const c=E.cases[s.id],n=s.log.length,ans=s.mode==='feedback',last=s.log.at(-1),end=s.mode==='end';
 document.title=c.title+' | Care with a Compass v'+VERSION;
 const back=`<div class="row">${btn('home','← Workshop library','flat')}<span class="dim">${esc(roster(s.p))}</span></div>`;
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
 <div class="actions">${db.queue.length?btn('following','Next scenario →','primary'):''}${btn('again','Replay with new facts',db.queue.length?'':'primary') }${btn('home','Choose a scenario')}</div></section>
 ${db.completed.length>1?'<section class="panel"><h2>Class progress</h2>'+db.completed.map(r=>'<p>'+esc(E.cases[r.id].title)+' · '+E.total(r)+'/18'+(r.log.at(-1).stop?' · Safety stop':'')+'</p>').join('')+'</section>':''}
 ${fold('Review each decision',s.log.map((v,i)=>`<div class="review"><span class="label">Decision ${i+1} · ${v.grade}/3</span><p>${esc(v.question)}</p><div class="quote">${esc(v.selected)}</div><p>${esc(v.why)}</p>${v.grade===3?'':'<p><b>Try instead</b> '+esc(v.better)+'</p>'}${refs(v.links)}</div>`).join(''))}
 <div class="actions">${btn('save','Download this case')}${db.completed.length>1?btn('save-class','Download class record'):''}${btn('print','Print review')}</div>
 <p class="notice">Scores reflect the decisions made with the facts available. A practice record is separate from a certificate, a drill record or proof of state training hours.</p>`)
}
function exportRecord(wholeClass){
 const records=wholeClass?db.completed:[db.run];
 const data={program:'Care with a Compass',version:VERSION,purpose:'Anonymous workshop practice only',attempts:records.map(s=>({title:E.cases[s.id].title,score:E.total(s),maximum:18,setting:roster(s.p),seed:s.seed,variation:s.mask,safetyStop:s.log.at(-1).stop,decisions:s.log,siteTask:E.cases[s.id].output}))};
 const a=document.createElement('a');a.download=wholeClass?'Compass-class-'+catalog[group].key+'.json':'Compass-practice-'+db.run.id+'.json';
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
 if(!unfinished()&&records.length===db.completed.length)unsaved=false;
}
function sync(){
 if(!load())return;
 notice=notice||'Workshop progress changed in another tab. You’re viewing the latest saved practice.';
 if(view==='run')return display();
 if(view==='setup'&&tmp.continuing)return resume();
 if(view==='library')library();
}
window.addEventListener('storage',e=>{if(e.key===K||e.key===null)sync()});
host.addEventListener('input',e=>{let k=e.target.dataset.field;if(!k)return;tmp.p[k]=Number(e.target.value);document.getElementById('val'+k).textContent=tmp.p[k];update()});
host.addEventListener('change',e=>{if(e.target.id==='site'){setup(tmp.id,queue,tmp.continuing,e.target.value);document.getElementById('config').open=true;document.getElementById('site').focus()}});
host.addEventListener('click',e=>{
 const el=e.target.closest('button[data-act]');if(!el)return;
 const a=el.dataset.act,v=el.dataset.value,s=db.run;
 if(a==='tab'){group=Number(v);return library()}
 if(a==='home')return library();
 if(a==='choose')return setup(v);
 if(a==='guide')return guide();
 if(a==='class'){const order=E.shuffle(catalog[group].items.map(c=>c.id),E.random(E.fresh()));return setup(order[0],order.slice(1))}
 if(a==='following'||a==='resume')return resume();
 if(a==='begin')return start();
 if(a==='again')return setup(s.id,db.queue,true,s.p.t);
 if(a==='review')return display();
 if(a==='pick'){if(!E.decide(s,Number(v),!!host.querySelector('.advice[open]')))return;store();return display()}
 if(a==='next'){
  E.advance(s);
  if(s.mode==='end'){const r=db.past[s.id]??={p:s.p,outcome:s.outcome};r.done=r.done||!s.log.at(-1).stop;db.completed=db.completed.filter(v=>v.id!==s.id);db.completed.push(s)}
  store();return display()
 }
 if(a==='save'||a==='save-class')return exportRecord(a==='save-class');
 if(a==='print'){for(const d of host.querySelectorAll('details'))d.open=true;return window.print()}
});
function init(){
 load();const q=new URLSearchParams(location.search),id=q.get('case');
 if(q.has('resume')&&db.run)return resume();
 if(id&&Object.hasOwn(E.cases,id))return setup(id);
 group=keyFor(q.get('class'));library()
}
window.addEventListener('pageshow',e=>{if(e.persisted)init()});init()
})();
