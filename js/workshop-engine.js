/* Care with a Compass 11.4.1. The simulation is deterministic within an attempt.
   The opening roster, branch schedule and presentation order are renewed on replay.
   No randomness is used to decide which response is sound. */
(function(root){
"use strict";
const rows=root.CWC_WORKSHOPS.flatMap(t=>t.items), cases=Object.fromEntries(rows.map(c=>[c.id,c]));
const types={
 P:['Preschool center',12,'101216.3',24],S:['School-age center',14,'101516.5',28],
 I:['Infant center',4,'101416.5',12],F:['Small family child care home',6,'102416.5',8],
 L:['Large family child care home',12,'102416.5',14]
};
// In each handoff, the person leaving would be out of sight of the children.
// The task can wait. The facts about coverage, not the task, drive the decision.
const settings={
 quake:'The team wants to walk the new route from the rear exit to the outdoor meeting spot.',
 fire:'A driver is at the curb to check where the group could board the evacuation bus.',
 power:'The spare water containers are in a detached shed. Someone needs to check the supply there.',
 pickup:'A parent wants to discuss a change to the pickup list in private.',
 ride:'The trip driver has brought the van to the parking lot for a check of the child seats.',
 alert:'A parent wants to talk privately about a message they received during the pickup delay.',
 meal:'A new product has arrived. The cook wants someone to check the label with her in the kitchen before she accepts the delivery.',
 med:'A parent wants to discuss a change to their child’s medication record in private.',
 sick:'A parent has questions about their child’s illness report and asks to speak privately.',
 sleep:'A parent asks to go over their baby’s sleep record in private.',
 cry:'A caregiver who asked for relief yesterday wants a private conversation about how the team responded.',
 tell:'You’ve arranged a private check-in with a staff member who made a required report. The report is complete.',
 water:'The pool service technician wants to demonstrate the repaired gate latch in the back yard. The pool area is secured.',
 lot:'A delivery driver is waiting outside to walk the proposed unloading route with a teacher.',
 spill:'The cleanup is finished. A delivery of replacement supplies needs to be checked against the inventory in the locked supply room.',
 lice:'A parent asks to talk in private about the head lice notice their child brought home.',
 bugs:'A pest professional is waiting in the empty nap room to point out where the sample was found.',
 rodent:'A maintenance worker wants to show a teacher the repaired opening behind the shelves in the pantry.'
};
const privateMeetings=new Set(['pickup','alert','med','sick','sleep','cry','tell','lice']);
function random(seed){let x=seed>>>0||3737;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296}}
function shuffle(a,r){const b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function fresh(){return globalThis.crypto?.getRandomValues?.(new Uint32Array(1))[0]||Math.floor(Math.random()*4294967295)||17}
function bounds(id,t){
 const infant=['sleep','cry'].includes(id), home='FL'.includes(t);
 return {minStaff:['water','meal','sick','lot','spill','lice','bugs','rodent'].includes(id)?2:1,min:2,max:types[t][3],minInf:infant?1:0,older:infant?0:1,home};
}
function check(id,p){
 const {t,n,a,i}=p,B=bounds(id,t),[name,ratio,sec]=types[t];
 const fail=reason=>({ok:false,reason});
 if(!cases[id].profiles.includes(t)||![n,a,i].every(Number.isInteger)||n<B.min||n>B.max||a<1||a>8)return fail('Check the group size and available staff for this setting.');
 if(!B.home&&i!==(t==='I'?n:0))return fail('Match the infant count to the selected center type.');
 if(i<0||i>n||(B.home&&(i<B.minInf||n-i<B.older)))return fail(B.minInf?'Include a baby in this case.':'Include at least one older child in this case.');
 if(!B.home){const need=Math.ceil(n/ratio);return {need,ok:a>=need,reason:`This on-site model uses one fully qualified teacher per ${ratio} ${t==='I'?'infants':'children'}. It assumes no aide, nap or special staffing exceptions.`}}
 const fitsSmall=(n<=4&&i<=4)||(n<=6&&i<=3)||(n<=8&&i<=2);
 const fitsLarge=(n<=12&&i<=4)||(n<=14&&i<=3);
 if(t==='F'&&!fitsSmall||!fitsLarge)return fail('That age mix exceeds the home limit. Reduce the infant count or the total.');
 const need=fitsSmall?1:2;
 return {need,ok:a>=need,reason:(need===2?'The licensee needs an eligible assistant for this group.':'This mix fits the modeled small-home limit.')+((n>6&&need===1||n>12)?' Expanded capacity assumes qualifying school-age children and all other applicable conditions.':'')};
}
function profile(id,t,seed){
 const r=random(seed),b=bounds(id,t);let n=2+Math.floor(r()*(b.max-1));
 let i=t==='I'?n:b.home?b.minInf:0;
 let a=Math.max(b.minStaff,b.home?(t==='L'&&n>6?2:1):Math.ceil(n/types[t][1]));
 if(r()<.38)a++;return {n,a,i,t}
}
function make(id,p,prior,seed=fresh()){
 const c=cases[id],r=random(seed);
 const chk=check(id,p);if(!chk.ok||p.a<bounds(id,p.t).minStaff)throw Error('Ineligible roster');
 const roll=Math.floor(r()*8),mask=prior==null?roll:(roll%4!==prior%4?roll:(roll+1)%8);
 const order=Array.from({length:6},()=>shuffle([0,1,2],r));
 return {id,p,seed,mask,order,log:[],mode:'play',outcome:Math.floor(r()*2)};
}
function staffing(s){
 const {n,a,t,i}=s.p,home='FL'.includes(t),[label,ratio,sec]=types[t];
 const task=settings[s.id];
 const removable=a>1&&check(s.id,{...s.p,a:a-1}).ok;
 const role=home?(a===1?'the licensee':(a===2?'the assistant':'one assistant')):'one teacher';
 const meeting=privateMeetings.has(s.id);
 const location=home?'a separate room down the hall':'the office';
 const reason=meeting?'The only private space is '+location+', out of sight of the children.':'You can’t see the children from there.';
 const subject=t==='I'?'infants':'children';
 const group=home?n+' children'+(i?', including '+i+' under age two':' aged two or older'):n+' '+(t==='S'?'':'awake ')+subject+' in one room';
 const awake=home?' All the children are awake.':'';
 const adults=home?(a===1?'The licensee is the only adult supervising':a===2?'The licensee and one assistant are supervising':'The licensee and '+(a-1)+' assistants are supervising'):(a===1?'One teacher is supervising':['','','Two','Three','Four','Five','Six','Seven','Eight'][a]+' teachers are supervising');
 const departure=home?(a===1?'the licensee':'an assistant'):'a teacher';
 const left=a===1?'No adult would be left to supervise.':(a===2?'One adult':(a-1)+' adults')+' would remain with '+n+' '+subject+'.';
 const condition=home&&a>1?' The licensee will stay with the children.':'';
 const action=s.id==='sleep'?'meet with the parent now':'step out now';
 const request=home&&a===1?'Can you '+action+'?':'Can you approve '+departure+'’s request to '+action+'?';
 const q=`On a later shift, the program is operating normally. ${task} ${reason} ${adults} ${group}.${awake}${condition} No extra staff are available. ${request}`;
 const release=`Release ${role} once ${a===2?'the other adult counts the children and agrees':'the adults staying behind count the children and agree'} to take over.`;
 const hold=a===1?'Keep supervising. Wait until a qualified person takes over or all the children have gone home.':'Keep everyone with the group until qualified help arrives or attendance drops enough to free someone.';
 const calculation=home?'':' With '+n+' awake '+subject+', this example calls for '+Math.ceil(n/ratio)+(n<=ratio?' qualified teacher.':' qualified teachers.');
 const refs=[[`California Title 22 · §${sec}, ${label.toLowerCase()}`,'https://www.law.cornell.edu/regulations/california/22-CCR-'+sec],
 [home?'Home supervision · §102417':'Center supervision · §101229','https://www.law.cornell.edu/regulations/california/22-CCR-'+(home?'102417':'101229')]];
 return {q,
 hint:home?'Count the children under two. Who will supervise the group if one adult steps out?':'Count only the teachers who would still be in the room. Who will take over responsibility for the children?',
 choices:removable?[[release,left+calculation+' That covers the group. Agree on who is watching each child before anyone leaves.'],[hold,left+' Waiting is safe, but the team already has enough coverage for a confirmed handoff.'],['Let the adult step out once the schedule shows enough staff, then check in when they return.','The schedule can’t tell you who is actually watching each child. Count the children and confirm the handoff first.']]:
 [[hold,left+calculation+' That would leave the group without enough supervision. The '+(meeting?'conversation':'task')+' can wait.'],['Arrange for help at a specific time and plan to leave at that time.','Scheduling help is a start. Check that the relief person is qualified, present and ready to take over before leaving.'],[a===1?'Give the children a quiet activity and step out for just a minute.':'Ask the adults staying to watch everyone and step out for just a minute.',left+' A brief absence still leaves the children without enough supervision.']],refs:[],extraLinks:refs,stop:removable?[]:[2],middle:removable?2:1};
}
function scene(s){
 const c=cases[s.id],n=s.log.length,prev=s.log[n-1];
 let d,k,lead='';
 if(n===0||n===2||n===4){
  k='core-'+(n/2);d=c.decisions[n/2];
  lead=n===0?c.hook:(prev.pick===0?'':`Before you continue, correct the last step. ${prev.better}`);
 }else if(n===1||n===3){
  const ix=(n-1)/2;
  // Combine new conditions and the learner's last action. A weak step prompts a recovery cue.
  let v=((s.mask>>ix)&1) ^ (prev.pick===0?0:1);
  k='branch-'+ix+'-'+v;d=c.extra[ix][v];lead=c.decisions[ix+1].after[prev.pick];
 }else if(n===5){
  const checkRoster=!!((s.mask>>2)&1) !== (s.log[4].pick!==0);
  k=checkRoster?'staffing':'transfer';d=checkRoster?staffing(s):c.transfer;
  lead=s.log[4].pick===0?'':`First, correct the earlier decision. ${prev.better}`;
 }else throw Error('No decision is pending');
 const links=[...d.refs.map(i=>c.links[i]),...(d.extraLinks||[])];
 return {k,lead,q:d.q,hint:d.hint,choices:d.choices,links,stop:d.stop||[],middle:d.middle??1,order:s.order[n]};
}
function decide(s,slot,usedHint=false){
 if(s.mode!=='play'||![0,1,2].includes(slot))return false;
 const d=scene(s),j=d.order[slot],stop=d.stop.includes(j),grade=stop?0:[3,d.middle,0][j];
 const entry={key:d.k,lead:d.lead,question:d.q,pick:j,selected:d.choices[j][0],why:d.choices[j][1],grade,stop,links:d.links,better:d.choices[0][0],alternatives:d.choices.filter((_,i)=>i!==j),usedHint};
 s.log.push(entry);s.mode='feedback';return entry;
}
function advance(s){if(s.mode!=='feedback')return;s.mode=s.log.at(-1).stop||s.log.length===6?'end':'play'}
function total(s){return s.log.reduce((n,v)=>n+v.grade,0)}
root.CWC11={types,cases,random,shuffle,fresh,profile,check,bounds,make,scene,decide,advance,total};
})(typeof window!=='undefined'?window:globalThis);
