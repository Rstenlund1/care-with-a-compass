/* Device-local course profiles. This is a shared-browser sign-in for a static
   academic pilot. It does not establish a verified identity or protect public files. */
(function(global){
'use strict';
const sessionKey='cwc-learner-session-v1',prefix='cwc-profile-v1:',recordKey='cwc-learner-record-v1';
const credentials='cwc-pin-v1:',hasProfiles='cwc-has-profiles-v1';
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
function destination(){
 const q=new URLSearchParams(location.search);
 if(q.get('resource')==='checklist')return 'substitute-readiness-checklist.html';
 const target=new URLSearchParams();
 for(const field of ['page','chapter','stage','class','case','wrap','resume'])if(q.has(field))target.set(field,q.get(field));
 return 'index.html'+(target.toString()?'?'+target:'')+(location.hash==='#chapters'?'#chapters':'');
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
  return {existing:!!localStorage.getItem(hasProfiles),legacy:!!previous()};
 }catch{return null}
}
async function proof(pin,salt){
 const subtle=global.crypto.subtle;
 const material=await subtle.importKey('raw',utf8(pin),'PBKDF2',false,['deriveBits']);
 return hex(await subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:utf8(salt),iterations:600000},material,256));
}
async function signIn(input){
 const name=clean(input.name),pin=String(input.pin||'');
 if(name.length<2||name.length>80)return 'Enter your learner name.';
 if(!/^\d{6}$/.test(pin))return 'Enter a six-digit course PIN.';
 if(input.create&&pin!==input.repeat)return 'The PINs do not match. Enter the same six digits in both fields.';
 const ident=credentials+hex(await global.crypto.subtle.digest('SHA-256',utf8(canonical(name))));
 const raw=localStorage.getItem(ident),known=parse(raw);
 if(input.create&&raw)return 'This name already has a profile here. Sign in or use a different learner name.';
 const salt=known?.salt||random(),hash=await proof(pin,salt);
 if(!input.create&&(!known||known.proof!==hash))return 'Check your learner name and PIN. If you are new to this browser, create a profile.';
 if(localStorage.getItem(ident)!==raw)return 'This profile changed in another tab. Please try again.';
 const uid=known?.id||random(),profile=profileKey(uid,recordKey);
 const old=input.create&&input.importOld?previous():null;
 if(input.create&&input.importOld&&!old)return 'Earlier work has already been claimed. Reload this page to continue.';
 if(old?.owner&&canonical(old.owner)!==canonical(name))return 'Use the name on your earlier work or uncheck the import option to start fresh.';
 const time=new Date().toISOString();
 let record=input.create?{...old?.record,name,organization:clean(input.org||old?.record.organization).slice(0,100),
  registeredAt:old?.record.registeredAt||time,sessionId:old?.record.sessionId||'cw'+random(),consent:input.share===true}:parse(localStorage.getItem(profile));
 if(!record||canonical(record.name)!==canonical(name))return 'This browser could not read your saved learner record.';
 record.lastLoginAt=time;
 record.loginCount=(Number(record.loginCount)||0)+1;
 const login=JSON.stringify({id:uid,token:random()});
 const staged=[];
 const previousLogin=localStorage.getItem(profile),priorFlag=localStorage.getItem(hasProfiles);
 try{
  if(old)for(const [k,v] of old.entries){
   const dest=profileKey(uid,k);localStorage.setItem(dest,v);staged.push(dest);
  }
  localStorage.setItem(profile,JSON.stringify(record));
  if(input.create){
   staged.push(profile);
   localStorage.setItem(ident,JSON.stringify({id:uid,salt,proof:hash}));staged.push(ident);
   if(old){localStorage.setItem(prefix+'imported','1');staged.push(prefix+'imported')}
  }
  localStorage.setItem(hasProfiles,'1');
  sessionStorage.setItem(sessionKey,login);
  localStorage.setItem(sessionKey,login);
 }catch(e){
  for(const item of staged)localStorage.removeItem(item);
  if(!priorFlag)localStorage.removeItem(hasProfiles);
  if(previousLogin)localStorage.setItem(profile,previousLogin);
  sessionStorage.removeItem(sessionKey);
  throw e;
 }
 // No changes to unclaimed work. Remove originals only after the new copy
 // and its sign-in record have both been committed successfully.
 if(old)for(const k of [recordKey,...legacyKeys])for(const store of [localStorage,sessionStorage]){
  try{store.removeItem(k)}catch{}
 }
 location.replace(destination());
 return '';
}
global.CWC_ACCESS=Object.freeze({active,key,switchLearner,signIn,options});
})(window);
