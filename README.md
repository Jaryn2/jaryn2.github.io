# Drift

A portfolio edited in WordPress and published as static HTML on GitHub Pages. The home page pairs a pointer-controlled pixel highway with twelve case studies.

[Portfolio](https://jarynweinel.com/) · [How I built Drift](https://jarynweinel.com/projects/drift/) · [Installation](START-HERE.md) · [Theme](theme/drift) · [Plugin](plugin/drift-projects) · [Exporter](scripts/export.py)

![Drift homepage with a pixel-art car, palm trees and a sunset](theme/drift/screenshot.png)

[Performance measurements and verification](PERFORMANCE.md)

## How it works

1. **Content** — [Drift Projects](plugin/drift-projects/drift-projects.php) registers the `drift_project` post type. Its edit panel stores the technology list, demo URL and repository URL as post metadata. A capability check and nonce protect edits. The optional importer skips matching slugs.
2. **Rendering** — [The homepage](theme/drift/front-page.php) uses `WP_Query` to order published entries. The theme reads profile fields from the WordPress Customizer and escapes values for the relevant HTML context. Keeping the post type in the plugin lets a different theme reuse the entries.
3. **Interaction** — [drive.js](theme/drift/assets/drive.js) samples pointer position and interpolates steering between frames. Canvas renders at low resolution with nearest-neighbor scaling. A pause control, reduced-motion preference, tab visibility and an intersection observer limit unnecessary work.
4. **Publishing** — [export.py](scripts/export.py) requests the visitor-facing pages, rewrites asset URLs and packages the HTML, scripts, fonts, screenshots, captions, video and PDF. Only public files go into the Pages checkout. WordPress, its database and login stay in the development environment.

## Develop

Use a local WordPress installation with PHP 8.1+ and WordPress 6.4+. Copy or symlink `theme/drift` into `wp-content/themes/` and `plugin/drift-projects` into `wp-content/plugins/`. Activate the plugin and theme, select Post name permalinks, then use **Projects → Import portfolio**. [Detailed setup and editing instructions](START-HERE.md).

To package installable ZIPs from this checkout, run the following from the repository root.

```sh
(cd theme && zip -qr ../drift.zip drift)
(cd plugin && zip -qr ../drift-projects.zip drift-projects)
```

## Publish a snapshot

With WordPress running at the site root, use Python 3.9+ and the standard library. Substitute your local address if necessary.

```sh
python3 scripts/export.py --origin http://localhost:3000
python3 scripts/check.py
```

The default export sets the GitHub Pages custom domain to `jarynweinel.com` in the root `CNAME` file. Use `--public https://jaryn2.github.io` for an export without a custom domain.

The exporter targets these templates with the bundled media and default navigation. Use public URLs for extra media or add the files to the theme. Local Media Library references stop the export. Back up the WordPress database and uploads to preserve dashboard edits.

In a clean checkout of [the Pages repository](https://github.com/Jaryn2/jaryn2.github.io) on its publishing branch, extract the archive over the existing files. This preserves the five independent demo folders. Inspect the diff and preview the result before committing. Review removed or renamed project URLs separately since the archive only adds or replaces files.

```sh
unzip -o ../drift-wordpress/build/Drift-GitHub-Pages.zip
git status --short
python3 -m http.server 4175 --bind 127.0.0.1
```

Open http://127.0.0.1:4175/ and check the résumé, mobile navigation, pause button, project pages and demos. After publishing, future WordPress changes need a new export.

## Credits and licensing

Developed with AI coding assistance. Theme and plugin code are GPL-2.0-or-later. Font licenses are included under [assets/fonts](theme/drift/assets/fonts). The résumé, personal information and project content belong to their respective owners. Replace them before adapting the portfolio for someone else.

## Updating the project results

The theme reads benchmarks.json by project slug. Update the measurement, task, scope and method together. Import the USI Pathfinder entry from Projects → Import portfolio on an existing installation. The importer skips existing slugs, so preserve edits to those posts when updating historical test notes. Export the site again and keep the five demo directories.

## Engineering view

The site root hosts /engineering/ and /projects/ alongside /drift/. The engineering folder contains the interactive walkthrough, structured project data and two captioned videos. The demos folder contains the course graph, the standalone survey planner and three systems demos. The static exporter includes these folders. Keep the existing React and Next demo builds when merging the archive. The PHP templates link to the same routes, so a WordPress host needs those static paths too.

After exporting, run python scripts/check.py. Compare the two résumé URLs and step through the filters at 320 and 1280 pixels. When a benchmark changes, update both the case study and engineering/data.js with the same workload and test notes.


## Systems demos

[PageSprout](https://jarynweinel.com/projects/pagesprout/) uses Rust compiled to WebAssembly with in-memory storage. [QueueHarbor](https://jarynweinel.com/projects/queueharbor/) shows a deterministic queue simulation. Its Python service runs locally. [Kernel Sketch](https://jarynweinel.com/projects/kernel-sketch/) runs five JavaScript experiments.

To refresh these demos, run the corresponding repository tests and web builds first. Copy the contents of PageSprout/demo and QueueHarbor/demo into the matching lowercase project demo folders. For Kernel Sketch, copy index.html, lab.css, model.mjs and app.mjs. Keep the source checkout’s demos and the Pages checkout’s projects in sync. The WebAssembly file is required. Verify the three demos in an HTTP server after export.
