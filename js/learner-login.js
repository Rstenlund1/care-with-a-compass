/* Full-page sign-in. No course or report module starts until a profile is active. */
(function(){
'use strict';
const access=window.CWC_ACCESS;
if(access?.active())return;
const host=document.getElementById('app');
const options=access?.options();
const version=document.querySelector('meta[name="application-version"]').content;
const switched=new URLSearchParams(location.search).get('signin')==='1';
let creating=!!options&&!options.existing&&!switched;
document.title='Learner sign-in | Care with a Compass v'+version;
const mark=window.CompassIcons?.svg('compass',72)||'';
const arrow=window.CompassIcons?.svg('arrow',18)||'';
host.innerHTML=`<main class="entry-page">
 <div class="entry-top"><span>Kansas State University · EDACE 830</span><span>Version ${version}</span></div>
 <div class="entry-card">
  <div class="entry-intro">
   <div class="entry-brand">${mark}<span>The Director’s Desk</span></div>
   <div><h1>Care with a Compass</h1>
   <p>Practice the decisions you make as a child care director, from coaching a teacher to leading your team through an emergency.</p></div>
   <div class="entry-summary"><span>12 chapters</span><span>Self-paced</span></div>
  </div>
  <section class="entry-form" id="entry-form" aria-labelledby="entry-title"></section>
 </div>
 <footer class="entry-footer">Created by Richard Lawrence Stenlund · Independent academic project</footer>
</main>`;
const panel=document.getElementById('entry-form');
if(!options){
 panel.innerHTML='<h2 id="entry-title">Sign-in unavailable</h2><p>This course needs browser storage and a secure connection to save your progress. Open the course over HTTPS, allow site storage and reload the page.</p><button type="button" class="entry-go" id="retry-login">Try again</button>';
 document.getElementById('retry-login').onclick=()=>location.reload();
 return;
}
function display(){
 panel.innerHTML=`<h2 id="entry-title" tabindex="-1">${creating?'Create your profile':'Learner sign-in'}</h2>
 <p class="entry-lead">${creating?'Use the name you want on your certificate.':switched?'Your progress is saved. The next learner can sign in below.':'Sign in to resume your course.'}</p>
 <form id="learner-login" method="post">
 <label for="learner-name">Learner name</label>
 <input id="learner-name" required minlength="2" maxlength="80" autocomplete="username" autocapitalize="words" spellcheck="false">
 <div class="entry-pins${creating?' paired':''}">
 <div><label for="learner-pin">${creating?'Create a six-digit PIN':'Six-digit PIN'}</label>
 <input id="learner-pin" type="password" inputmode="numeric" autocomplete="${creating?'new-password':'current-password'}" required minlength="6" maxlength="6" pattern="[0-9]{6}" title="Enter six digits" aria-describedby="pin-note"></div>
 ${creating?'<div><label for="repeat-pin">Confirm PIN</label><input id="repeat-pin" type="password" inputmode="numeric" autocomplete="new-password" required minlength="6" maxlength="6" pattern="[0-9]{6}" title="Repeat your six-digit PIN"></div>':''}
 </div>
 <p id="pin-note">${creating?'Choose a PIN just for this course. It cannot be recovered.':'Use the PIN you created in this browser.'}</p>
 ${creating&&options.legacy?`<label class="entry-check entry-import"><input type="checkbox" id="prior-work"><span>Bring my earlier course progress into this profile. Only select this if the saved work is yours.</span></label>`:''}
 ${creating?`<details class="entry-sharing"><summary>Instructor reporting (optional)</summary>
 <label for="learner-organization">Company or center (optional)</label>
 <input id="learner-organization" maxlength="100" autocomplete="organization">
 <label class="entry-check"><input id="learner-share" type="checkbox"><span>Share my name, organization, assessment and facilitator results with the instructor through Formspree when submitted. I choose when to send chapter reports.</span></label>
 </details>`:''}
 <div role="alert" id="entry-error"></div>
 <button type="submit" id="entry-submit" class="entry-go">${creating?'Create profile and start':'Sign in'} ${arrow}</button>
 </form>
 <p class="entry-mode">${creating?'Already have a profile?':'First time here?'} <button type="button" id="entry-mode">${creating?'Sign in':'Create a profile'}</button></p>
 <p class="entry-local">Your progress stays in this browser on this device. Clearing site data will erase it.</p>`;
 const form=document.getElementById('learner-login'),toggle=document.getElementById('entry-mode');
 toggle.onclick=()=>{
  creating=!creating;display();
  document.getElementById('entry-title').focus();
 };
 form.onsubmit=async e=>{
  e.preventDefault();
  const get=id=>document.getElementById(id);
  const button=get('entry-submit'),error=get('entry-error');
  if(button.disabled)return;
  button.disabled=true;toggle.disabled=true;
  error.textContent='';form.setAttribute('aria-busy','true');
  try{
   const message=await access.signIn({name:get('learner-name').value,pin:get('learner-pin').value,
    create:creating,repeat:get('repeat-pin')?.value,org:get('learner-organization')?.value,
    share:!!get('learner-share')?.checked,importOld:!!get('prior-work')?.checked});
   if(!message)return;
   error.textContent=message;
  }catch{error.textContent='Unable to save your sign-in. Check that this browser allows site data and has space available.'}
  button.disabled=false;toggle.disabled=false;form.removeAttribute('aria-busy');
  get('learner-pin').value='';
  if(creating)get('repeat-pin').value='';
  get('learner-pin').focus();
 };
}
display();
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
})();
