"""Build the combined site and check its section at the published location."""
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]


class SectionTests(unittest.TestCase):
    def test_combined_build(self):
        with tempfile.TemporaryDirectory() as folder:
            site = Path(folder)
            for name in ("scripts", "web", "merged"):
                shutil.copytree(ROOT / name, site / name,
                                ignore=shutil.ignore_patterns("dist", "browser-checks", "__pycache__"))
            for name in ("tool.json", "README.md"):
                shutil.copyfile(ROOT / name, site / name)
            subprocess.run([sys.executable, "scripts/build.py"], cwd=site, check=True)
            home = (site / "dist/index.html").read_text()
            self.assertIn('href="./moneyplayground/"', home)
            self.assertIn('data-tool-id="subscriptionaudit"', home)
            self.assertEqual(home.count("/assets/tool-metrics.js"), 1)
            dist = site / "dist/moneyplayground"
            page = (dist / "index.html").read_text()
            self.assertIn('rel="canonical" href="https://coolcode.ca/subscriptionaudit/moneyplayground/"', page)
            self.assertIn('id="parent-tool" href="/subscriptionaudit/"', page)
            self.assertIn('data-tool-id="moneyplayground"', page)
            self.assertIn("https://github.com/jsdyer/subscriptionaudit/tree/main/merged/moneyplayground", page)
            self.assertEqual(page.count("/assets/tool-metrics.js"), 1)
            web = site / "merged/moneyplayground/web"
            for asset in web.rglob("*"):
                if asset.is_file() and asset.name != "index.html":
                    self.assertEqual((dist / asset.relative_to(web)).read_bytes(), asset.read_bytes())

            self.assertIn('href="./moneyplayground/?scene=bike"', home)
            self.assertIn('target="_blank" rel="noopener noreferrer"', home)
            self.assertTrue((site / "dist/cordcutbench/index.html").is_file())
            self.assertTrue((site / "dist/examples/index.html").is_file())
