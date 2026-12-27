// Shared 3D parts: loading packed shapes, the camera, touch, mouse and keyboard control,
// and one WebGL context that draws every view on the page.
// Axes: x to the brain's right, y up, z to the back. The longest side runs from -1 to 1.

export async function unpack(url) {
  const answer = await fetch(url);
  if (!answer.ok) throw new Error(`${url}: ${answer.status}`);
  let bytes = new Uint8Array(await answer.arrayBuffer());
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) // Some servers unzip it on the way.
    bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  const size = new DataView(bytes.buffer).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + size)));
  let at = 4 + size;
  return { head,
    words(n) { const out = new Uint16Array(n); for (let i = 0; i < n; i++) out[i] = bytes[at + i] | bytes[at + n + i] << 8; at += 2 * n; return out; },
    signed(n) { return new Int8Array(bytes.buffer, (at += n) - n, n); } };
}

/* The camera orbits the middle. Yaw 180 faces the front, 90 the left side, 0 the back. */
export const VIEWS = { front: [180, 4], left: [90, 4], back: [0, 6], right: [270, 4], top: [180, 84] };
const START = { yaw: 128, pitch: 12, zoom: 1, x: 0, y: 0, z: 0 }, AXES = Object.keys(START); // x, y, z: the point the camera looks at
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export class Camera {
  constructor(home = {}, fit = 3.9) { this.fit = fit; this.home = { ...START, ...home }; Object.assign(this, this.home); this.goal = { ...this.home }; this.held = false; this.touched = false; }
  turn(yaw, pitch) { this.touched = true; this.goal.yaw += yaw; this.goal.pitch = clamp(this.goal.pitch + pitch, -84, 84); }
  scale(by) { this.touched = true; this.goal.zoom = clamp(this.goal.zoom * by, .4, 3.5); }
  look(name) { const [yaw, pitch] = VIEWS[name]; this.touched = true; this.goal.yaw = yaw + 360 * Math.round((this.goal.yaw - yaw) / 360); this.goal.pitch = pitch; }
  /** Move in on one point, or back out to the whole. */
  aim(at, zoom) { const [x, y, z] = at || [0, 0, 0]; Object.assign(this.goal, { x, y, z, zoom }); }
  reset() { this.goal = { ...this.home, yaw: this.home.yaw + 360 * Math.round((this.goal.yaw - this.home.yaw) / 360) }; this.touched = false; }
  get settled() { return Math.abs(this.goal.yaw - this.yaw) + Math.abs(this.goal.pitch - this.pitch) + 60 * (Math.abs(this.goal.zoom - this.zoom) + Math.abs(this.goal.x - this.x) + Math.abs(this.goal.y - this.y) + Math.abs(this.goal.z - this.z)) < .02; }
  step(ms, moving) { // Without motion the picture goes straight to where it was asked to go.
    const k = moving ? 1 - Math.exp(-ms / (this.held ? 28 : 130)) : 1;
    for (const a of AXES) this[a] += (this.goal[a] - this[a]) * k;
    if (k === 1 || this.settled) for (const a of AXES) this[a] = this.goal[a];
  }
  /** Column-major view-projection, plus the rotation rows needed to place labels. */
  matrix(w, h, drift = 0) {
    const y = (this.yaw + drift) % 360 * Math.PI / 180, p = this.pitch * Math.PI / 180, cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p);
    const r = [cy, 0, sy, sp * sy, cp, -sp * cy, -cp * sy, sp, cp * cy]; // rows: right, up, toward the viewer
    const f = this.fit * this.zoom * Math.min(1, w / h / 1.12), fx = f * h / w, d = 4.1, near = 1.2, far = 7, a = (far + near) / (near - far), b = 2 * far * near / (near - far);
    const m = new Float32Array(16);
    for (let c = 0; c < 3; c++) { m[c * 4] = fx * r[c]; m[c * 4 + 1] = f * r[3 + c]; m[c * 4 + 2] = a * r[6 + c]; m[c * 4 + 3] = -r[6 + c]; }
    m[14] = -a * d + b; m[15] = d;
    const { x: ox, y: oy, z: oz } = this;
    for (let i = 0; i < 4; i++) m[12 + i] -= m[i] * ox + m[4 + i] * oy + m[8 + i] * oz;
    return { m, r, w, h, pixel: f * h / 2,
      point(x, y, z) { x -= ox; y -= oy; z -= oz; const depth = r[6] * x + r[7] * y + r[8] * z, k = f * h / 2 / (d - depth); return [w / 2 + (r[0] * x + r[1] * y + r[2] * z) * k, h / 2 - (r[3] * x + r[4] * y + r[5] * z) * k, depth, k]; } };
  }
}

/** Drag, pinch and arrow keys. Up-and-down swipes still scroll the page. */
export function orbit(box, camera, changed, tap = () => {}) {
  const fingers = new Map();
  let far = 0, moved = 0, button = false;
  const spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  box.addEventListener("pointerdown", e => {
    if (e.button) return;
    button = Boolean(e.target.closest("button, a")); // A drag may start on a name. A tap there belongs to the name.
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = fingers.size > 1 ? 99 : 0;
    camera.held = true;
    if (fingers.size === 2) far = spread();
  });
  box.addEventListener("pointermove", e => {
    const last = fingers.get(e.pointerId);
    if (!last) return;
    const dx = e.clientX - last.x, dy = e.clientY - last.y;
    last.x = e.clientX; last.y = e.clientY;
    if (fingers.size === 2) { const now = spread(); if (far > 0) camera.scale(now / far); far = now; }
    else if (fingers.size === 1 && (moved += Math.abs(dx) + Math.abs(dy)) > 5) { if (!box.hasPointerCapture(e.pointerId)) box.setPointerCapture(e.pointerId); camera.turn(dx * 220 / box.clientWidth / Math.sqrt(camera.zoom), dy * 170 / box.clientHeight / Math.sqrt(camera.zoom)); }
    changed();
  });
  const release = e => {
    if (!fingers.delete(e.pointerId)) return;
    camera.held = fingers.size > 0; far = 0;
    if (e.type === "pointerup" && moved <= 5 && !button) { const r = box.getBoundingClientRect(); tap(e.clientX - r.left, e.clientY - r.top); }
    if (fingers.size) moved = 99;
    changed();
  };
  for (const type of ["pointerup", "pointercancel"]) box.addEventListener(type, release);
  // A plain wheel scrolls the page. A trackpad pinch, or the wheel with Ctrl held, zooms.
  box.addEventListener("wheel", e => { if (e.ctrlKey) { e.preventDefault(); camera.scale(Math.exp(-e.deltaY * .008)); changed(); } }, { passive: false });
  box.addEventListener("keydown", e => {
    if (e.target !== box || e.ctrlKey || e.metaKey || e.altKey) return;
    const act = { ArrowLeft: () => camera.turn(-15, 0), ArrowRight: () => camera.turn(15, 0), ArrowUp: () => camera.turn(0, -12), ArrowDown: () => camera.turn(0, 12),
      "+": () => camera.scale(1.25), "=": () => camera.scale(1.25), "-": () => camera.scale(.8), 0: () => camera.reset(), Home: () => camera.reset() }[e.key];
    if (act) { e.preventDefault(); act(); changed(); }
  });
}

/* One WebGL context. Each view is drawn off-screen, then copied to its own canvas. */
export class Studio {
  constructor() {
    this.canvas = document.createElement("canvas");
    this.gl = new URLSearchParams(location.search).get("graphics") === "simple" ? null : this.canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
    this.makers = [];
    this.canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); this.lost = true; this.onchange?.(); });
    this.canvas.addEventListener("webglcontextrestored", () => { this.lost = false; for (const make of this.makers) make(); this.onchange?.(); });
  }
  get ready() { return Boolean(this.gl) && !this.lost; }
  /** Runs now, and again if the graphics context has to be rebuilt. */
  build(make) { this.makers.push(make); make(); }
  program(vertex, fragment) {
    const gl = this.gl, p = gl.createProgram();
    for (const [kind, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) { const s = gl.createShader(kind); gl.shaderSource(s, `#version 300 es\nprecision highp float;\n${text}`); gl.compileShader(s); gl.attachShader(p, s); }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(`shader: ${gl.getProgramInfoLog(p)} ${gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join(" ")}`);
    const at = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const name = gl.getActiveUniform(p, i).name; at[name.replace("[0]", "")] = gl.getUniformLocation(p, name); }
    return { p, at };
  }
  /** layout: [[location, size, divisor?]] of 32-bit floats, packed in order. */
  floats(data, layout, usage) {
    const gl = this.gl, vao = gl.createVertexArray(), buffer = gl.createBuffer(), stride = layout.reduce((n, l) => n + l[1], 0) * 4;
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, data, usage || gl.STATIC_DRAW);
    let offset = 0;
    for (const [where, size, divisor = 0] of layout) { gl.enableVertexAttribArray(where); gl.vertexAttribPointer(where, size, gl.FLOAT, false, stride, offset); gl.vertexAttribDivisor(where, divisor); offset += size * 4; }
    gl.bindVertexArray(null);
    return { vao, buffer, count: data.length * 4 / stride, fill(d) { gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); this.count = d.length * 4 / stride; } };
  }
  begin(w, h) {
    const gl = this.gl;
    if (this.canvas.width < w || this.canvas.height < h) { this.canvas.width = Math.max(w, this.canvas.width); this.canvas.height = Math.max(h, this.canvas.height); }
    gl.viewport(0, 0, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, w, h);
    gl.depthMask(true); gl.colorMask(true, true, true, true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); // Colours arrive already multiplied by their opacity.
  }
  copy(ctx, w, h) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h); ctx.drawImage(this.canvas, 0, this.canvas.height - h, w, h, 0, 0, w, h); }
}

/** One visible canvas with a camera. Painters draw into it in turn. */
export class View {
  constructor(canvas, camera, studio, painters, { drift = 0, simple = null, ask = null } = {}) {
    Object.assign(this, { canvas, camera, studio, painters, simple, drift, ask, stale: true, visible: false, w: 0, h: 0, density: 1 });
    this.ctx = canvas.getContext("2d");
    new ResizeObserver(() => { this.resize(); this.refresh(); }).observe(canvas);
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.refresh(); }, { rootMargin: "80px" }).observe(canvas);
    this.resize();
  }
  refresh() { this.stale = true; this.ask?.(); }
  resize() {
    this.density = Math.min(devicePixelRatio || 1, 2) * (this.studio.quality ?? 1);
    this.cw = this.canvas.clientWidth; this.ch = this.canvas.clientHeight;
    this.w = Math.round(this.cw * this.density); this.h = Math.round(this.ch * this.density);
    if (this.canvas.width !== this.w || this.canvas.height !== this.h) { this.canvas.width = this.w; this.canvas.height = this.h; }
  }
  /** Puts names in place without drawing, so they can be reached before the picture scrolls into view. */
  place() { if (this.w && this.h) { this.eye = this.camera.matrix(this.w, this.h); this.after?.(this.eye, 1 / this.density); } }
  draw(clock) {
    this.stale = false;
    if (!this.w || !this.h) return;
    this.canvas.dataset.pose = [this.camera.yaw, this.camera.pitch, this.camera.zoom].map(v => v.toFixed(2)).join(" ");
    const sway = this.drift && !this.camera.touched ? Math.sin(clock / 5200) * this.drift : 0;
    this.eye = this.camera.matrix(this.w, this.h, sway);
    if (this.studio.ready) { this.studio.begin(this.w, this.h); for (const p of this.painters) p.paint(this.eye, clock, this); this.studio.copy(this.ctx, this.w, this.h); }
    else if (this.simple) { this.ctx.setTransform(1, 0, 0, 1, 0, 0); this.ctx.clearRect(0, 0, this.w, this.h); this.simple(this.ctx, this.eye, clock); }
    this.after?.(this.eye, 1 / this.density);
  }
}
