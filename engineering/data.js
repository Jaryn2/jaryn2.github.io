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
    slug: "pagesprout",
    name: "PageSprout",
    summary:
      "Insert one record into a full database page, watch the index split and roll the change back. The browser runs the same Rust tree as the command-line database.",
    stack: "Rust, B+ trees, WebAssembly",
    repo: "https://github.com/Jaryn2/PageSprout",
    demo: true,
    cat: "Systems",
    stat: "5,000 insertions",
    steps: ["Stage", "Log", "Replay"],
    detail: [
      "A transaction keeps edited pages in memory. Other pages come from a 16-page cache or the database file.",
      "On commit, the native CLI writes complete page images to a temporary log, syncs it and renames it before touching the database.",
      "On restart, the CLI reapplies a published log. Writing the same page image twice leaves the same contents.",
    ],
    problem:
      "An interrupted commit can leave the index pointing at half-written data. PageSprout records the replacement pages before it updates the database file.",
    bench: {
      task: "3,000 inserts and 3,000 reads",
      values: [
        ["Rust CLI", "117.57 ms"],
        ["SQLite", "21.52 ms"],
      ],
      explanation:
        "I inserted 5,000 keys out of order, reopened the file, deleted a subset and compared range scans with an ordered map. A separate test stopped after writing the recovery log, reopened the store and checked the result after a rollback.",
      method:
        "A second check inserted 3,000 records and read every key back. Across seven local runs the Rust CLI took a median 117.57 ms and Python’s in-process SQLite took 21.52 ms. The CLI time includes process startup, command parsing and JSON output. This compares two client workflows, not isolated engine speed.",
      notes: "https://github.com/Jaryn2/PageSprout/blob/main/bench.py",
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
    slug: "queueharbor",
    name: "QueueHarbor",
    summary:
      "Follow a job from submission to completion. Change its priority, advance the clock and watch a failed attempt return to the queue.",
    stack: "Python, SQLite, HTTP, Docker",
    repo: "https://github.com/Jaryn2/QueueHarbor",
    demo: true,
    cat: "Backend",
    stat: "200 results verified",
    steps: ["Submit", "Lease", "Retry"],
    detail: [
      "A request ID makes repeated submissions safe. A different payload with the same ID is rejected.",
      "An idle worker claims the highest-priority ready job. SQLite serializes claims and the worker receives a six-second renewable lease.",
      "After a lease expires, the next claim gets a new token. A late completion with the previous token is rejected.",
    ],
    problem:
      "A worker can disappear while holding a task. Another worker needs to pick it up without letting the first worker overwrite a newer result.",
    bench: {
      task: "Local HTTP run",
      values: [],
      explanation:
        "The tests move a clock past a lease deadline, let a second worker claim the job and reject the original result. A separate case checks renewal. A third failure moves the job to a failed state.",
      method:
        "The local HTTP exercise started three Python workers, submitted 200 jobs and checked all 200 stored results. The run took 0.66 seconds with artificial delays off. The coordinator is a single point of failure. Tasks can run more than once, so operations with external effects still need their own duplicate protection.",
      notes: "https://github.com/Jaryn2/QueueHarbor/blob/main/load.py",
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
    slug: "kernel-sketch",
    name: "Kernel Sketch",
    summary:
      "Step through CPU scheduling, paging, memory allocation, deadlocks and file placement. Compare policies using exactly the same inputs.",
    stack: "JavaScript, Operating systems, Simulation",
    repo: "https://github.com/Jaryn2/Kernel-Sketch",
    demo: true,
    cat: "Systems",
    stat: "5 operating systems labs",
    steps: ["Choose", "Trace", "Compare"],
    detail: [
      "Choose one of five experiments. Each has a working example and editable input.",
      "The model records the state after each decision. Scrub through the sequence or go back one step without replaying a timer.",
      "Compare the same workload across policies. Switching labs preserves your sequence, policy and position.",
    ],
    problem:
      "An average wait time hides which thread had to wait. A step-by-step trace makes the tradeoff visible alongside the final score.",
    bench: {
      task: "Mean wait on the sample workload",
      values: [
        ["FCFS", "7.25 ticks"],
        ["Shortest", "2.75 ticks"],
      ],
      explanation:
        "In the deadlock lab, enter 2 1 0. Thread 1 waits for thread 2, thread 2 waits for thread 1 and thread 3 is free. An earlier version cleared the warning when it reached the third thread. A regression test now checks that the first two threads remain blocked.",
      method:
        "Mean waiting time divides total time spent waiting by four threads. For the default inputs, first come first served gives 7.25 ticks and shortest job first gives 2.75. All threads arrive at tick zero. These are model results with no context-switch cost or I/O delay.",
      notes: "https://github.com/Jaryn2/Kernel-Sketch/blob/main/test.mjs",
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
