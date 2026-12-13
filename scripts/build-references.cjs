'use strict';
// Run node scripts/build-references.cjs after changing course citations.
// Keep the main page independent of the scenario banks and answer keys.
const fs=require('node:fs'), path=require('node:path');
global.window=global;
for(const name of ['data','workshop-cases','workshop-engine','v96-references'])require('../js/'+name+'.js');
const course=LWM_DATA, refs=CWC_V96_REFERENCES;
const links=new Map();
const regulation=section=>'https://www.law.cornell.edu/regulations/california/22-CCR-'+section;
function add(label,raw,chapters=[],...terms){
 const uri=new URL(raw);
 if(!label||uri.protocol!=='https:')throw Error('Check reference '+label);
 const url=uri.href;
 const key=url.replace('https://www.cdss.ca.gov/','https://cdss.ca.gov/');
 label=label.trim().replace(/§(?=\d)/g,'§ ').replace(/^22 CCR /,'California Title 22 ').replace(/\s+[•—]\s+/g,' · ');
 if(!links.has(key))links.set(key,{label,url,chapters:new Set(),keywords:new Set()});
 const row=links.get(key);
 for(const n of chapters)row.chapters.add(n);
 for(const entry of [label,...terms])if(entry&&entry!==row.label)row.keywords.add(entry);
}
// The bibliography lists two sections of the same manual. Link directly to each.
const supplements={daffron:refs.sources.daffron.url,knowles:refs.sources.knowles.url,
 bastani:'https://doi.org/10.1073/pnas.2422633122',kestin:'https://doi.org/10.1038/s41598-025-97652-6',
 food:regulation('101227'),supervision:regulation('101229')};
const prose={childhomeless:[6],daffron:[2,3,4],girlhood2017:[6],katz1974:[5],knowles:[4],ada:[6]};
const address=(key,r)=>supplements[key]||r.url;
for(const [label,original] of course.sources){
 const match=Object.entries(course.sourceMap).find(([,item])=>label.startsWith(item.label));
 add(label,match?address(...match):original);
}
for(const [key,r] of Object.entries(course.sourceMap)){
 const chapters=course.questions.filter(q=>q.refs?.includes(key)).map(q=>q.chapter);
 add(r.label,address(key,r),[...chapters,...(prose[key]||[])],r.short);
}
function tools(keys,n,topic){
 for(const key of keys){
  const r=refs.sources[key];
  add(r.label,r.url,[n],topic,r.kind);
 }
}
for(const [topic,keys] of Object.entries(refs.lab)){
 const n=topic==='evidence'?2:topic.startsWith('case:')?6:0;
 tools(keys,n,n===6?'Leadership Lab':n===2?'Evidence journal':topic==='staff'?'Tuition planner':topic);
}
for(const [topic,stages] of Object.entries(refs.stages)){
 const exam=topic==='assessment';
 tools(stages.flat(),exam?0:6,exam?'Final assessment':'Leadership Lab '+topic);
}
const lab=fs.readFileSync(path.join(__dirname,'../consequence-lab.html'),'utf8');
for(const [,name,url] of lab.matchAll(/\{t:'([^']+)',u:'(https:\/\/[^']+)'/g))add(name,url,[6],'Leadership Lab');
add('California HSC § 1596.955 · Toddler groups','https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=HSC&sectionNum=1596.955.',[6],'Leadership Lab');
add('CDSS · Child care provider information notices','https://www.cdss.ca.gov/inforesources/community-care-licensing/policy/provider-information-notices/child-care',[6],'Substitute readiness checklist');
add('Yale News · Implicit bias and preschool expulsion rates','https://news.yale.edu/2016/09/27/implicit-bias-may-help-explain-high-preschool-expulsion-rates-black-children',[6]);
add('PayByTown · Price methodology','https://paybytown.com/methodology/',[0],'Tuition planner');
CWC_WORKSHOPS.forEach((group,i)=>{
 const chapters=[i+7];
 for(const c of group.items){
  for(const [name,url] of c.links)add(name,url,chapters,c.topic);
  for(const code of c.profiles){
   const [type,,section]=CWC11.types[code];
   const home=code==='F'||code==='L';
   add('Title 22 § '+section+' · '+(home?'Family child care home':type)+' staffing',regulation(section),chapters,type,'ratios');
   const supervision=home?'102417':'101229';
   add('Title 22 § '+supervision+' · '+(home?'Home':'Center')+' supervision',regulation(supervision),chapters,'handoff');
  }
 }
 add('CDC · Evaluate Training, Measuring Effectiveness (2024)','https://www.cdc.gov/training-development/php/about/evaluate-training-measuring-effectiveness.html',chapters,'transfer of training');
});
// Match citations in the lesson itself, including those that never appear
// in a practice answer. Retain the directory's full titles where available.
course.lessons.forEach((lesson,i)=>{
 for(const [,url,label] of lesson.html.matchAll(/<a\s+href="(https:\/\/[^"]+)"[^>]*>(.+?)<\/a>/g)){
  const decode=text=>text.replace(/&amp;/g,'&');
  const clean=decode(label.replace(/<[^>]*>/g,''));
  const manual=url.endsWith('/ccc5.pdf');
  const title=manual?'CDSS · Child care center regulations, Title 22, Division 12, Chapter 1':clean;
  add(title,decode(url),[i+1],clean);
 }
});
const index=[...links.values()].map(({label,url,chapters,keywords})=>({
 label,url,chapters:chapters.size?[...chapters].sort((a,b)=>a-b):[0],keywords:[...keywords].join(' ')
})).sort((a,b)=>a.label.localeCompare(b.label,'en',{numeric:true}));
const out='// Generated by scripts/build-references.cjs\nwindow.CWC_REFERENCES=[\n'+index.map(item=>JSON.stringify(item)).join(',\n')+'\n];\n';
fs.writeFileSync(path.join(__dirname,'../js/reference-index.js'),out);
console.log(index.length+' unique course references');
