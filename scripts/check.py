"""Run with Python 3 after export.py. Checks the public archive offline."""

import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = set()
        self.targets = set()
        self.fragments = set()

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key == "id":
                self.targets.add(value)
            if key in ("href", "src", "poster") and value:
                if value.startswith("/"):
                    self.paths.add(urlsplit(value).path.lstrip("/"))
                elif value.startswith("#"):
                    self.fragments.add(value[1:])


def check():
    projects = json.loads((ROOT / "plugin/drift-projects/projects.json").read_text())
    demos = {urlsplit(p["demo"]).path.strip("/") for p in projects if p["demo"]}
    with ZipFile(ROOT / "build/Drift-GitHub-Pages.zip") as bundle:
        paths = set(bundle.namelist())
        if bundle.testzip() or not {".nojekyll", "index.html", "drift/assets/drive.js"} <= paths:
            raise ValueError("Missing or damaged core files")
        if any(p.endswith((".php", ".sqlite", ".sql", ".env")) for p in paths):
            raise ValueError("Server file in public bundle")
        pdf = bundle.read("assets/Jaryn-Weinel-Resume.pdf")
        if not pdf.startswith(b"%PDF-") or pdf != bundle.read("drift/assets/Jaryn-Weinel-Resume.pdf"):
            raise ValueError("Check the résumé downloads")
        pages = sorted(p for p in paths if p.endswith(".html"))
        for page in pages:
            doc = Links()
            doc.feed(bundle.read(page).decode())
            if doc.fragments - doc.targets:
                raise ValueError(f"Missing anchors on {page}: {doc.fragments - doc.targets}")
            for path in doc.paths:
                if path.rstrip("/") in demos:
                    continue
                if path not in paths and path + "index.html" not in paths:
                    raise ValueError(f"Missing local link on {page}: {path}")
        print(f"Verified {len(pages)} HTML pages, local links and résumé copies.")


if __name__ == "__main__":
    check()
