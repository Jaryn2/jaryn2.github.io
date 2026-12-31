export function cpu(bursts, algo, quantum = 2) {
  const q = bursts.map((v, i) => ({ n: i + 1, left: v })),
    events = [],
    tape = [],
    done = [];
  if (algo === "Shortest") q.sort((a, b) => a.left - b.left);
  while (q.length) {
    const a = q.shift(),
      run = Math.min(a.left, algo === "Round robin" ? quantum : Infinity);
    for (let j = 0; j < run; j++) {
      tape.push(a.n);
      a.left--;
      let ready = q.map((p) => p.n);
      if (!a.left) done.push(tape.length);
      events.push({
        tape: [...tape],
        current: tape.length - 1,
        note: "Thread " + a.n + " · " + a.left + " ticks left",
        detail: "Ready during this tick · " + (ready.join(" → ") || "empty"),
      });
    }
    if (a.left) q.push(a);
  }
  return {
    events,
    score: (done.reduce((a, b) => a + b) - tape.length) / done.length,
  };
}
export function pages(refs, policy, count = 3) {
  const frames = [],
    touch = [],
    events = [];
  let score = 0;
  for (const page of refs) {
    let i = frames.indexOf(page),
      hit = i !== -1;
    if (!hit) {
      score++;
      i =
        frames.length < count
          ? frames.length
          : touch.indexOf(Math.min(...touch));
      frames[i] = page;
    }
    if (!hit || policy === "LRU") touch[i] = events.length;
    events.push({
      tape: frames.map(String),
      current: i,
      note: "Page " + page + (hit ? " · hit" : " · fault"),
      detail:
        frames.map((p, i) => "Page " + p + " → frame " + i).join(" / ") +
        " · " +
        score +
        " faults",
    });
  }
  return { events, score };
}
export function allocate(sizes, mode) {
  let tape = Array(24).fill("·"),
    score = 0,
    events = [];
  for (const [idx, n] of sizes.entries()) {
    let success = true;
    if (n < 0) {
      success = tape.includes(-n);
      tape = tape.map((x) => (x === -n ? "·" : x));
    } else {
      let holes = [];
      for (let i = 0; i < tape.length; i++)
        if (tape[i] === "·") {
          let j = i;
          while (j < tape.length && tape[j] === "·") j++;
          if (j - i >= n) holes.push([i, j - i]);
          i = j - 1;
        }
      if (mode === "Best fit") holes.sort((a, b) => a[1] - b[1]);
      if (!holes.length) {
        score++;
        success = false;
      } else tape.fill(idx + 1, holes[0][0], holes[0][0] + n);
    }
    events.push({
      tape: [...tape],
      note:
        n < 0
          ? success
            ? "Released allocation " + -n
            : "Allocation " + -n + " is not active"
          : success
            ? "Allocated " + n + " blocks to request " + (idx + 1)
            : "No contiguous space for " + n + " blocks",
      detail:
        tape.filter((x) => x === "·").length +
        " free blocks · " +
        score +
        " failed requests",
    });
  }
  return { score, events };
}
export function waits(requests) {
  let next = new Map(),
    score = 0,
    events = [];
  for (const [i, to] of requests.entries()) {
    next.set(i + 1, to);
    let seen = new Set(),
      n = i + 1;
    while (n && next.has(n) && !seen.has(n)) {
      seen.add(n);
      n = next.get(n);
    }
    const cycle = seen.has(n);
    // Edges are only added. A disconnected thread cannot remove a cycle.
    if (cycle) score = 1;
    events.push({
      tape: [...next].map(([a, b]) => a + "→" + (b || "–")),
      note: score ? "Deadlock detected" : "No cycle yet",
      detail:
        score && !cycle
          ? "The earlier cycle still exists."
          : "Follow thread " +
            (i + 1) +
            " · " +
            [...seen, n || "free"].join(" → "),
    });
  }
  return { events, score };
}
export function files(requests, mode) {
  let disk = Array.from({ length: 24 }, (_, i) => (i % 5 === 4 ? "×" : "·")),
    events = [],
    score = 0;
  for (let [i, n] of requests.entries()) {
    let chain = [];
    for (let b = 0; b < disk.length && chain.length < n; b++) {
      if (disk[b] === "·") chain.push(b);
      else if (mode === "Contiguous") chain = [];
    }
    if (chain.length === n) chain.forEach((b) => (disk[b] = i + 1));
    else {
      score++;
      chain = [];
    }
    events.push({
      tape: [...disk],
      note:
        "File " + (i + 1) + " · " + (chain.length ? n + " blocks" : "no space"),
      detail: "Block addresses · " + (chain.join(" → ") || "none"),
    });
  }
  return { events, score };
}
