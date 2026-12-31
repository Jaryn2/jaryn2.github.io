const random = (seed) => () => {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 4294967296;
};
function neighbors(i, w, h) {
  const out = [];
  if (i % w) out.push(i - 1);
  if (i % w < w - 1) out.push(i + 1);
  if (i >= w) out.push(i - w);
  if (i < w * (h - 1)) out.push(i + w);
  return out;
}
const masks = [3, 7, 6];
const choices = (mask) => [0, 1, 2].filter((i) => mask & (1 << i));
function solve(w, h, seed, weights, rules, locks) {
  const rand = random(seed),
    domain = new Uint8Array(w * h).fill(7);
  const trail = [];
  const scores = Array.from({ length: 8 }, (_, m) => {
    const qs = choices(m).map((k) => weights[k]),
      sum = qs.reduce((a, b) => a + b, 0);
    return qs.reduce((s, k) => s - (k / sum) * Math.log(k / sum), 0);
  });
  let backtracks = 0,
    work = 0;
  function narrow(start2, mask) {
    const queue = [start2];
    function put(i, m) {
      trail.push([i, domain[i], m]);
      domain[i] = m;
    }
    if (!(domain[start2] & mask)) return false;
    put(start2, mask);
    while (queue.length) {
      if (++work > 4e5)
        throw Error("Search limit reached. Relax a rule or unlock more cells.");
      const i = queue.pop();
      const allowed = choices(domain[i]).reduce((v, k) => v | rules[k], 0);
      for (const j of neighbors(i, w, h)) {
        const next = domain[j] & allowed;
        if (!next) return false;
        if (next !== domain[j]) {
          put(j, next);
          queue.push(j);
        }
      }
    }
    return true;
  }
  for (const [k, v] of Object.entries(locks))
    if (!narrow(+k, 1 << v))
      throw Error(
        "Adjacent locks disagree. Change a locked cell or the allowed pairs.",
      );
  const stack = [],
    start = Math.floor(rand() * w * h);
  let cursor = start;
  while (true) {
    let best = -1,
      score = Infinity;
    for (let j = 0; j < w * h; j++) {
      const i = (j + cursor) % (w * h),
        m = domain[i];
      if (!(m & (m - 1))) continue;
      const entropy = scores[m];
      if (entropy < score) {
        best = i;
        score = entropy;
      }
    }
    if (best < 0) break;
    const order = choices(domain[best])
      .map((k) => ({ k, t: -Math.log(1 - rand()) / weights[k] }))
      .sort((a, b) => a.t - b.t)
      .map((x) => x.k);
    stack.push({ at: trail.length, index: best, left: order });
    while (true) {
      const top = stack.at(-1);
      if (!top)
        throw Error("No layout satisfies these rules. Allow another pair.");
      while (trail.length > top.at) {
        const [k, v] = trail.pop();
        domain[k] = v;
      }
      if (!top.left.length) {
        stack.pop();
        backtracks++;
        continue;
      }
      if (narrow(top.index, 1 << top.left.shift())) {
        cursor = (top.index + 1) % domain.length;
        break;
      }
      backtracks++;
    }
  }
  const tiles = Array.from(domain, (m) => Math.log2(m));
  const sequence = [
    ...new Set(trail.filter(([, , m]) => !(m & (m - 1))).map(([k]) => k)),
  ];
  return { tiles, sequence, backtracks, work };
}
function path(w, h, from, to, cost) {
  const distance = new Float64Array(w * h).fill(Infinity),
    prev = new Int32Array(w * h).fill(-1);
  const heap = [];
  function push(i) {
    let at = heap.length;
    const v = [
      distance[i] +
        Math.abs((i % w) - (to % w)) +
        Math.abs(Math.floor(i / w) - Math.floor(to / w)),
      i,
    ];
    while (at) {
      const p = (at - 1) >> 1;
      if (heap[p][0] <= v[0]) break;
      heap[at] = heap[p];
      at = p;
    }
    heap[at] = v;
  }
  function pop() {
    const i = heap[0][1],
      last = heap.pop();
    if (heap.length) {
      let j = 0;
      while (j * 2 + 1 < heap.length) {
        let k = j * 2 + 1;
        if (k + 1 < heap.length && heap[k + 1][0] < heap[k][0]) k++;
        if (heap[k][0] >= last[0]) break;
        heap[j] = heap[k];
        j = k;
      }
      heap[j] = last;
    }
    return i;
  }
  distance[from] = 0;
  push(from);
  const visited = /* @__PURE__ */ new Set();
  while (heap.length) {
    const i = pop();
    if (visited.has(i)) continue;
    visited.add(i);
    if (i === to) {
      const route = [];
      for (let k = to; k >= 0; k = prev[k]) route.push(k);
      return route.reverse();
    }
    for (const j of neighbors(i, w, h))
      if (distance[j] > distance[i] + cost[j]) {
        distance[j] = distance[i] + cost[j];
        prev[j] = i;
        push(j);
      }
  }
  return [];
}
function world(w, h, seed, sea, count, dungeon) {
  const rnd = random(seed);
  let height = Array.from({ length: w * h }, () => rnd() * 100);
  for (let k = 0; k < 3; k++)
    height = height.map((z, i) => {
      const near = neighbors(i, w, h);
      return (
        (z * 2 + near.reduce((sum, j) => sum + height[j], 0)) /
        (2 + near.length)
      );
    });
  const min = Math.min(...height),
    max = Math.max(...height);
  height = height.map((z) =>
    Math.round(((z - min) * 100) / Math.max(0.01, max - min)),
  );
  const tiles = height.map((z) =>
    dungeon ? 0 : z < sea ? 0 : z < sea + 10 ? 1 : z < 78 ? 2 : 3,
  );
  const high = height.indexOf(100),
    low = height.indexOf(0);
  const river = dungeon
    ? []
    : path(
        w,
        h,
        Math.max(0, high),
        low,
        height.map((z) => 1 + z / 12),
      );
  for (const i of river) tiles[i] = 0;
  const sites = [];
  const dist = (i, j) =>
    Math.abs((i % w) - (j % w)) +
    Math.abs(Math.floor(i / w) - Math.floor(j / w));
  const order = Array.from(tiles, (_, i) => i)
    .map((i) => ({ i, key: rnd() + (!dungeon && tiles[i] === 2 ? 2 : 0) }))
    .sort((a, b) => b.key - a.key);
  for (const spacing of [Math.max(3, Math.sqrt((w * h) / count) * 0.7), 2, 1]) {
    for (const { i } of order) {
      if (sites.length >= count) break;
      if (sites.every((j) => dist(i, j) >= spacing)) sites.push(i);
    }
  }
  if (dungeon)
    for (const center of sites) {
      const radius = 1 + Math.floor(rnd() * 2);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++)
          if (
            Math.abs(y - Math.floor(center / w)) <= radius &&
            Math.abs(x - (center % w)) <= radius
          )
            tiles[x + y * w] = 2;
    }
  const roads = /* @__PURE__ */ new Set();
  for (let i = 1; i < sites.length; i++) {
    const to = sites[i],
      from = sites.slice(0, i).sort((a, b) => dist(a, to) - dist(b, to))[0];
    const route2 = path(
      w,
      h,
      from,
      to,
      tiles.map((t, k) =>
        roads.has(k) ? 1 : t === 0 ? (dungeon ? 3 : 14) : t === 3 ? 9 : 2,
      ),
    );
    for (const k of route2) {
      tiles[k] = 4;
      roads.add(k);
    }
  }
  for (const i of sites) tiles[i] = 5;
  const route = path(
    w,
    h,
    sites[0],
    sites.at(-1),
    tiles.map((t) => (t === 0 ? Infinity : t === 4 ? 1 : 2)),
  );
  if (!route.length) throw Error("The destination is unreachable.");
  return { tiles, sites, roads: [...roads], river, route, height };
}
export { masks, neighbors, path, random, solve, world };
