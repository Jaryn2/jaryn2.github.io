import { solve, masks } from "./terrain.js";
import { lookup } from "./tiles.js";
const w = 16,
  h = 9,
  n = 16;
const find = (id) => document.getElementById(id);
const canvas = document.querySelector("canvas"),
  ctx = canvas.getContext("2d");
const palettes = {};
for (const option of find("style").options) {
  const img = new Image();
  img.src = option.value + ".png";
  palettes[option.value] = img;
}
await Promise.all(Object.values(palettes).map((img) => img.decode()));
const links = [
  [0, -1],
  [1, -1],
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
];
const initial = 1;
function island(seed) {
  const locks = {};
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (x === 0 || x === w - 1 || y === 0 || y === h - 1)
        locks[y * w + x] = 0;
  locks[3 * w + 4] = 2;
  locks[5 * w + 11] = 2;
  const s = solve(w, h, seed, [5, 2, 5], masks, locks);
  return { seed, cells: s.tiles.map((v) => v === 2) };
}
let state = island(initial);
const past = [],
  future = [];
function draw() {
  const sheet = palettes[find("style").value];
  state.cells.forEach((land, i) => {
    const x = i % w,
      y = Math.floor(i / w);
    let mask = 0;
    links.forEach(([dx, dy], bit) => {
      if (x + dx >= 0 && x + dx < w && state.cells[(y + dy) * w + x + dx])
        mask |= 1 << bit;
    });
    const id = land ? lookup[mask] : 56 + (i % 8);
    ctx.drawImage(
      sheet,
      (id % 8) * n,
      Math.floor(id / 8) * n,
      n,
      n,
      x * n,
      y * n,
      n,
      n,
    );
    const b = find("cells").children[i];
    b.setAttribute(
      "aria-label",
      "Column " +
        (x + 1) +
        ", row " +
        (y + 1) +
        ", " +
        (land ? "land" : "water"),
    );
  });
  find("summary").textContent =
    "Seed " +
    state.seed +
    " · " +
    state.cells.filter(Boolean).length +
    " land tiles · 16 × 9";
  find("undo").disabled = !past.length;
  find("redo").disabled = !future.length;
}
function change(next) {
  past.push(state);
  if (past.length > 100) past.shift();
  future.length = 0;
  state = next;
  draw();
}
function move(i) {
  const c = find("cells");
  c.querySelector('[tabindex="0"]').tabIndex = -1;
  c.children[i].tabIndex = 0;
  c.children[i].focus({ preventScroll: true });
}
for (let i = 0; i < w * h; i++) {
  const b = document.createElement("button");
  b.tabIndex = i === 0 ? 0 : -1;
  b.onclick = () => {
    move(i);
    change({ ...state, cells: state.cells.map((v, k) => (k === i ? !v : v)) });
  };
  b.onkeydown = (e) => {
    const x = i % w;
    const step = {
      ArrowLeft: x ? -1 : 0,
      ArrowRight: x < w - 1 ? 1 : 0,
      ArrowDown: w,
      ArrowUp: -w,
    }[e.key];
    if (step === undefined) return;
    e.preventDefault();
    if (i + step >= 0 && i + step < w * h) move(i + step);
  };
  find("cells").appendChild(b);
}
find("style").onchange = draw;
find("generate").onclick = () => change(island(state.seed + 1));
find("reset").onclick = () => change(island(initial));
find("undo").onclick = () => {
  if (past.length) {
    future.push(state);
    state = past.pop();
    draw();
  }
};
find("redo").onclick = () => {
  if (future.length) {
    past.push(state);
    state = future.pop();
    draw();
  }
};
find("save").onclick = () => {
  const a = document.createElement("a");
  a.href = canvas.toDataURL();
  a.download = "island-" + state.seed + ".png";
  a.click();
};
draw();
