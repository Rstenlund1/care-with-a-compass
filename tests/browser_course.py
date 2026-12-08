"""Exercise foundation questions, chapter decisions and the program competency assessment in Chromium."""
import csv
import io
import re
from itertools import combinations

from playwright.sync_api import expect


def open_question(page, qid):
    # A new disposable learner checkpoint bypasses the randomized question picker.
    # Grade, branch choice, navigation, persistence and feedback use the real controls.
    page.evaluate("""id => {
      state = fresh(); state.chapter = Number(id[1]); state.current = id;
      state.order = [2, 4, 0, 3, 1]; showQuestion();
    }""", qid)


def choose_foundation(page, qid, letters, quality):
    open_question(page, qid)
    for letter in letters:
        page.locator(f".choice[data-letter='{letter}']").press("Enter")
    if page.locator("button[onclick='submitMulti()']").count():
        page.locator("button[onclick='submitMulti()']").press("Enter")
    entry = page.evaluate("state.history[state.chapter].at(-1)")
    assert (entry["id"], entry["option"], entry["quality"]) == (qid, "|".join(sorted(letters)), quality), entry
    expect(page.locator("#response .feedback")).to_be_visible()


def followup_choices(page, qid, letters, quality, choice=0, refresh=False):
    choose_foundation(page, qid, letters, quality)
    page.locator("button[onclick='nextDecision()']").press("Enter")
    expect(page.get_by_role("heading", name="The situation continues")).to_be_visible()
    choices = page.locator("button[onclick^='chooseQuestionBranch(']")
    ordered = choices.all_text_contents()
    lead = page.locator(".lede").inner_text()
    action = page.locator(f"button[onclick='chooseQuestionBranch({choice})']")
    answer = action.locator("span").last.inner_text()
    if refresh:
        page.reload(wait_until="domcontentloaded")
        expect(page.locator(".lede")).to_have_text(lead)
        assert choices.all_text_contents() == ordered
    action.press("Enter")
    feedback = page.get_by_role("status").filter(has_text=answer)
    expect(feedback).to_be_visible()
    expect(feedback).to_contain_text("Strong follow-through" if choice == 0 else "A partial response")
    if refresh:
        page.reload(wait_until="domcontentloaded")
        expect(feedback).to_be_visible()
        assert choices.all_text_contents() == ordered
        assert page.evaluate("state.branchPending.selected") == choice
        assert page.evaluate("state.history[state.chapter].length") == 1
    page.locator("button[onclick='continueAfterBranch()']").press("Enter")
    assert page.evaluate("id => state.branchPending === null && !!state.branchDone[id]", qid)
    return lead, ordered, answer


def check_foundation_matrix(page):
    # The published matrix and the learner runtime are separately delivered assets.
    csv_text = page.evaluate("""async () => {
      const response = await fetch('docs/audit/foundation-question-matrix.csv');
      if (!response.ok) throw Error('Foundation matrix HTTP '+response.status);
      return response.text();
    }""")
    groups = {}
    for row in csv.DictReader(io.StringIO(csv_text)):
        groups.setdefault(row["question_id"], []).append(row)
    assert len(groups) == 84
    checks = []
    for qid, rows in groups.items():
        assert len(rows) == 5
        if " AND " in rows[0]["full_credit_key"]:
            correct = set(rows[0]["full_credit_key"].split(" AND "))
            for size in range(1, 6):
                for keys in combinations("ABCDE", size):
                    selected = set(keys)
                    quality = 2 if selected == correct else int(selected < correct)
                    checks.append([qid, "".join(keys), quality])
        else:
            for row in rows:
                checks.append([qid, row["choice_id"], int(row["quality_if_chosen_alone_0_to_2"])])
    assert len(checks) == 628
    page.evaluate("""checks => {
      for (const [id, letters, expected] of checks) {
        state=fresh(); state.chapter=Number(id[1]); state.current=id; showQuestion();
        for (const letter of letters) {
          document.querySelector('button.choice[data-letter="'+letter+'"]').click();
        }
        document.querySelector('button[onclick="submitMulti()"]')?.click();
        const result=state.history[state.chapter]?.at(-1);
        if (!result || result.quality !== expected || result.option !== [...letters].join('|') ||
            !document.querySelector('#response .feedback') || state.history[state.chapter].length !== 1) {
          throw Error(id+' '+letters+' expected '+expected+', got '+JSON.stringify(result));
        }
      }
    }""", checks)
    print("Foundation matrix: all 628 individual answers and multi-select combinations agreed "
          "with the grade from actual browser controls", flush=True)


def foundations(page, base):
    page.goto(base + "chapters.html", wait_until="domcontentloaded")
    check_foundation_matrix(page)
    for qid, letter in [
        ("C2Q14", "E"), ("C3Q09", "A"), ("C3Q14", "E"), ("C4Q07", "E"),
        ("C4Q10", "C"), ("C6Q07", "E"), ("C6Q11", "E"),
    ]:
        choose_foundation(page, qid, letter, 2)
    for letters, quality in [("ACD", 2), ("AC", 1), ("ABCD", 0)]:
        choose_foundation(page, "C2Q01", letters, quality)
    preferred = followup_choices(page, "C3Q08", "B", 2, refresh=True)
    repair = followup_choices(page, "C3Q08", "C", 0, refresh=True)
    assert preferred[0] != repair[0]
    assert preferred[2] != repair[2]
    assert "both arrivals" not in preferred[2].lower()
    assert re.search(r"second|remaining|other|waiting", preferred[2], re.I)
    assert re.search(r"both.*(in care|supervised)", repair[0] + " " + repair[2], re.I)
    waiting = followup_choices(page, "C4Q07", "C", 2)
    released = followup_choices(page, "C4Q07", "E", 2, refresh=True)
    assert waiting[2] != released[2]
    assert re.search(r"sign.out|pickup time", released[2], re.I)
    for letters, quality in [("B", 2), ("A", 1)]:
        _, _, partial = followup_choices(page, "C2Q05", letters, quality, choice=1)
        assert len(partial) > 5
    print("Foundation: seven newly accepted alternatives, exact and partial multi-selects, "
          "preferred and repair follow-ups with shuffled choices, scores and refresh", flush=True)


def chapter_labs(page):
    for chapter, first, second in [(3, 3, 1), (4, 1, 0), (5, 2, 0)]:
        page.evaluate("ch => { state=fresh(); state.chapter=ch; trainingLab(); }", chapter)
        page.locator(f"button[onclick='labChoose({chapter},1,{first})']").press("Enter")
        section = page.locator("#lab-two")
        options = section.locator("button").all_text_contents()
        if chapter == 3:
            expect(section).to_contain_text(re.compile(r"volunteer|parent", re.I))
        if chapter == 4:
            expect(section.locator(f"button[onclick='labChoose({chapter},2,0)']")).to_contain_text(
                re.compile(r"return|relief|cover the center", re.I))
        if chapter == 5:
            selected = section.locator(f"button[onclick='labChoose({chapter},2,0)']").inner_text()
            assert "the opener" not in selected.lower()
            assert re.search(r"latch|gate", selected, re.I)
        section.locator(f"button[onclick='labChoose({chapter},2,{second})']").press("Enter")
        expect(page.locator("#lab-feedback-two")).to_be_visible()
        page.reload(wait_until="domcontentloaded")
        assert section.locator("button").all_text_contents() == options
        assert page.evaluate("state.lab[state.chapter].second") == second
        expect(page.locator("#lab-feedback-two")).to_be_visible()
    # The separate chapter capstone must load the successor associated with the actual answer.
    paths = []
    for first in (0, 1):
        page.evaluate("""() => {state=fresh(); state.done=[1,2,3,4,5,6]; capstone();}""")
        page.locator(f"button[onclick='chooseCapstone({first})']").press("Enter")
        page.locator("button[onclick='nextCapstone()']").press("Enter")
        expect(page.locator(".capstone-step")).to_contain_text("Decision 2")
        scene = page.locator(".capstone-context").inner_text()
        paths.append(scene)
        if first == 1:
            page.reload(wait_until="domcontentloaded")
            assert page.locator(".capstone-context").inner_text() == scene
    assert paths[0] != paths[1]
    print("Chapter labs: three predecessor-specific exercises, saved feedback, and two "
          "different chapter-capstone successors", flush=True)


def competency(page, base):
    page.goto(base, wait_until="domcontentloaded")
    page.get_by_label("Your full name").fill("Browser Course Audit")
    page.locator("#cwc-agree").check()
    page.locator('#cwc-learner-form button[type="submit"]').click()
    page.locator('nav button[data-page="assessment"]').click()
    page.get_by_role('button', name='Continue to the assessment', exact=False).press('Enter')
    for answer in ("safe", "solo"):
        page.locator(f'#capstone-active input[value="{answer}"]').press('Space')
    scene = page.locator("#capstone-active")
    expect(scene).to_contain_text("STAGE 3 OF 5")
    protect = scene.locator('label:has(input[value="report"])').inner_text()
    assert re.search(r"child contact|away from|separate|remove|off duty", protect, re.I)
    scene.locator('input[value="dismiss"]').press('Space')
    expect(scene).to_contain_text("STAGE 4 OF 5")
    preserve = scene.locator('label:has(input[value="preserve"])').inner_text()
    assert re.search(r"call|report", preserve, re.I)
    assert re.search(r"footage|video", preserve, re.I)
    page.reload(wait_until="domcontentloaded")
    expect(scene).to_contain_text("STAGE 4 OF 5")
    assert scene.locator('label:has(input[value="preserve"])').inner_text() == preserve
    scene.locator('input[value="preserve"]').press('Space')
    scene.locator('input[value="verify"]').press('Space')
    expect(scene).to_contain_text("ALL FIVE STAGES COMPLETED")
    page.locator("details.capstone-history summary").click()
    page.locator('button[data-action="revise-capstone"][data-stage="2"]').click()
    expect(scene).to_contain_text("STAGE 3 OF 5")
    scene.locator('input[value="report"]').press('Space')
    expect(scene).to_contain_text("STAGE 4 OF 5")
    new_action = scene.locator('label:has(input[value="preserve"])').inner_text()
    assert new_action != preserve
    assert len(page.evaluate("JSON.parse(localStorage.getItem('cwc-v92-directors-day-state')).assessment.capstone")) == 3
    print("Competency: five actual decisions, resumed safeguarding repair, and reassessment "
          "with downstream decisions cleared", flush=True)


def applied_profiles(page, base):
    page.goto(base + "consequence-lab.html", wait_until="domcontentloaded")

    def start(case, variant, profile):
        page.evaluate("""([id, name, type, count, staff, infants]) => {
          window.__cwcInitialInfants=infants; prepare(type, count, staff);
          session.order=[id]; session.index=0; beginCase();
          [c().variant,c().reveal]=name ? VARIANTS[id].find(v=>v[0]===name) : VARIANTS[id][0];
          save();render();
        }""", [case, variant, *profile])

    def choose(number, advance=True):
        index = page.evaluate("n => c().order.indexOf(n-1)", number)
        page.locator("#scene .buttons button").nth(index).press("Enter")
        actual = page.evaluate("c().last")
        if advance:
            page.locator("#scene button.primary").press("Enter")
        return actual

    start("bus", "heat", ("school", 28, 2, 0))
    choose(1)
    choose(1)
    missed = choose(4, advance=False)
    assert missed["grade"] == 0
    assert page.evaluate("c().vehicleSweepInterrupted && !c().failed && c().covered")
    page.reload(wait_until="domcontentloaded")
    page.locator("#scene button.primary").press("Enter")
    expect(page.locator("#scene")).to_contain_text(re.compile("interrupted.*sweep", re.I))
    expect(page.locator("#scene")).to_contain_text("What do you tell dispatch?")

    start("bruise", "staff", ("familySmall", 6, 1, 0))
    choose(1)
    choose(1)
    expect(page.locator("#scene")).to_contain_text("arriving parent")
    choose(5)
    choose(1)
    choose(1)
    expect(page.locator("#scene")).to_contain_text("arriving parent")
    assert "coworker" not in page.locator("#scene").inner_text().lower()
    assert choose(1, advance=False)["grade"] == 3
    assert page.evaluate("c().reportFiled")

    start("hospitalHandoff", "midday", ("familySmall", 4, 1, 4))
    role = page.evaluate("stage(c()).body")
    assert "home" in role.lower() and "classroom" not in role.lower()
    start("substitute", None, ("familySmall", 6, 1, 0))
    role = page.evaluate("stage(c()).body")
    assert "the director" not in role.lower() and "only eligible adult" in role.lower()
    start("parent", "alternate", ("familyLarge", 14, 2, 3))
    for number in (1, 1, 1):
        choose(number)
    role = page.evaluate("stage(c()).body + ' ' + stage(c()).opts.map(o => o.t).join(' ')")
    assert "assistant" in role.lower() and not re.search(r"\b(teacher|director)\b", role, re.I)

    start("hospitalHandoff", "closing", ("familyLarge", 14, 2, 3))
    for number in (1, 1, 1):
        choose(number)
    assert page.evaluate("[c().children,c().staff,c().infants]") == [13, 2, 3]
    miss = choose(4, advance=False)
    assert miss["grade"] == 0 and page.evaluate("c().failed")
    alert = page.get_by_role("alert")
    expect(alert).to_contain_text(re.compile("eight|8", re.I))
    expect(alert).to_contain_text(re.compile("six|6", re.I))
    expect(alert).to_contain_text(re.compile("three infants|3 infants", re.I))
    print("Applied profiles: school-age interrupted hot-bus sweep, solo provider's eyewitness, "
          "and large-home solo capacity in the 13-child, three-infant failure", flush=True)


def course_review(context, base):
    page = context.new_page()
    foundations(page, base)
    chapter_labs(page)
    competency(page, base)
    applied_profiles(page, base)
    page.close()
