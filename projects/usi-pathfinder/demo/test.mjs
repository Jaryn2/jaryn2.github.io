import { solve } from "./app.mjs";
import { nodes, edges } from "./map.mjs";
import assert from "node:assert/strict";
for (let i = -1; i < edges.length; i++)
  for (const a in nodes)
    for (const b in nodes) {
      const r = solve(a, b, i, "Dijkstra");
      assert.equal(solve(a, b, i, "A*").c, r.c);
      assert.ok(solve(a, b, i, "BFS").c >= r.c);
    }
