import { openDatabase } from "./engine.mjs";
const $ = (s) => document.querySelector(s);
let run, bytes, state;
const announce = (text, error = false) => {
  $("#message").textContent = text;
  $("#message").classList.toggle("error", error);
};
function show(data) {
  state = data;
  const ordered = [];
  function visit(id) {
    const page = data.pages[id - 1];
    ordered.push([id - 1, page]);
    if (page.Branch) page.Branch.kids.forEach(visit);
  }
  visit(data.root);
  const leaves = ordered.filter(([, p]) => p.Leaf).map(([, p]) => p.Leaf.rows);
  const keys = leaves
    .flat()
    .map(([k]) => k)
    .sort((a, b) => a - b);
  $("#phase").textContent = data.transaction ? "Transaction open" : "Committed";
  $("#overview").textContent =
    keys.length +
    " items · " +
    leaves.length +
    (leaves.length === 1 ? " leaf" : " leaves");
  const map = $("#map");
  map.replaceChildren();
  for (const [i, p] of ordered) {
    const id = i + 1,
      node = document.createElement("div"),
      title = document.createElement("span");
    const root = id === data.root;
    node.classList.toggle("dirty", data.dirty.includes(id));
    node.classList.toggle("branch", !!p.Branch);
    const rows = p.Leaf?.rows;
    title.textContent =
      (root ? "Root " : "") +
      (p.Branch ? "branch " : "leaf ") +
      id +
      (data.dirty.includes(id) ? " · staged" : "");
    node.append(
      title,
      p.Branch
        ? "To pages " +
            p.Branch.kids.join(" / ") +
            " · split at " +
            p.Branch.keys.join(", ")
        : rows.length
          ? rows[0][0] + " – " + rows.at(-1)[0] + " · " + rows.length + "/24"
          : "Empty",
    );
    if (root) map.prepend(node);
    else map.append(node);
  }
  $("#cells").replaceChildren(
    ...Array.from({ length: Math.min(48, leaves.length * 24) }, (_, i) => {
      const c = document.createElement("span"),
        k = leaves[Math.floor(i / 24)][i % 24]?.[0];
      c.textContent = k ?? "·";
      c.classList.toggle("free", k == null);
      return c;
    }),
  );

  $("#cells").style.display = leaves.length > 2 ? "none" : "grid";
  $("#guide").textContent = data.transaction
    ? "Amber pages have uncommitted changes. Roll back to discard them, or type COMMIT to keep them in this tab."
    : leaves.length === 1
      ? "Each leaf can hold 24 items. The next insert into a full leaf creates a second leaf and a new root."
      : "A branch sends each lookup to the right child for its key. Each leaf holds up to 24 items.";
  $("#next").textContent = data.transaction
    ? "Roll back changes"
    : "Insert item " + newKey();
}
function newKey() {
  const keys = new Set(
    state.pages.flatMap((p) => p.Leaf?.rows.map(([k]) => k) ?? []),
  );
  let n = 25;
  while (keys.has(n)) n++;
  return n;
}
function command(raw) {
  const line = raw.trim();
  const put = /^PUT\s+(\+?\d+)\s/.exec(line);
  if (
    put &&
    state.pages.reduce((n, p) => n + (p.Leaf?.rows.length ?? 0), 0) >= 96 &&
    !state.pages.some((p) => p.Leaf?.rows.some(([id]) => id === +put[1]))
  ) {
    announce(
      "This browser example holds up to 96 items. Delete an item or reset the example.",
      true,
    );
    return false;
  }
  const data = run(line);
  $("#response").textContent = "";
  if (data.error) {
    announce(
      "Check the command, value length and transaction state. Open the reference below for examples.",
      true,
    );
    return false;
  }
  show(data);
  const rows = data.result.startsWith("[") ? JSON.parse(data.result) : null;
  announce(
    line +
      " · " +
      (rows ? rows.length + (rows.length === 1 ? " row" : " rows") : "OK"),
  );
  $("#response").textContent = rows
    ? rows.map(([k, v]) => k + "   " + v).join("\n")
    : data.result === "OK"
      ? ""
      : data.result;
  return true;
}
async function reset() {
  try {
    document.querySelectorAll("button").forEach((b) => (b.disabled = true));
    bytes ??= await (await fetch("./pagesprout.wasm")).arrayBuffer();
    run = await openDatabase(bytes);
    run("BEGIN");
    for (let i = 1; i <= 24; i++) run("PUT " + i + " Item " + i);
    show(run("COMMIT"));
    $("#response").textContent = "";
    announce("24 sample items ready.");
    document.querySelectorAll("button").forEach((b) => (b.disabled = false));
  } catch {
    bytes = null;
    $("#overview").textContent = "Could not open the database.";
    announce(
      "Serve the demo over HTTP with the WebAssembly file present, then reset.",
      true,
    );
    $("#reset").disabled = false;
  }
}
$("form").onsubmit = (e) => {
  e.preventDefault();
  if (run) command($("#command").value);
};
$("#quick").onclick = (e) => {
  if (e.target.matches("button")) {
    $("#command").value = e.target.textContent;
    command(e.target.textContent);
  }
};
$("#reset").onclick = reset;
$("#next").onclick = () => {
  if (state.transaction) command("ROLLBACK");
  else {
    const n = newKey();
    command("BEGIN");
    command("PUT " + n + " Item " + n);
  }
};
reset();
