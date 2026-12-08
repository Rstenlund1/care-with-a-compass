# Applied cases | Gemini’s second review

Gemini reviewed the other 11 preschool cases in the [v10.9.2 reading copy](https://github.com/Rstenlund1/care-with-a-compass/tree/1dc5ecd0eed9922c2ee3ab92794b4a28f069f036/docs/audit). Across both batches it read all 72 reference decisions and 360 choices. Its 19 new findings came from reading the options, key and feedback. We reproduced their observable effects on [the previous live build](https://github.com/Rstenlund1/care-with-a-compass/tree/99fe9f59f7012636a5484ecc6bd4a89b21927fe2), revised the app and exercised the branches in v10.9.4. The [hospital handoff review](HOSPITAL_HANDOFF_REVIEW.md) covers the first 11 findings.

## What changed across cases

| ID | Original problem | Resolution |
| --- | --- | --- |
| SYS-01 | A child near an exit, an unspecified relief agency and disclosures to unrelated parents kept appearing in unrelated settings. | The playground, classroom, vehicle and pickup scenes now have their own plausible mistakes. The options name who stays with the group, what gets delayed or what information would leave the program. |
| SYS-02 | On several screens the correct choice could be identified by its quotation marks. | Those decisions now present comparable actions. The regression checks every named variant for direct speech that would identify full credit. |
| SYS-03 | Sending records could register as checking backup. Some reporting and planning decisions erased earlier documentation or changed the supervision flag. | New cases initialize coverage from actual staffing, with pending admissions treated separately. Choices record the transfer, observation, notice, staffing change or other action that actually occurred. New decision logs store the source option, the on-site counts and the values that changed. Existing earned scores remain in the learner’s history. |
| SYS-04 | Comparable dangerous handoffs received different consequences. The report also equated an unapproved bus detour with releasing a child. | Giving children to an unverified sole supervisor or handing a child to an unauthorized adult ends the case. An unapproved detour with the child still aboard earns zero, preserves custody and changes the next decision. A paper-only staffing mistake can be corrected before it becomes an actual unsafe assignment. |
| SYS-05 | Some center choices assumed a sole home provider or a neighbor’s home. Some California transport decisions showed only a federal Head Start source. | Choices identify the actual setting and who is present. Transport scenes identify the route’s own monitor requirement and mark the federal standard’s applicability. Supporting California sources follow the decision on screen. |

## What changed in individual cases

| ID | Case and decision | Revised behavior |
| --- | --- | --- |
| AR-01 | Playground injury, D3–D5 | A learner who already called 911 updates dispatch about the new symptom. If the call is still outstanding, they place it. The other teacher can keep supervising the playground. EMS receives the handoff, the patient leaves the count once, and a teacher who accompanies the child leaves the qualified staffing count. D5 asks for the timeline the crew needs. |
| BR-01 | Bruising, D1, D3–D6 | The child has already stopped answering. Feedback explains why to pause questioning. The new disclosure or witness account determines what the director can report. Once the initial report is made, the later decision asks about the written follow-up and licensing. |
| BU-01 | Missing bus rider, D1–D4 | The first search and the handoff check serve different purposes. After the child is found, the next decision asks about care, the remaining sweep and the roster. Variant facts change the response to the child’s condition. |
| DP-01 | Parent confronts a child at pickup, D6 | A witness describes an act by the same adult at the same doorway. The director sees an injury and must decide whom to contact. The case supplies the observations before asking for a reporting judgment. |
| DP-02 | Parent confrontation, D1–D3 | Pickup stays at pickup. Moving the child out of reach earns full credit. Showing identifiable video to another family earns zero. The stage links distinguish protecting children from handling their records. |
| FG-01 | Two children fight, D6 | The children have gone home, a parent mentions outside care, and the learner knows what the program needs to establish. The key credits legitimate private follow-up and explains what the first-aid records can establish. |
| FG-02 | Two children fight, D3–D5 | The repeat approach, support plan, conflicting witnesses and head-impact variants each use their own facts. The case progresses to a transition or continued emergency observation. Feedback no longer lists circumstances the learner never saw. |
| IL-01 | Sick child, D1, D3–D6 | If a colleague is already assessing the child, feedback recognizes that care. The director still has a group to supervise. Stable and emergency paths have distinct handoffs and final questions. The emergency path establishes the outside treatment and safety threat. Both AAP links checked during review resolved to genuine articles. |
| MO-01 | Bus monitor, D1–D6 | Holding the vehicle, checking the candidate, discussing a family’s alternatives and arranging a trained replacement have separate purposes. A volunteer observing a parked bus has not gone out on a route. The director’s decision about the requested stop changes the record and subsequent follow-up. |
| NS-01 | Nosebleed, D3–D6 | The prompt leaves the learner a genuine reassessment to make. It names the contaminated surfaces, spill kit and people available. The simulation treats giving unauthorized aspirin during active bleeding as a critical medication error. Later family follow-up distinguishes a completed pickup from one still to come. |
| PA-01 | Impaired pickup, D4–D5 | The parent’s agreement to an alternate carries forward. The next adult’s identity and release authorization must be verified. The ride-service rationale addresses safe accompaniment and an appropriate child restraint. |
| SG-01 | Staffing shortage, D3–D5 | Collecting a candidate’s contact information leaves them outside child care. Handing over children before verifying them ends the case. Backdating a departure and stopping the search for an unaccounted-for child is critical. When the child is visibly with the parent and never entered care, the false entry earns zero without inventing a missing child. |
| SG-02 | Staffing shortage, D1 and D6 | The question asks how to manage arrivals. The director can admit a verified number now or pause sign-in while families keep their children. Closing an unchecked supervision review because nobody was hurt earns zero. |
| SU-01 | Substitute coverage, D1–D6 | The substitute delay leads to voluntary early pickups. The scene identifies which child’s contacts have not answered. Later wording follows the license, who is still supervising and whether the booking was accepted. Updating a future roster cannot erase an existing incident record. |

## Scoring and source decisions

Three distinctions affected the answer key. A parked bus can give a volunteer an opportunity to observe without establishing that they are eligible to monitor a route. A candidate’s name on a roster does not put a child in that person’s custody. An authorized adult leaving changes staffing, and the same departure can be survivable at one attendance level and critical at another. The numbers express the course designer’s judgment about the action in the facts presented.

California’s center sign-in rule and the CDSS authorized-pickup form serve different purposes. The course presents the verification procedure as a way to establish the receiving adult’s identity. The illness scenes specify clinical facts before asking about licensing notification. The training does not rely on a rule that every ambulance attendance by itself triggers the same report. [CDSS licensing resources](https://www.cdss.ca.gov/inforesources/child-care-licensing/resources-for-providers/laws-and-regulations) · [CDSS emergency and identification form](https://www.cdss.ca.gov/cdssweb/entres/forms/English/LIC700.PDF) · [Center reporting requirements](https://www.law.cornell.edu/regulations/california/22-CCR-101212) · [Family home reporting requirements](https://www.law.cornell.edu/regulations/california/22-CCR-102416.2)

Emergency guidance, blood cleanup and route requirements appear where the learner makes those decisions. [AAP emergency guidance](https://www.healthychildren.org/English/health-issues/injuries-emergencies/Pages/When-to-Call-Emergency-Medical-Services-EMS.aspx) · [California occupational bloodborne-pathogen standard](https://www.dir.ca.gov/title8/5193.html) · [California center transportation](https://www.law.cornell.edu/regulations/california/22-CCR-101225) · [Head Start vehicle operation](https://headstart.gov/policy/45-cfr-chap-xiii/130372-vehicle-operation)

## Reproduction

The [answer matrix](scenario-answer-matrix.csv) gives all five choices at each baseline decision. Use the [differences file](scenario-branch-differences.csv) to identify a changed result and its preceding choices. The [guide](MATRIX_GUIDE.md) explains how to reproduce that path even when the visible option order changes.

A program director pilot remains the way to find out which distractors are genuinely tempting and whether the feedback helps learners make better decisions later. The next independent content review covers the 420 foundation choices and the 475 course-branch rows.

## Release verification

| Check | Result for v10.9.4 |
| --- | --- |
| Item wording | Across the 72 preschool reference decisions, full-credit and other choices both have a median of 12 words. The longest full-credit choice is 15 words. On all 23 decisions with exactly one full-credit choice, that choice is never uniquely longest. On six of the other 49 screens, the uniquely longest choice is one of the full-credit answers. |
| Repeated language | The 360 preschool reference choices contain zero exact cross-case repeats in questions, answer choices or option-specific explanations. A separate check presented 1,500 options across all 50 named variants in that profile and found zero verbatim choices shared by different cases. |
| Real scoring | All 400 optimal runs and 12,000 graded alternatives passed. Across 212 case, profile and named-variant combinations, the path test executed 1,607,755 answers and reached 1,249,830 completed paths and 36,586 expected critical endings. |
| Review matrices | 1,680 baseline choices, 4,614 distinct branch differences and 92,270 answer applications in the extended sweep across 85 case/profile pairs. |
| Browser | Chromium checked the child and teacher counts after the ambulance left, the detour and unauthorized release, the staffing candidate and attendance discrepancy, credited and failed journeys, resume, pop-out synchronization, keyboard selections, learner reset and JSON export. |
