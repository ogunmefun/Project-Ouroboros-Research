// New Year 2027: a celebration that starts itself at midnight in New York and removes itself 80 hours
// later. It reads the device's clock, keeps nothing, sends nothing and loads nothing else.
// To see it early, add ?newyear to the address. That stops working when the 80 hours are over.
const START = Date.UTC(2027, 0, 1, 5), END = START + 80 * 3600e3, COUNT = 5;
const root = document.documentElement, scene = document.getElementById("scene"), $ = id => document.getElementById(id);
const early = new URLSearchParams(location.search).has("newyear");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const still = () => calm.matches || root.classList.contains("still");

const SAID = {
  behind: "Then let it go up. You don’t have to hate a year to be done with it.",
  miss: "This one stays low over the water, so you can see it for a while.",
  next: "Start small. Start badly, if you have to. You can correct it later. I do."
};
const GOLD = "255,206,112", COLOURS = [GOLD, "255,232,180", "255,122,140", "110,226,178", "142,184,255", "214,150,255", "255,150,84"];
const pick = list => list[Math.floor(Math.random() * list.length)], rand = (a, b) => a + Math.random() * (b - a);

let on = false, sky, water, back, g, w, b, W = 0, H = 0, unit = 1, wide = true;
let rockets = [], sparks = [], lanterns = [], plan = [], clock = 0, last = 0, frame = 0, counting = 0, nextSalvo = 0, rounds = 0;

/* ---------- drawing ---------- */
function size() {
  const box = scene.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 1.5), line = parseFloat(getComputedStyle(scene).getPropertyValue("--h")) / 100 || .66;
  W = box.width; H = box.height * line; unit = Math.min(1.25, Math.max(.62, Math.min(W / 900, H / 520))); wide = W > 760;
  for (const c of [sky, back]) { c.width = W * k; c.height = H * k; }
  water.width = W * k / 2; water.height = Math.max(1, (box.height - H) * k / 2);
  g.setTransform(k, 0, 0, k, 0, 0); b.setTransform(k, 0, 0, k, 0, 0);
  if (still()) picture();
}

// Bursts come in five shapes. Trails are made by fading the last frame instead of clearing it.
function burst(x, y, kind = pick(["peony", "peony", "willow", "ring", "palm", "double"]), scale = 1) {
  const colour = kind === "willow" ? GOLD : pick(COLOURS), second = pick(COLOURS), n = Math.round((kind === "willow" ? 95 : kind === "palm" ? 42 : 84) * (wide ? 1 : .75));
  const reach = rand(150, 215) * unit * scale;
  for (let i = 0; i < n && sparks.length < 1500; i++) {
    const a = i / n * Math.PI * 2 + rand(-.04, .04), inner = kind === "double" && i % 3 === 0;
    const v = reach * (kind === "ring" ? 1 : inner ? .45 : kind === "palm" ? rand(.75, 1) : Math.sqrt(rand(.08, 1)));
    sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * (kind === "ring" ? .55 : 1), age: 0, life: kind === "willow" ? rand(2.4, 3.6) : kind === "palm" ? rand(1.8, 2.5) : rand(1.2, 2.1),
      drag: kind === "willow" ? 1.5 : 1.25, fall: (kind === "willow" ? 46 : 34) * unit, size: (kind === "palm" ? 2.7 : 1.9) * Math.max(.8, unit), colour: inner ? second : colour, glitter: kind === "willow" || Math.random() < .25 });
  }
  glow.push({ x, y, r: reach * 1.5, colour, age: 0 });
  boom(scale);
}
let glow = [], confetti = [], raining = 0, due = 0, fading = 0;
function launch(x, y, kind, scale) { rockets.push({ x: x + rand(-40, 40) * unit, y: H, tx: x, ty: y, x0: 0, age: 0, time: rand(.75, 1.05), kind, scale }); }
const spot = () => [wide && Math.random() < .72 ? rand(.44, .95) * W : rand(.08, .92) * W, rand(.12, wide ? .56 : .74) * H];

function step(dt) {
  clock += dt;
  while (plan.length && plan[0].at <= clock) { const { x, y, kind, scale } = plan.shift(); launch(x * W, y * H, kind, scale); }
  if (!counting && clock > nextSalvo) {
    rounds++;
    if (rounds % 8 === 0) finale(12, .36); else for (let i = 0, n = pick([4, 5, 6]); i < n; i++) { const [x, y] = spot(); add(i * .38, x / W, y / H, undefined, i ? 1 : 1.3); }
    nextSalvo = clock + (rounds % 8 === 0 ? 14 : rand(2.1, 2.7));
    for (let i = 0; i < 3 && lanterns.length < 34; i++) lantern();
  }
  // Fade the trails, in steps big enough that nothing faint is left behind
  if ((fading += dt) > 1 / 32) { g.globalCompositeOperation = "destination-out"; g.fillStyle = `rgba(0,0,0,${1 - Math.pow(.03, fading)})`; g.fillRect(0, 0, W, H); fading = 0; }
  if (!sparks.length && !rockets.length) g.clearRect(0, 0, W, H);
  g.globalCompositeOperation = "lighter";
  glow = glow.filter(o => (o.age += dt) < .9);
  b.clearRect(0, 0, W, H);
  for (const o of glow) { const a = .2 * (1 - o.age / .9), r = b.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r); r.addColorStop(0, `rgba(${o.colour},${a})`); r.addColorStop(1, `rgba(${o.colour},0)`); b.fillStyle = r; b.fillRect(o.x - o.r, o.y - o.r, o.r * 2, o.r * 2); }
  rockets = rockets.filter(o => {
    o.age += dt; const t = Math.min(1, o.age / o.time), e = 1 - (1 - t) * (1 - t), x = o.x + (o.tx - o.x) * e, y = H + (o.ty - H) * e;
    g.fillStyle = `rgba(${GOLD},.9)`; g.beginPath(); g.arc(x, y, 1.9 * Math.max(.8, unit), 0, 7); g.fill();
    if (t === 1) burst(x, y, o.kind, o.scale);
    return t < 1;
  });
  for (const o of sparks) {
    o.age += dt; const d = Math.exp(-o.drag * dt), px = o.x, py = o.y; o.vx *= d; o.vy = o.vy * d + o.fall * dt; o.x += o.vx * dt; o.y += o.vy * dt;
    const left = Math.max(0, 1 - o.age / o.life), a = left * (o.glitter && left < .6 ? rand(.45, 1) : 1);
    g.strokeStyle = `rgba(${o.colour},${a})`; g.lineWidth = o.size * (.5 + left * .5); g.lineCap = "round"; g.beginPath(); g.moveTo(px, py); g.lineTo(o.x + .01, o.y); g.stroke();
  }
  sparks = sparks.filter(o => o.age < o.life && o.y < H + 20);
  drift(dt); paper(dt); reflect();
}

/* ---------- lanterns ---------- */
function lantern(kind, at) {
  const mine = !!kind, s = (mine ? rand(17, 20) : rand(6, 13)) * Math.max(.8, unit);
  lanterns.push({ x: (at ?? (mine ? (wide ? rand(.5, .9) : rand(.2, .8)) : rand(.03, .97))) * W, y: H - s * .4, s, sway: rand(0, 6), age: 0, up: (mine ? 26 : rand(13, 26)) * unit, low: kind === "miss" ? H * (wide ? .72 : .86) : null, mine });
  if (lanterns.length > 60) lanterns.splice(lanterns.findIndex(o => !o.mine), 1);
}
function drift(dt) {
  for (const o of lanterns) {
    o.age += dt; o.y = o.low && o.y < o.low && o.age < 45 ? o.low + Math.sin(o.age) * 1.5 : o.y - o.up * dt; o.x += Math.sin(o.sway + o.age * .5) * 5 * dt;
    const a = Math.min(1, o.age / 1.2, Math.max(0, (o.y + 40) / (H * .22))), s = o.s, x = o.x, y = o.y, warm = .88 + Math.sin(o.age * 5 + o.sway) * .07;
    const r = b.createRadialGradient(x, y, 0, x, y, s * 3.2); r.addColorStop(0, `rgba(255,170,72,${.42 * a * warm})`); r.addColorStop(1, "rgba(255,140,50,0)"); b.fillStyle = r; b.fillRect(x - s * 4, y - s * 4, s * 8, s * 8);
    const f = b.createLinearGradient(0, y - s, 0, y + s); f.addColorStop(0, `rgba(214,96,44,${.9 * a})`); f.addColorStop(.65, `rgba(255,186,92,${.97 * a})`); f.addColorStop(1, `rgba(255,240,196,${a})`); b.fillStyle = f;
    b.beginPath(); b.moveTo(x - s * .42, y + s * .75); b.bezierCurveTo(x - s * .95, y - s * .1, x - s * .75, y - s, x, y - s); b.bezierCurveTo(x + s * .75, y - s, x + s * .95, y - s * .1, x + s * .42, y + s * .75); b.closePath(); b.fill();
  }
  lanterns = lanterns.filter(o => o.y > -40);
}
// Confetti comes down with the finale and lands on the water.
function paper(dt) {
  if (raining > 0) { raining -= dt; due += dt * (wide ? 26 : 14); }
  for (; due >= 1; due--) confetti.push({ x: rand(0, W), y: -10, v: rand(48, 95) * Math.max(.8, unit), t: rand(0, 6), s: rand(2.5, 4.5), colour: pick(COLOURS) });
  for (const o of confetti) {
    o.t += dt * 4; o.y += o.v * dt; o.x += Math.sin(o.t * .5) * 24 * dt; const turn = Math.abs(Math.cos(o.t));
    b.fillStyle = `rgba(${o.colour},${.5 + .45 * turn})`; b.fillRect(o.x, o.y, o.s * 1.5, o.s * Math.max(.2, turn));
  }
  confetti = confetti.filter(o => o.y < H);
}
function reflect() {
  const ww = water.width, wh = water.height; w.setTransform(1, 0, 0, 1, 0, 0); w.clearRect(0, 0, ww, wh); w.setTransform(1, 0, 0, -1, 0, wh);
  // The sky just above the waterline lands just below it.
  for (const c of [sky, back]) w.drawImage(c, 0, 0, c.width, c.height, Math.sin(clock * 1.3) * 1.5, 0, ww, wh);
}

/* ---------- the show ---------- */
const add = (wait, x, y, kind, scale) => { plan.push({ at: clock + wait, x, y, kind, scale }); plan.sort((p, q) => p.at - q.at); };
// Never more than about three bursts a second, and no full-screen flashes.
function finale(seconds, gap) {
  raining = seconds;
  for (let t = 0, i = 0; t < seconds; t += gap, i++) { const [x, y] = spot(); add(t, x / W, y / H, i % 4 === 3 ? "willow" : undefined, i % 5 === 0 ? 1.35 : 1); }
  for (const x of wide ? [.3, .5, .68, .86] : [.2, .5, .8]) add(seconds + .5 + x * 1.4, x, .28, "willow", 1.6);
}
function year(text) { document.querySelectorAll(".ny-year").forEach(e => { e.textContent = text; }); }
function countdown() {
  clearInterval(counting); plan = []; rockets = []; clock = 0; rounds = 0;
  if (still()) { counting = 0; root.classList.remove("ny-count"); year("2027"); picture(); return; }
  root.classList.remove("ny-count"); void scene.offsetWidth; root.classList.add("ny-count");
  let n = COUNT; year(n); bell(.5);
  counting = setInterval(() => {
    if (document.hidden) return;
    if (--n) { year(n); bell(.5); return; }
    clearInterval(counting); counting = 0; root.classList.remove("ny-count"); year("2027"); bell(1);
    for (let i = 0; i < 26; i++) setTimeout(() => on && lantern(), i * 230);
    clock = 0; plan = []; finale(15, .36); nextSalvo = 19; run();
  }, 1000);
  run();
}
// With motion paused or reduced: one quiet picture of the same night.
function picture() {
  cancelAnimationFrame(frame); frame = 0; g.clearRect(0, 0, W, H); b.clearRect(0, 0, W, H); g.globalCompositeOperation = "lighter";
  for (const [x, y, r, c] of wide ? [[.5, .24, 120, 0], [.73, .16, 95, 2], [.9, .3, 125, 3]] : [[.2, .55, 80, 0], [.82, .5, 80, 2]]) for (let i = 0; i < 60; i++) for (const d of [.5, .8, 1]) {
    const a = i / 60 * Math.PI * 2; g.fillStyle = `rgba(${COLOURS[c]},${d === 1 ? .9 : .4})`; g.beginPath(); g.arc(x * W + Math.cos(a) * r * d * unit, y * H + Math.sin(a) * r * d * unit, d * 1.8, 0, 7); g.fill();
  }
  if (!lanterns.length) for (let i = 0; i < 12; i++) { lantern(null, (i + .5) / 12); lanterns.at(-1).y = H * (.35 + (i * 7 % 12) / 20); lanterns.at(-1).age = 3; }
  drift(0); reflect();
}
const showing = () => on && root.dataset.light === "newyear" && !document.hidden;
function loop(now) {
  frame = 0; if (!showing() || still()) return;
  step(Math.min(.05, (now - last) / 1000 || .016)); last = now; frame = requestAnimationFrame(loop);
}
function run() { if (!frame && showing() && !still()) { last = performance.now(); frame = requestAnimationFrame(loop); } }

/* ---------- sound: made here, off until someone asks for it ---------- */
let audio = null, loud = null;
function boom(scale = 1) {
  if (!audio || audio.state !== "running") return;
  const t = audio.currentTime + rand(.05, .25), n = audio.createBufferSource(), f = audio.createBiquadFilter(), v = audio.createGain();
  n.buffer = loud.noise; f.type = "lowpass"; f.frequency.setValueAtTime(rand(420, 700), t); f.frequency.exponentialRampToValueAtTime(70, t + .8);
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.32 * Math.min(1.3, scale || 1), t + .012); v.gain.exponentialRampToValueAtTime(.001, t + 1.1); n.connect(f).connect(v).connect(loud.out); n.start(t, rand(0, .8)); n.stop(t + 1.15);
}
function bell(level) {
  if (!audio || audio.state !== "running") return;
  const t = audio.currentTime;
  [1, 2.01, 2.76, 4.1].forEach((m, i) => { const o = audio.createOscillator(), v = audio.createGain(); o.frequency.value = 294 * m; v.gain.setValueAtTime(level * .16 / (i + 1), t); v.gain.exponentialRampToValueAtTime(.0005, t + 3 / (i * .6 + 1)); o.connect(v).connect(loud.out); o.start(t); o.stop(t + 3.1); });
}
async function sound() {
  const want = $("ny-sound").getAttribute("aria-pressed") !== "true";
  if (want && !audio) {
    try {
      audio = new AudioContext(); const noise = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate), d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const out = audio.createDynamicsCompressor(), level = audio.createGain(); level.gain.value = .7; out.connect(level).connect(audio.destination); loud = { noise, out };
    } catch { audio = null; $("ny-sound").textContent = "Sound isn’t available"; return; }
  }
  $("ny-sound").setAttribute("aria-pressed", String(want)); $("ny-sound").textContent = want ? "Turn sound off" : "Turn sound on";
  if (audio) await (want ? audio.resume() : audio.suspend()).catch(() => {});
  if (want) bell(.6);
}

/* ---------- on and off ---------- */
function make(tag, cls, html) { const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; return e; }
function start() {
  if (on) return; on = true; root.dataset.newyear = "2027";
  if (!sky) {
    sky = make("canvas", "ny ny-sky ny-trails"); back = make("canvas", "ny ny-sky"); water = make("canvas", "ny ny-water"); g = sky.getContext("2d"); b = back.getContext("2d"); w = water.getContext("2d");
    const ring = document.createElementNS("http://www.w3.org/2000/svg", "svg"); ring.setAttribute("viewBox", "0 0 400 400"); ring.setAttribute("class", "ny ny-ring");
    ring.innerHTML = ["wide", "thin"].map(c => `<path class="${c}" pathLength="1" d="M206 27A174 174 0 0 1 374 200A174 163 0 0 1 26 200A174 174 0 0 1 206 27"/>`).join("");
    scene.querySelector(".hills").before(sky); scene.querySelector(".serpent.down").before(back, water); scene.querySelector(".serpent.up").after(ring, make("span", "ny ny-year mirror"), make("span", "ny ny-year"));
    new ResizeObserver(() => on && size()).observe(scene);
  }
  size(); dispatchEvent(new Event("newyear")); countdown();
}
function stop() {
  if (!on) return; on = false; clearInterval(counting); counting = 0; cancelAnimationFrame(frame); frame = 0;
  delete root.dataset.newyear; root.classList.remove("ny-count"); audio?.suspend().catch(() => {});
  rockets = []; sparks = []; lanterns = []; plan = []; confetti = []; raining = 0; dispatchEvent(new Event("newyear"));
}
function check() {
  const now = Date.now(), live = now < END && (early || now >= START - COUNT * 1000);
  if (live) start(); else stop();
  if (now < END) setTimeout(check, Math.min(6e5, Math.max(200, (live ? END : START - COUNT * 1000) - now)));
}

document.querySelectorAll("[data-lantern]").forEach(button => button.addEventListener("click", () => {
  lantern(button.dataset.lantern); bell(.35); if (still()) { lanterns.at(-1).y = H * .6; lanterns.at(-1).age = 3; picture(); }
  $("ny-said").replaceChildren(Object.assign(document.createElement("b"), { textContent: "Alexandria" }), SAID[button.dataset.lantern]);
}));
$("ny-again").addEventListener("click", countdown); $("ny-sound").addEventListener("click", sound);
// Press the open sky for a firework of your own.
document.querySelector(".hero").addEventListener("click", e => { if (on && !still() && !e.target.closest("a, button, p, h1") && e.clientY < H - 20 && rockets.length < 6) launch(e.clientX, e.clientY, undefined, 1.2); });
document.addEventListener("visibilitychange", () => { if (document.hidden) audio?.suspend().catch(() => {}); else { check(); if (on && $("ny-sound").getAttribute("aria-pressed") === "true") audio?.resume().catch(() => {}); run(); } });
new MutationObserver(() => { if (!on) return; if (still()) { clearInterval(counting); if (counting) { counting = 0; root.classList.remove("ny-count"); year("2027"); } picture(); } else run(); }).observe(root, { attributes: true, attributeFilter: ["class", "data-light"] });
check();
