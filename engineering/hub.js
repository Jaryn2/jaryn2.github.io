const $ = (q) => document.querySelector(q),
  categories = ["All", "Backend", "Full stack", "Systems", "Algorithms"];
let filter = "All",
  selected =
    projects.find((p) => p.slug === location.hash.slice(1)) || projects[0];
function filters() {
  $("#filters").innerHTML = categories
    .map((c) => `<button aria-pressed="${filter === c}">${c}</button>`)
    .join("");
  for (const b of $("#filters").children)
    b.onclick = () => {
      filter = b.textContent;
      selected = projects.find(visible);
      filters();
      render(true);
      Array.from($("#filters").children)
        .find((x) => x.textContent === filter)
        .focus({ preventScroll: true });
    };
}
function visible(p) {
  return filter === "All" || p.cat === filter;
}
const link = (p) => "/projects/" + p.slug + "/";
function render(update = false) {
  const p = selected,
    b = p.bench,
    desktop = p.slug === "tilekin-desktop",
    movie = desktop || p.slug === "stockroom";
  if (update) history.replaceState(null, "", "#" + p.slug);
  $("#list").innerHTML = projects
    .filter(visible)
    .map(
      (i) =>
        `<button aria-pressed="${i === p}" data-id="${i.slug}"><img src="/drift/assets/images/${i.slug}.${i.slug === "usi-pathfinder" ? "svg" : "png"}" width="64" height="48" alt=""><span>${i.name}<em>${i.stat}</em></span></button>`,
    )
    .join("");
  for (const button of $("#list").children)
    button.onclick = () => {
      selected = projects.find((i) => i.slug === button.dataset.id);
      render(true);
      const chosen = $("#list [aria-pressed=true]");
      chosen.focus({ preventScroll: true });
      if (innerWidth <= 800)
        chosen.scrollIntoView({ block: "nearest", inline: "center" });
    };
  const values = b.values ?? [
    [desktop ? "CPU" : "Before", b.before],
    [desktop ? "GPU" : "After", b.after],
  ];
  const bar = (label, n) =>
    `<div class="meter">${label}<div><i style="width:${(100 * parseFloat(n)) / Math.max(...values.map(([, v]) => parseFloat(v)))}%"></i></div><b>${n}</b></div>`;
  $("#study").innerHTML =
    `<small>${p.cat} / ${p.stack}</small><h2 aria-live="polite">${p.name}</h2><p class="summary">${p.summary}</p><p>${p.problem}</p>
 <nav>${p.demo ? `<a class="go" href="${link(p)}demo/">Try demo →</a>` : ""}<a href="${link(p)}">Case study</a>${p.repo ? `<a href="${p.repo}">Code ↗</a>` : ""}${p.slug === "fiberscout" ? '<a href="/projects/fiberscout/demo/route/">Plan a survey</a>' : ""}</nav>
 <h3>How it works</h3><nav class="flow" aria-label="Explore architecture">${p.steps.map((s, i) => `<button>${i + 1} · ${s}</button>`).join('<span aria-hidden="true">→</span>')}</nav><p id="explain" aria-live="polite"></p>
 <h3>${b.task}</h3>${values.length ? values.map(([label, n]) => bar(label, n)).join("") : "<p>200 jobs · 3 workers · 200 verified results</p>"}
 <details><summary>How I tested it</summary><p>${b.explanation}</p><p>${b.method} <a href="${b.notes}">Test notes ↗</a></p></details>
 ${movie ? `<h3>12-second walkthrough</h3><video controls preload="none" playsinline poster="${p.slug}.jpg" aria-label="${p.name} browser demo"><source src="${p.slug}.mp4" type="video/mp4"><track default kind="captions" srclang="en" label="English" src="${p.slug}.vtt"></video>` : ""}`;
  const steps = Array.from(document.querySelectorAll(".flow button"));
  steps.forEach(
    (e, i) =>
      (e.onclick = () => {
        steps.forEach((b) => b.setAttribute("aria-pressed", String(b === e)));
        $("#explain").textContent = p.detail[i];
      }),
  );
  steps[0].click();
}
filters();
render();
$("tbody").innerHTML = projects
  .map(
    (p) =>
      `<tr><td><a href="${link(p)}">${p.name}</a></td><td>${p.cat}</td><td>${p.stack}</td><td>${p.stat}</td></tr>`,
  )
  .join("");
const lines = [
  "candidate = distance + weight",
  "if candidate < best.get(neighbor, math.inf):",
  "    best[neighbor] = candidate",
  "    parents[neighbor] = node",
  "    heapq.heappush(frontier, (candidate, neighbor))",
];
const why = [
  "Add the times. The candidate trip takes 7 minutes.",
  "Compare 7 with 9. Only a strict improvement can replace the old route.",
  "Save 7 as the new best time.",
  "Remember the previous stop so the route can be reconstructed.",
  "Push the improved route onto the priority queue. The cheapest known trip comes out first.",
];
let i = 0;
function trace() {
  const code = $("code");
  code.replaceChildren(
    ...lines.map((l, j) => {
      let el = document.createElement("span");
      el.textContent = l;
      el.classList.toggle("hot", i === j);
      return el;
    }),
  );
  $("output").textContent = i + 1 + " / 5 · " + why[i];
  $("#prev").disabled = !i;
  $("#next").textContent = i === 4 ? "Replay" : "Next line →";
}
$("#next").onclick = () => {
  i = (i + 1) % 5;
  trace();
};
$("#prev").onclick = () => {
  if (i) i--;
  trace();
};
trace();
