'use strict';
// Render the actual two lesson engines with isolated, empty progress.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const checkImages=require('./lesson-images.js');
function renderChapter(n){
 const field=n>6,nodes={},events={},saved=new Map();
 const node=id=>nodes[id]??={innerHTML:'',textContent:'',value:'',focus(){},scrollIntoView(){},
  addEventListener(k,f){events[k]=f},querySelector(){return null},querySelectorAll(){return []},remove(){},insertAdjacentHTML(){}};
 const ctx=vm.createContext({
  document:{getElementById:node,addEventListener(k,f){events[k]=f},querySelectorAll:()=>[],querySelector:()=>null},
  location:{search:'?embedded=1&chapter='+n,origin:'https://example.test'},URLSearchParams,
  parent:{postMessage(){}},history:{replaceState(){}},addEventListener(k,f){events[k]=f},scrollTo(){},setTimeout(){},
  CWC_ACCESS:{active:()=>true,key:k=>k},CompassIcons:{svg:()=>''},
  localStorage:{getItem(k){return saved.get(k)??null},setItem(k,v){saved.set(k,v)}},sessionStorage:{getItem(){return null},setItem(){}}
 });
 ctx.window=ctx;
 const common=['reference-index','chapter-images','chapter-ui'];
 const scripts=field?[...common,'workshop-cases','workshop-engine','field-content','field-lessons','workshops']:
  [...common,'data','branching','question-followups','concepts','app','chapter-report-bridge'];
 for(const src of scripts){
  if(src==='workshops')ctx.location.search='?class='+ctx.CWC_WORKSHOPS[n-7].key;
  const file=path.join(__dirname,'../js',src+'.js');
  vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
 }
 const html=()=>node(field?'work':'main').innerHTML;
 const lesson=html();
 if(field)events.click({target:{closest:()=>({dataset:{act:'guide'}})}});
 return {lesson,ctx,events,notes:field?html():''};
}
module.exports=renderChapter;
if(require.main===module){
 let total=0;
 for(let n=1;n<=12;n++){
  const {lesson,ctx,events,notes}=renderChapter(n);
  checkImages(lesson,n);
  if(n>6)assert.match(notes,/Teach this chapter/);
  assert.doesNotMatch(lesson+notes,/EDACE|Kansas State University|K-State|undefined|\[object Object\]|Check current rules and the child.s care plan/i);
  assert.equal((lesson.match(/class="caption-label"/g)||[]).length,2);
  assert.equal((lesson.match(/class="chapter-sources"/g)||[]).length,1);
  assert(lesson.includes('Chapter '+n+' references'));
  assert(!/<a\s[^>]*>(?:(?!<\/a>)[\s\S])*?<button/.test(lesson),'No glossary controls inside links');
  const source=lesson.split('<template>')[1].split('</template>')[0];
  const titles=[...source.matchAll(/<li><a href="https:\/\/([^"]+)"[^>]*>([^<]+)<\/a><\/li>/g)];
  const rows=ctx.CWC_REFERENCES.filter(r=>r.chapters.includes(n));
  assert.equal(titles.length,rows.length,'Missing or empty source in Chapter '+n);
  assert(titles.length>0&&titles.every(m=>m[2].trim()));
  assert.equal(new Set(titles.map(m=>m[1])).size,titles.length);
  assert(lesson.includes('('+titles.length+' sources)'));
  total+=titles.length;
  const target={open:true,matches:s=>s==='details.chapter-sources',querySelector:s=>s==='template'?{content:{cloneNode:()=>source}}:body};
  const body={textContent:'',appendChild(v){this.textContent+=v}};
  events.toggle({target});assert.equal(body.textContent,source);
  target.open=false;events.toggle({target});assert.equal(body.textContent,'');
  if(n===5){
   for(const term of ['inclusion','AAC','elopement','supervision','handoff','transfer of training','scaffolding','confirmative evaluation','corrective action']){
    assert(lesson.includes('data-term="'+term+'"'),'Missing definition for '+term);
   }
   assert(lesson.includes('observe → protect → document → communicate → correct → verify'));
   assert(lesson.includes('Compare perspectives · '));
  }
 }
 console.log('PASS • 12 lessons, 36 captioned photos, glossary controls, '+total+' chapter source entries and open/close behavior.');
}

if(require.main===module){
 const byID=new Map();
 for(let ch=1;ch<=6;ch++){
  const {lesson,ctx}=renderChapter(ch);
  const {rows,questions}=vm.runInContext('({rows:CHAPTER_STUDY_GUIDES['+ch+'],questions:DATA.questions.filter(q=>q.chapter==='+ch+')})',ctx);
  const entries=rows.flatMap(r=>r.ids.split(' ')).sort();
  assert.deepEqual([...entries],[...questions].map(q=>q.id).sort());
  for(const {id} of questions){
   const target=ctx.topicForQuestion(id);
   assert.equal(target.chapter,ch);
   assert(rows[target.index].ids.split(' ').includes(id));
   const item='studytopic-'+ch+'-'+target.index;
   assert(lesson.includes('id="'+item+'"'));
   const el=ctx.document.getElementById(item);
   el.open=false;
   ctx.openStudyGuideFor(id);
   assert.equal(el.open,true);
   byID.set(id,target.title);
  }
  if(ch===3){
   const opening=ctx.LWM_DATA.lensCases.find(x=>x.chapter===3);
   assert.doesNotMatch(JSON.stringify(opening),/visitor|pickup/i);
  }
 }
 assert.equal(byID.size,84);
 for(const group of [['C1Q07','C1Q11','C1Q12'],['C2Q08','C2Q14'],['C3Q04','C3Q06','C3Q11'],['C4Q01','C4Q07'],['C4Q06','C4Q10'],['C4Q12','C4Q13','C4Q14'],['C5Q03','C5Q04'],['C6Q04','C6Q11']]){
  assert.equal(new Set(group.map(id=>byID.get(id))).size,group.length);
 }
 console.log('PASS • All 84 opening questions open their own assigned review topics.');
}
