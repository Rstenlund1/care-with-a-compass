/* Chapters 7–12 use the same lesson shell, term buttons, field guide and
   inline review as the first six chapters. Only authored text is rendered. */
(()=>{
'use strict';
const UI=window.CompassChapter,lessons=window.CompassDirectorLessons;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function link([name,url],label=name){
 return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
}
function paragraph(text,t,c){
 const parts=text.split(/(\{\{[^{}]+\}\}|\[\[\d+\|[^\]]+\]\])/);
 return '<p>'+parts.map(part=>{
  if(part.startsWith('{{')){
   const term=part.slice(2,-2);
   return UI.termButton(term,t.terms[term]);
  }
  if(part.startsWith('[[')){
   const [index,label]=part.slice(2,-2).split('|');
   return link(c.links[Number(index)],label);
  }
  return esc(part);
 }).join('')+'</p>';
}
function topic(t){
 const c=window.CWC11.cases[t.id];
 return `<section class="lesson-topic"><h2>${esc(t.heading)}</h2>${t.paragraphs.map(p=>paragraph(p,t,c)).join('')}</section>`;
}
function example(t){
 const e=t.example;
 return `<p>${esc(e.situation)}</p><p><strong>What you do as director</strong></p><p>${esc(e.action)}</p><p>${esc(e.reason)}</p>`;
}
function content(g){
 const l=lessons[g.key],ch=window.CWC_WORKSHOPS.indexOf(g)+7;
 const deeper=`<details class="deeper-lesson"><summary><span class="deeper-lesson-kicker">Go deeper · leadership in practice</span>
 <span class="deeper-lesson-title">How would you lead your team?</span></summary>
 <div class="deeper-lesson-body">${l.topics.map(t=>'<h3>'+esc(window.CWC11.cases[t.id].topic)+'</h3>'+example(t)).join('')}
 <p class="deeper-lesson-reflection"><strong>Director’s reflection</strong> ${esc(l.reflection)}</p></div></details>`;
 const guide=UI.guide(ch,l.topics.map(t=>({title:t.check,body:window.CWC11.cases[t.id].principle})));
 return '<p class="lesson-opening">'+esc(l.opening)+'</p>'+(l.routine?topic(l.routine):'')+l.topics.map(topic).join('')+deeper+guide;
}
function sources(g){
 const refs=new Map();
 for(const c of g.items)for(const item of c.links)if(!refs.has(item[1]))refs.set(item[1],item);
 return `<details><summary>Course readings, California rules and references</summary>
 <p class="meta">Check which rules apply to your license, the children in your care and the date of the scenario. The examples show how a director might apply those rules and professional recommendations.</p>
 <ul>${Array.from(refs.values(),item=>'<li>'+link(item)+'</li>').join('')}</ul></details>`;
}
function reminder(g,id,staffing,links){
 const t=lessons[g.key].topics.find(t=>t.id===id);
 if(staffing)return `<h3>Who will still be supervising?</h3><p>Take the person leaving the room out of your count. Check the ages and number of children against the rule for this setting. Confirm who can see and supervise every child and who has accepted the handoff. If coverage falls short, arrange relief before releasing anyone.</p><p>${links.map(x=>link(x)).join(' · ')}</p>`;
 return topic(t)+'<details class="v8-worked-example"><summary>A director’s approach</summary>'+example(t)+'</details>';
}
window.CompassFieldLessons={content,sources,reminder};
})();
