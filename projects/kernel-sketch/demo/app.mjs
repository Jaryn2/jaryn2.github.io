import { cpu, pages, allocate, waits, files } from "./model.mjs";
const $ = (s) => document.querySelector(s);
const labs = [
  [
    "CPU",
    "Schedule threads",
    "Enter CPU bursts for up to eight threads. All arrive at tick zero. Round robin uses a two-tick slice.",
    "7 2 4 1",
    ["FCFS", "Shortest", "Round robin"],
    cpu,
    "Average wait in ticks. Each box is one CPU tick.",
  ],
  [
    "Paging",
    "Replace pages",
    "Enter page references. Three physical frames start empty. FIFO remembers arrival order. LRU remembers the last access.",
    "1 2 3 1 4 1 2 5",
    ["FIFO", "LRU"],
    pages,
    "Page faults. Each box shows the page occupying a frame.",
  ],
  [
    "Heap",
    "Allocate memory",
    "Positive numbers request adjacent blocks. A negative number releases the allocation made at that step number.",
    "8 3 5 4 -1 -3 5 7",
    ["First fit", "Best fit"],
    allocate,
    "Failed allocations across 24 blocks. Dots mark free space.",
  ],
  [
    "Deadlock",
    "Trace a wait graph",
    "Enter the thread each successive thread waits for. Zero means no dependency. Each resource has one owner. Try replacing 1 with 0.",
    "2 3 1",
    ["Wait graph"],
    waits,
    "A cycle scores 1. A clear graph scores 0.",
  ],
  [
    "Files",
    "Place file blocks",
    "Enter file sizes in blocks. Reserved blocks are marked ×. A linked file can span gaps.",
    "3 6 4 1",
    ["Contiguous", "Linked"],
    files,
    "Failed writes on the same 24-block disk.",
  ],
];
const saved = new Map();
let lab,
  step = 0;
for (let l of labs) {
  let b = document.createElement("button");
  b.textContent = l[0];
  b.onclick = () => select(l);
  $("nav").append(b);
}
function select(l) {
  if (lab) saved.set(lab, [$("#seq").value, $("select").value, step]);
  lab = l;
  step = 0;
  document
    .querySelectorAll("nav button")
    .forEach((b) =>
      b.setAttribute("aria-pressed", String(b.textContent === l[0])),
    );
  $("h1").textContent = l[1];
  $("#help").textContent = l[2];
  $("#hint").textContent = l[6];
  $("#params").innerHTML =
    '<label>Sequence<input id="seq" maxlength="80" value="' +
    l[3] +
    '"></label><label>Policy<select>' +
    l[4].map((x) => "<option>" + x + "</option>").join("") +
    "</select></label>";
  if (saved.has(l)) {
    const [seq, mode, pos] = saved.get(l);
    $("#seq").value = seq;
    $("select").value = mode;
    step = pos;
  }
  $("#params").oninput = () => {
    step = 0;
    render();
  };
  render();
}
function render() {
  const raw = $("#seq").value.trim();
  let a = raw.split(/[ ,]+/).map(Number),
    kind = lab[0];
  let valid =
    /^-?\d+(?:(?: +| *, *)-?\d+)*$/.test(raw) &&
    a.length <= (kind === "CPU" ? 8 : 20) &&
    a.every(
      (n) =>
        Number.isInteger(n) &&
        n >= (kind === "Heap" ? -20 : kind === "Deadlock" ? 0 : 1) &&
        n <= (kind === "Deadlock" ? a.length : 20) &&
        (n !== 0 || kind === "Deadlock"),
    );
  $("#tape").replaceChildren();
  $("#stats").replaceChildren();
  $("#detail").textContent = "";
  $("#position").textContent = "";
  for (const id of ["step", "all", "back"]) $("#" + id).disabled = !valid;
  $("#seek").disabled = !valid;
  $("#seq").setAttribute("aria-invalid", String(!valid));
  $("#seq").setAttribute("aria-describedby", "help note");
  $("#current").textContent = $("select").value;
  if (!valid) {
    $("#note").textContent =
      kind === "Deadlock"
        ? "Use 0 or a thread number in this sequence."
        : kind === "Heap"
          ? "Use 1 to 20 blocks or a negative request number. Enter up to 20 values."
          : "Enter up to " +
            (kind === "CPU" ? 8 : 20) +
            " whole numbers between 1 and 20.";
    return;
  }
  let data = lab[4].map((mode) => lab[5](a, mode)),
    events = data[$("select").selectedIndex].events;
  step = Math.max(0, Math.min(step, events.length - 1));
  const event = events[step];
  $("#seek").max = events.length;
  $("#seek").value = step + 1;
  $("#position").textContent = "Step " + (step + 1) + " of " + events.length;
  $("#step").disabled = $("#all").disabled = step === events.length - 1;
  $("#back").disabled = !step;
  for (let [idx, x] of event.tape.entries()) {
    let b = document.createElement("b");
    b.textContent = x;
    b.dataset.key = x;
    b.classList.toggle("current", idx === event.current);
    $("#tape").append(b);
  }
  $("#note").textContent = event.note;
  $("#detail").textContent = event.detail;
  let max = Math.max(1, ...data.map((item) => item.score));
  $("#stats").innerHTML = data
    .map(
      ({ score }, i) =>
        `<div aria-current="${i === $("select").selectedIndex}"><div class="row between"><strong>${lab[4][i]}</strong><b>${Number(score.toFixed(2))}</b></div><i><span style="width:${(score * 100) / max}%"></span></i></div>`,
    )
    .join("");
}
for (let [id, n] of [
  ["back", -1],
  ["step", 1],
  ["all", 1000],
  ["reset", -1000],
])
  $("#" + id).onclick = () => {
    step += n;
    render();
  };
select(labs[0]);

$("#seek").oninput = (e) => {
  step = Number(e.target.value) - 1;
  render();
};
$("#sample").onclick = () => {
  $("#seq").value = lab[3];
  $("select").selectedIndex = 0;
  step = 0;
  render();
};
