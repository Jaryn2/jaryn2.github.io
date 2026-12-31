"""Export the public Drift pages without connecting to the WordPress database."""

import argparse
import re
import shutil
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlparse
from urllib.request import urlopen
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
THEME = ROOT / "theme/drift"
PLUGIN = ROOT / "plugin/drift-projects"


def render(origin, public, route):
    """Read a guest page. Keep only the assets and metadata needed by Drift."""
    with urlopen(origin + route, timeout=20) as response:
        if response.geturl() != origin + route:
            raise ValueError(f"Unexpected redirect from {route}")
        html = response.read().decode("utf-8")
    if 'id="drift-css"' not in html and "id='drift-css'" not in html:
        raise ValueError(f"Drift stylesheet missing from {route}")
    # This export targets the classic Drift templates, not arbitrary WordPress blocks.
    html = re.sub(r"<style\b.*?</style>", "", html, flags=re.S)
    html = re.sub(
        r"<script\b[^>]*>.*?</script>",
        lambda m: m[0] if "application/ld+json" in m[0] or 'id="drift-js"' in m[0] else "",
        html, flags=re.S,
    )
    html = re.sub(
        r"<link\b[^>]*>",
        lambda m: m[0] if any(tag in m[0] for tag in ("drift-css", 'rel="icon"', 'rel="canonical"')) else "",
        html,
    )
    html = re.sub(r"""<meta name=['"](robots|generator)['"][^>]*>""", "", html)
    html = html.replace(origin.replace("/", r"\/"), public.replace("/", r"\/"))
    html = html.replace(origin + "/wp-content/plugins/drift-projects/media/", "/drift/media/")
    html = html.replace(origin + "/wp-content/themes/drift/", "/drift/")
    html = html.replace('property="og:image" content="/drift/', 'property="og:image" content="' + public + '/drift/')
    html = html.replace('href="' + origin + '/', 'href="/').replace(origin, public)
    # Existing WordPress entries can still have the original Pages address.
    for site in (public, "https://jaryn2.github.io", "https://jarynweinel.com"):
        html = html.replace('href="' + site + '/projects/', 'href="/projects/')
    html = html.replace('rel="canonical" href="/', 'rel="canonical" href="' + public + '/')
    for token in ("localhost", "wp-content/", "wp-json", "wp-admin", "noindex", "preview.chatgpt.site", "127.0.0.1"):
        if token in html:
            raise ValueError(f"{route} has an unsupported or private reference ({token}). Check the media URLs.")
    return re.sub(r"\n{3,}", "\n\n", html).rstrip() + "\n"


def generate(origin, public, folder):
    shutil.copytree(THEME / "assets", folder / "drift/assets")
    shutil.copy2(THEME / "style.css", folder / "drift/style.css")
    shutil.copytree(PLUGIN / "media", folder / "drift/media")
    (folder / ".nojekyll").touch()
    if public == "https://jarynweinel.com":
        (folder / "CNAME").write_text("jarynweinel.com\n", encoding="ascii")
    home = render(origin, public, "/")
    if "drift-js" not in home:
        raise ValueError("Missing highway script")
    (folder / "index.html").write_text(home, encoding="utf-8")
    routes = sorted(set(re.findall(r'href="(/projects/[-a-z0-9]+/)"', home)))
    if not routes or len(routes) != home.count('<article class="project">'):
        raise ValueError("Check project links and Post name permalinks")
    for route in routes:
        dest = folder / route.strip("/") / "index.html"
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(render(origin, public, route), encoding="utf-8")
    shutil.copytree(ROOT / "engineering", folder / "engineering")
    shutil.copytree(ROOT / "demos", folder / "projects", dirs_exist_ok=True)
    # Keep the established PDF URL working for existing application links.
    (folder / "assets").mkdir()
    shutil.copy2(THEME / "assets/Jaryn-Weinel-Resume.pdf", folder / "assets")
    print(f"Rendered the home page and {len(routes)} projects.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--origin", default="http://localhost:3000")
    parser.add_argument("--public", default="https://jarynweinel.com")
    args = parser.parse_args()
    for url in [args.origin, args.public]:
        parts = urlparse(url)
        if parts.scheme not in ("http", "https") or not parts.hostname or parts.path.strip("/") or parts.query or parts.fragment or parts.username:
            parser.error("Use a site root without credentials, paths or query parameters")
    build = ROOT / "build"
    build.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=build) as tmp:
        folder = Path(tmp)
        generate(args.origin.rstrip("/"), args.public.rstrip("/"), folder)
        with ZipFile(build / "Drift-GitHub-Pages.zip", "w", ZIP_DEFLATED) as archive:
            for path in sorted(folder.rglob("*")):
                if path.is_file():
                    archive.write(path, path.relative_to(folder))
    print("Built build/Drift-GitHub-Pages.zip. Merge into the Pages checkout to retain existing demos.")


if __name__ == "__main__":
    main()
