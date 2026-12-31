import { solve } from "./engine.mjs";
const $ = (id) => document.getElementById(id);
let index,
  record,
  choice,
  removed = -1,
  request = 0;
const fmt = (x) => x.toFixed(4);
const hash = async (bytes) =>
  Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    (b) => b.toString(16).padStart(2, "0"),
  ).join("");
async function read(url, expected) {
  const response = await fetch(url, { cache: "no-cache" });
  if (!response.ok) throw Error(`Evidence request returned ${response.status}`);
  const bytes = await response.arrayBuffer();
  if ((await hash(bytes)) !== expected)
    throw Error("Evidence hash does not match the saved index");
  return JSON.parse(new TextDecoder().decode(bytes));
}
function selected() {
  return choice === null ? record.base : record.options[choice];
}
function points() {
  return record.points.concat(
    choice === null ? [] : [index.candidates[choice]],
  );
}
function setReady(ready) {
  $("workspace").hidden = !ready;
  $("export").disabled = !ready;
  for (const id of ["nominal", "robust", "fixed", "none", "outage", "worst"])
    $(id).disabled = !ready;
}
function pick(value) {
  if (!record || $("workspace").hidden) return;
  choice = value;
  removed = -1;
  const p = points();
  $("outage").replaceChildren(
    ...[
      new Option("All sensors working", "-1"),
      ...p.map(
        (_, i) =>
          new Option(
            i === record.n ? "Added sensor offline" : `Sensor ${i + 1} offline`,
            String(i),
          ),
      ),
    ],
  );
  render();
}
function render() {
  if (!record || $("workspace").hidden) return;
  const focusedCandidate = document.activeElement?.dataset.candidate;
  const full = points(),
    active = full.filter((_, i) => i !== removed),
    result = solve(active),
    saved = removed < 0 ? selected().nominal : selected().outages[removed];
  if (Math.abs(saved - result.radius) > 1e-12) {
    setReady(false);
    $("retry").hidden = false;
    $("status").textContent =
      "The browser calculation differs from the recorded evidence. Export is disabled.";
    return;
  }
  $("radius").textContent = fmt(saved);
  $("radius-note").textContent =
    removed < 0
      ? "All sensors working."
      : "One sensor offline; the route is recalculated.";
  $("map-caption").textContent = `Layout ${record.id} · ${record.n} sensors`;
  const ns = "http://www.w3.org/2000/svg";
  function el(tag, attrs) {
    const e = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    return e;
  }
  const svg = $("map");
  svg.replaceChildren(
    el("rect", { x: 0, y: 0, width: 1, height: 1, class: "field" }),
  );
  const defs = el("defs", {}),
    clip = el("clipPath", { id: "field-clip" });
  clip.append(el("rect", { x: 0, y: 0, width: 1, height: 1 }));
  defs.append(clip);
  svg.append(defs);
  full.forEach((p, i) => {
    if (i !== removed)
      svg.append(
        el("circle", {
          cx: p[0],
          cy: p[1],
          r: saved,
          class: "disk",
          "clip-path": "url(#field-clip)",
        }),
      );
  });
  const path = result.path.map((i, k) =>
    i === active.length
      ? [0, active[result.path[k + 1]][1]]
      : i === active.length + 1
        ? [1, active[result.path[k - 1]][1]]
        : active[i],
  );
  svg.append(
    el("polyline", {
      points: path.map((p) => p.join(",")).join(" "),
      class: "path",
    }),
  );
  const scale =
    Math.min(
      svg.getBoundingClientRect().width,
      svg.getBoundingClientRect().height,
    ) / 1.16;
  const font = 14 / Math.max(scale, 1),
    placed = [];
  function labelPosition(p, label) {
    const width = label.length * font * 0.68,
      height = font * 1.15;
    let best;
    for (const radius of [0.04, 0.08, 0.12, 0.18, 0.24, 0.3]) {
      for (let angle = 0; angle < 12; angle++) {
        const theta = (angle * Math.PI) / 6;
        const x = Math.max(
          -0.06,
          Math.min(1.06 - width, p[0] + radius * Math.cos(theta)),
        );
        const y = Math.max(
          -0.06 + height,
          Math.min(1.06, p[1] + radius * Math.sin(theta)),
        );
        const rect = { x, y: y - height, width, height };
        const overlap = placed.reduce(
          (sum, b) =>
            sum +
            Math.max(0, Math.min(x + width, b.x + b.width) - Math.max(x, b.x)) *
              Math.max(
                0,
                Math.min(y, b.y + b.height) - Math.max(y - height, b.y),
              ),
          0,
        );
        const covers = full.filter(
          (q) =>
            q[0] >= x - 0.01 &&
            q[0] <= x + width + 0.01 &&
            q[1] >= y - height - 0.01 &&
            q[1] <= y + 0.01,
        ).length;
        const score = overlap * 10000 + covers * 10 + radius;
        if (!best || score < best.score) best = { x, y, rect, score };
      }
    }
    placed.push(best.rect);
    return best;
  }
  full.forEach((p, i) => {
    if (i === removed) {
      svg.append(
        el("path", {
          d: `M ${p[0] - 0.015} ${p[1] - 0.015} l .03 .03 M ${p[0] - 0.015} ${p[1] + 0.015} l .03 -.03`,
          class: "failed",
        }),
      );
    } else
      svg.append(
        el("circle", {
          cx: p[0],
          cy: p[1],
          r: 0.012,
          class: i === record.n ? "sensor addition" : "sensor",
        }),
      );
    const label = i === record.n ? "New" : String(i + 1),
      position = labelPosition(p, label);
    svg.append(
      el("line", {
        x1: p[0],
        y1: p[1],
        x2: position.x,
        y2: position.y - font * 0.3,
        class: "label-guide",
      }),
    );
    const text = el("text", {
      x: position.x,
      y: position.y,
      "font-size": font,
      "data-sensor": i,
    });
    text.textContent = label;
    svg.append(text);
  });
  const ids = full.map((_, i) => i).filter((i) => i !== removed);
  $("route-text").textContent =
    "Route: left boundary → " +
    result.path
      .filter((i) => i < active.length)
      .map((i) =>
        ids[i] === record.n ? "added sensor" : `sensor ${ids[i] + 1}`,
      )
      .join(" → ") +
    " → right boundary.";
  const comparisons = [
    ["Normal-operation choice", record.options[record.nominal_choice]],
    ["Worst-outage choice", record.options[record.robust_choice]],
    ["Current plan", selected()],
  ];
  $("comparison").replaceChildren(
    ...comparisons.map(([name, e]) => {
      const p = document.createElement("p"),
        a = document.createElement("span"),
        b = document.createElement("strong");
      a.textContent = name;
      b.textContent = fmt(Math.max(...e.outages));
      p.append(a, b);
      return p;
    }),
  );
  for (const [id, value] of [
    ["nominal", record.nominal_choice],
    ["robust", record.robust_choice],
    ["fixed", 0],
    ["none", null],
  ])
    $(id).setAttribute("aria-pressed", String(choice === value));
  $("candidates").replaceChildren(
    ...index.candidates.map((p, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.candidate = String(i);
      b.setAttribute(
        "aria-label",
        `Candidate ${i + 1}, position ${p.join(", ")}, worst-outage radius ${fmt(record.options[i].worst)}`,
      );
      b.setAttribute("aria-pressed", String(choice === i));
      const span = document.createElement("span"),
        small = document.createElement("small");
      span.textContent = fmt(record.options[i].worst);
      small.textContent = `(${p.join(", ")})`;
      b.append(span, small);
      b.onclick = () => pick(i);
      return b;
    }),
  );
  if (focusedCandidate)
    $("candidates")
      .querySelector(`[data-candidate="${focusedCandidate}"]`)
      ?.focus({ preventScroll: true });
  $("map").setAttribute(
    "aria-label",
    `Layout ${record.id}. ${removed < 0 ? "All sensors working." : `Sensor ${removed === record.n ? "added" : removed + 1} offline.`} ${$("route-text").textContent}`,
  );
  $("sensor-rows").replaceChildren(
    ...full.map((p, i) => {
      const tr = document.createElement("tr");
      const name = document.createElement("th");
      name.scope = "row";
      name.textContent = i === record.n ? "Added" : `Sensor ${i + 1}`;
      tr.append(name);
      for (const value of [
        p[0].toFixed(4),
        p[1].toFixed(4),
        i === removed ? "Offline" : "Working",
      ]) {
        const td = document.createElement("td");
        td.textContent = value;
        tr.append(td);
      }
      return tr;
    }),
  );
  $("status").textContent =
    `Layout ${record.id} of 48 · ${record.family} · recorded evidence verified.`;
}
async function load() {
  const serial = ++request;
  setReady(false);
  record = undefined;
  if ($("retry").getAttribute("aria-disabled") !== "true")
    $("retry").hidden = true;
  $("status").textContent = "Checking recorded evidence…";
  try {
    const entry = index.cases[Number($("layout").value)];
    const next = await read(entry.file, entry.sha256);
    if (serial !== request) return;
    if (!validRecord(next, entry)) throw Error("Incomplete layout evidence");
    record = next;
    setReady(true);
    pick(record.robust_choice);
  } catch (error) {
    if (serial !== request) return;
    $("status").textContent =
      `Cannot load this layout: ${error.message}. No plan is available.`;
    $("retry").hidden = false;
  }
}
$("layout").onchange = load;
$("retry").onclick = async () => {
  const retry = $("retry");
  if (retry.getAttribute("aria-disabled") === "true") return;
  retry.setAttribute("aria-disabled", "true");
  try {
    if (index) await load();
    else await start();
    if (record) {
      if (document.activeElement === retry) $("layout").focus({ preventScroll: true });
      retry.hidden = true;
    }
  } finally {
    retry.removeAttribute("aria-disabled");
  }
};
$("nominal").onclick = () => record && pick(record.nominal_choice);
$("robust").onclick = () => record && pick(record.robust_choice);
$("fixed").onclick = () => pick(0);
$("none").onclick = () => pick(null);
$("outage").onchange = () => {
  if (!record || $("workspace").hidden) return;
  removed = Number($("outage").value);
  render();
};
$("worst").onclick = () => {
  if (!record || $("workspace").hidden) return;
  removed = selected().outages.indexOf(Math.max(...selected().outages));
  $("outage").value = String(removed);
  render();
};
$("theme").onclick = () => {
  const dark = document.body.classList.toggle("dark");
  $("theme").textContent = dark ? "Light view" : "Dark view";
};
$("export").onclick = () => {
  if (!record || $("export").disabled || $("workspace").hidden) return;
  const evidence = {
    study: "Coverage Reserve",
    model: "Authored unit-square Euclidean sensing disks; no field validation",
    layout: record.id,
    seed: record.seed,
    points: record.points,
    addition: choice === null ? null : index.candidates[choice],
    candidate_index: choice,
    removed_sensor: removed,
    recorded: selected(),
    browser: solve(points().filter((_, i) => i !== removed)),
    source: location.href,
  };
  const blob = new Blob([JSON.stringify(evidence, null, 2) + "\n"], {
      type: "application/json",
    }),
    url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = `coverage-reserve-layout-${record.id}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
async function start() {
  try {
    index = await read(
      "index.json",
      "4d61ed151049cc7bfafc25e6d91c66a88ecd1e306b132eebf089dc0b1f9c695b",
    );
    $("layout").replaceChildren(
      ...index.cases.map(
        (c, i) =>
          new Option(`${c.id}. ${c.family} · ${c.n} sensors`, String(i)),
      ),
    );
    $("layout").disabled = false;
    await load();
  } catch (error) {
    $("status").textContent = `Cannot load evidence index: ${error.message}`;
    $("retry").hidden = false;
  }
}
function validRecord(value, meta) {
  const point = (p) =>
    Array.isArray(p) &&
    p.length === 2 &&
    p.every((n) => Number.isFinite(n) && n >= 0 && n <= 1);
  const result = (e, n) =>
    Number.isFinite(e?.nominal) &&
    Array.isArray(e.outages) &&
    e.outages.length === n &&
    e.outages.every((v) => Number.isFinite(v) && v >= 0);
  return (
    value?.id === meta.id &&
    value.n === meta.n &&
    Array.isArray(value.points) &&
    value.points.length === value.n &&
    value.points.every(point) &&
    result(value.base, value.n) &&
    Array.isArray(value.options) &&
    value.options.length === 16 &&
    value.options.every((e) => result(e, value.n + 1)) &&
    [value.nominal_choice, value.robust_choice].every(
      (i) => Number.isInteger(i) && i >= 0 && i < 16,
    )
  );
}
let previousMapWidth = 0;
new ResizeObserver(() => {
  const width = $("map").getBoundingClientRect().width;
  if (
    record &&
    !$("workspace").hidden &&
    width > 0 &&
    Math.abs(width - previousMapWidth) > 1
  ) {
    previousMapWidth = width;
    render();
  }
}).observe($("map"));

start();
