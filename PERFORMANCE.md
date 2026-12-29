# Performance notes

I measured one task at a time, saved the original output and checked it again after each change. I used local test data on Windows. The first pass established a new baseline for five more rounds. The two sets of results describe different pieces of work, so I report them separately.

[Five-round timing table](benchmarks.csv) · [Live portfolio](https://jarynweinel.com/#projects)

## Drift

I reduced canvas calls by joining adjacent grid pixels and drawing palm leaves as one path. I cached the mountains, palms and pavement when the scene is centered. Lane markings, stars and the car still respond to time or input. The extra layers use memory in exchange for less work per frame.

| 960 × 540 canvas | First pass, before → after | Five more rounds, before → after |
|---|---:|---:|
| No steering | 51.30 → 9.96 ms | 9.98 → 1.79 ms |
| Steering | 51.99 → 32.85 ms | 33.29 → 23.64 ms |

The test runs the actual drive.js against a Node canvas. I advanced the frame clock by 34 ms and measured the time spent drawing, excluding frame waits. I used 61 measured frames per first-pass version and 31 per follow-up version, after warm-up. All 84 sampled frames matched pixel for pixel across seven screen sizes. Browser speed depends on the device and graphics driver.

## Seven more projects

| Project | Local measurement | What changed |
|---|---|---|
| [Tilekin Studio](https://github.com/Jaryn2/Tilekin-Studio/blob/main/PERFORMANCE.md) | 7.39 → 5.04 ms for 12 Classic sprite sheets | I reused pixel buffers and cached edge shapes. Managed allocations fell from 2,295,840 to 811,872 bytes. All 1,878 test sheets matched. |
| [Stockroom](https://github.com/Jaryn2/stockroom/blob/codex/initial-release/PERFORMANCE.md) | 101 → 2 database queries for 100 orders | I loaded the orders and their items in two reads. The first-pass HTTP median fell from 14.29 to 7.67 ms. A later retry test rose from 4.79 to 5.31 ms. |
| [Import Desk](https://github.com/Jaryn2/import-desk/blob/codex/initial-release/PERFORMANCE.md) | 241.07 → 158.06 ms for 2,500 rows | I reused one database connection across transactions and sent typed arrays in batches. |
| [Source Notes](https://github.com/Jaryn2/source-notes/blob/codex/initial-release/PERFORMANCE.md) | 123.86 → 90.80 ms for 240 passages | I streamed chunks into PostgreSQL and skipped empty buckets when building vectors. |
| [FiberScout](https://jarynweinel.com/projects/fiberscout/#performance) | 12.89 → 3.13 µs for nine estimates | I avoided converting numbers to strings and back while testing nearby build costs and adoption rates. |
| [LocalDictation](https://jarynweinel.com/projects/localdictation/#performance) | 2.51 → 0.18 ms for 1,536 characters | I prepared Unicode events in a contiguous buffer. The test used simulated input calls and omitted typing delays. |
| [USI Pathfinder](https://github.com/Jaryn2/usi-pathfinder/blob/main/PERFORMANCE.md) | 9.48 → 7.61 ms for 1,000 routes | I reused connection keys on a sample campus graph with the Science Center shortcut closed. |

The Tilekin test timed the generator outside Unity. It used 31 samples per run and three runs per build. The linked notes include the timing data and reproduction steps.

## Reading the results

The CSV reports medians in milliseconds and includes control tasks. Each row compares its own baseline with round five. The health check was added in round four. Dashes mean the test was not run in that round. Times vary with background load and runtime warm-up.

For Import Desk and Source Notes I also rotated the execution order of the original, optimized and comparison versions for 12 measured samples each. Those results appear in the table above. They include reading back saved data and explain why the numbers differ slightly from the separate runs in the CSV. The browser demos use sample data. Backend timings describe the full applications.

I tested FiberScout with 1,500 input sets and checked its production web build. For LocalDictation I compared 12 Unicode buffers byte for byte and simulated a focus change between batches. These tests exclude microphone capture and speech recognition. The course project used 1,000 test schedules, including isolated destinations and reopened paths.

## Verification

- [Stockroom build and integration tests](https://github.com/Jaryn2/stockroom/actions/runs/52428886283)
- [Import Desk build and tests](https://github.com/Jaryn2/import-desk/actions/runs/52428891986)
- [Source Notes build and tests](https://github.com/Jaryn2/source-notes/actions/runs/52428896588)
- [Pathfinder schedule checks](https://github.com/Jaryn2/usi-pathfinder/blob/main/StressSchedules.py)
