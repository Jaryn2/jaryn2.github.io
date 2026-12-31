const $ = (s) => document.querySelector(s);
const simulated = document.body.hasAttribute("data-simulation");
const states = ["waiting", "running", "done", "failed"];
$("#summary").innerHTML = states
  .map((s) => `<div><small>${s}</small><strong id="${s}">0</strong></div>`)
  .join("");
let key = null,
  body = "",
  sim;
const labels = { square: "Square", sum: "Sum", retry: "Retry sum" };
function draw({ jobs, counts, workers }) {
  const text = simulated
    ? "Step " + sim.tick + " · 2 simulated workers"
    : workers.length
      ? "Connected"
      : "Waiting for a worker";
  if ($("#live").textContent !== text) $("#live").textContent = text;
  $("#workers").textContent = workers.length
    ? "Active workers · " + workers.join(", ")
    : "Start a worker to process jobs.";
  for (const s of states) $("#" + s).textContent = counts[s] ?? 0;
  $("#empty").hidden = jobs.length > 0;
  $("tbody").replaceChildren(
    ...jobs.map((j) => {
      const tr = document.createElement("tr");
      for (const v of [
        "#" + j.id,
        labels[j.kind] + " (" + j.value + ")",
        j.state,
        j.result,
        j.priority,
        j.worker,
        j.attempt,
      ]) {
        const td = tr.insertCell();
        if (v === j.state) {
          const tag = document.createElement("em");
          tag.className = j.state;
          tag.textContent = j.state;
          td.append(tag);
        } else td.textContent = v ?? "–";
      }
      return tr;
    }),
  );
}
async function poll() {
  try {
    const r = await fetch("/state", { cache: "no-store" });
    if (!r.ok) throw Error();
    draw(await r.json());
  } catch {
    $("#live").textContent = "Connection lost. Retrying…";
  }
  setTimeout(poll, 1000);
}
if (simulated) {
  const { Simulation } = await import("./simulation.mjs");
  $("#mode").textContent = "Browser simulation";
  $("#intro").textContent =
    "Advance one second at a time. Jobs with higher priority run first. The retry example fails once, waits a second and tries again. This simulation stays in your tab.";
  $("#controls").innerHTML =
    '<button id="advance" class="primary">Advance 1 second →</button><button id="reset">Reset</button>';
  $("#advance").onclick = () => {
    sim.advance();
    draw(sim.state());
  };
  $("#reset").onclick = () => {
    sim = new Simulation();
    draw(sim.state());
    $("#notice").textContent = "";
    $("form").reset();
  };
  $("#reset").click();
} else {
  $("#mode").textContent = "Live Python coordinator";
  poll();
}
$("form").onsubmit = async (e) => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  d.value = +d.value;
  d.priority = +d.priority;
  if (simulated) {
    const { id } = sim.submit(d);
    draw(sim.state());
    $("#notice").textContent =
      "Queued job #" + id + ". Advance the clock to run it.";
    return;
  }
  if (!key || JSON.stringify(d) !== body) {
    key = crypto.randomUUID();
    body = JSON.stringify(d);
  }
  $("#submit").disabled = true;
  try {
    const r = await fetch("/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...d, request: key }),
    });
    if (!r.ok) throw Error();
    $("#notice").textContent = "Queued job #" + (await r.json()).id;
    key = null;
  } catch {
    $("#notice").textContent =
      "Submission unconfirmed. Submit again to retry with the same ID.";
  } finally {
    $("#submit").disabled = false;
  }
};
