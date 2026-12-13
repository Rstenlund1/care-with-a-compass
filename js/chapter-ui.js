/* Shared lesson, glossary, field guide, practice and progress layout for Chapters 1–12. */
(()=>{
'use strict';
let lastGlossBtn=null;
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function positionGloss(){
 const g=document.getElementById('glossary');
 if(!g||g.hidden||!lastGlossBtn||!lastGlossBtn.isConnected)return;
 const rect=lastGlossBtn.getBoundingClientRect(),gap=10,pad=12;
 const width=g.offsetWidth,height=g.offsetHeight;
 const vw=document.documentElement.clientWidth;
 let minY=pad,vh=window.innerHeight;
 // In an auto-sized course frame, only part of this document is on screen.
 if(window.frameElement){
  const y=window.frameElement.getBoundingClientRect().top;
  minY=Math.max(pad,pad-y);vh=Math.min(vh,window.parent.innerHeight-y);
 }
 const left=Math.max(pad,Math.min(rect.left,vw-width-pad));
 let top=rect.bottom+gap;
 if(top+height>vh-pad){
   top=rect.top-height-gap>=minY?rect.top-height-gap:Math.max(minY,vh-height-pad);
 }
 g.style.left=Math.round(left)+'px';
 g.style.top=Math.round(top)+'px';
}
function showGloss(term,btn){
 const g=document.getElementById('glossary');if(!g)return;
 if(lastGlossBtn&&lastGlossBtn!==btn)lastGlossBtn.setAttribute('aria-expanded','false');
 if(lastGlossBtn===btn&&!g.hidden)return closeGloss();
 lastGlossBtn=btn;
 btn.setAttribute('aria-controls','glossary');btn.setAttribute('aria-expanded','true');
 g.classList.add('gloss-popover');g.setAttribute('role','dialog');
 g.hidden=false;
 g.innerHTML=`<strong>${esc(term)}</strong><p>${esc(btn.dataset.definition)}</p><button class="action secondary" type="button" onclick="closeGloss()">Close definition</button>`;
 document.body.classList.add('gloss-open');
 positionGloss();
 g.focus({preventScroll:true});
}
function closeGloss(restoreFocus=true){
 const g=document.getElementById('glossary');if(g)g.hidden=true;
 document.body?.classList.remove('gloss-open');
 if(lastGlossBtn){lastGlossBtn.setAttribute('aria-expanded','false');if(restoreFocus&&lastGlossBtn.isConnected)lastGlossBtn.focus({preventScroll:true})}
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('.glossbox.gloss-popover:not([hidden])')){e.preventDefault();closeGloss()}});
document.addEventListener('pointerdown',e=>{
 const g=document.getElementById('glossary');
 if(g&&!g.hidden&&!g.contains(e.target)&&!e.target.closest('.glossbtn'))closeGloss(false);
});
window.addEventListener('resize',positionGloss);
window.addEventListener('scroll',()=>{
 const g=document.getElementById('glossary');
 if(g&&!g.hidden)positionGloss();
},{passive:true});

window.showGloss=showGloss;
window.closeGloss=closeGloss;
function termButton(term,def,full=term){
 return `<button class="glossbtn" type="button" data-definition="${esc(def)}" data-term="${esc(term)}" aria-label="${esc(full)}. Definition available" aria-expanded="false" onclick="showGloss(this.dataset.term,this)">${esc(full)}<span class="glosshint" aria-hidden="true">?</span></button>`;
}
const glossaryBox='<div class="glossbox" id="glossary" role="region" aria-label="Glossary definition" tabindex="-1" hidden></div>';
function progress(ch,v,hint,reflecting=false,started=false){return `<section class="chapterprogress" aria-label="Chapter ${ch} progress"><div class="progressline"><span>Lesson progress</span><span>${v===100?'Complete':reflecting?'Reflection':v===0&&!started?'Ready to begin':'In progress'}</span></div><div class="bar" role="progressbar" aria-label="Chapter ${ch} progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${v}"><div class="fill" style="width:${v}%"></div></div><p class="progresshint">${v===100?'Lesson complete.':reflecting?'Compare your reflection with the example to finish this chapter.':hint}</p></section>`}
function guide(ch,entries,renderBody=null){
 if(!entries.length)return '';
 return '<section class="director-guide" id="chapter-study-guide" aria-label="Director field guide">'+
  '<div class="director-guide-heading"><div><h2>Director\'s field guide</h2><p>'+(renderBody?'Open a topic for procedures, licensing rules and links to the source.':'Open a topic to see what to ask, what to check and how to follow up.')+'</p></div><span class="director-guide-count">'+entries.length+' topics</span></div>'+
  '<div class="director-guide-topics">'+entries.map((item,i)=>
   '<details class="study-topic" id="studytopic-'+ch+'-'+i+'" name="director-guide-'+ch+'">'+
   '<summary><span class="study-topic-number">'+String(i+1).padStart(2,'0')+'</span> '+
   '<span class="study-topic-title">'+esc(item.title)+'</span>'+
   '<span class="study-topic-chevron" aria-hidden="true">⌄</span></summary>'+
   '<div class="study-topic-body">'+(renderBody?renderBody(item):'<p>'+esc(item.body)+'</p>')+'</div></details>').join('')+'</div>'+
  '</section>';
}

function heading(stage,title,subtitle=''){
 return `<div class="eyebrow">${esc(stage)}</div><h1 id="focushead">${esc(title)}</h1>${subtitle?'<p class="lede">'+esc(subtitle)+'</p>':''}`;
}
function lesson({chapter,stage,title,subtitle,progress,quick='',content,action,sources}){
 const photos=window.CompassPhotos?.illustrate(chapter,content)||{banner:'',content};
 return heading(stage,title,subtitle)+photos.banner+progress+quick+
  '<section class="card lesson">'+photos.content+glossaryBox+'</section>'+action+sources;
}
function nextStep({kicker,title,copy,button}){
 return `<section class="lesson-next" aria-label="Next chapter step"><div><p class="lesson-next-kicker">${esc(kicker)}</p><h2>${esc(title)}</h2><p>${esc(copy)}</p></div>${button}</section>`;
}
function review(content){
 return `<details id="chapter-review"><summary>Review the chapter lesson</summary><div class="lesson">${content}</div></details>`;
}
// Leave the list out of the reading order (and copied selections) until
// requested. The heading and source count stay available when collapsed.
function sources(chapter,fallback=[]){
 const indexed=(window.CWC_REFERENCES||[]).filter(r=>r.chapters.includes(chapter)).map(r=>[r.label,r.url]);
 const rows=indexed.length?indexed:fallback;
 const seen=new Set(),links=[];
 for(const [title,address] of rows){
  const label=String(title||'').trim(),url=String(address||'').trim();
  if(!label||seen.has(url||label))continue;
  seen.add(url||label);
  const content=/^https:\/\//i.test(url)?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`:esc(label);
  links.push('<li>'+content+'</li>');
 }
 if(!links.length)return '';
 const heading=chapter?'Chapter '+chapter+' references':'Course references';
 return `<details class="chapter-sources"><summary>${heading} <span>(${links.length} sources)</span></summary>
 <template><p class="meta">Check which rules apply to your program, the children’s ages and the date of the situation. Links open in a new tab.</p>
 <ol>${links.join('')}</ol></template><div class="source-entries"></div></details>`;
}
document.addEventListener('toggle',event=>{
 const el=event.target;
 if(!el.matches?.('details.chapter-sources'))return;
 const target=el.querySelector('.source-entries');
 if(el.open){
  if(!target.firstChild)target.appendChild(el.querySelector('template').content.cloneNode(true));
 }else target.textContent='';
},true);
window.CompassChapter={sources,heading,progress,guide,lesson,termButton,glossaryBox,nextStep,review};
})();
