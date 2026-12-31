# Drift | Jaryn Weinel

[Portfolio](https://jarynweinel.com/) · [Résumé](assets/Jaryn-Weinel-Resume.pdf)

This repository serves the static release of a custom WordPress portfolio. It includes the interactive highway, twelve case studies and nine projects with browser demos. See [the Drift case study](https://jarynweinel.com/projects/drift/) and the [WordPress theme, plugin and exporter](https://github.com/Jaryn2/jaryn2.github.io/tree/wordpress-source). WordPress is used for editing and stays off the public server.

[Performance measurements and verification](PERFORMANCE.md)

## Updating the site

1. Edit projects and profile fields in the WordPress development environment.
2. In the Drift WordPress source checkout, run `python3 scripts/export.py` followed by `python3 scripts/check.py`.
3. Merge the generated ZIP into the root of this checkout. Keep `.nojekyll` and the existing project demo directories. Check for old URLs if a case study was removed.
4. Run `python3 -m http.server 4175 --bind 127.0.0.1` in this directory. Open http://127.0.0.1:4175/ to verify the navigation, motion controls, résumé, project screenshots and demos.
5. Review and commit the intended changes on the publishing branch.

Direct edits to the exported HTML and files under `drift/` can be overwritten by the next export. The original `assets/` paths stay available for older links.

## Resume information

Education, employment dates and duties, track and cross country participation, and contact information were supplied by Jaryn on September 16, 2026. The project bullets include the [Tilekin Desktop release checks](https://github.com/Jaryn2/Tilekin-Desktop/blob/main/VERIFICATION.md) and verified FiberScout results. The skills list describes tools used in the project rather than claiming an unsupported level of proficiency. Update the website and PDF together when details change.

## GitHub Pages

The public repository is `Jaryn2/jaryn2.github.io`, served at https://jarynweinel.com/ via the root `CNAME` file. GitHub Pages publishes the root directory of the `codex/portfolio` branch. Pushing to that branch starts a new deployment.

The FiberScout and Stockroom guest builds are served under each project’s `demo/` folder. The portfolio also includes a video of the FiberScout database-backed scenario workflow.

## Media and project claims

The screenshots and walkthrough come from the FiberScout verification artifacts and use fictional scenario inputs. The map includes its U.S. Census source attribution. The video is a paced sequence of interface captures, not a continuous recording or a timed user study.

Automated results are recorded in `assets/fiberscout-verification.json`. Do not change the counts or deployment status unless new evidence supports the change.

## September 24 project update

Stockroom, Import Desk, and Source Notes each have a project page with real local screenshots, a stack explanation, a code guide, and a passing GitHub Actions run. These pages are static walkthroughs. Their Java/Python backends are not hosted on GitHub Pages. The résumé includes Drift, FiberScout, Stockroom, LocalDictation and USI Pathfinder. The new code lives in separate public repositories linked on each page.

## Password-free demos

FiberScout, Stockroom, Import Desk, and Source Notes have interactive demos in each project's `demo/` folder. They open without an account. FiberScout reads a public data snapshot and saves scenario assumptions and notes in the visitor’s browser. The other demos use sample data and provide a reset button. None of these public builds connects to a private database. Their full backends still run locally. The regular portfolio pages work without JavaScript; the interactive demos need JavaScript.

Build FiberScout from its source repository with `python scripts/build_portfolio_demo.py <new-build-folder>`, then copy the output under `projects/fiberscout/demo/`. Build Stockroom from the standalone repository’s `web/` directory with `VITE_PORTFOLIO_DEMO=true` and `npm run build -- --base=./`, then copy its build under `projects/stockroom/demo/`. The combined project’s `projects/scripts/build_public_demos.py` still builds Import Desk and Source Notes.


## Systems demos

[PageSprout](https://jarynweinel.com/projects/pagesprout/) uses Rust compiled to WebAssembly with in-memory storage. [QueueHarbor](https://jarynweinel.com/projects/queueharbor/) shows a deterministic queue simulation. Its Python service runs locally. [Kernel Sketch](https://jarynweinel.com/projects/kernel-sketch/) runs five JavaScript experiments.

To refresh these demos, run the corresponding repository tests and web builds first. Copy the contents of PageSprout/demo and QueueHarbor/demo into the matching lowercase project demo folders. For Kernel Sketch, copy index.html, lab.css, model.mjs and app.mjs. Keep the source checkout’s demos and the Pages checkout’s projects in sync. The WebAssembly file is required. Verify the three demos in an HTTP server after export.
