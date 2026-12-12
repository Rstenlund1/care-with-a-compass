/* Chapters 7–12 use the same lesson shell, term buttons, field guide and
   inline review as the first six chapters. Only authored text is rendered. */
(()=>{
'use strict';
const UI=window.CompassChapter,lessons=window.CompassDirectorLessons;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function link([name,url],label=name){
 return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
}
const evaluation=['CDC • Evaluate Training, Measuring Effectiveness (2024)','https://www.cdc.gov/training-development/php/about/evaluate-training-measuring-effectiveness.html'];
const transfer='The use of knowledge and skills from training in the workplace. A later observation can show whether a learner can apply a skill without prompts.';
function paragraph(text,terms,localCase){
 // Topic references are local indices. Overviews cite across cases by ID.
 const parts=text.split(/(\{\{[^{}]+\}\}|\[\[(?:evaluation|(?:[a-z]+:)?\d+)\|[^\]]+\]\])/);
 return '<p>'+parts.map(part=>{
  if(part.startsWith('{{')){
   const term=part.slice(2,-2);
   return UI.termButton(term,terms[term]);
  }
  if(part.startsWith('[[')){
   const [ref,label]=part.slice(2,-2).split('|');
   if(ref==='evaluation')return link(evaluation,label);
   const [id,index]=ref.includes(':')?ref.split(':'):[localCase.id,ref];
   return link(window.CWC11.cases[id].links[Number(index)],label);
  }
  return esc(part);
 }).join('')+'</p>';
}
function overview(lesson){
 const a=lesson.overview;
 const terms=Object.assign({'transfer of training':transfer},...lesson.topics.map(t=>t.terms));
 const prose=paragraphText=>paragraph(paragraphText,terms);
 return a.paragraphs.map(prose).join('')+prose(a.transfer)+
  '<h3>'+esc(a.heading)+'</h3>'+a.application.map(prose).join('');
}
function instructions(t){
 const c=window.CWC11.cases[t.id];
 return t.paragraphs.map(p=>paragraph(p,t.terms,c)).join('');
}
function topic(t){
 return `<section class="lesson-topic"><h2>${esc(t.heading)}</h2>${instructions(t)}</section>`;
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
 const guide=UI.guide(ch,l.topics.map(t=>({title:window.CWC11.cases[t.id].topic,topic:t})),
  ({topic:t})=>'<h3>'+esc(t.heading)+'</h3>'+instructions(t)+'<p><strong>'+esc(t.check)+'</strong></p>');
 return overview(l)+deeper+guide;
}
function sources(g){
 const refs=new Map([[evaluation[1],evaluation]]);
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
