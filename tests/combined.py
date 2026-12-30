"""Open all three modes at their production path with no off-site traffic."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass
    def translate_path(self, path):
        return super().translate_path(path.removeprefix("/subscriptionaudit"))

with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(root / "dist"))) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.environ.get("COOLCODE_CHROMIUM"))
        for width in (360, 1180):
            errors = []
            p = b.new_page(viewport={"width":width, "height":920})
            p.on("pageerror", lambda error: errors.append(str(error)))
            p.context.route("**/assets/**", lambda r: r.fulfill(status=204))
            p.set_default_timeout(6000)
            base = f"http://127.0.0.1:{server.server_port}/subscriptionaudit/"
            p.goto(base)
            assert p.locator("iframe#tv-frame").count()==0
            for name, price in [("My cable", "160"), ("Books", "10")]:
                p.fill("#name", name)
                p.fill("#amount", price)
                p.click("#add")
            p.click("#tv-open")
            f = p.frame_locator("#tv-frame")
            p.select_option("#tv-bill", "0")
            expect(f.locator("#cable")).to_have_value("160")
            y1,y2 = (p.locator("#tv-totals article").nth(i) for i in [0,1])
            expect(y1).to_contain_text("Keep cable · $2,040.00")
            expect(y1).to_contain_text("Switch · $1,740.00")
            expect(y2).to_contain_text("Switch · $1,620.00")
            f.locator("#internet").fill("90")
            expect(y1).to_contain_text("Switch · $1,800.00")
            f.locator("#internet").fill("oops")
            expect(p.locator("#tv-totals")).to_contain_text("Check the prices")
            f.locator("#internet").fill("90")
            p.locator("#records input").nth(1).uncheck()
            expect(y1).to_contain_text("Switch · $1,680.00")
            expect(p.locator("#annual")).to_have_text("$1,920.00")
            assert p.evaluate("localStorage.getItem('coolcode:subscriptionaudit:draft:v1')") is None
            assert p.locator("#tv-frame").get_attribute("src")=="./cordcutbench/"
            p.click("#tv-open")
            expect(p.locator("#tv-panel")).to_be_hidden()
            # The challenge opens a fictional budget and leaves the draft in this tab.
            with p.context.expect_page() as tab:
                p.locator('#budget a[href="./moneyplayground/?scene=bike"]').click()
            challenge = tab.value
            challenge.wait_for_url(base + "moneyplayground/?scene=bike")
            assert challenge.evaluate("window.opener === null && !document.referrer")
            expect(challenge.locator("#gap")).to_have_text("$120 short")
            challenge.click("#solve")
            challenge.click("#apply")
            expect(challenge.locator("#cost")).to_have_value("76")
            expect(challenge.locator("#short")).to_have_text("None")
            challenge.click("#parent-tool")
            challenge.wait_for_url(base)
            expect(challenge.locator("#annual")).to_have_text("$0.00")
            challenge.close()
            expect(p.locator("#annual")).to_have_text("$1,920.00")
            assert not errors, errors
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
            p.close()
        b.close()
    server.shutdown()
