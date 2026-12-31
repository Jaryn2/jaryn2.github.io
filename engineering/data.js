const projects = [
  {
    summary:
      "A standalone Rust editor turns a single pixel tile into connected terrain for ten game engines.",
    slug: "tilekin-desktop",
    name: "Tilekin Desktop",
    repo: "https://github.com/Jaryn2/Tilekin-Desktop",
    stack: "Rust, Tauri, React, TypeScript",
    demo: true,
    cat: "Systems",
    stat: "10 engines · 3 platforms",
    steps: ["Draw", "Solve", "Export"],
    detail: [
      "Start from a single tile and a seed.",
      "Keep only compatible neighbors. Fixed cells constrain the terrain around them.",
      "Render the tiles and write the metadata expected by each engine.",
    ],
    problem:
      "Changing one input can alter a whole coastline. Fixed seeds make a failure replayable.",
    bench: {
      title: "CPU or GPU?",
      task: "16 px color pass",
      before: "0.237 ms",
      after: "1.707 ms",
      explanation:
        "The CPU won on this small workload. I kept the CPU path available because sending a small job to the GPU can cost more than the work itself.",
      method:
        "Medians of five local samples per device on an Apple M5. Four frames, 262,144 bytes. This measures the color pass only.",
      notes:
        "https://github.com/Jaryn2/Tilekin-Desktop/blob/main/docs/engineering/bench.json",
    },
  },
  {
    summary:
      "An order board lets warehouse workers report shortages and managers approve stock changes.",
    slug: "stockroom",
    name: "Stockroom",
    repo: "https://github.com/Jaryn2/stockroom",
    stack: "Java, Spring Boot, React, PostgreSQL",
    demo: true,
    cat: "Backend",
    stat: "101 → 2 SQL queries",
    steps: ["Pick", "Commit", "Refresh"],
    detail: [
      "A worker submits an order version and request key.",
      "PostgreSQL locks the affected rows and records the change and board revision together.",
      "A socket tells other sessions to reload. Their authenticated requests use the new revision as a cache key.",
    ],
    problem:
      "Two people may pick the same order. Database checks enforce correctness even when a browser shows an older version.",
    bench: {
      task: "Queries for 100 orders",
      before: "101",
      after: "2",
      title: "Loading the order board",
      explanation:
        "The board used to fetch each order’s items separately. I now fetch the order page, then load all its items in one query. Empty orders stay visible, and each order keeps its items in SKU order.",
      method:
        "The median local request fell from 14.29 to 7.67 ms across 25 samples per version. These results cover the Spring Boot service and PostgreSQL. The public demo uses browser data.",
      notes:
        "https://github.com/Jaryn2/stockroom/blob/codex/initial-release/PERFORMANCE.md",
    },
  },
  {
    summary:
      "A map combines public Census and FCC data to compare broadband rollout costs.",
    slug: "fiberscout",
    name: "FiberScout",
    repo: "",
    stack: "React, TypeScript, ASP.NET Core, PostGIS",
    demo: true,
    cat: "Full stack",
    stat: "190 Census tracts",
    steps: ["Map", "Estimate", "Compare"],
    detail: [
      "Select a Ventura County tract using its Census identifier.",
      "Estimate the cost of a build using the same numeric inputs as the comparison grid.",
      "Compare scenarios and keep a report with source dates attached.",
    ],
    problem:
      "Coverage and household subscriptions measure different things. Keeping separate labels prevents an apples-to-oranges comparison.",
    bench: {
      task: "Nine cost estimates",
      before: "12.89 µs",
      after: "3.13 µs",
      title: "Comparing build costs",
      explanation:
        "I kept scenario values as numbers instead of turning them back into form text for each calculation. The form and the comparison grid share the same checks for invalid values.",
      method:
        "Median of 15 batches in Node.js. I checked 1,500 sets of inputs, including missing or invalid numbers. The timing covers the calculation only.",
      notes:
        "https://github.com/Jaryn2/jaryn2.github.io/blob/codex/portfolio/PERFORMANCE.md",
    },
  },
  {
    summary:
      "A document search tool shows exact quotes and their line numbers for review.",
    slug: "source-notes",
    name: "Source Notes",
    repo: "https://github.com/Jaryn2/source-notes",
    stack: "Python, FastAPI, React, pgvector",
    demo: true,
    cat: "Backend",
    stat: "240 passages · 91 ms",
    steps: ["Index", "Rank", "Verify"],
    detail: [
      "Split text at paragraph boundaries and preserve line numbers.",
      "The server combines lexical and hashed word-vector rankings. It also requires matching words.",
      "Reject quotes that cannot be found in their source passage. A person reviews the proposed note.",
    ],
    problem:
      "A high search score cannot prove a quotation is genuine. The final check compares the text to the passage itself.",
    bench: {
      task: "Import and read 240 passages",
      before: "124 ms",
      after: "91 ms",
      title: "Indexing a document",
      explanation:
        "I streamed text and line numbers into PostgreSQL and skipped empty buckets when building search vectors. I checked that the new code returned the same quotes and vectors in 250 comparisons.",
      method:
        "Median of 12 local runs per version, alternating the order of the tests. This includes reading back the stored passages and vectors.",
      notes:
        "https://github.com/Jaryn2/source-notes/blob/codex/initial-release/PERFORMANCE.md",
    },
  },
  {
    summary:
      "A background worker validates fleet readings and reports which rows need attention.",
    slug: "import-desk",
    name: "Import Desk",
    repo: "https://github.com/Jaryn2/import-desk",
    stack: "Python, FastAPI, TypeScript, PostgreSQL",
    demo: true,
    cat: "Backend",
    stat: "2,500 rows · 158 ms",
    steps: ["Queue", "Validate", "Save"],
    detail: [
      "Save a CSV as a job and let the worker claim it.",
      "Validate in batches of 500 while preserving source row numbers.",
      "Commit accepted readings and rejection reasons together so review stays consistent.",
    ],
    problem:
      "A partial import can leave the reviewer with a misleading report. The oversized-file test checks for a complete rollback.",
    bench: {
      task: "Process 2,500 CSV rows",
      before: "241 ms",
      after: "158 ms",
      title: "Importing a mixed file",
      explanation:
        "I reused one database connection for two transactions. One claims the job. The other saves the readings and their rejection report. The worker sends typed arrays in batches of 500 rows.",
      method:
        "Median of 12 local runs per version, alternating test order. The test includes reading back the errors and excludes upload time. A 10,001-row file rolled back without leaving partial data.",
      notes:
        "https://github.com/Jaryn2/import-desk/blob/codex/initial-release/PERFORMANCE.md",
    },
  },
  {
    summary:
      "A route explorer compares three graph searches on a model campus.",
    slug: "usi-pathfinder",
    name: "USI Pathfinder",
    repo: "https://github.com/Jaryn2/usi-pathfinder",
    stack: "Python, Dijkstra, Graphs, Unit testing",
    demo: true,
    cat: "Algorithms",
    stat: "1,700 route checks",
    steps: ["Close", "Explore", "Trace"],
    detail: [
      "Remove a connection in both directions.",
      "Expand the cheapest known stop. A* adds a lower bound based on the fastest connection per map unit.",
      "Trace predecessors from the destination to the start. Compare minutes and visits.",
    ],
    problem:
      "The fewest stops can be the slower trip. Compare BFS with weighted search on the same graph.",
    bench: {
      task: "1,000 routes with a closure",
      before: "9.48 ms",
      after: "7.61 ms",
      title: "Rerouting around a closure",
      explanation:
        "I gave each connection one lookup key that works in both directions. The route planner can now check whether a path is closed without creating a new key at every step. The index uses extra memory for each edge.",
      method:
        "Median of 15 local runs per version with the Science Center shortcut closed. With all paths open, the same 1,000 trips took about 6.6 ms in both versions.",
      notes:
        "https://github.com/Jaryn2/usi-pathfinder/blob/main/PERFORMANCE.md",
    },
  },
  {
    summary:
      "This WordPress theme publishes an interactive portfolio as static pages.",
    slug: "drift",
    name: "Drift",
    repo: "https://github.com/Jaryn2/jaryn2.github.io/tree/wordpress-source",
    stack: "WordPress, PHP, JavaScript, Python",
    demo: false,
    cat: "Full stack",
    stat: "84 matching frames",
    steps: ["Write", "Export", "Draw"],
    detail: [
      "Edit a project in WordPress.",
      "Render static pages and check internal links before publishing.",
      "Cache the highway scenery when the viewer stops steering. Keep the lane markings moving.",
    ],
    problem:
      "Faster animation was only useful if it looked the same. I compared pixels across seven viewport sizes.",
    bench: {
      task: "Frame time without steering",
      before: "9.98 ms",
      after: "1.79 ms",
      title: "Drawing the highway",
      explanation:
        "I cached the mountains, grid, road and palms while the pointer is at rest. The stars and lane markings still move. While steering, grouping solid shapes cut frame time from 33.29 to 23.64 ms.",
      method:
        "Median of 31 frames per version on a 960 × 540 Node canvas. I compared 84 frames across seven sizes pixel by pixel. Browser performance varies.",
      notes:
        "https://github.com/Jaryn2/jaryn2.github.io/blob/wordpress-source/PERFORMANCE.md",
    },
  },
  {
    summary:
      "A Unity editor extension generates connected tiles and exports them directly to a palette.",
    slug: "tilekin",
    name: "Tilekin Studio",
    repo: "https://github.com/Jaryn2/Tilekin-Studio",
    stack: "C#, Unity, Python, MCP, REST API",
    demo: false,
    cat: "Systems",
    stat: "1,878 matching sheets",
    steps: ["Design", "Render", "Paint"],
    detail: [
      "Design a terrain tile in the Unity editor.",
      "Reuse edge geometry and pixel buffers across the sheet.",
      "Export to a Unity palette to paint connected tiles.",
    ],
    problem:
      "An optimization can introduce a one-pixel seam. Comparing entire reference sheets catches those small differences.",
    bench: {
      task: "12 Classic sprite sheets",
      before: "7.39 ms",
      after: "5.04 ms",
      title: "Drawing 12 sheets in 5 milliseconds",
      explanation:
        "I cached the shape of each edge and reused two pixel buffers as the generator moved from tile to tile. Solid tiles also skip the background hidden underneath them. That cut render time by 32% and reduced the bytes allocated per batch by 65%.",
      method:
        "I timed the C# generator outside Unity on Windows. Each run used 31 samples after warm-up. The numbers are the medians of three runs per version. They exclude editor startup and file export.",
      notes:
        "https://github.com/Jaryn2/Tilekin-Studio/blob/main/PERFORMANCE.md",
    },
  },
  {
    summary:
      "A Windows dictation tool transcribes speech locally and inserts text in the selected field.",
    slug: "localdictation",
    name: "LocalDictation",
    repo: "",
    stack: "Python, faster-whisper, Win32, PyInstaller",
    demo: false,
    cat: "Systems",
    stat: "1,536 characters · 0.18 ms",
    steps: ["Capture", "Decode", "Insert"],
    detail: [
      "Hold a trigger to capture audio locally.",
      "Preview recent speech in a bounded window. Reprocess the recording when the trigger is released.",
      "Verify the destination before each input batch and stop on a window change.",
    ],
    problem:
      "Focus can move during transcription. The input timing uses simulated Windows calls and excludes speech recognition.",
    bench: {
      task: "Prepare 1,536 characters",
      before: "2.51 ms",
      after: "0.18 ms",
      title: "Preparing Windows input",
      explanation:
        "I built the Unicode keyboard events in one buffer. Before sending each batch, the app still checks that the same field has focus. A simulated window change stopped the next batch.",
      method:
        "Median of 15 runs per version with simulated Windows calls. I measured input preparation separately from speech recognition and typing delays.",
      notes:
        "https://github.com/Jaryn2/jaryn2.github.io/blob/codex/portfolio/PERFORMANCE.md",
    },
  },
];
