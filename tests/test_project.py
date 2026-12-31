"""Dependency-free checks for the public starter. Run from the repository root."""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SCRIPTS = ROOT / "scripts"


class ProjectTests(unittest.TestCase):
    def setUp(self):
        work = tempfile.TemporaryDirectory()
        self.addCleanup(work.cleanup)
        self.folder = Path(work.name) / "测试 workspace"

    def create(self, *args, ok=True):
        result = subprocess.run(
            [sys.executable, str(SCRIPTS / "start.py"), str(self.folder), *args],
            text=True, capture_output=True,
        )
        if ok:
            self.assertEqual(result.returncode, 0, result.stderr)
            return json.loads((self.folder / "project.json").read_text(encoding="utf-8"))
        self.assertNotEqual(result.returncode, 0)
        return result.stderr

    def clock(self, expression):
        source = "import * as c from './clock.mjs'\nconsole.log(JSON.stringify(" + expression + "))"
        result = subprocess.run(
            ["node", "--input-type=module", "-e", source], cwd=self.folder,
            text=True, capture_output=True,
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        return json.loads(result.stdout)

    def test_clean_copy_and_reference_clock(self):
        config = self.create()
        self.assertEqual(config["guide"], "spark")
        self.assertEqual(config["cards"], [])
        self.assertFalse(config["relief"])
        for key in ("year", "city", "title"):
            self.assertEqual(config[key], "")
        self.assertFalse(any((self.folder / "media").iterdir()))
        for d in ("build", "checks", "exports", "node_modules", ".git"):
            self.assertFalse((self.folder / d).exists())
        data = self.clock("[c.total, c.accents.map(c.at), c.parseFrames('last'), c.parseFrames('78-167').length]")
        self.assertEqual(data, [1200, [99, 114, 129, 144], [1199], 90])

    def test_timing_and_custom_glyphs(self):
        config = self.create(
            "--guide", "qilin", "--city", "画城", "--title", "云开见月",
            "--card", "10", "12.5", "飞檐", "--year", "2032",
            "--hits", "3.1", "3.65", "4.15", "4.78",
        )
        self.assertEqual(config["cards"], [{"start": 10, "end": 12.5, "place": "飞檐"}])
        self.assertEqual(config["title"], "云开见月")
        self.assertEqual(config["year"], "2032")
        self.assertEqual(self.clock("c.accents.map(c.at)"), [93, 110, 125, 143])
        actual = self.clock("c.accents.map(t => c.stageTime(c.at(t) / c.cfg.fps))")
        for t, reference in zip(actual, [3.3, 3.8, 4.3, 4.8]):
            self.assertAlmostEqual(t, reference)

    def test_shorter_film_keeps_transition_in_sync(self):
        self.create("--seconds", "32", "--opening", "8", "--fps", "24")
        self.assertEqual(self.clock("[c.total,c.at(10),c.stageTime(8),c.parseFrames('last')]"),
                         [768, 192, 10, [767]])

    def test_rejects_bad_cues_and_overlapping_labels(self):
        for args in (
            ("--hits", "3.000", "3.005", "4", "5"),
            ("--hits", "3", "4", "5", "11"),
            ("--card", "2", "4", "塔", "--card", "3", "5", "桥"),
            ("--seconds", "1.011"),
            ("--fps", "0"),
            ("--year", "27"),
        ):
            with self.subTest(args=args):
                self.create(*args, ok=False)
                self.assertFalse(self.folder.exists())

    def test_existing_folder_is_untouched(self):
        self.create("--city", "画城")
        file = self.folder / "project.json"
        original = file.read_bytes()
        self.assertIn("不覆盖旧工程", self.create("--city", "新城", ok=False))
        self.assertEqual(file.read_bytes(), original)

    def test_partial_sequence_never_exports(self):
        self.create()
        partial = self.folder / "checks" / "preview"
        partial.mkdir(parents=True)
        spec = dict(total=2, fps=30, format="jpg", w=640, h=360, q=3)
        (partial / "recipe.json").write_text(json.dumps(spec), encoding="utf-8")
        result = subprocess.run(
            [sys.executable, str(SCRIPTS / "encode.py"), "checks/preview", "out.mp4", "--silent"],
            cwd=self.folder, text=True, capture_output=True,
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("补齐缺帧", result.stderr)
        self.assertFalse((self.folder / "out.mp4").exists())


if __name__ == "__main__":
    unittest.main()
