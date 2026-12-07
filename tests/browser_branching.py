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
    print("PASS branching browser integration")


if __name__ == "__main__":
    main()
