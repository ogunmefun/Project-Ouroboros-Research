import { STEPS, SCENARIOS, MOODS, MOOD_OF, REPAIR, OUTCOMES, NEXT } from "./brain-data.js";
import { Camera, Studio, View, orbit } from "./brain-3d.js";
import { Human } from "./brain-human.js";
import { CLUSTER_AT, HUBS, NetShape, Network } from "./brain-net.js";
import { Soundtrack } from "./brain-sound.js";

const $ = id => document.getElementById(id);
const root = document.documentElement;
root.classList.add("js");
addEventListener("load", () => setTimeout(() => root.classList.add("settled"), 500));

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") node.className = v;
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else if (v !== null && v !== undefined) node.setAttribute(k, v);
  }
  node.append(...children.filter(c => c !== null && c !== undefined));
  return node;
}
const button = (text, onclick, props = {}) => el("button", { type: "button", onclick, ...props }, text);
const press = (nodes, test) => { for (const n of nodes) n.setAttribute("aria-pressed", String(test(n))); };

// The text version of both maps is the single source for region and function descriptions.
const readMap = (listId, key) => Object.fromEntries([...$(listId).children].map(row => [row.dataset[key], {
  title: row.querySelector("dt").textContent, name: row.dataset.name, state: row.dataset.state,
  ...Object.fromEntries([...row.querySelectorAll("dd")].map(d => [d.dataset.k, d.textContent])) }]));
const regions = readMap("regions-text", "region"), hubs = readMap("hubs-text", "hub");

/* Motion: off when the device asks for less, or when paused here. */
const less = matchMedia("(prefers-reduced-motion: reduce)");
let paused = false;
const moving = () => !paused && !less.matches;

/* The four scenes. They share one graphics context, one brain and one network shape. */
const studio = new Studio(), shape = new NetShape(studio), human = new Human(studio), carved = new Human(studio);
const labels = Object.fromEntries(Object.keys(HUBS).map(id => [id, button(hubs[id].title, () => magnify(id, 1), { class: "hub", "data-hub": id })]));
$("hubs").append(...Object.values(labels));
const nets = { hero: new Network(shape, { hero: true }), main: new Network(shape, { cluster: true }), normal: new Network(shape), repair: new Network(shape) };
const cameras = { hero: new Camera({ yaw: 122, pitch: 10 }, 4.4), human: new Camera({}, 4.2), main: new Camera({}, 4.2), pair: new Camera({ yaw: 118, pitch: 14 }, 4.1) };
const view = (id, camera, painters, more) => new View($(id), camera, studio, painters, { ask, ...more });
const simple = net => (ctx, eye, clock) => net.simple(ctx, eye, clock);
const views = [
  view("hero-view", cameras.hero, [carved, nets.hero], { drift: 16, simple: simple(nets.hero) }),
  view("human-view", cameras.human, [human]),
  view("main-net", cameras.main, [nets.main], { simple: simple(nets.main) }),
  view("normal-net", cameras.pair, [nets.normal], { simple: simple(nets.normal) }),
  view("repair-net", cameras.pair, [nets.repair], { simple: simple(nets.repair) }),
];
nets.hero.set({ lit: { uncertainty: "ice", memory: "ice", correction: "ice" }, paths: [["uncertainty", "time", "ice", "done"], ["time", "memory", "ice", "live"], ["memory", "correction", "ice", "live"]] });

let clock = 0, last = 0, frame = 0, slow = 0;
function ask() { if (!frame && !document.hidden) frame = requestAnimationFrame(tick); }
/** Draws only what is on screen and only when something in it has changed. */
function tick(now) {
  frame = 0;
  const live = moving(), gap = last ? now - last : 16, ms = Math.min(60, gap), busy = Object.values(cameras).some(c => !c.settled || c.held);
  if (live && !busy && last && gap < 30) return ask(); // 30 frames a second, unless someone is turning a model.
  if (live) clock += ms;
  let drawn = 0, again = false;
  for (const v of views) if (!v.visible && v.stale && v.after) v.place();
  const seen = views.filter(v => v.visible), turning = new Map(seen.map(v => [v.camera, !v.camera.settled]));
  for (const c of turning.keys()) c.step(ms, live);
  for (const v of seen) {
    const parts = v.painters, still = parts.every(p => p.still);
    for (const p of parts) p.step(ms, live, clock);
    const running = live && (parts.some(p => p.live) || v.drift && !v.camera.touched);
    if (v.stale || running || !still || turning.get(v.camera)) { v.draw(clock); drawn++; }
    if (running || live && (!parts.every(p => p.still) || !v.camera.settled)) again = true;
  }
  if (drawn && again && gap < 500) { // If the device keeps falling behind, draw fewer pixels.
    slow = gap > 45 ? slow + 1 : Math.max(0, slow - .5);
    if (slow > 24 && (studio.quality ?? 1) > .5) { studio.quality = (studio.quality ?? 1) - .25; slow = 0; for (const v of views) { v.resize(); v.stale = true; } }
  }
  last = again ? now : 0;
  if (again) ask();
}
function redraw() { for (const v of views) v.stale = true; ask(); }
document.addEventListener("visibilitychange", () => { last = 0; sound.away(document.hidden); if (!document.hidden) redraw(); });
less.addEventListener("change", () => { syncMotion(); redraw(); });
function syncMotion() { $("motion").hidden = less.matches; root.classList.toggle("still", !moving()); }
$("motion").addEventListener("click", () => { paused = !paused; $("motion").setAttribute("aria-pressed", String(paused)); if (paused) stop(); syncMotion(); redraw(); });

/* Without WebGL the network is drawn more simply and the human brain falls back to two drawings. */
const flat = () => root.classList.toggle("flat-brain", !studio.ready || !human.loaded);
studio.onchange = () => { flat(); redraw(); };
flat();
const outline = shape.load("assets/digital-net.bin.gz").then(redraw, () => {}); // Without its outline, the eight clusters still work.
if (studio.ready) human.load("assets/human-brain.bin.gz").then(() => { flat(); redraw(); return outline; }).then(() => {
  if (!human.loaded) return;
  carved.borrow(human); nets.hero.wipe = carved.wipe = -.06; root.classList.add("solid-hero");
  if (moving() && views[0].visible && !document.hidden) { // First light: the network gathers once. Any touch or key finishes it.
    nets.hero.form = 0;
    for (const type of ["pointerdown", "keydown"]) addEventListener(type, () => { nets.hero.form = 1; redraw(); }, { once: true });
  }
  redraw();
}, flat);

/* Buttons for everything that dragging does. */
function controls(box, camera, name) {
  const act = (text, label, go) => button(text, () => { go(); ask(); }, label ? { "aria-label": `${label}, ${name}` } : {});
  const more = button("Turn, tilt and zoom", () => { more.setAttribute("aria-expanded", String($(box).classList.toggle("open"))); }, { class: "fold", "aria-expanded": "false" }); // Shown on phones only.
  $(box).append(
    el("div", { role: "group", "aria-label": `Choose a side, ${name}` }, ...[["Front", "front"], ["Left", "left"], ["Back", "back"], ["Right", "right"], ["Top", "top"]].map(([t, v]) => button(t, () => { camera.look(v); ask(); }, { "data-look": v }))), more,
    el("div", { role: "group", class: "fine", "aria-label": `Turn and zoom, ${name}` },
      act("←", "Turn left", () => camera.turn(-30, 0)), act("→", "Turn right", () => camera.turn(30, 0)), act("↑", "Tilt up", () => camera.turn(0, -18)), act("↓", "Tilt down", () => camera.turn(0, 18)),
      act("−", "Zoom out", () => camera.scale(.78)), act("+", "Zoom in", () => camera.scale(1.28)), act("Reset", "Reset the view", () => camera.reset())));
}
controls("human-controls", cameras.human, "human brain");
controls("net-controls", cameras.main, "software network");
controls("pair-controls", cameras.pair, "both networks");
orbit($("hero-space"), cameras.hero, ask);
orbit($("human-space"), cameras.human, ask, (x, y) => {
  const v = views[1], hit = v.eye && human.pick(v.eye, Math.round(x * v.density), Math.round(y * v.density));
  if (hit) selectRegion(hit.region === region ? null : hit.region, hit.region ? null : hit.label);
});
orbit($("net-space"), cameras.main, ask, (x, y) => { // Touching a marker works as well as touching its name.
  const v = views[2], near = Object.entries(HUBS).map(([id, at]) => { const p = v.eye.point(...at); return [Math.hypot(p[0] / v.density - x, p[1] / v.density - y), id]; }).sort((a, b) => a[0] - b[0])[0];
  if (near[0] < 24) magnify(near[1], 1);
});
orbit($("normal-space"), cameras.pair, ask);
orbit($("repair-space"), cameras.pair, ask);

/* How much of the human brain to show. */
const modeButtons = document.querySelectorAll("button[data-mode]");
function setMode(mode) {
  if (mode === "open") { cameras.human.look("front"); cameras.human.goal.zoom = .5; } else if (human.state.mode === "open") cameras.human.reset();
  human.set({ mode }); press(modeButtons, b => b.dataset.mode === mode); redraw(); }
modeButtons.forEach(b => b.addEventListener("click", () => setMode(b.dataset.mode)));

views[0].after = () => { $("hero-view").dataset.form = nets.hero.form.toFixed(2); };

/* A header that large text makes tall scrolls away, so it never covers what someone jumps to. */
const bar = document.querySelector(".top");
new ResizeObserver(() => root.classList.toggle("tall-top", bar.offsetHeight > 108)).observe(bar);

/* Names float beside their markers and never cover each other. */
const spots = Object.entries(labels).map(([id, node]) => ({ id, node, at: HUBS[id], line: document.createElementNS("http://www.w3.org/2000/svg", "line") }));
$("leaders").append(...spots.map(s => s.line));
function measure() { for (const s of spots) { s.w = s.node.offsetWidth; s.h = s.node.offsetHeight; } }
/** When pushing names apart isn't enough, as with large text on a phone, each takes the nearest free place, widest first. */
function seat(boxes, W, H) {
  const set = boxes.filter(b => b.fixed);
  for (const b of boxes.filter(b => !b.fixed).sort((a, b) => b.w - a.w)) {
    let best = null, least = Infinity;
    for (let y = b.h / 2; y <= H - b.h / 2; y += 9) for (let x = b.w / 2 + 2; x <= W - b.w / 2 - 2; x += 9) {
      const d = (x - b.x) ** 2 + (y - b.y) ** 2;
      if (d < least && !set.some(a => Math.abs(a.x - x) < (a.w + b.w) / 2 + 2 && Math.abs(a.y - y) < (a.h + b.h) / 2)) { best = [x, y]; least = d; }
    }
    if (best) [b.x, b.y] = best; set.push(b);
  }
}
views[2].after = (eye, k) => {
  const s = nets.main.show; $("main-net").dataset.show = s ? `${s.kind} ${s.t.toFixed(2)} ${s.power.toFixed(2)}` : "";
  if (level === 2) return;
  const W = eye.w * k, H = eye.h * k, shown = spots.filter(s => !s.node.hidden);
  if (!spots[0].w || spots.wide !== W) { spots.wide = W; measure(); }
  const own = eye.point(...CLUSTER_AT), cx = own[0] * k, cy = own[1] * k, boxes = [];
  if (!$("cluster").hidden) boxes.push({ x: cx, y: cy, w: 44, h: 44, fixed: true });
  $("cluster").style.transform = `translate(${cx}px, ${cy}px)`;
  for (const s of shown) { const p = eye.point(...s.at); s.px = p[0] * k; s.py = p[1] * k; s.depth = p[2]; s.out = level === 1 && !nets.main.state.lit[s.id] && (s.px < 0 || s.py < 0 || s.px > W || s.py > H); s.x = s.px; s.y = s.py + 13 + s.h / 2; s.node.classList.toggle("out", s.out); if (!s.out) boxes.push(s); }
  const tall = W > H * 1.5 ? .45 : 1.4; // Where there is little height, names move aside instead of down.
  let moved = true;
  for (let round = 0; round < 80 && moved; round++) {
    moved = false;
    for (let i = 0; i < boxes.length; i++) for (let j = 0; j < i; j++) {
      const a = boxes[i], b = boxes[j], dx = (a.w + b.w) / 2 + 3 - Math.abs(a.x - b.x), dy = (a.h + b.h) / 2 + 1 - Math.abs(a.y - b.y);
      if (dx <= 0 || dy <= 0) continue;
      moved = true;
      const axis = dy < dx * tall ? "y" : "x", push = (axis === "y" ? dy : dx) / (a.fixed || b.fixed ? 1 : 2) * (a[axis] < b[axis] ? -1 : 1);
      if (!a.fixed) a[axis] += push; if (!b.fixed) b[axis] -= push;
    }
    for (const s of shown) { s.x = Math.max(s.w / 2 + 2, Math.min(W - s.w / 2 - 2, s.x)); s.y = Math.max(s.h / 2, Math.min(H - s.h / 2, s.y)); }
  }
  if (moved && boxes.some((a, i) => boxes.some((b, j) => j < i && (a.w + b.w) / 2 - Math.abs(a.x - b.x) > 1 && (a.h + b.h) / 2 - Math.abs(a.y - b.y) > 1))) seat(boxes, W, H);
  for (const s of shown) {
    s.node.style.transform = `translate(${(s.x - s.w / 2).toFixed(1)}px, ${(s.y - s.h / 2).toFixed(1)}px)`; s.node.classList.toggle("far", s.depth < -.12);
    const away = Math.hypot(s.x - s.px, s.y - s.py) > s.h / 2 + 24;
    for (const [a, v] of Object.entries(away ? { x1: s.px, y1: s.py, x2: s.x, y2: s.y + (s.y < s.py ? 8 : -8) } : { x1: 0, y1: 0, x2: 0, y2: 0 })) s.line.setAttribute(a, v.toFixed(1));
  }
};
const resized = new ResizeObserver(() => { spots.wide = 0; redraw(); }); // Names change size with the reader's text.
for (const s of spots) resized.observe(s.node);

/* Numbers on the regions that are lit. */
const pins = Object.fromEntries(Object.keys(regions).map((id, i) => [id, el("span", { "data-pin": id }, String(i + 1))]));
$("pins").append(...Object.values(pins));
views[1].after = (eye, k) => {
  const { on, mode } = human.state, placed = [];
  for (const [id, pin] of Object.entries(pins)) {
    const near = human.middles[id]?.map((c, side) => eye.point(...human.moved(id === "pfc" ? [c[0] * 1.5, c[1] + .12, c[2] - .2] : c, side))).sort((a, b) => b[2] - a[2])[0];
    pin.hidden = !near || !(on.includes(id) || region === id) || !(mode === "inside" || id === "pfc" || mode === "open" && id === "cingulate");
    if (!pin.hidden) placed.push({ pin, x: near[0] * k, y: near[1] * k });
  }
  for (let round = 0; round < 12; round++) for (const a of placed) for (const b of placed) { // Numbers don't cover each other.
    const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
    if (a !== b && d < 31) { const push = (31 - d) / 2, ux = d ? dx / d : 0, uy = d ? dy / d : 1; a.x += ux * push; a.y += uy * push; b.x -= ux * push; b.y -= uy * push; }
  }
  for (const { pin, x, y } of placed) pin.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
};

/* Shows on the main network, one at a time. They change the picture and nothing else on the page. */
const cluster = $("cluster"), dimmed = () => cluster.getAttribute("aria-pressed") === "true";
function perform(kind) {
  nets.main.perform(kind, clock, moving());
  cluster.setAttribute("aria-pressed", String(kind === "dim")); cluster.setAttribute("aria-label", kind === "dim" ? "Restore memory cluster" : "Explore memory cluster");
  $("mood").textContent = MOODS[kind] || ""; redraw();
}
/** With motion off a mood stands still, so the next step puts it away. */
function calm() { if (!moving() && !dimmed()) perform(null); }
cluster.addEventListener("click", () => perform(dimmed() ? null : "dim"));
document.addEventListener("keydown", e => { if (e.key !== "Escape") return; if (root.classList.contains("quiet")) leaveQuiet(); else if (dimmed()) perform(null); });
for (const [type, on] of [["pointerenter", 1], ["pointerleave", 0], ["focus", 1], ["blur", 0]]) cluster.addEventListener(type, () => { nets.main.rose.hover = on; redraw(); });

/* The soundtrack: silent until asked for. */
const sound = new Soundtrack("assets/imperfect-architect-echoes.mp3", ({ state }) => {
  const on = state === "on", wait = state === "loading";
  for (const b of [$("sound"), $("sound-float")]) { b.textContent = on ? "Pause music" : wait ? "Loading music" : "Play music"; b.setAttribute("aria-pressed", String(on)); }
  $("loudness").hidden = !on; $("sound-float").hidden = !on; $("sound-box").classList.toggle("on", on);
  $("sound-note").textContent = state === "unavailable" ? "The music couldn’t play. Everything else still works." : "";
});
for (const id of ["sound", "sound-float"]) $(id).addEventListener("click", () => { if (sound.state === "on" || sound.state === "loading") { sound.pause(); if (id === "sound-float") $("sound").focus({ preventScroll: true }); } else sound.play(); });
$("volume").addEventListener("input", e => sound.loud(e.target.value / 100));
addEventListener("pagehide", () => sound.pause());

/* Guided or research detail. */
const lensButtons = document.querySelectorAll("button[data-lens]");
function setLens(lens) { root.dataset.lens = lens; press(lensButtons, b => b.dataset.lens === lens); }
lensButtons.forEach(b => b.addEventListener("click", () => {
  const anchor = [...document.querySelectorAll("main section[id]")].findLast(s => s.getBoundingClientRect().top <= 90) , before = anchor?.getBoundingClientRect().top;
  setLens(b.dataset.lens);
  if (anchor) scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: "instant" }); // Stay in the same section.
}));

/* The observatory. */
let scene = SCENARIOS[0], world = null, step = 0, answer = null, region = null, elsewhere = null, level = 0, hub = null, timer = 0;

const pick = $("picker");
pick.append(...SCENARIOS.map(s => el("button", { type: "button", "data-scenario": s.id, onclick: () => choose(s) }, el("q", {}, s.says), el("span", {}, s.label))),
  el("button", { type: "button", "data-scenario": "all", class: "all", onclick: () => choose(null) }, el("strong", {}, "All six at once"), el("span", {}, "See how much they share")));
$("region-buttons").append(...Object.entries(regions).map(([id, r], i) => el("button", { type: "button", "data-region": id, onclick: () => selectRegion(region === id ? null : id) }, el("b", {}, String(i + 1)), r.title)));
document.querySelectorAll(".anatomy [data-region]").forEach(n => n.addEventListener("click", () => selectRegion(n.dataset.region)));
$("stations").append(...STEPS.map((name, i) => el("li", {}, button(name, () => { stop(); go(i); }, { "data-step": i }))));

function home() { if (level) cameras.main.aim(null, 1); hub = null; level = 0; }
/** Selects a region, or nothing. One that is hidden from outside is shown by looking inside. */
function selectRegion(id, label = null) {
  region = id; elsewhere = id ? null : label;
  if (id && id !== "pfc" && human.state.mode === "whole") setMode("inside");
  render();
}
/** Starts a sentence from the beginning, or all six. The hope sentence can also follow one of two remarks. */
function choose(s, after = null) {
  stop(); world = after; scene = after ? { ...s, ...s.worlds[after] } : s; step = 0; answer = null; region = null; elsewhere = null; home(); render();
  perform(after === "worried" ? "confusion" : MOOD_OF[s?.id] || null);
}
function go(i) { step = Math.max(0, Math.min(STEPS.length - 1, i)); answer = null; home(); calm(); render(); }
function stop() { clearTimeout(timer); timer = 0; $("play").textContent = "Play"; }
function play() {
  if (timer) return stop();
  if (step === STEPS.length - 1) go(0);
  $("play").textContent = "Pause";
  const beat = () => { timer = setTimeout(() => { go(step + 1); step < STEPS.length - 1 ? beat() : stop(); }, 4200); };
  beat();
}
$("play").addEventListener("click", play);
$("back").addEventListener("click", () => { stop(); go(step - 1); });
$("next").addEventListener("click", () => { stop(); go(step + 1); });
$("skip").addEventListener("click", () => { stop(); go(STEPS.length - 1); $("answers").focus({ preventScroll: true }); $("answers").scrollIntoView({ block: "center" }); });
$("reset").addEventListener("click", () => choose(SCENARIOS[0]));

function magnify(id, to) { // Out to the whole network, or in to one function and its blueprint.
  const from = hub;
  stop(); if (to && !level) perform(null); hub = to ? id : null; level = to; cameras.main.aim(to ? HUBS[id].map(v => v * .8) : null, to ? 1.75 : 1); render();
  (to === 2 ? $("blueprint") : labels[id ?? from])?.focus({ preventScroll: true });
}
$("net").parentElement.addEventListener("keydown", e => { if (e.key === "Escape" && level) magnify(hub, level - 1); });

function say(who, text, note) { return el("li", { class: who }, el("span", { class: "who" }, who === "person" ? "Someone says" : "Alexandria, scripted"), el("q", {}, text), note ? el("em", {}, note) : null); }

function respond(kind) {
  stop(); answer = kind; home(); calm(); render();
  $("answers").focus({ preventScroll: true });
}

/* The same sentence, two worlds: what was said just before decides where it leans. */
const twice = SCENARIOS.find(s => s.worlds);
$("before").append(...[[null, "Nothing"], ...Object.entries(twice.worlds).map(([id, w]) => [id, w.name])].map(([id, name]) => button(name, () => choose(twice, id), { "data-world": id ?? "none" })));
$("worlds").append(...Object.entries(twice.worlds).map(([id, w]) => el("article", {}, el("h4", {}, w.name),
  el("p", { class: "earlier" }, "First they say: ", el("q", {}, w.before)), el("p", { class: "same" }, el("q", {}, twice.says)),
  el("dl", {}, ...[["Her first reading, a guess", w.guess], ["What she keeps open", w.open], ["What she says", w.reply]].map(([a, b]) => el("div", {}, el("dt", {}, a), el("dd", {}, b)))),
  button("Follow this one through the network", () => { choose(twice, id); $("software-title").scrollIntoView({ block: "start" }); $("net-space").focus({ preventScroll: true }); }, { "data-follow": id }))));

/* The Sanctuary: only the network, with nothing written on it. Leaving puts everything back. */
let resting = null;
$("quiet").addEventListener("click", () => {
  resting = { y: scrollY, goal: { ...cameras.main.goal }, touched: cameras.main.touched, home: [$("motion"), $("sound-box")].map(n => [n, n.parentNode, n.nextElementSibling]) };
  stop(); $("quiet-bar").hidden = false; $("quiet-tools").append($("motion"), $("sound-box")); root.classList.add("quiet");
  scrollTo({ top: 0, behavior: "instant" }); $("leave").focus({ preventScroll: true }); redraw();
});
function leaveQuiet() {
  if (!resting) return;
  root.classList.remove("quiet"); $("quiet-bar").hidden = true;
  for (const [n, parent, next] of resting.home) parent.insertBefore(n, next);
  Object.assign(cameras.main.goal, resting.goal); cameras.main.touched = resting.touched; spots.wide = 0;
  scrollTo({ top: resting.y, behavior: "instant" }); resting = null; $("quiet").focus({ preventScroll: true }); redraw();
}
$("leave").addEventListener("click", leaveQuiet);

function networkState() {
  if (level) { // Magnified: one function and everything it touches.
    const linked = partners(hub);
    return { focus: [hub, ...linked], fade: .8, lit: { [hub]: "ice", ...Object.fromEntries(linked.map(h => [h, "ice"])) }, paths: linked.map(h => [hub, h, "ice", "live"]) };
  }
  if (!scene) return { lit: Object.fromEntries(Object.keys(HUBS).filter(h => h !== "repair").map(h => [h, "ice"])), paths: [["judgment", "uncertainty"], ["uncertainty", "time"], ["time", "memory"], ["memory", "correction"], ["correction", "safeguards"], ["safeguards", "expression"], ["expression", "judgment"]].map(p => [...p, "ice", "done"]) };
  const chain = answer === "wrong" ? ["correction", "uncertainty", "expression", "safeguards"] : answer === "right" ? ["correction", "memory", "expression"] : null;
  if (chain) return { lit: Object.fromEntries(chain.map(h => [h, "ice"])), paths: pairs(chain).map(p => [...p, "ice", "live"]) };
  const lit = {}, paths = [];
  const live = i => i === step || answer === "trace"; // The whole route shows faintly; the current step is bright.
  for (const bright of [false, true]) scene.lights.forEach((l, i) => { if (live(i) === bright) for (const p of pairs(l)) paths.push([...p, "ice", bright ? "live" : "done"]); });
  for (const h of answer === "trace" ? scene.lights.flat() : scene.lights[step]) lit[h] = "ice";
  return { lit, paths };
}
const pairs = list => list.slice(1).map((h, i) => [list[i], h]);
function partners(id) {
  if (id === "repair") return ["correction", "safeguards"];
  const found = new Set();
  for (const s of SCENARIOS) for (const l of s.lights) for (const [a, b] of pairs(l)) { if (a === id) found.add(b); if (b === id) found.add(a); }
  return [...found];
}

function render() {
  press(pick.children, b => b.dataset.scenario === (scene?.id ?? "all"));
  // Human side
  const on = scene ? scene.regions : Object.keys(regions);
  document.querySelectorAll(".anatomy [data-region], #region-buttons [data-region]").forEach(n => {
    n.classList.toggle("on", on.includes(n.dataset.region)); n.classList.toggle("chosen", n.dataset.region === region);
  });
  press($("region-buttons").children, b => b.dataset.region === region);
  human.set({ on, chosen: region });
  const r = region && regions[region], other = { 0: "Another part of the cortex", 7: "Cerebellum", 8: "Brainstem", 9: "Corpus callosum" }[elsewhere];
  $("region-info").replaceChildren(...(r
    ? [el("h4", {}, r.title), el("p", {}, r.does), el("p", { class: "but" }, r.not), el("p", { class: "src" }, r.src)]
    : other ? [el("h4", {}, other), el("p", {}, "It isn’t one of the six regions in this exhibit. That doesn’t mean it plays no part."), el("p", { class: "but" }, "Select a numbered region to learn more.")]
    : [el("h4", {}, scene ? `${scene.label}: ${on.length} regions, together` : "Six regions, shared by everything"), el("p", {}, scene ? scene.human : "Put all six sentences together and no region belongs to just one of them. That is the strongest finding behind this exhibit: emotions aren’t kept in separate places."), el("p", { class: "but" }, "An illustration of what could take part, not a measurement. Select a region to learn more.")]));
  // Software side
  nets.main.set(networkState());
  const lit = nets.main.state.lit;
  for (const [id, b] of Object.entries(labels)) { b.classList.toggle("on", id in lit); b.setAttribute("aria-pressed", String(hub === id)); b.hidden = level === 2; }
  cluster.hidden = $("quiet").hidden = level > 0; spots.wide = 0;
  $("context").hidden = scene?.id !== twice.id; press($("before").children, b => b.dataset.world === (world ?? "none")); press(document.querySelectorAll("[data-follow]"), b => scene?.id === twice.id && b.dataset.follow === world);
  $("net").dataset.level = level;
  const h = hub && hubs[hub], crumb = (text, to, here) => here ? el("span", { "aria-current": "location" }, text) : button(text, () => magnify(hub, to));
  $("crumbs").replaceChildren(...[crumb("Whole network", 0, level === 0), h ? crumb(h.title, 1, level === 1) : null, h ? crumb("Blueprint", 2, level === 2) : null].filter(Boolean));
  $("hub-info").replaceChildren(...(h
    ? [el("h4", {}, h.title, h.name ? el("span", { class: "alias" }, `we call it ${h.name}`) : null, el("span", { class: "state" }, h.state)), el("p", {}, h.does), el("p", {}, h.like), el("p", { class: "but" }, h.not),
      level === 1 ? el("p", { class: "linked" }, "Works with ", ...partners(hub).map(p => button(hubs[p].title, () => magnify(p, 1)))) : null,
      level === 1 ? button("Look closer: the blueprint", () => magnify(hub, 2), { class: "deeper" }) : button("Back to the whole network", () => magnify(hub, 0), { class: "deeper" })].filter(Boolean)
    : []));
  $("hub-info").hidden = !h; $("voyage").hidden = Boolean(h);
  $("blueprint").hidden = level !== 2;
  if (level === 2) {
    $("blueprint").setAttribute("tabindex", "-1");
    $("blueprint").replaceChildren(el("h4", {}, `${h.title}, as a blueprint`), el("div", { class: "flow" }, el("div", {}, el("h5", {}, "Takes in"), el("p", {}, h.in)), el("div", { class: "core" }, el("h5", {}, "Does"), el("p", {}, h.does)), el("div", {}, el("h5", {}, "Passes on"), el("p", {}, h.out))),
      el("div", { class: "lock" }, el("h5", {}, "Must never"), el("p", {}, h.never)), el("div", { class: "sample" }, el("h5", {}, "If it needed repair (fictional)"), el("p", {}, h.fix)));
  }
  // The conversation
  const parts = [];
  if (scene) {
    if (scene.before) parts.push(say("person", scene.before));
    parts.push(say("person", scene.says));
    if (step >= 3) parts.push(say("alex", scene.reply, step === 3 ? "A draft. Nothing has been sent." : step === 4 ? "Being checked before it is sent." : null));
    if (answer === "right" || answer === "wrong") { parts.push(say("person", scene[answer][0]), say("alex", scene[answer][1], answer === "wrong" ? "The first guess was dropped, not defended." : null)); }
  }
  $("log").replaceChildren(...parts);
  const done = scene && step === 5, choices = [];
  if (done && (answer === null || answer === "trace")) choices.push(button("That’s right", () => respond("right")), button("You misunderstood", () => respond("wrong")), answer ? null : button("Show how you got there", () => respond("trace")));
  if (answer) choices.push(button("Try another answer", () => { answer = null; render(); $("answers").focus({ preventScroll: true }); }), button("Replay from the start", () => { go(0); if (moving()) play(); $("play").focus({ preventScroll: true }); }));
  if (answer === "wrong") choices.push(el("a", { href: "#repair" }, "What if this mistake kept coming back?"));
  $("answers").replaceChildren(...[
    answer === "trace" ? el("div", { class: "trace" }, el("p", {}, "An illustrative trace, written in advance. It isn’t a model’s private reasoning."), el("ol", {}, ...scene.notes.map((n, i) => el("li", {}, el("strong", {}, STEPS[i]), n)))) : null,
    ...choices].filter(Boolean));
  // The console
  [...$("stations").querySelectorAll("button")].forEach((b, i) => { b.disabled = !scene; b.classList.toggle("past", scene && i < step); i === step && scene ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"); });
  $("caption").replaceChildren(...(scene ? [el("strong", {}, answer === "wrong" ? "Corrected" : answer === "right" ? "Confirmed" : STEPS[step]), " ", answer === "wrong" ? "A correction isn’t a fault. It is the design working." : answer === "right" ? "Even a right guess was offered as a guess first." : scene.notes[step], el("span", { class: "play" }, `In play: ${Object.keys(lit).map(k => hubs[k].title.toLowerCase()).join(", ")}`)]
    : [el("strong", {}, "Always connected"), " Seven functions take part in a conversation. Repair proposals sit outside it, because they are for people to judge."]));
  $("back").disabled = !scene || step === 0; $("next").disabled = !scene || step === 5; $("play").disabled = $("skip").disabled = !scene;
  redraw();
}

/* The repair chamber. */
let stage = 0, history = [], layer = null; // history: results reached, oldest first
const outcome = () => history.at(-1) || null;
const FAULT = [["uncertainty", "expression"], ["expression", "safeguards"]];
$("repair-stations").append(...REPAIR.map((r, i) => el("li", {}, button(r.name, () => repairGo(i), { "data-stage": i }))));
$("repair-back").addEventListener("click", () => { if (stage === 5 && history.length > 1) { history.pop(); layer = null; renderRepair(); } else repairGo(stage - 1); });
$("repair-next").addEventListener("click", () => repairGo(stage + 1));
$("repair-reset").addEventListener("click", () => repairGo(0));
const viewButtons = document.querySelectorAll("button[data-view]");
viewButtons.forEach(b => b.addEventListener("click", () => { $("pair").dataset.view = b.dataset.view; press(viewButtons, x => x === b); }));
const deltaButtons = document.querySelectorAll("button[data-delta]");
deltaButtons.forEach(b => b.addEventListener("click", () => { $("versions").dataset.delta = b.dataset.delta; press(deltaButtons, x => x === b); }));

function repairGo(i) {
  i = Math.max(0, Math.min(5, i));
  if (i === 5 && !history.length) return;
  if (i < 5) history = [];
  stage = i; layer = null; renderRepair();
}
function settle(name) { history.push(name); stage = 5; layer = null; renderRepair(); $("repair-info").focus({ preventScroll: true }); $("repair-info").scrollIntoView({ block: "nearest" }); }

function repairState() {
  const o = outcome(), quiet = [["uncertainty", "expression", "ice", "done"], ["expression", "safeguards", "ice", "done"]];
  const all = color => ({ lit: { uncertainty: color, expression: color }, paths: [] });
  if (stage === 0 || ["reject", "declined", "rolledback"].includes(o)) return { lit: {}, paths: quiet };
  if (o === "released") return { lit: { uncertainty: "ice", expression: "ice" }, paths: FAULT.map(p => [...p, "ice", "live"]) };
  if (stage === 1) return { ...all("amber"), paths: [["uncertainty", "expression", "amber", "dashed"]] };
  if (stage === 2) return { lit: { uncertainty: "amber", expression: "amber", memory: "amber", repair: "ice" }, paths: [["uncertainty", "expression", "amber", "dashed"], ["memory", "expression", "amber", "dashed"], ["repair", "expression", "ice", "dashed"]] };
  const how = o === "hold" ? "dashed" : "live";
  return { lit: { uncertainty: "green", expression: "green", safeguards: "green", repair: "green" }, paths: [...FAULT.map(p => [...p, "green", how]), ["repair", "expression", "green", how]] };
}

function record([title, rows]) { return [el("h4", {}, title), el("dl", {}, ...rows.map(([a, b]) => el("div", {}, el("dt", {}, a), el("dd", {}, b))))]; }

function renderRepair() {
  const o = outcome(), now = stage === 5 ? OUTCOMES[o] : REPAIR[stage];
  $("repair").dataset.stage = stage; $("repair").dataset.outcome = o || "";
  [...$("repair-stations").querySelectorAll("button")].forEach((b, i) => { b.disabled = i === 5 && !history.length; b.classList.toggle("past", i < stage); i === stage ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"); });
  nets.normal.set({ lit: {}, paths: [["uncertainty", "expression", "ice", "done"], ["expression", "safeguards", "ice", "done"]] });
  nets.repair.set(repairState());
  $("repair-status").textContent = now.status; $("repair-status-more").textContent = now.more;
  $("repair-info").setAttribute("tabindex", "-1");
  $("repair-info").replaceChildren(...[el("p", { class: "who" }, stage === 5 ? "People decide" : now.who), o && el("p", { class: "result" }, now.name), el("h3", {}, now.title), el("p", {}, now.text)].filter(Boolean));
  $("repair-record").replaceChildren(el("p", { class: "tag" }, "Fictional record"), ...record(now.record));
  const offers = stage === 4 ? ["hold", "reject", "eligible"] : o ? NEXT[o] : [];
  $("outcomes").hidden = !offers.length;
  $("outcomes").replaceChildren(...offers.map(k => button(OUTCOMES[k].button, () => settle(k), { "data-outcome": k })));
  $("repair-back").disabled = stage === 0; $("repair-next").disabled = stage >= 4;
  $("delta-verdict").textContent = o ? now.delta : stage < 3 ? "Nothing has been proposed yet. This is where the story is heading." : "Proposed, not in use.";
  // One layer for each thing that has happened.
  const past = [REPAIR[0], REPAIR[1], REPAIR[2], REPAIR[3]].slice(0, Math.min(stage, 3) + 1).map((r, i) => ({ kind: ["base", "fault", "fault", "green"][i], name: r.record[0], rec: r.record }))
    .concat(history.map(k => ({ kind: k, name: OUTCOMES[k].record[0], rec: OUTCOMES[k].record })));
  if (layer === null || layer >= past.length) layer = past.length - 1;
  $("strata").replaceChildren(...past.map((p, i) => el("li", { class: p.kind }, button(p.name, () => { layer = i; renderRepair(); $("strata").querySelector(`[data-layer="${i}"]`).focus({ preventScroll: true }); }, { "data-layer": i, "aria-pressed": String(i === layer) }))).reverse());
  $("stratum-info").replaceChildren(...record(past[layer].rec));
  redraw();
}

setLens("guided");
setMode("inside");
syncMotion();
render();
renderRepair();
