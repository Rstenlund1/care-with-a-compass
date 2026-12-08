# Branching and question audit | Care with a Compass 10.9.7

The [v10.9.7 independent audit reconciliation](V10.9.7_RECONCILIATION.md) documents the new coverage-recovery routes and critical evidence gates. The [Chapter 1 independent review](FOUNDATION_AND_PROFILE_REVIEW.md#chapter-1-independent-review) records the v10.9.6 wording changes. The v10.9.5 [foundation and cross-profile review](FOUNDATION_AND_PROFILE_REVIEW.md) covers the revised answer keys, follow-up paths, capstones, and facility-specific simulation feedback. The matrices below describe the published app. The [eleven-case review](APPLIED_CASE_REVIEW.md) follows the remaining applied cases through their revised choices, state changes and scores. The [hospital handoff review](HOSPITAL_HANDOFF_REVIEW.md) traces Gemini’s eleven findings to the affected choices, scoring rules and regression checks. Gemini used the [v10.9.2 review materials](https://github.com/Rstenlund1/care-with-a-compass/tree/1dc5ecd0eed9922c2ee3ab92794b4a28f069f036/docs/audit).

The December 7 whole-course review produced v10.9.2. Its starting point was GitHub revision `8c335f4`. This review covers the learner-facing decisions in the hosted course, including the embedded chapter engine, the two capstones and the six-decision Consequence Lab. The six Canvas module quizzes were the comparison set.

## Where Canvas was stronger

Canvas usually establishes the deciding fact before asking for a judgment. In one staffing item, a teacher is qualified for the receiving room and agrees to the reassignment. The learner has to notice who will cover breaks in the room she leaves. In the original GitHub lab, the preferred explanation after a playground injury told the learner how to verify an adult at pickup. The selected response and the explanation were about different decisions.

The simulator is especially useful when it honors what the learner did. Sending a counted teacher to the hospital can leave the remaining group with enough coverage or too little, depending on attendance. The same departure therefore needs different consequences. That decision is a stronger use of branching than presenting every director with the same follow-up. [Item review and source checks](CONTENT_REVIEW.md)

In the foundation bank, 41 preferred responses were rewritten around actions a colleague could carry out. In the room with 13 preschoolers, the choice now reads, “Step into the preschool room yourself before the ill teacher leaves.” The reason belongs in the feedback. A supervised transfer to a room with verified capacity can also earn full credit.

## Review materials

| File | What one row or entry represents |
| --- | --- |
| [Applied question-and-answer matrix](scenario-answer-matrix.csv) | One choice submitted to the real answer handler at a baseline decision. Includes wording, score, rationale, observed change, next decision and immediate failure result. |
| [Branch differences](scenario-branch-differences.csv) | One observed difference from a baseline row. Includes the program profile, case variant and prior choices needed to reproduce it. |
| [Scenario coverage](scenario-coverage.csv) | One eligible case and configuration in the extended matrix run. The [matrix guide](MATRIX_GUIDE.md) explains how to read the rows together. |
| [Course branch matrix](../../COURSE_BRANCH_MATRIX.csv) | One answer at a chapter follow-up, chapter lab or capstone decision. Includes the predecessor and the rule that selected the next prompt. |
| [Foundation question matrix](foundation-question-matrix.csv) | One of the five choices on a base chapter question. The key distinguishes any equally valid single response from a required multi-select set. |
| [Gemini audit prompt](GEMINI_PROMPT.md) | A ready-to-paste independent review assignment, including blind scoring, alternative defensible answers, reproduction steps and a coverage ledger. |

In the v10.9.2 preschool reference set, full-credit responses and the other responses now both have a median length of 12 words. In the archived v10.9.1 atlas the respective medians were 15 and 13. The longest full-credit response fell from 31 words to 18. The uniquely longest option earned full credit on 14 of 72 revised decisions, compared with 25 of 72 in the archived set. For the narrower subset with exactly one full-credit answer, the figure was 5 of 25 revised decisions versus 4 of 35 earlier ones. Length can still give the learner a clue on some questions.

The public matrices contain practice material already present in this app. The separately graded Canvas quiz bank served as a private comparison.

## Changes in the v10.9.2 review

| Issue in the starting version | Behavior in this release |
| --- | --- |
| Pickup-ID feedback appeared in unrelated safety decisions. Six cases reused one reporting answer set. | Reassessment and reporting feedback now refers to the actual incident. The report decision in an injury case turns on what is known about treatment. A safeguarding case asks what happens when a supervisor offers to handle the report. |
| Some branches expected the learner to know a fact that never appeared, repeated a search after the child was found, or rewarded a response that missed the now-urgent symptom. | The hospital disclosure appears before the personnel decision. Finding the child changes the transport task. Selected changes in breathing, responsiveness or post-impact confusion change which responses earn full credit. |
| An unsafe dispatch or an admission without enough staff could be treated as recoverable. A solo provider could be asked to delegate work to a nonexistent colleague. | The model applies the actual dispatch, admission, qualified staff departure or handoff. Prompts and choices account for who is present. |
| The chapter key sometimes ranked two answers differently even though both satisfied the stated conditions. | Six single-select questions now credit both supported answers. Topics include staggered admissions, supervised transfers, infant coverage, coaching after a missed pickup skill, interpretation of unequal incident-report rates, and documenting a shared playground incident. The selected answer gets its own feedback. |
| Chapter follow-ups offered score-band feedback that could describe several choices. | All 132 authored follow-up answers have individual explanations. The matrix shows both ways each of the 44 follow-ups can be entered. Across the chapter follow-ups, labs and two capstones, all 100 distinct preferred choices were revised to give a concrete action. They average 12.6 words, with a maximum of 15. |
| A previous learner's lab could survive a learner switch. Two tabs could disagree about the current case or credit. | The parent course reconciles completion with the saved lab, and a learner switch clears the previous learner's case. The embedded and pop-out views both follow the current decision. |

## Copyediting and continuity

Read each option alongside the prompt that precedes it and the feedback that follows. One chapter asked what a director could conclude, but every available answer proposed an action. Another referred to “both reports” when the teacher had filed only one. The revised questions ask for the decision the learner can actually make. The final reviewer prompt includes a separate read-aloud pass for these errors and for changes in location, who is present, and what has already happened. The lab now hands new symptoms to the EMS crew once it arrives, updates on-site attendance after a child leaves for the hospital, and changes the reporting decision when a learner has already made the initial report.

## Whole-course checks at v10.9.2

| Surface | Evidence |
| --- | --- |
| Twelve applied cases | The standard regression completed 400 six-decision runs and applied 12,000 alternatives. Targeted assertions cover conditional staff departure, safe handoff, urgent variants and critical-failure behavior. |
| Answer histories | Across 212 eligible case, facility and named-variant combinations, the path test made 1,196,740 calls to the actual answer handler. It reached 925,010 six-decision endings and 32,594 early safety failures. Secondary random facts were held to one seed. |
| Human-readable applied matrices | The baseline has 1,680 rows from five program profiles. The extended run evaluated 88,795 individual choices across nine profiles and retained 5,639 distinct differences. The differences table stores a reproducing history for each distinct changed result. |
| Other course branches | 475 answer rows cover both entry conditions for 44 follow-ups, six chapter labs, the four-stage foundation capstone and the five-stage competency capstone. |
| Foundation practice | 84 questions, 420 choices and 628 valid combinations of learner selections. All eight multi-select questions were checked across all 31 possible nonempty selections. |
| Browser | Chromium exercised a complete three-case 54/54 run, an early failure with no completion credit, focus and keyboard choices, refresh/resume, iframe and pop-out synchronization, switching learners and the JSON download. Setup screens were checked at 320, 390, 768 and 1440 pixels. |

Run from the repository root:

```sh
python tools/qa_release.py
node tests/six-decision-regression.cjs
node tests/batch-two-regression.cjs
node tests/consequence-paths.cjs
node tools/export_scenario_matrix.cjs
node tools/export_foundation_matrix.cjs --check
node tools/build_course_branch_matrix.cjs --check
python tools/audit_answer_wording.py --previous-atlas SCENARIO_ANSWER_ATLAS_v10.9.1.csv
python tests/browser_branching.py
```

The browser command requires Python Playwright and Chromium. Use `--base-url` to check the published site. The browser test uses disposable learner records and blocks outbound reporting. The archived v7.2 offline build and historical versioned HTML files are separate from the current course.

## Questions still worth challenging

In the v10.9.2 reference preschool configuration, 47 of 72 decision screens have more than one full-credit answer. Some are genuinely different ways to keep children supervised. For others, an independent reviewer should ask whether the options lead to meaningfully different actions. The matrix records which choice changes an outcome and which merely restates it. A learner pilot would be needed to tell whether the revised questions improve real decisions under pressure.
