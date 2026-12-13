/* One banner and two teaching photos per chapter. The caption addresses the
   director. The alt text describes the scene, including any relevant objects. */
(function(){
'use strict';
const chapters=[
 [
  ['A director leads a seated discussion with three teachers in a preschool classroom.', 'What do you want staff to feel comfortable telling you before a shift begins?'],
  ['A supervisor listens across a desk while a teacher speaks.', 'In a private conversation, ask the teacher to walk you through what happened.'],
  ['Two staff members speak at a classroom door while a child plays at a table behind them.', 'Before anyone steps away, who has agreed to take responsibility for the group?']
 ],[
  ['A teacher sits beside a child who is drawing with a purple marker.', 'If the child told you something concerning, how would you record their exact words?'],
  ['An educator writes in a lined notebook at a desk.', 'Could another reader tell which events you witnessed and which someone described to you?'],
  ['Two adults sit facing each other in a quiet office.', 'How could you ask what a family needs without making assumptions about their circumstances?']
 ],[
  ['One teacher leads four children through a doorway while a second teacher follows the group.', 'A transition changes who can see the children. Walk the route with your teachers.'],
  ['A teacher with a clipboard watches children seated at a classroom table.', 'Compare the roster with the children and qualified adults actually present.'],
  ['A kitchen worker checks a covered container on a storage shelf.', 'What should the opening cook check before using food from storage?']
 ],[
  ['Three educators meet around a red first aid bag and an open binder.', 'If one teacher leaves with a child, who will take over the classroom?'],
  ['An educator makes a phone call beside a first aid bag and an open notebook.', 'Ask the caller to practice giving the center’s location and describing what staff observed.'],
  ['A teacher reads to a group of children seated together on a rug.', 'During a crisis, assign someone to keep the rest of the group supervised and settled.']
 ],[
  ['Five educators gather around a table covered with notes and listen to a colleague.', 'Which change will your team try, and how will you know whether it helped?'],
  ['Two educators talk just outside a classroom where children are working together.', 'Agree on one part of the handoff to watch. How will you both know when responsibility changes hands?'],
  ['A supervisor watches a teacher guide children as they sort objects into colorful bowls.', 'Watch what the teacher does after offering a choice. How much time does the child have to answer?']
 ],[
  ['Four preschoolers and a teacher build a town together using wooden blocks.', 'As you observe the group, notice who gets invited to take the lead.'],
  ['A child points to a picture of a swing on a communication tablet beside an adult.', 'How does a child who uses pictures get a turn to choose the next activity?'],
  ['An educator listens to a parent across a small table.', 'Ask what the family sees at home before you interpret classroom behavior.']
 ],[
  ['Three staff members trace a route on a map beside an emergency bag and bottled water.', 'Could the closing team carry out the same plan as the morning team?'],
  ['A teacher checks a flashlight and bottled water in a red emergency bag.', 'Have the person responsible for supplies show you where the bag is kept and what needs replacing.'],
  ['Two educators with clipboards check the children gathered outdoors.', 'At the meeting point, how will each teacher confirm who is present?']
 ],[
  ['A staff member points to a sign-out sheet as an adult signs at the preschool desk.', 'What must your team confirm before a child leaves with an adult?'],
  ['A staff member examines a photo ID at the reception desk.', 'An ID tells you who arrived. Where will staff check permission to pick up the child?'],
  ['Two staff members review a clipboard beside a parked passenger van.', 'Before the trip, agree on who checks the roster and who checks the vehicle.']
 ],[
  ['Two kitchen staff examine a package label beside fresh fruit and vegetables.', 'Who checks a substituted ingredient against each child’s food plan?'],
  ['A cook in a hairnet examines a packaged loaf of bread.', 'Ask staff to show you how they would check a replacement loaf before serving it.'],
  ['Two educators review an open binder next to a blue medical pouch.', 'Could a relief teacher locate the current plan and explain whom to call?']
 ],[
  ['An educator looks into a crib where an infant lies on their back in a fitted sleeper.', 'Ask the teacher to describe the last sleep check and compare it with the entry in the log.'],
  ['One teacher holds an awake infant while speaking face to face with a second teacher.', 'Rehearse what a teacher can say when they need another adult to take over.'],
  ['A staff member takes notes during a phone call in a private office.', 'How would you arrange classroom coverage so a teacher can make a confidential report?']
 ],[
  ['Two staff members inspect a playground fence, one pointing and one holding a clipboard.', 'Walk the perimeter together. Who will follow up if a repair is needed?'],
  ['A staff member checks the latch on a metal gate beside a play area.', 'Ask the opening teacher to show you the gate check and explain what happens if the latch fails.'],
  ['A staff member places a caution cone beside a puddle in a classroom doorway.', 'The cone marks the spill. Who keeps children away until the floor is safe to use?']
 ],[
  ['Two staff members inspect individual wooden cubbies holding jackets and backpacks.', 'Where do children’s belongings come into contact during a busy arrival?'],
  ['An educator uses a magnifier to inspect a backpack seam.', 'Record what you found and where you found it. Leave guesses about its origin out of the log.'],
  ['A maintenance worker shines a flashlight along the bottom of a pantry door.', 'After a repair, ask the opening teacher to check the gap again and record what they see.']
 ]
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function figure(ch,slot){
 const [alt,caption]=chapters[ch-1][slot];
 const file=String(ch).padStart(2,'0')+'-'+['banner','a','b'][slot]+'.webp';
 const height=slot?({1:375,3:377,7:374,8:378,9:374,10:337,12:377}[ch]||376):({2:377,3:375,10:417,11:343,12:408}[ch]||376);
 return `<figure class="teaching-photo photo-${['banner','first','second'][slot]}">
  <img src="images/lessons/${file}" alt="${esc(alt)}" width="${slot?504:1016}" height="${height}" loading="${slot?'lazy':'eager'}" decoding="async">
  <figcaption>${slot?`<strong class="caption-label">${ch===5?'Coaching tip':'In practice'}</strong> · `:''}${esc(caption)}${slot?'':'<small>AI-generated chapter photos</small>'}</figcaption>
 </figure>`;
}
function illustrate(ch,content){
 if(!chapters[ch-1])return {banner:'',content};
 // Insert into the core prose only. The plain-text review remains compact.
 const positions=[[1,3],[1,4],[1,3],[1,4],[3,6],[2,6],[1,4],[1,4],[1,3],[2,4],[1,4],[1,4]][ch-1];
 let paragraph=0;
 const body=content.replace(/<\/p>/g,end=>{
  const slot=positions.indexOf(++paragraph);
  return slot<0?end:end+figure(ch,slot+1);
 });
 return {banner:figure(ch,0),content:body};
}
window.CompassPhotos={illustrate};
})();
