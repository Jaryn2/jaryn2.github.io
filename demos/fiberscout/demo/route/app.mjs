import { points } from "./points.mjs";
const rad = Math.PI / 180;
export function km([, x, y], [, u, v]) {
  const sin = (d) => Math.sin((d * rad) / 2) ** 2;
  return (
    12742 *
    Math.asin(
      Math.min(
        1,
        Math.sqrt(
          sin(y - v) + Math.cos(y * rad) * Math.cos(v * rad) * sin(x - u),
        ),
      ),
    )
  );
}
export const length = (a) => a.slice(1).reduce((s, p, i) => s + km(a[i], p), 0);
export function route(stops) {
  let rest = stops.slice(1),
    best = [stops[0]];
  while (rest.length) {
    let d = (p) => km(p, best.at(-1));
    rest.sort((a, b) => d(a) - d(b));
    best.push(rest.shift());
  }
  if (length(best) > length(stops)) best = stops.slice();
  for (let pass = 0; pass < 12; pass++) {
    let changed = false;
    for (let i = 1; i < best.length; i++)
      for (let j = i + 2; j <= best.length; j++) {
        let next = [
          ...best.slice(0, i),
          ...best.slice(i, j).reverse(),
          ...best.slice(j),
        ];
        if (length(next) + 1e-8 < length(best)) {
          best = next;
          changed = true;
        }
      }
    if (!changed) break;
  }
  return best;
}
if (typeof document !== "undefined") {
  const $ = (s) => document.querySelector(s);
  points.forEach(([name], i) => $("#start").add(new Option(name, i)));
  let opt = true;
  function draw() {
    let start = points[+$("#start").value],
      near = points
        .filter((p) => p !== start)
        .sort((a, b) => km(start, a) - km(start, b))
        .slice(0, +$("#count").value - 1);
    let base = [start, ...near.sort((a, b) => a[0].localeCompare(b[0]))],
      a = opt ? route(base) : base;
    let x = a.map((p) => p[1] * Math.cos(start[2] * rad)),
      y = a.map((p) => -p[2]);
    let span = (q) => Math.max(...q) - Math.min(...q),
      scale = Math.min(550 / span(x), 380 / span(y));
    let xy = a.map((_, i) => [
      310 + (x[i] - Math.min(...x) - span(x) / 2) * scale,
      225 + (y[i] - Math.min(...y) - span(y) / 2) * scale,
    ]);
    $("svg").innerHTML =
      '<polyline points="' +
      xy.join(" ") +
      '" stroke="#147569" stroke-width="4" fill="none"/>' +
      xy
        .map(
          (p, i) =>
            `<g transform="translate(${p})"><circle r="16" fill="${i ? "#094e58" : "#ac4520"}" stroke="white" stroke-width="2"/><text font-size="16" text-anchor="middle" y="5" fill="white">${i + 1}</text></g>`,
        )
        .join("");
    $("#caption").textContent =
      a.length +
      " stops · " +
      (opt ? "Nearest neighbor + 2-opt" : "Tract name order");
    $("output").textContent = length(a).toFixed(1) + " km";
    $("#base").textContent =
      "Tract name order covers " +
      length(base).toFixed(1) +
      " km. " +
      (length(base) - length(a)).toFixed(1) +
      " km saved.";
    $("ol").innerHTML = a
      .map(
        (p, i) =>
          "<li>" +
          p[0] +
          " · " +
          (i ? km(a[i - 1], p).toFixed(1) + " km" : "Start") +
          "</li>",
      )
      .join("");
  }
  $("#opt").onclick = () => {
    $("#opt").setAttribute("aria-pressed", String((opt = !opt)));
    draw();
  };
  document.oninput = draw;
  draw();
}
