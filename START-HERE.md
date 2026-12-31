# Drift | Jaryn Weinel

Drift is a WordPress portfolio with a pixel-art highway that follows the pointer. On a touchscreen, drag across the scene. The lower-right button pauses motion. Visitors who prefer reduced motion start with a still scene.

## Install on a WordPress host

Use a self-hosted WordPress installation or a plan that permits custom theme and plugin uploads. Use WordPress 6.4 or newer and PHP 8.1 or newer, preferably current supported versions. GitHub Pages cannot run WordPress. The existing GitHub site can stay up to serve the demos.

1. Extract the outer Drift-WordPress.zip once. Leave both inner ZIP files intact.
2. In WordPress, go to Plugins → Add Plugin → Upload Plugin and select drift-projects.zip. Install and activate it.
3. Go to Appearance → Themes → Add Theme → Upload Theme. Select drift.zip, install and activate it.
4. Under Projects → Import portfolio, choose **Import and publish projects** when you are ready to publish the twelve entries on that installation. The importer skips existing slugs. Complete this step on a staging site first if you want to review privately.
5. On a fresh site, choose Settings → Permalinks → Post name and save. Keep an existing site's permalink structure if you are already using one. The theme supplies the front page automatically.
6. Set the site title in Settings → General. Review the contact details, career goals, graduation date, résumé, project links and mobile layout before sharing. Check Settings → Reading for search engine visibility when you launch.

## Edit the portfolio

- Under Appearance → Customize → Portfolio details, edit the introduction, education, skills, location, GitHub, LinkedIn and email. Replace the résumé by uploading a PDF to Media and pasting its file URL in Resume. An empty URL uses the included PDF.
- Use Projects → All projects to edit a case study. The title and excerpt appear on the homepage. Use the editor for the full text. The Project links and tools panel holds the technology list, demo and repository URLs.
- Set the project order to choose which appears first. The lowest number gets the large featured position. Tilekin Desktop uses 3, Drift uses 5 and Tilekin Studio uses 7. Give a new entry a higher number to append it.
- Set a 16∶9 featured image to replace an illustrated cover. The existing covers are matched by slug. Changing a slug also changes the permalink and may require a redirect.
- The default navigation links work out of the box. An optional custom menu can replace them under Appearance → Menus → Drift navigation.

## What moves to a new host

The plugin registers the project type independently of the theme. Keep it active for project pages. It bundles the starting case studies, screenshots, the FiberScout video and its captions. The front end substitutes these local media files for the original GitHub asset URLs. External demos, repositories and linked technical documents still need their original hosts.

These packages include the editable PHP, CSS and JavaScript, the original portfolio content, fonts and artwork. Later edits made through a WordPress dashboard live in its database and uploads. To carry those edits to another host, migrate the updated database and uploads along with the theme and plugin. Keep a backup before switching hosts or themes.

The private preview uses a development server. Install these packages on a production WordPress host for public use. No preview credentials are included.

## Tilekin Desktop update

Run **Projects → Import portfolio** to add Tilekin Desktop to an existing installation. The importer skips existing projects. Keep all demo folders in the Pages checkout when merging an export. The island demo lives at `projects/tilekin-desktop/demo/`. It uses the 0.6.0 terrain solver and Clover Cay tiles exported by the Desktop app. Clear any earlier custom résumé URL to use the updated theme PDF.


## Systems demos

[PageSprout](https://jarynweinel.com/projects/pagesprout/) uses Rust compiled to WebAssembly with in-memory storage. [QueueHarbor](https://jarynweinel.com/projects/queueharbor/) shows a deterministic queue simulation. Its Python service runs locally. [Kernel Sketch](https://jarynweinel.com/projects/kernel-sketch/) runs five JavaScript experiments.

To refresh these demos, run the corresponding repository tests and web builds first. Copy the contents of PageSprout/demo and QueueHarbor/demo into the matching lowercase project demo folders. For Kernel Sketch, copy index.html, lab.css, model.mjs and app.mjs. Keep the source checkout’s demos and the Pages checkout’s projects in sync. The WebAssembly file is required. Verify the three demos in an HTTP server after export.
