/* Chapters 7–12. Reference each scenario's own sources by ID and zero-based link position. */
(function (root) {
'use strict';
const lessons = {
  disaster: {
    title: 'Can every child use the backup plan?',
    opening: '“We’ll go out the back” sounds simple until you remember the steps. During a drill, walk the route with the people who will use it. Check what each child needs to move, communicate and stay with the group.',
    points: [
      ['Earthquakes', 'During shaking, drop, cover and hold on. For a child using a wheelchair, help lock the wheels, protect the head and neck, and hold on. Once shaking stops, check for hazards before moving.'],
      ['Wildfire', 'Follow evacuation orders promptly. If your meeting place is in the evacuation zone, use the safe alternative in your plan. Match each child to the roster at every move. Update families as soon as it’s safe.'],
      ['Power loss', 'Find out what else stopped working. Can you still provide drinking water, sanitation and each child’s communication supports? Use your relocation plan if you can’t safely continue care.']
    ],
    example: 'The lights go out during a drill',
    situation: 'Noah uses a speech tablet. Its battery is almost empty. A teacher says, “We have a copy of his picture board in the office.”',
    model: '“Let’s use Noah’s familiar picture board from the office and offer him a choice of activities.” Watch how he answers. Finding a board tells you it’s available. Seeing him use it tells you whether it works for him.',
    change: 'The drill now calls for a move to the backup site. Your group is ready to leave. Noah’s board is still on the table. What will you ask the team to do?',
    hint: 'Think about what Noah will need during the trip and how you’ll account for him when you arrive.',
    response: '“Jo, keep Noah’s board with him. I’ll check each child against the roster as we leave and again when we arrive. Let’s confirm the new meeting place with families through our backup phone list.”',
    reason: 'A support that stays behind stops helping the child as soon as the group moves. Giving the task to a specific adult makes it easier to follow through.',
    sources: {quake:[1,4], fire:[2,3], power:[1,3]}
  },
  safety: {
    title: 'Who can pick up the child, and when?',
    opening: 'A parent asks, “Can my brother come get her now?” You have two questions to answer. Has the program reopened pickup? Does this child’s record give her uncle permission to take her home?',
    points: [
      ['Permission to pick up', 'California’s LIC 700 lists emergency contacts and authorized pickup adults separately. Check the pickup section and verify identity. For a new adult, obtain written authorization from the parent or authorized representative.'],
      ['Pickup after an emergency', 'In this chapter, police tell the program when families may return to the area. The director then follows the site plan to resume pickup and notify families. Staff still verify each handoff and record the departure.'],
      ['Travel in a different vehicle', 'Before a trip, check the driver, the vehicle and every seating position. Match each child’s age and size to a suitable restraint and check the instructions for both the restraint and the vehicle.']
    ],
    example: 'The road has reopened',
    situation: 'A road closure delayed pickup. Police have reopened the street, but staff are still checking the roster. Your director has asked families to wait for a message from the center. A parent asks if she can come now.',
    model: '“The street is open again. We’re still accounting for each child. Please wait for our pickup message in the center app before coming.” You’ve told her what changed and how she’ll know when to act.',
    change: 'The director reopens pickup. The child’s uncle arrives with identification. He’s listed only as an emergency contact. What would you say to him?',
    hint: 'His ID settles who he is. Which part of the child’s record would settle whether he can leave with her?',
    response: '“I have you listed as someone we can call. I still need written permission for pickup. I’ll call her parent using the number we have on file and explain how to send it.”',
    reason: 'The contact list tells you whom you can call. Keep the child supervised while you verify any change to pickup permission. Complete sign-out when the authorized adult actually takes the child.',
    sources: {pickup:[0,3], alert:[1], ride:[0,1,3]}
  },
  health: {
    title: 'What changed since yesterday?',
    opening: 'A delivery substitution, a new medication schedule or several calls about the same symptom can change what you do next. First check whether a child needs urgent help. Then identify exactly which part of the routine needs another look.',
    points: [
      ['Food allergies', 'Read the ingredients on the package in front of you. Compare them with the child’s allergy plan. Check whether hands, utensils or shared surfaces could have transferred an allergen to the food.'],
      ['Routine medication', 'Compare the parent’s or guardian’s written authorization, the clinician’s written directions and the label. Resolve any conflict before giving a routine dose. Record each administration and give the family a daily record.'],
      ['Illness', 'Keep a sick child supervised away from the group and arrange pickup. Record symptoms and onset times privately. If you suspect an outbreak, contact local public health promptly and follow the reporting rules for your license.']
    ],
    caution: 'If you suspect a severe allergic reaction, follow the child’s emergency plan and call 911 immediately. The package review can wait.',
    example: 'Two trays of toast',
    situation: 'A child with a milk allergy has an approved breakfast. Before serving it, you see a coworker spread butter on another tray and then use the same knife on the child’s toast.',
    model: '“Hold that plate. Let’s prepare a fresh serving with clean equipment and ingredients we know are safe for this child.” The ingredient list tells you what went into the bread. The knife tells you what happened afterward.',
    change: 'A coworker says, “I can get another slice. I already put the knife back in the shared spread.” What else needs to change?',
    hint: 'Follow the knife from the first tray to the shared container. Where else could milk have transferred?',
    response: 'Use a fresh, verified portion of an approved spread, clean utensils and a clean preparation area. Check that the replacement bread is safe too. Keep the original plate and shared spread out of this child’s meal.',
    reason: 'A clean knife alone won’t fix a shared container that may already contain the allergen. Check the entire preparation process before serving the replacement.',
    sources: {meal:[0,1], med:[0,2], sick:[0,2]}
  },
  infants: {
    title: 'Who is responsible right now?',
    opening: 'A qualified colleague can take over care after a clear handoff. Reporting suspected abuse works differently. Simply telling a supervisor does not fulfill your duty as a mandated reporter.',
    points: [
      ['Sleep', 'For a routine nap, put the infant on their back in an empty crib with a firm, flat mattress and a snug fitted sheet. Keep supervising between in-person checks. Record what you observe at each check.'],
      ['Caregiver stress', 'If crying is overwhelming you, place the baby safely on their back in the crib, keep the group in view and call for qualified help. Confirm who has taken over before stepping away. Never shake a baby.'],
      ['A child tells you about harm', 'Listen calmly. “I’m glad you told me. You’re not in trouble.” If you reasonably suspect abuse or neglect, call county child protective services or local police or sheriff immediately or as soon as practicably possible. Send the written report within 36 hours of receiving the information.']
    ],
    example: '“I’ll be right there”',
    situation: 'You’ve called for relief. The baby is safely on their back in the crib and you can see all the children. The teacher down the hall calls back, “I’ll be right there.”',
    model: '“Thank you. Please come into the room and tell me when you have the group.” Stay with the children until qualified coverage is in place. A reply from the hallway tells you help is on the way.',
    change: 'A qualified teacher arrives. You can step away once she takes over. What does she need to know before you leave?',
    hint: 'Imagine you’re the teacher taking over. Which children are here? Where is the baby? When was the last sleep check?',
    response: '“Let’s match the children to the roster. Sam just fell asleep in the crib. Here’s the last check I recorded. Can you take over the group and the next check?” Wait for her confirmation.',
    reason: 'Without that last exchange, each of you might assume the other person is checking on Sam. Confirming the handoff makes it clear who will do the next check.',
    sources: {sleep:[0,1], cry:[0,3], tell:[0,1]}
  },
  premises: {
    title: 'Walk the route at a child’s height',
    opening: 'A teacher spots a problem on the way to lunch. Before assigning someone to fix it, ask two questions. Where can the children go safely? Who will stay with them while the problem is handled?',
    points: [
      ['Pool access', 'If the gate on the only pool barrier fails, keep children away from the yard. Account for every child. Before reopening, verify that the gate closes and latches on its own.'],
      ['Arrivals', 'Keep families on an accessible path away from moving vehicles. At a California center, the arriving adult stays for the child’s arrival check and acceptance, then signs the child in.'],
      ['Blood spills', 'Keep children away from the spill and cleanup supplies. Have trained staff follow the exposure plan, use the required protection and clean and disinfect as directed. Check the product label for how long the surface must stay wet.']
    ],
    example: 'The class is ready for lunch',
    situation: 'A teacher is helping a child with a nosebleed. There’s blood on the floor by the lunchroom. A trained staff member is ready to handle cleanup and you have enough adults to supervise both groups.',
    model: '“I’ll take the class through the other hallway and check the roster when we arrive. Please keep this entrance closed and the cleanup supplies out of reach while you handle the spill.”',
    change: 'A few minutes later the floor looks clean. A coworker wants to bring the next class through. What would you check before using that entrance?',
    hint: 'A surface can look clean before disinfection is complete. Who can confirm what product was used and when?',
    response: '“Let’s use the other hallway until the person doing cleanup confirms the full contact time, completes the remaining steps on the label and secures the waste and supplies.”',
    reason: 'Looking at the floor can’t tell you how long the disinfectant stayed wet. An explicit handoff keeps another teacher from reopening the route too soon.',
    sources: {water:[0,2], lot:[0,2], spill:[0,1,2]}
  },
  pests: {
    title: 'What can one sighting tell you?',
    opening: '“I found an insect on a coat” is an observation. “That family brought bed bugs into the center” is a conclusion the evidence can’t support. Describe what you saw, protect the child’s privacy and decide what needs checking.',
    points: [
      ['Head lice', 'Speak privately with the family. California public health guidance discourages excluding an otherwise well child solely for lice or nits. Check the admission and illness rules that apply to your program.'],
      ['Bed bugs', 'Record where and when you found the insect. Get a reliable identification and monitor the area. Even one confirmed bed bug cannot tell you where it came from or establish an infestation.'],
      ['Rodents', 'Keep children out of the affected area. Hold food that may have been exposed and trace what has already left storage. Arrange safe cleanup. Never sweep or vacuum rodent droppings.']
    ],
    example: 'A message in the family chat',
    situation: 'A parent sees an insect on a coat and posts, “Whose coat was it?” A teacher has saved the insect for identification.',
    model: '“We found one insect near the coat hooks. We’re having it identified and checking the area. Please share any concerns with me privately.” Families hear what you know and what you’re doing without identifying a child.',
    change: 'A professional identifies the insect as a bed bug. A teacher finds a second similar insect by a cot. What should change in your record and your follow-up?',
    hint: 'Separate the confirmed finding from the second observation. What can you do now without guessing how either insect got there?',
    response: 'Record the time and location of each finding. Mark the first as confirmed and the second as awaiting identification. Use a clean spare cot and arrange a professional inspection of both areas.',
    reason: 'A second sighting gives you another place to inspect. It still tells you nothing about which family, if any, was involved.',
    sources: {lice:[0,2], bugs:[0,4], rodent:[1,2]}
  }
};

const escape = value => String(value).replace(/[&<>"']/g, ch =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[ch]));

function sourcesFor(lesson, group) {
  const links = [];
  for (const item of group.items) {
    for (const index of lesson.sources[item.id] || []) {
      const [name, url] = item.links[index];
      if (url.startsWith('https://')) {
        links.push('<a href="' + escape(url) + '" target="_blank" rel="noopener noreferrer">' + escape(name) + ' ↗</a>');
      }
    }
  }
  return '<details class="box"><summary>Sources and guidance</summary><div class="refs">' + links.join('') + '</div></details>';
}

function instruction(l) {
  return `<section class="panel">
    <h2>${escape(l.title)}</h2>
    <p>${escape(l.opening)}</p>
    ${l.caution ? '<p class="tip"><strong>' + escape(l.caution) + '</strong></p>' : ''}
    ${l.points.map(([label, text]) => '<div class="review"><h3>' + escape(label) + '</h3><p>' + escape(text) + '</p></div>').join('')}
  </section>`;
}

function guided(l) {
  return `<section class="panel">
    <h2>${escape(l.example)}</h2>
    <p>${escape(l.situation)}</p>
    <div class="tip"><h3>How a director might respond</h3><p>${escape(l.model)}</p></div>
    <h3>Now it’s your turn</h3>
    <p>${escape(l.change)}</p>
    <p class="dim">Say what you would do next, then compare your response with the example.</p>
    <details class="advice"><summary>Give me a hint</summary><p>${escape(l.hint)}</p></details>
    <details class="advice"><summary>Compare your response</summary>
      <p>${escape(l.response)}</p>
      <p><strong>Why this helps</strong> · ${escape(l.reason)}</p>
    </details>
  </section>`;
}

function render(key, stage, group) {
  const lesson = lessons[key];
  if (!lesson || !group || group.key !== key) return '';
  return (stage === 'guide' ? guided(lesson) : instruction(lesson)) + sourcesFor(lesson, group);
}
root.CompassFieldLessons = Object.freeze({render});
})(window);
