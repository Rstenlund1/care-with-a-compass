"""Exercise the learner-facing branching lab in Chromium.

Run with `python tests/browser_branching.py` after installing Playwright and Chromium.
Use --base-url for a published Pages site, or --chromium for a system Chromium.
All learner data is confined to disposable profiles. Reporting requests are blocked.
"""
import argparse
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright, expect
from browser_course import course_review


ROOT = Path(__file__).resolve().parents[1]
CREDIT = "JSON.parse(localStorage.getItem('cwc-v92-directors-day-state') || '{}').completedSimulations?.random"


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


@contextmanager
def site(remote):
    if remote:
        yield remote.rstrip("/") + "/"
        return
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(ROOT))) as server:
        worker = Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/"
        finally:
            server.shutdown()
            worker.join()


def viewport_fits(page):
    widths = page.evaluate("[document.documentElement.clientWidth,document.documentElement.scrollWidth]")
    assert widths[1] <= widths[0] + 1, f"horizontal overflow: {widths}"


def start_lab(view, home=False):
    view.locator("#init").wait_for()
    if home:
        view.get_by_label("Modeled classroom license category").select_option("familySmall")
        older = view.locator("#children")
        older.press("Home")
        for _ in range(4):
            older.press("ArrowRight")
        babies = view.locator("#infants")
        babies.press("Home")
        for _ in range(2):
            babies.press("ArrowRight")
        assert (older.input_value(), babies.input_value()) == ("4", "2")
        expect(view.locator("#startRatioStatus")).to_contain_text("6 children")
    view.get_by_role("button", name="Begin simulations").press("Enter")
    expect(view.locator("#scene")).to_be_focused()


def answer(view, critical=False):
    # Read the grading oracle only to locate a shuffled action. The actual
    # selection, feedback, focus, navigation and persistence use the UI.
    if critical:
        choice = view.locator("#scene .buttons button").filter(has_text="posted roster")
        expect(choice).to_have_count(1)
    else:
        index = view.evaluate("""() => {
          const s = c(), options = stage(s).opts;
          return s.order.findIndex(i => options[i].g === 3);
        }""")
        assert index >= 0, "missing preferred response"
        choice = view.locator("#scene .buttons button").nth(index)
    text = choice.inner_text()
    choice.press("Enter")
    if not critical:
        expect(view.locator("#scene")).to_be_focused()
        assert text in view.locator("#scene").inner_text()
        assert "3/3" in view.locator("#scene .eyebrow").inner_text()


def advance(view):
    view.locator("#scene button.primary").press("Enter")


def enrollment(page):
    page.get_by_label("Your full name").fill("Browser Audit")
    page.locator("#cwc-agree").check()
    page.locator('#cwc-learner-form button[type="submit"]').click()
    page.locator('nav button[data-page="cases"]').click()
    page.locator("#consequenceLabFrame").wait_for()
    return page.locator("#consequenceLabFrame").element_handle().content_frame()


def register_context(browser, seed, width):
    ctx = browser.new_context(viewport={"width": width, "height": 850}, ignore_https_errors=True)
    ctx.set_default_timeout(9000)
    ctx.set_default_navigation_timeout(60000)
    # Fixed random draw for case selection. Only this one-integer call is pinned.
    ctx.add_init_script(f"""const originalRandom = crypto.getRandomValues.bind(crypto);
      crypto.getRandomValues = a => a instanceof Uint32Array && a.length === 1
        ? (a[0]={seed},a) : originalRandom(a);""")
    ctx.route("**/*", lambda route: route.continue_() if route.request.method in ("GET", "HEAD") else route.abort())
    return ctx


def embedded_run(browser, base):
    with register_context(browser, 83, 390) as ctx:
        page = ctx.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(base, wait_until="domcontentloaded")
        expect(page.locator("#cwc-name")).to_be_visible()
        print(f"Course: {page.title()}", flush=True)
        viewport_fits(page)
        lab = enrollment(page)
        lab.locator("#init").wait_for()
        print(f"Embedded: {lab.url}", flush=True)
        assert lab.evaluate("document.body.classList.contains('embedded')")
        viewport_fits(page)
        viewport_fits(lab)
        start_lab(lab, home=True)
        first = lab.locator("#scene .buttons button").first
        lab.locator("#scene").press("Tab")
        expect(first).to_be_focused()
        with ctx.expect_page() as opened:
            page.get_by_role("link", name="Open simulator in a larger window").click()
        popout = opened.value
        popout.locator("#scene").wait_for()
        for i in range(18):
            if i == 2:
                page.reload(wait_until="domcontentloaded")
                page.frame_locator("#consequenceLabFrame").locator("#scene").wait_for()
                lab = page.locator("#consequenceLabFrame").element_handle().content_frame()
            expect(lab.locator("#scene .eyebrow")).to_have_text(f"Decision {i % 6 + 1} of 6")
            expect(lab.locator("#scene .buttons button")).to_have_count(5)
            if i == 3:
                answer(popout)
                expect(lab.locator("#scene .eyebrow")).to_contain_text("feedback")
            else:
                answer(lab)
            expect(lab.get_by_role("progressbar")).to_have_attribute("aria-valuenow", str(i % 6 + 1))
            advance(lab)
            if i < 17:
                expect(popout.locator("#scene .eyebrow")).to_have_text(f"Decision {(i + 1) % 6 + 1} of 6")
        debrief = page.frame_locator("#consequenceLabFrame")
        expect(debrief.get_by_role("heading", name="Session debrief")).to_be_visible()
        expect(debrief.get_by_text("54/54", exact=True)).to_be_visible()
        expect(debrief.get_by_role("heading", name="Session debrief")).to_be_focused()
        credit_text = debrief.get_by_text("Lab completion earned.", exact=True)
        expect(credit_text.locator("..")).to_be_visible()
        expect(page.get_by_role("progressbar", name="Overall training completed")).to_have_attribute("aria-valuenow", "25")
        page.wait_for_function(CREDIT)
        assert not errors, errors
        with page.expect_download() as info:
            debrief.get_by_role("button", name="Export anonymous decision record").click()
        download = info.value
        record = json.loads(download.path().read_text())
        assert len(record["results"]) == 3
        assert all(len(r["log"]) == 6 and r["score"] == 18 for r in record["results"])
        assert record["version"] in download.suggested_filename
        assert record["configuration"]["infants"] == 2
        expect(popout.get_by_role("heading", name="Session debrief")).to_be_visible()
        # The prior learner's still-open window must clear too.
        page.on("dialog", lambda d: d.accept())
        page.get_by_role("button", name="Switch learner and clear", exact=False).click()
        expect(popout.locator("#init")).to_be_visible()
        popout.reload()
        expect(popout.locator("#init")).to_be_visible()
        print("Embedded and pop-out: 18 answers with feedback; two-way sync, resume, 54/54, "
              "25% course credit, JSON export and shared-browser reset", flush=True)


def direct_run(browser, base):
    with register_context(browser, 10, 320) as ctx:
        page = ctx.new_page()
        lab_url = base + "consequence-lab.html"
        page.goto(lab_url, wait_until="domcontentloaded")
        for width in (320, 390, 768, 1440):
            page.set_viewport_size({"width": width, "height": 850})
            viewport_fits(page)
        page.set_viewport_size({"width": 320, "height": 850})
        start_lab(page)
        assert page.evaluate("c().id") == "staffingGap", "critical test seed no longer selects opening call-out"
        viewport_fits(page)
        answer(page, critical=True)
        failure = page.get_by_role("alert").filter(has_text="Critical safety failure")
        heading = failure.get_by_role("heading", name="This case ended early", exact=True)
        expect(heading).to_be_visible()
        expect(heading).to_be_focused()
        page.get_by_role("button", name="Continue to next case").press("Enter")
        for _ in range(12):
            answer(page)
            advance(page)
        expect(page.get_by_role("heading", name="Session debrief")).to_be_visible()
        expect(page.get_by_role("heading", name="Session debrief")).to_be_focused()
        expect(page.get_by_role("heading", name="Critical safety failure", exact=False)).to_have_count(1)
        expect(page.get_by_text("13/18", exact=True)).to_be_visible()
        expect(page.get_by_text("Lab completion not earned.", exact=False).locator("..")).to_be_visible()
        viewport_fits(page)
        parent = ctx.new_page()
        parent.goto(base)
        # Enrollment navigates to chapters first. Then open the lab with the failed session still saved.
        embedded = enrollment(parent)
        expect(embedded.get_by_role("heading", name="Session debrief")).to_be_visible()
        assert not parent.evaluate(CREDIT)
        print("Direct: critical failure, 12 subsequent decisions, no parent credit; 320/390/768/1440 px start screens", flush=True)


def visible_links(section):
    return set(section.locator("a:visible").evaluate_all("links => links.map(a => a.href)"))


def hospital_handoff(browser, base):
    """Check the displayed source links in both roles and the shuffled multi-error path."""
    center_sources = [
        ("pediatricEMS", "centerHealth"), ("ratio", "supervision", "centerRecords"),
        ("centerRecords", "centerIncidentForm"), ("ratio", "supervision", "centerRecords"),
        ("parent", "supervision", "mandated"), ("mandated", "incident"),
    ]
    home_sources = [
        ("pediatricEMS", "homeOperation"), ("homeCapacity", "homeOperation"),
        ("homeRecords", "homeIncidentForm"), ("homeCapacity", "homeOperation", "homeRecords"),
        ("homeRights", "homeOperation", "mandated"), ("mandated", "homeReports"),
    ]
    for seed, home, choices, expected_sources in [
        (8, False, [3, 4, 3, 3, 3, 3], center_sources),
        (14, True, [1, 1, 1, 1, 1, 1], home_sources),
    ]:
        with register_context(browser, seed, 390) as ctx:
            page = ctx.new_page()
            page.goto(base + "consequence-lab.html", wait_until="domcontentloaded")
            if home:
                page.locator("#type").select_option("familySmall")
                page.locator("#children").press("Home")
                page.locator("#staff").press("Home")
                page.locator("#infants").press("End")
                assert page.locator("#infants").input_value() == "4"
            page.get_by_role("button", name="Begin simulations").press("Enter")
            assert page.evaluate("c().id === 'hospitalHandoff' && c().variant === 'midday'")
            record_key = page.evaluate("STORAGE")
            before_safeguarding = None
            for decision, (number, keys) in enumerate(zip(choices, expected_sources), 1):
                scene = page.locator("#scene")
                expect(scene.locator(".eyebrow")).to_have_text(f"Decision {decision} of 6")
                source_urls = page.evaluate("keys => keys.map(k => SOURCE[k].u)", list(keys))
                if decision == 5:
                    before_safeguarding = page.evaluate("key => localStorage.getItem(key)", record_key)
                assert set(source_urls) <= visible_links(scene), f"D{decision} prompt: {keys}"
                index = page.evaluate("number => c().order.indexOf(number - 1)", number)
                scene.locator(".buttons button").nth(index).press("Enter")
                expect(scene).to_be_focused()
                assert set(source_urls) <= visible_links(scene), f"D{decision} feedback: {keys}"
                if decision == 4:
                    # The same selected answer and its source links must survive a reload.
                    page.reload(wait_until="domcontentloaded")
                    expect(scene.locator(".eyebrow")).to_contain_text("feedback")
                    assert set(source_urls) <= visible_links(scene)
                advance(page)
            report = page.evaluate("key => JSON.parse(localStorage.getItem(key)).reports[0]", record_key)
            assert not report["failed"] and len(report["log"]) == 6
            assert report["log"][1]["children"] == (4 if home else 18)
            assert report["log"][1]["afterAdvance"]["children"] == (3 if home else 17)
            assert report["score"] == sum(entry["grade"] for entry in report["log"])
            if home:
                assert report["score"] == 18
            else:
                assert report["log"][4]["grade"] == report["log"][5]["grade"] == 1

            # Restore the actual D5 checkpoint to take the terminal child-contact branch.
            page.evaluate("([key, data]) => localStorage.setItem(key, data)", [record_key, before_safeguarding])
            page.reload(wait_until="domcontentloaded")
            unsafe = page.evaluate("c().order.indexOf(4)")
            page.locator("#scene .buttons button").nth(unsafe).press("Enter")
            outcome = page.get_by_role("alert").filter(has_text="Critical safety failure")
            expect(outcome.get_by_role("heading", name="This case ended early")).to_be_focused()
            expected = page.evaluate("keys => keys.map(k => SOURCE[k].u)", list(expected_sources[4]))
            assert set(expected) <= visible_links(outcome), "critical feedback lost the decision's sources"
    print("Hospital handoff: multi-error preschool and all-infant solo-provider paths; "
          "12 decisions, visible sources before and after every answer, reload and transition records", flush=True)


def batch_two_paths(browser, base):
    """Replay the same shuffled learner journeys used to reproduce the Batch 2 defects."""
    journeys = [
        ("arm", 100, 18, [1, 1, 2, 4], [3, 3, 3, 0], True),
        ("arm", 100, 12, [2, 1, 2, 4, 1, 1], [1, 3, 3, 1, 3, 3], False),
        ("monitor", 40, 18, [1, 1, 1, 1, 4, 1], [3, 3, 3, 3, 0, 3], False),
        ("monitor", 40, 18, [1, 1, 1, 1, 5], [3, 3, 3, 3, 0], True),
        ("staffingGap", 91, 18, [1, 3, 3, 5, 5], [3, 2, 2, 1, 0], True),
    ]
    for case, seed, children, choices, grades, terminal in journeys:
        with register_context(browser, seed, 390) as ctx:
            page = ctx.new_page()
            page.goto(base + "consequence-lab.html", wait_until="domcontentloaded")
            if children != 18:
                count = page.locator("#children")
                count.press("Home")
                for _ in range(children - int(count.get_attribute("min"))):
                    count.press("ArrowRight")
                assert int(count.input_value()) == children
            start_lab(page)
            assert page.evaluate("c().id") == case
            scene = page.locator("#scene")
            for d, (number, grade) in enumerate(zip(choices, grades), 1):
                expect(scene.locator(".eyebrow")).to_have_text(f"Decision {d} of 6")
                if case == "monitor" and d == 5:
                    source_urls = page.evaluate("[SOURCE.centerRecords.u, SOURCE.centerSignout.u, SOURCE.transport.u]")
                    assert set(source_urls) <= visible_links(scene)
                if case == "monitor" and d == 6:
                    expect(scene).to_contain_text("kept the child aboard")
                    expect(scene).to_contain_text("unapproved stop")
                if case == "arm" and d == 3:
                    assert page.evaluate("!!c().emsCalled") == (choices[0] == 1)
                index = page.evaluate("n => c().order.indexOf(n - 1)", number)
                scene.locator(".buttons button").nth(index).press("Enter")
                s = page.evaluate("c()")
                assert s["last"]["grade"] == grade, (case, d, s["last"])
                failed_here = terminal and d == len(choices)
                assert s["failed"] == failed_here, (case, d, s["last"])
                if case == "arm" and d == 4:
                    assert (s["children"], s["staff"], s["covered"]) == (children - 1, 1, not failed_here)
                    assert s["patientTransferred"]
                if case == "monitor" and d == 5:
                    if number == 4:
                        assert s["unauthorizedDetour"] and s["covered"] and s["children"] == children
                    else:
                        assert s["unauthorizedRelease"] and s["children"] == children - 1
                if case == "staffingGap" and d == 4:
                    assert (s["children"], s["staff"], s["covered"]) == (12, 1, True)
                    page.reload(wait_until="domcontentloaded")
                    expect(scene.locator(".eyebrow")).to_contain_text("feedback")
                if failed_here:
                    heading = page.get_by_role("heading", name="This case ended early")
                    expect(heading).to_be_focused()
                else:
                    expect(scene.locator(".eyebrow")).to_contain_text(f"{grade}/3")
                    advance(page)
            if not terminal:
                report = page.evaluate("session.reports[0]")
                assert report["score"] == sum(grades)
                assert [entry["grade"] for entry in report["log"]] == grades
    print("Batch 2: two ambulance staffing boundaries, route detour vs unauthorized release, "
          "and a multi-error opening shift with a refreshed decision record", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", help="Published course root (default: serve this checkout)")
    parser.add_argument("--chromium", help="Chromium executable path (default: Playwright installation)")
    parser.add_argument("--proxy-from-env", action="store_true", help="Use HTTPS_PROXY for the published site")
    args = parser.parse_args()
    launch = {"executable_path": args.chromium} if args.chromium else {}
    if args.proxy_from_env:
        proxy = urlsplit(os.environ.get("HTTPS_PROXY") or os.environ["https_proxy"])
        launch["proxy"] = {"server": f"{proxy.scheme}://{proxy.hostname}:{proxy.port}"}
        if proxy.username:
            launch["proxy"].update(username=proxy.username, password=proxy.password)
    with site(args.base_url) as base, sync_playwright() as pw:
        with pw.chromium.launch(**launch) as browser:
            embedded_run(browser, base)
            direct_run(browser, base)
            hospital_handoff(browser, base)
            batch_two_paths(browser, base)
            with register_context(browser, 14, 390) as context:
                course_review(context, base)
    print("PASS branching browser integration")


if __name__ == "__main__":
    main()
