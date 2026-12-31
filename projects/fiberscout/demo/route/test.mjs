import { points } from "./points.mjs";
import { route, length } from "./app.mjs";
import assert from "node:assert/strict";
for (let i = 0; i < points.length; i++) {
  let a = points.slice(i, i + 10),
    r = route(a);
  assert.equal(r[0], a[0]);
  assert.deepEqual(new Set(a), new Set(r));
  assert.ok(length(r) <= length(a));
}
