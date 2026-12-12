/* Course entry belongs to the selected activity. Keep the public dashboard
   mounted so closing the dialog restores the learner's place and focus. */
(function(){
'use strict';
const access=window.CWC_ACCESS;
const icon=window.CompassIcons.svg;
const get=id=>document.getElementById(id);
let dialog=null,panel,options,target,upgrading,busy=false;
function close(){
 if(!dialog||busy)return;
 dialog.close();
 dialog.remove();
 dialog=null;
}
function open({mode='choose',target:to='',label='Course home'}={}){
 if(busy)return;
 close();
 options=access.options();
 upgrading=!!access.isGuest();
 target=to;
 dialog=document.createElement('dialog');
 dialog.className='course-entry';
 dialog.setAttribute('aria-labelledby','entry-title');
 dialog.setAttribute('aria-describedby','entry-context');
 dialog.innerHTML=`<div class="entry-top">${icon('compass',43)}<span id="entry-context"></span>
  <button type="button" aria-label="Close" data-entry="close">×</button></div>
  <div id="entry-form" class="entry-form"></div>`;
 document.body.appendChild(dialog);
 get('entry-context').textContent=label;
 panel=get('entry-form');
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 dialog.addEventListener('click',e=>{
  const button=e.target.closest('[data-entry]');
  if(!button||busy)return;
  const value=button.dataset.entry;
  if(value==='close')return close();
  if(value==='switch-now')return access.switchLearner();
  if(value==='download')return downloadReceipt();
  if(value==='guest')return submit(()=>access.startGuest(target));
  display(value);
 });
 dialog.addEventListener('submit',e=>{
  e.preventDefault();
  if(busy)return;
  if(e.target.id==='guest-resume')return submit(()=>access.resumeGuest(get('guest-return-code').value,resumeTarget()));
  const creating=!!get('repeat-pin');
  submit(()=>access.signIn({name:get('learner-name').value,pin:get('learner-pin').value,
   create:creating,repeat:get('repeat-pin')?.value,org:get('learner-organization')?.value,
   share:!!get('learner-share')?.checked,importOld:!!get('prior-work')?.checked,
   target:!creating||get('prior-work')?.checked?resumeTarget():target}));
 });
 display(mode);
 dialog.showModal();
 get('entry-title').focus({preventScroll:true});
}
// A plain chapter button can resume saved work. Explicit lesson, case,
// wrap-up and in-progress links always take precedence.
function resumeTarget(){
 return /^\?chapter=\d+$/.test(target)?target+'&resume=1':target;
}
async function submit(commit){
 const error=get('entry-error');
 error.textContent='';
 busy=true;
 dialog.setAttribute('aria-busy','true');
 for(const b of dialog.querySelectorAll('button'))b.disabled=true;
 try{
  const message=await commit();
  if(!message)return; // The access layer is opening the requested activity.
  error.textContent=message;
 }catch{
  error.textContent='We couldn’t save your choice. Check that this browser allows site data and has space available.';
 }
 busy=false;
 dialog.removeAttribute('aria-busy');
 for(const b of dialog.querySelectorAll('button'))b.disabled=false;
 for(const id of ['learner-pin','repeat-pin'])if(get(id))get(id).value='';
 (get('guest-return-code')||get('learner-pin')||error).focus();
}
const heading=title=>`<h2 id="entry-title" tabindex="-1">${title}</h2>`;
const errorBox='<div role="alert" tabindex="-1" id="entry-error"></div>';
const link=(action,title)=>`<button type="button" class="entry-link" data-entry="${action}">${title}</button>`;
function choices(){
 const option=(action,mark,title,detail)=>`<button type="button" class="entry-choice" data-entry="${action}" aria-label="${title}" aria-describedby="${action}-detail">
  <span class="choice-icon">${icon(mark,22)}</span>
  <span><strong>${title}</strong><span id="${action}-detail">${detail}</span></span>${icon('chevron',17)}</button>`;
 return heading('How would you like to continue?')+`
 <div class="entry-choices">
 ${option('signin','users','Sign in','Resume your saved work with your name and PIN.')}
 ${option('create','journal','Create an account','Save progress under your name and work toward a certificate.')}
 ${option('guest','book','Continue without an account','Try the full course as a guest. You can add an account later.')}
 </div>${errorBox}
 ${options.hasGuests?`<div class="entry-mode">${link('resume','Use guest code')}</div>`:''}
 <p class="entry-local">This browser saves your choice, the time and your progress. Guests can save a code to return later.</p>`;
}
function accountForm(creating){
 const intro=upgrading?'All your guest work will stay with your new account in this browser. You’ll use your new PIN to return.':
  creating?'Use the name you want on your certificate.':'Enter the name and PIN you used in this browser.';
 return heading(creating?'Create an account':'Sign in')+`
 <p class="entry-lead">${intro}</p>
 <form id="learner-login" method="post">
 <label for="learner-name">Learner name</label>
 <input id="learner-name" required minlength="2" maxlength="80" autocomplete="username" autocapitalize="words" spellcheck="false">
 <div class="entry-pins${creating?' paired':''}">
 <div><label for="learner-pin">${creating?'Create a six-digit PIN':'Six-digit PIN'}</label>
 <input id="learner-pin" type="password" inputmode="numeric" autocomplete="${creating?'new-password':'current-password'}" required minlength="6" maxlength="6" pattern="[0-9]{6}" title="Enter six digits" aria-describedby="pin-note"></div>
 ${creating?'<div><label for="repeat-pin">Confirm PIN</label><input id="repeat-pin" type="password" inputmode="numeric" autocomplete="new-password" required minlength="6" maxlength="6" pattern="[0-9]{6}" title="Repeat your six-digit PIN"></div>':''}
 </div>
 <p id="pin-note">${creating?'Choose a PIN just for this course. It cannot be recovered.':'Your PIN has six digits.'}</p>
 ${creating&&!upgrading&&options.legacy?`<label class="entry-check entry-import"><input type="checkbox" id="prior-work"><span>Bring my earlier course progress into this account. Choose this only if the saved work is yours.</span></label>`:''}
 ${creating?`<details class="entry-sharing"><summary>Instructor reporting (optional)</summary>
 <label for="learner-organization">Company or center (optional)</label>
 <input id="learner-organization" maxlength="100" autocomplete="organization">
 <label class="entry-check"><input id="learner-share" type="checkbox"><span>Share my name, organization, assessment and facilitator results with the instructor through Formspree when submitted. I choose when to send chapter reports.</span></label>
 </details>`:''}
 ${errorBox}
 <button type="submit" id="entry-submit" class="entry-go">${upgrading?'Create account and keep my progress':creating?'Create account':'Sign in'} ${icon('arrow',18)}</button>
 </form>
 <div class="entry-mode">${upgrading?link('close','Keep learning as a guest'):link(creating?'signin':'create',creating?'Sign in':'Create an account')+link('choose','All options')}</div>
 <p class="entry-local">This browser saves your account, your choice and your progress on this device. Clearing site data erases them.</p>`;
}
function returnForm(){
 return heading('Resume guest progress')+`
 <p class="entry-lead">Enter the code you saved in this browser on this device.</p>
 <form id="guest-resume" method="post">
 <label for="guest-return-code">Guest code</label>
 <input id="guest-return-code" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" required maxlength="24" placeholder="XXXX-XXXX-XXXX">
 ${errorBox}
 <button type="submit" class="entry-go">Resume guest progress ${icon('arrow',18)}</button>
 </form>
 <div class="entry-mode">${link('choose','All options')}</div>`;
}
function receiptData(){
 const {guestCode,entryDecision:d}=window.CWC_LEARNER.profile();
 const when=new Date(d.at).toLocaleString();
 return {code:guestCode,details:'You chose “Continue without an account”'+(d.chapter?' for Chapter '+d.chapter:'')+' on '+when+' (v'+d.version+').',
  instructions:'On Home, select “Use guest code” in this same browser on this device. Keep the code private. Clearing site data erases your progress.'};
}
function downloadReceipt(){
 const r=receiptData();
 const lines=['Care with a Compass','Guest code',r.code,'',r.details,r.instructions,'','This receipt cannot restore deleted progress.'];
 const file=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');
 a.href=file;a.download='Compass-guest-code.txt';panel.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(file),2000);
}
function receipt(switching){
 panel.innerHTML=heading(switching?'Keep your code before you switch':'Your guest code')+`
 <p id="entry-choice" class="entry-lead"></p><div class="entry-receipt">
 <strong id="entry-code"></strong>${link('download','Download code')}</div>
 <p id="entry-instructions"></p>
 <button class="entry-go" type="button" data-entry="${switching?'switch-now':'close'}">${switching?'Switch Learner':'Back to course'} ${icon('arrow',18)}</button>
 <div class="entry-mode">${link('create','Create an account and keep my progress')}</div>`;
 const r=receiptData();
 get('entry-code').textContent=r.code;
 get('entry-choice').textContent=r.details;
 get('entry-instructions').textContent=r.instructions;
}
function display(mode){
 if(upgrading&&(mode==='code'||mode==='switch'))receipt(mode==='switch');
 else if(!options)panel.innerHTML=heading('Browser storage unavailable')+'<p>Open the course over HTTPS and allow site data to save your progress. Then try again.</p>'+link('close','Back to course');
 else if(mode==='resume')panel.innerHTML=returnForm();
 else if(mode==='choose')panel.innerHTML=choices();
 else panel.innerHTML=accountForm(mode==='create');
 dialog.scrollTop=0;
 if(dialog.open)get('entry-title').focus({preventScroll:true});
}
window.CWC_ENTRY=Object.freeze({open,close});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
})();
