/* Device-local course profiles. This is a shared-browser sign-in for a static
   academic pilot. It does not establish a verified identity or protect public files. */
(function(global){
'use strict';
const sessionKey='cwc-learner-session-v1',prefix='cwc-profile-v1:',recordKey='cwc-learner-record-v1';
const credentials='cwc-pin-v1:',hasProfiles='cwc-has-profiles-v1';
const guestPrefix='cwc-guest-code-v1:';
const shell='cwc-v92-directors-day-state',core='care-with-a-compass-supervisor-v72-72q';
const legacyKeys=[shell,core,'care-with-a-compass-supervisor-v63-60q','cwc-workshops-11',
 'cwc-consequence-lab-v10.9.1','cwc-budget-planner-v1'];
const clean=s=>String(s||'').trim().replace(/\s+/g,' ').normalize('NFC');
const canonical=s=>clean(s).toLocaleLowerCase('en-US');
const profileKey=(id,key)=>prefix+id+':'+key;
const parse=s=>{try{return JSON.parse(s)}catch{return null}};
const hex=arr=>Array.from(new Uint8Array(arr),b=>b.toString(16).padStart(2,'0')).join('');
const random=()=>hex(global.crypto.getRandomValues(new Uint8Array(16)));
const utf8=value=>new TextEncoder().encode(value);
let session='',id='',unavailable=false,leaving=false;
try{
 session=sessionStorage.getItem(sessionKey)||'';
 id=parse(session)?.id||'';
 if(!/^[a-f0-9]{32}$/.test(id)||!session||localStorage.getItem(sessionKey)!==session||
    !parse(localStorage.getItem(profileKey(id,recordKey)))?.name){
  id='';session='';sessionStorage.removeItem(sessionKey);
 }
}catch{unavailable=true;id='';session=''}
function active(){
 if(!session||!id||leaving)return false;
 try{return sessionStorage.getItem(sessionKey)===session&&localStorage.getItem(sessionKey)===session}
 catch{return false}
}
function isGuest(){
 try{return active()&&parse(localStorage.getItem(profileKey(id,recordKey)))?.guest===true}
 catch{return false}
}
// The public dashboard only needs to know whether to offer code recovery.
// Check for a code key without opening any learner records.
function hasGuests(){
 try{
  for(let i=0,n=localStorage.length;i<n;i++)if(localStorage.key(i)?.startsWith(guestPrefix))return true;
 }catch{}
 return false;
}
function key(base){
 if(!active())throw Error('Sign in before opening the course.');
 return profileKey(id,base);
}
function switchLearner(){
 if(leaving)return;
 leaving=true;
 document.documentElement.style.visibility='hidden';
 try{
  if(session&&sessionStorage.getItem(sessionKey)===session)sessionStorage.removeItem(sessionKey);
  if(session&&localStorage.getItem(sessionKey)===session)localStorage.removeItem(sessionKey);
 }catch{}
 session='';id='';
 location.replace('index.html?signin=1');
}
function recheck(){
 if(!session||leaving)return;
 if(!active()){
  try{
   const current=sessionStorage.getItem(sessionKey);
   if(current&&current!==session&&current===localStorage.getItem(sessionKey)){
    leaving=true;location.replace('index.html');return;
   }
  }catch{}
  return switchLearner();
 }
 document.documentElement.style.visibility='';
}
if(session){
 global.addEventListener('storage',e=>{if(e.key===sessionKey||e.key===null)recheck()});
 global.addEventListener('pagehide',e=>{if(e.persisted)document.documentElement.style.visibility='hidden'});
 global.addEventListener('pageshow',recheck);
 global.addEventListener('focus',recheck);
 document.addEventListener('visibilitychange',recheck);
}
// Use only known, same-course destinations. No learner details in a URL.
const page=location.pathname.split('/').pop();
function redirectLesson(){
 const q=new URLSearchParams(location.search),to=new URLSearchParams();
 if(page==='chapters.html'){
  const n=Number(q.get('chapter'));
  to.set('chapter',q.get('wrap')==='1'?6:(Number.isInteger(n)&&n>=1&&n<=6?n:1));
  if(q.get('wrap')==='1')to.set('wrap','1');
  if(q.get('resume')==='1')to.set('resume','1');
 }else if(page==='workshops.html'){
  to.set('page','workshops');
  for(const k of ['class','case','stage','resume'])if(q.has(k))to.set(k,q.get(k));
  if(!q.has('class')&&!q.has('case')&&!q.has('resume'))to.set('chapter','7');
 }else if(page==='consequence-lab.html')to.set('page','cases');
 else if(page==='substitute-readiness-checklist.html')to.set('resource','checklist');
 else return;
 if(global.parent===global)location.replace('index.html?'+to);
}
if(!active())redirectLesson();
function destination(search=location.search+location.hash){
 const [query,fragment]=String(search).split('#',2);
 const q=new URLSearchParams(query);
 if(q.get('resource')==='checklist')return 'substitute-readiness-checklist.html';
 const target=new URLSearchParams();
 for(const field of ['page','chapter','stage','class','case','wrap','resume'])if(q.has(field))target.set(field,q.get(field));
 return 'index.html'+(target.toString()?'?'+target:'')+(fragment==='chapters'?'#chapters':'');
}
function decision(choice,search=location.search){
 const chapter=Number(new URLSearchParams(String(search).split('#')[0]).get('chapter'));
 const version=document.querySelector?.('meta[name="application-version"]')?.content||'';
 const entry={choice,at:new Date().toISOString(),version};
 if(Number.isInteger(chapter)&&chapter>=1&&chapter<=12)entry.chapter=chapter;
 return entry;
}
function previous(){
 if(localStorage.getItem(prefix+'imported'))return null;
 const read=k=>localStorage.getItem(k)||sessionStorage.getItem(k);
 const record=parse(read(recordKey))||{};
 const entries=legacyKeys.map(k=>[k,read(k)]).filter(([,v])=>!!v);
 const owner=record.name||parse(read(shell))?.assessment?.name||parse(read(core))?.certificateName||'';
 if(!entries.length&&!owner)return null;
 return {owner,record,entries};
}
function options(){
 try{
  if(unavailable||!global.crypto?.subtle||!global.crypto?.getRandomValues)return null;
  for(const store of [localStorage,sessionStorage]){
   const test=prefix+'check-'+random();store.setItem(test,'1');store.removeItem(test);
  }
  return {existing:!!localStorage.getItem(hasProfiles),legacy:!isGuest()&&!!previous(),hasGuests:hasGuests()};
 }catch{return null}
}
// Activate only after all changes are saved. Revert partial writes on quota
// errors, including the guest's code and session if an upgrade fails.
function activate(uid,record,entry,changes=[]){
 record.entryDecision=record.entryDecision||entry;
 record.lastEntryDecision=entry;
 const login=JSON.stringify({id:uid,token:random()});
 const undo=[];
 function save(store,k,value){
  const before=store.getItem(k);
  if(value===null)store.removeItem(k);
  else store.setItem(k,value);
  undo.push([store,k,before]);
 }
 try{
  for(const [k,v] of changes)save(localStorage,k,v);
  save(localStorage,profileKey(uid,recordKey),JSON.stringify(record));
  save(sessionStorage,sessionKey,login);
  save(localStorage,sessionKey,login);
 }catch(e){
  for(const [store,k,before] of undo.reverse()){
   try{if(before===null)store.removeItem(k);else store.setItem(k,before)}catch{}
  }
  throw e;
 }
}
function startGuest(target){
 if(session||leaving)return 'Switch learners before starting another visit.';
 const uid=random(),guestCode=random().slice(0,12).toUpperCase().match(/.{4}/g).join('-');
 const pointer=guestPrefix+guestCode;
 if(localStorage.getItem(pointer)!==null||localStorage.getItem(profileKey(uid,recordKey))!==null)
  return 'Please try again to generate a new guest code.';
 const entry=decision('Continue without an account',target);
 const record={name:'Guest',guest:true,guestCode,consent:false,sessionId:'cw'+random()};
 activate(uid,record,entry,[[pointer,uid]]);
 location.replace(destination(target));
 return '';
}
function resumeGuest(code,target){
 if(session||leaving)return 'Switch learners before resuming another visit.';
 const compact=String(code||'').replace(/[\s-]+/g,'').toUpperCase();
 if(!/^[0-9A-F]{12}$/.test(compact))return 'Enter your 12-character guest code.';
 const guestCode=compact.match(/.{4}/g).join('-'),uid=localStorage.getItem(guestPrefix+guestCode);
 const record=/^[a-f0-9]{32}$/.test(uid)?parse(localStorage.getItem(profileKey(uid,recordKey))):null;
 if(record?.guest!==true||record.guestCode!==guestCode)
  return 'No guest work matches this code here. Use the same browser and device, or sign in if you created an account.';
 activate(uid,record,decision('Resume guest progress',target));
 location.replace(destination(target));
 return '';
}
async function proof(pin,salt){
 const subtle=global.crypto.subtle;
 const material=await subtle.importKey('raw',utf8(pin),'PBKDF2',false,['deriveBits']);
 return hex(await subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:utf8(salt),iterations:600000},material,256));
}
async function signIn(input){
 const upgrade=isGuest();
 if(leaving||(session&&!upgrade))return 'Switch learners before signing in.';
 if(upgrade&&(!input.create||input.importOld))return 'Create a new account to keep your guest progress separate from other saved work.';
 const name=clean(input.name),pin=String(input.pin||'');
 if(name.length<2||name.length>80)return 'Enter your learner name.';
 if(!/^\d{6}$/.test(pin))return 'Enter a six-digit course PIN.';
 if(input.create&&pin!==input.repeat)return 'The PINs do not match. Enter the same six digits in both fields.';
 const ident=credentials+hex(await global.crypto.subtle.digest('SHA-256',utf8(canonical(name))));
 const raw=localStorage.getItem(ident),known=parse(raw);
 if(input.create&&raw)return upgrade?'This account already exists. Use a different learner name to keep your guest progress.':'This name already has an account here. Sign in or use a different learner name.';
 const salt=known?.salt||random(),hash=await proof(pin,salt);
 if(!input.create&&(!known||known.proof!==hash))return 'Check your learner name and PIN. If you are new to this browser, create an account.';
 if(localStorage.getItem(ident)!==raw)return 'This profile changed in another tab. Please try again.';
 if(upgrade&&!isGuest())return 'This guest session changed. Reopen your guest progress and try again.';
 const uid=upgrade?id:known?.id||random(),profile=profileKey(uid,recordKey);
 const old=input.create&&input.importOld?previous():null;
 if(input.create&&input.importOld&&!old)return 'Earlier work has already been claimed. Reload this page to continue.';
 if(old?.owner&&canonical(old.owner)!==canonical(name))return 'Use the name on your earlier work or uncheck the import option to start fresh.';
 const entry=decision(input.create?'Create an account':'Sign in',input.target);
 const prior=parse(localStorage.getItem(profile));
 if(input.create&&!upgrade&&prior)return 'Please try again to create your account.';
 if(upgrade&&prior?.guest!==true)return 'This guest session has changed. Please reload.';
 const source=upgrade?prior:old?.record;
 const record=input.create?{...source,name,organization:clean(input.org||source?.organization).slice(0,100),
  registeredAt:source?.registeredAt||entry.at,sessionId:source?.sessionId||'cw'+random(),consent:input.share===true}:prior;
 if(!record||canonical(record.name)!==canonical(name)||(!input.create&&record.guest))return 'This browser could not read your saved learner record.';
 record.lastLoginAt=entry.at;
 record.loginCount=(Number(record.loginCount)||0)+1;
 const changes=[];
 if(old){
  for(const [k,v] of old.entries)changes.push([profileKey(uid,k),v]);
  changes.push([prefix+'imported','1']);
 }
 if(upgrade){
  const pointer=guestPrefix+record.guestCode;
  if(localStorage.getItem(pointer)===uid)changes.push([pointer,null]);
  delete record.guest;
  delete record.guestCode;
 }
 if(input.create)changes.push([ident,JSON.stringify({id:uid,salt,proof:hash})]);
 changes.push([hasProfiles,'1']);
 activate(uid,record,entry,changes);
 // No changes to unclaimed work. Remove originals only after the new copy
 // and its sign-in record have both been committed successfully.
 if(old)for(const k of [recordKey,...legacyKeys])for(const store of [localStorage,sessionStorage]){
  try{store.removeItem(k)}catch{}
 }
 location.replace(destination(input.target));
 return '';
}
global.CWC_ACCESS=Object.freeze({active,key,switchLearner,signIn,options,isGuest,hasGuests,startGuest,resumeGuest});
})(window);
