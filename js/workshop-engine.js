/* Care with a Compass 11.0.0. The simulation is deterministic within an attempt.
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
const settings={quake:'an accessibility walk with the next shift',fire:'a call to verify a relocation site',power:'a check of the backup supplies',pickup:'a pickup-list review',ride:'a check of the next trip’s seating chart',alert:'a family communication review',meal:'a food substitution review',med:'a check of the medication forms',sick:'a review of the illness log',sleep:'a review of the sleep records',cry:'a relief-staff briefing',tell:'a review of staff training dates',water:'a pool barrier inspection',lot:'a check of the arrival route',spill:'a spill-kit inventory',lice:'an admission policy review',bugs:'a meeting with the pest professional',rodent:'a food storage inspection'};
function random(seed){let x=seed>>>0||3737;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296}}
function shuffle(a,r){const b=a.slice();for(let i=b.length-1;i;i--){let j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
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
 return {id,p,seed,mask,order,log:[],mode:'play',outcome:Math.floor(r()*3),role:Math.floor(r()*2)};
}
function staffing(s){
 const {n,a,t,i}=s.p,home='FL'.includes(t),[label,ratio,sec]=types[t];
 const loss=home&&t==='F'?'assistant':'teacher', task=settings[s.id];
 const removable=home? a>1&&check(s.id,{...s.p,a:a-1}).ok : a>1&&check(s.id,{...s.p,a:a-1}).ok;
 const staff=home?(a===1?'the licensee':(a===2?'the assistant':'one assistant')):'one teacher';
 const release=a===1?"Step away briefly to do the task while the children continue the activity on their own.":`Release ${staff} after a face-to-face handoff and a count with those staying.`;
 const hold='Keep the current team together until qualified relief arrives or attendance falls.';
 const change=removable?'The adults staying can cover every child in the same room. All remaining qualifications and site conditions are met.':'No relief has arrived. The team has no special staffing exception.';
 const after=`${n} ${t==='I'?'infants':'children'} would be with ${a-1} eligible ${a===2?'adult':'adults'}.`;
 const refs=[[`California Title 22 · §${sec}, ${label.toLowerCase()}`,'https://www.law.cornell.edu/regulations/california/22-CCR-'+sec],
 [home?'Home supervision · §102417':'Center supervision · §101229','https://www.law.cornell.edu/regulations/california/22-CCR-'+(home?'102417':'101229')]];
 return {q:`On another day back at the program, the same group is awake indoors. You need ${staff} away from the group for ${task}. ${change} What is the earliest safe way to begin?`,
 hint:home?'Remove one adult on paper. Does the remaining team meet this age mix, with the licensee still present?':'Recalculate with one fewer qualified teacher. Who actually accepts supervision?',
 choices:removable?[[release,after+' The model permits this after the confirmed transfer. Keep the group in sight.'],[hold,after+' Waiting protects supervision, but under these stated conditions the confirmed handoff can happen now.'],['Send the adult to the task as soon as the staffing sheet shows enough coverage.','A headcount on paper cannot transfer responsibility. Verify who has accepted each child.']]:
 [[hold,after+' This would leave the group below the modeled minimum. Delay the separate task.'],['Schedule the task for the expected arrival time of the next adult and keep supervising for now.','Supervision continues for now. Verify the relief adult’s eligibility and actual arrival before leaving.'],[release,after+' A verbal handoff cannot supply missing coverage. This would leave children without the required supervision.']],
 refs:[],extraLinks:refs,stop:removable?[]:[2],middle:removable?2:1};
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
