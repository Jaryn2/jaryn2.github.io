<section class="tilekin-api" id="integrations" aria-labelledby="integrations-title">
<span class="version">Tilekin 8.1 preview</span>
<h2 id="integrations-title">MCP and the local REST API</h2>
<p>I built a Python adapter that connects AI assistants to Unity through the Model Context Protocol (MCP). Each of its 10 tools calls a matching endpoint on Tilekin’s local REST API. Artists can review changes on a copy before touching their working draft.</p>
<figure><a href="<?php echo esc_url(drift_asset('images/tilekin-integrations.png')); ?>"><img src="<?php echo esc_url(drift_asset('images/tilekin-integrations.png')); ?>" width="2340" height="1540" alt="Open the full Unity screenshot of Clover Coast in split view, with the original green shoreline on the left and an autumn variation on the right."></a><figcaption>Tilekin’s Integrations panel compares a proposed autumn palette with the original terrain.</figcaption></figure>
<h3>From a prompt to a Unity palette</h3>
<p>In a Unity 6.3 test, Codex used MCP to create Tideglass, a 16-pixel platformer tileset with moss, vines and animated water. It previewed two frames and checked 32 pairs of tile edges. All 32 lined up.</p>
<p>Artists enable local access in Unity and choose what to share. A connected client can then request a palette export. Tilekin waits for approval in Unity before writing the files. The artist can decline and keep the draft as it was.</p>
<details>
<summary>Explore all 10 MCP tools and REST endpoints</summary>
<p>For example, <code>tilekin_preview</code> sends the selected frame to Unity. The REST response contains a PNG that the adapter returns to the assistant as an image.</p>
<dl class="routes">
<div><dt><code>tilekin_catalog</code></dt><dd><code>GET /catalog</code></dd></div>
<div><dt><code>tilekin_projects</code></dt><dd><code>GET /projects</code></dd></div>
<div><dt><code>tilekin_generate</code></dt><dd><code>POST /tilesets/generate</code></dd></div>
<div><dt><code>tilekin_inspect</code></dt><dd><code>GET /tilesets/{id}</code></dd></div>
<div><dt><code>tilekin_edit</code></dt><dd><code>PATCH /tilesets/{id}</code></dd></div>
<div><dt><code>tilekin_preview</code></dt><dd><code>POST /tilesets/{id}/preview</code></dd></div>
<div><dt><code>tilekin_variants</code></dt><dd><code>POST /tilesets/{id}/variants</code></dd></div>
<div><dt><code>tilekin_validate</code></dt><dd><code>POST /tilesets/{id}/validate</code></dd></div>
<div><dt><code>tilekin_request_export</code></dt><dd><code>POST /tilesets/{id}/export</code></dd></div>
<div><dt><code>tilekin_request_status</code></dt><dd><code>GET /requests/{id}</code></dd></div>
</dl>
<p>The last route uses the export request ID. The other IDs identify a tileset copy.</p>
</details>
<h3>For Unity developers</h3>
<p>Editor scripts can use the C# API directly. A script can import a PNG, create seasonal variations and export a batch of palettes while the local server stays off.</p>
<p>In a Unity 6.7 test on macOS, eight workers sent 12,000 preview and inspection requests in about 123 seconds. <a href="https://github.com/Jaryn2/Tilekin-Studio/blob/3d5d6d94fac47763a14a7f183a0a5bcf781053a2/API-RC.md">See the test results and limits</a>.</p>
<p class="references"><a href="https://github.com/Jaryn2/Tilekin-Studio/blob/3d5d6d94fac47763a14a7f183a0a5bcf781053a2/README.md">Install the preview</a> <a href="https://github.com/Jaryn2/Tilekin-Studio/blob/3d5d6d94fac47763a14a7f183a0a5bcf781053a2/package/Documentation~/Integrations.md">Connection guide</a> <a href="https://github.com/Jaryn2/Tilekin-Studio/blob/3d5d6d94fac47763a14a7f183a0a5bcf781053a2/package/Editor/TilekinMcp.py.txt">Python MCP adapter</a> <a href="https://github.com/Jaryn2/Tilekin-Studio/blob/3d5d6d94fac47763a14a7f183a0a5bcf781053a2/package/Editor/TilekinBridge.cs">C# REST API</a></p>
</section>
