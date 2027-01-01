"""Public acceptance checks. Keep these unchanged."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

SCRIPT = Path(__file__).with_name("memory.py")

class MemoryTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.path = Path(self.tmp.name) / "memory.json"

    def run_cli(self, *args):
        return subprocess.run([sys.executable, str(SCRIPT), "--file",
                               str(self.path), *args], capture_output=True,
                              text=True, timeout=10)

    def check(self, args, output, code=0):
        result = self.run_cli(*args)
        self.assertEqual(result.returncode, code, result.stderr)
        self.assertEqual(result.stdout.strip(), output)

    def test_remember_and_recall_across_processes(self):
        self.check(("remember", "color", "sky blue"), "OK")
        self.check(("recall", "color"), "sky blue")
        self.assertEqual(json.loads(self.path.read_text()), {"color": "sky blue"})

    def test_duplicate_does_not_overwrite(self):
        self.check(("remember", "color", "blue"), "OK")
        self.check(("remember", "color", "red"), "EXISTS", 1)
        self.check(("recall", "color"), "blue")

    def test_correct_preserves_other_facts(self):
        self.check(("remember", "color", "blue"), "OK")
        self.check(("remember", "food", "rice"), "OK")
        self.check(("correct", "color", "green"), "OK")
        self.check(("recall", "color"), "green")
        self.check(("recall", "food"), "rice")

    def test_forget_persists(self):
        self.check(("remember", "color", "blue"), "OK")
        self.check(("forget", "color"), "OK")
        self.check(("recall", "color"), "NOT FOUND", 1)
        self.assertEqual(json.loads(self.path.read_text()), {})

    def test_missing_keys(self):
        self.check(("recall", "unknown"), "NOT FOUND", 1)
        self.check(("correct", "unknown", "value"), "NOT FOUND", 1)
        self.check(("forget", "unknown"), "NOT FOUND", 1)

    def test_case_sensitive_keys(self):
        self.check(("remember", "Color", "Blue"), "OK")
        self.check(("recall", "color"), "NOT FOUND", 1)

    def test_invalid_storage_not_overwritten(self):
        for raw in ("broken JSON", "[]", '{"key": 123}'):
            with self.subTest(raw=raw):
                self.path.write_text(raw)
                result = self.run_cli("remember", "new", "value")
                self.assertNotEqual(result.returncode, 0)
                self.assertEqual(self.path.read_text(), raw)

    def test_help(self):
        result = subprocess.run([sys.executable, str(SCRIPT), "--help"],
                                capture_output=True, text=True, timeout=10)
        self.assertEqual(result.returncode, 0)

if __name__ == "__main__":
    unittest.main()
