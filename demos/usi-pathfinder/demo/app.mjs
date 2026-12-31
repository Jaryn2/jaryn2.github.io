import { nodes, edges } from "./map.mjs";
const distance = (a, b) =>
  Math.hypot(nodes[a][0] - nodes[b][0], nodes[a][1] - nodes[b][1]);
const scale = Math.min(...edges.map(([a, b, w]) => w / distance(a, b)));
export function solve(start, end, closed, algo) {
  const queue = [[start, 0, [start]]],
    visited = [],
    priority = ([n, c, path]) =>
      algo === "BFS"
        ? path.length
        : c + (algo === "A*" ? scale * distance(n, end) : 0);
  while (queue.length) {
    queue.sort((a, b) => priority(a) - priority(b));
    const [n, c, path] = queue.shift();
    if (visited.includes(n)) continue;
    visited.push(n);
    if (n === end) return { visited, c, path };
    edges.forEach(([a, b, w], i) => {
      if (i !== closed && (a === n || b === n)) {
        let t = n === a ? b : a;
        queue.push([t, c + w, [...path, t]]);
      }
    });
  }
  return { visited, path: [], c: null };
}
if (typeof document !== "undefined") {
  const $ = (s) => document.querySelector(s),
    val = (s) => $("#" + s).value;
  for (const n in nodes)
    for (const id of ["start", "end"]) $("#" + id).add(new Option(n, n));
  $("#end").value = "REC";
  $("#closed").add(new Option("None", "-1"));
  edges.forEach(([a, b], i) => $("#closed").add(new Option(a + " – " + b, i)));
  let step = Infinity;
  function draw() {
    const closed = +val("closed"),
      algo = val("algo"),
      run = (t) => solve(val("start"), val("end"), closed, t);
    const { visited, path, c } = run(algo),
      done = step >= visited.length,
      seen = visited.slice(0, step);
    const pos = (n) => [nodes[n][0] * 90, 390 - nodes[n][1] * 78];
    $("svg").innerHTML =
      edges
        .map(([a, b, w], i) => {
          const [x, y] = pos(a),
            [u, v] = pos(b),
            active =
              done &&
              path.includes(a) &&
              path.includes(b) &&
              Math.abs(path.indexOf(a) - path.indexOf(b)) === 1;
          return `<path d="M${x} ${y}L${u} ${v}" stroke="${i === closed ? "#b93a26" : active ? "#057963" : "#a3bac0"}" stroke-width="${active ? 9 : 4}" stroke-dasharray="${i === closed ? "10 7" : "none"}"/><text x="${(x + u) / 2}" y="${(y + v) / 2 + 6}" text-anchor="middle" font-size="20" stroke="white" stroke-width="7" paint-order="stroke">${i === closed ? "×" : w}</text>`;
        })
        .join("") +
      Object.keys(nodes)
        .map(
          (n) =>
            `<g transform="translate(${pos(n)})"><rect x="-33" y="-19" width="66" height="38" rx="10" fill="${seen.includes(n) ? "#135962" : "#eff5f1"}" stroke="#135962"/><text y="6" font-size="19" fill="${seen.includes(n) ? "white" : "#135962"}" text-anchor="middle">${n}</text></g>`,
        )
        .join("");
    $("#answer").textContent = done
      ? c === null
        ? "Unreachable"
        : c + " minutes"
      : "Searching…";
    $("#route").textContent = done
      ? path.join(" → ")
      : "Follow the dark stops.";
    $("#step").disabled = $("#finish").disabled = done;
    $("#log").textContent = "Visited " + seen.length + " · " + seen.join(" → ");
    $("tbody").innerHTML = ["Dijkstra", "A*", "BFS"]
      .map((t) => {
        const r = run(t);
        return `<tr aria-current="${t === algo}"><td>${t}</td><td>${r.c ?? "–"}</td><td>${r.visited.length}</td></tr>`;
      })
      .join("");
    $("#why").textContent = {
      "A*": "A* adds a lower bound for the remaining minutes, based on the fastest edge per map unit.",
      Dijkstra:
        "Dijkstra expands the cheapest known stop first. The first arrival at your destination is optimal.",
      BFS: "Breadth-first search minimizes the number of paths taken. A trip with fewer stops can take longer.",
    }[algo];
  }
  $("#step").onclick = () => {
    step++;
    draw();
  };
  $("#reset").onclick = () => {
    step = 0;
    draw();
  };
  $("#finish").onclick = () => {
    step = Infinity;
    draw();
  };
  document.onchange = $("#finish").onclick;
  draw();
}
