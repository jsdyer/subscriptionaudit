"""Test the complete calculation and local storage workflow on a phone."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import threading

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def run():
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=ROOT.parent))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/{ROOT.name}/dist/"
    screenshots = ROOT / "browser-checks"
    screenshots.mkdir(exist_ok=True)
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(executable_path=os.environ.get("COOLCODE_CHROMIUM"))
            page = browser.new_page(viewport={"width": 390, "height": 844})
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.route("**/assets/tool-metrics.js", lambda route: route.fulfill(content_type="text/javascript", body=""))
            page.on("dialog", lambda dialog: dialog.accept())
            page.goto(url)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            assert page.locator("h1").count() == 1
            assert page.evaluate("localStorage.length") == 0
            requests = []
            page.on("request", lambda request: requests.append(request.url))
            assert page.locator("#name").bounding_box()["y"] < 844
            page.locator("#name").fill("Private bill")
            page.locator("#amount").fill("11.99")
            page.locator("#period").select_option("monthly")
            page.locator("#uses").fill("2")
            page.locator("#add").click()
            expect(page.locator("#annual")).to_have_text("$143.88")
            expect(page.locator("#records")).to_contain_text("$6.00/use")
            page.locator("#records input").uncheck()
            expect(page.locator("#annual")).to_have_text("$0.00")
            expect(page.locator("#difference")).to_contain_text("$143.88 less")
            page.locator("#restore").click()
            expect(page.locator("#annual")).to_have_text("$143.88")
            assert not requests and page.url == url
            assert page.evaluate("localStorage.length") == 0
            page.locator("#save").click()
            page.reload()
            expect(page.locator("#records")).to_contain_text("Private bill")
            page.locator("#records").get_by_role("button", name="Edit").click()
            page.locator("#amount").fill("8")
            page.locator("#add").click()
            expect(page.locator("#annual")).to_have_text("$96.00")
            page.locator("#forget").click()
            page.reload()
            expect(page.locator("#annual")).to_have_text("$0.00")
            page.goto(url + "examples/four-week-billing/")
            expect(page.locator("main")).to_contain_text("$416")
            page.get_by_role("link", name="Try these figures in Subscription Audit").click()
            expect(page.locator("#monthly")).to_have_text("$34.67")
            expect(page.locator("#annual")).to_have_text("$416.00")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            page.screenshot(path=str(screenshots / "mobile.png"), full_page=True)
            page.set_viewport_size({"width": 1200, "height": 900})
            page.screenshot(path=str(screenshots / "desktop.png"), full_page=True)
            page.goto(url + "examples/automatic-card-vs-manual-bank-payment/")
            expect(page.locator("main")).to_contain_text("$72")
            page.get_by_role("link",name="Try these figures in Subscription Audit").click()
            expect(page.locator("#fee-output")).to_contain_text("$36.00 per hour")
            expect(page.locator("#fee-output")).to_contain_text("$3,072.00")
            payment = page.locator("#fee-form")
            payment.locator('[name="amount"]').fill("100.00")
            expect(page.locator("#fee-output")).to_contain_text("Figures changed")
            payment.get_by_role("button").click()
            expect(page.locator("#fee-output")).to_contain_text("$28.80 per year")
            page.locator("#records").get_by_role("button",name="Compare fees").click()
            expect(payment.locator('[name="amount"]')).to_have_value("250")
            expect(page.locator("#fee-output")).to_be_empty()
            payment.locator('[name="autoPercent"]').fill("-1")
            payment.get_by_role("button").click()
            expect(page.locator("#fee-output")).to_contain_text("from 0 to 100")
            expect(page.locator("#annual")).to_have_text("$3,000.00")
            assert "250" not in page.url
            assert page.evaluate("localStorage.length")==0
            page.set_viewport_size({"width":320, "height":800})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            assert not errors, errors
            browser.close()
    finally:
        server.shutdown()


if __name__ == "__main__":
    run()
