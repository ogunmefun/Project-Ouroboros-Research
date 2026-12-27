// The human brain: one real brain from MRI, simplified. Source and licence are in assets/README.md.
import { unpack } from "./brain-3d.js";

export const REGION_IDS = { pfc: 1, cingulate: 2, insula: 3, amygdala: 4, hippocampus: 5, striatum: 6 };
const NAMES = Object.fromEntries(Object.entries(REGION_IDS).map(([k, v]) => [v, k]));

const VERTEX = `
layout(location=0) in vec3 at; layout(location=1) in vec3 normal; layout(location=2) in float groove;
uniform mat4 view; uniform mat3 turn; uniform vec4 fold; // the half's middle, how far it slides, cosine and sine of its turn
out vec3 n; out float g; out vec3 eye; out vec4 clip;
void main() { vec3 p = at - vec3(fold.x, 0, 0), m = normal; p.xz = vec2(fold.z * p.x + fold.w * p.z, -fold.w * p.x + fold.z * p.z); m.xz = vec2(fold.z * m.x + fold.w * m.z, -fold.w * m.x + fold.z * m.z); p.x += fold.x + fold.y; n = turn * m; g = groove; eye = normalize(vec3(0, 0, 4.1) - turn * p); clip = gl_Position = view * vec4(p, 1); }`;
const FRAGMENT = `
in vec3 n; in float g; in vec3 eye; in vec4 clip; out vec4 color;
uniform float glass, lit, chosen, quiet, wipe; uniform vec3 id;
void main() {
  if (id.x > 0.) { color = vec4(id, 1); return; }
  vec3 m = normalize(n); float facing = max(dot(m, eye), 0.), rim = pow(1. - facing, 2.6);
  float ridge = smoothstep(-.75, .8, g);
  vec3 stone = mix(vec3(.17, .115, .12), vec3(.86, .745, .6), ridge);
  vec3 warm = mix(vec3(.4, .13, .05), vec3(.98, .6, .27), ridge);
  vec3 base = mix(stone, warm, lit); base = mix(base, mix(vec3(.75, .42, .16), vec3(1., .93, .74), ridge), chosen);
  float key = max(dot(m, normalize(vec3(-.45, .72, .62))), 0.), fill = max(dot(m, normalize(vec3(.8, -.1, .35))), 0.), sky = .5 + .5 * m.y;
  vec3 c = base * (.13 + .92 * key + .1 * sky) + base * vec3(.32, .42, .75) * fill * .42;
  c += vec3(.55, .66, 1.) * rim * .28 + vec3(1., .86, .6) * pow(max(dot(reflect(-normalize(vec3(-.45, .72, .62)), m), eye), 0.), 26.) * .16 * ridge;
  c += warm * lit * .16 + base * chosen * .12; c *= 1. - .45 * quiet;
  float a = 1.;
  if (glass > 0.) { a = glass * (.05 + .75 * rim + .1 * (1. - ridge)); c = mix(vec3(.75, .73, .8), vec3(1., .62, .26), lit) * (.55 + rim); c = mix(c, vec3(1., .9, .7), chosen * .6); a = min(1., a * (1. + lit * 1.1) + lit * (.1 + .1 * ridge)) * (1. - .4 * quiet); }
  if (wipe > -5.) { float x = clip.x / clip.w - clip.y / clip.w * .22, grain = fract(sin(dot(floor(gl_FragCoord.xy / 2.), vec2(12.9898, 78.233))) * 43758.5453); a *= 1. - smoothstep(wipe - .3, wipe + .1, x + (grain - .5) * .12); }
  if (a < .004) discard;
  color = vec4(c * a, a);
}`;

const undo = z => z >> 1 ^ -(z & 1);

export class Human {
  constructor(studio) { this.studio = studio; this.state = { on: [], chosen: null, mode: "whole" }; this.gap = 0; this.clear = 0; this.triangles = 0; this.wipe = -9; this.middles = {}; }
  async load(url) {
    const file = await unpack(url), n = file.head.points, m = file.head.indices, at = new Uint8Array(n * 20), f = new Float32Array(at.buffer), s = new Int8Array(at.buffer);
    for (let k = 0; k < 3; k++) { const step = file.words(n); let sum = 0; for (let i = 0; i < n; i++) f[i * 5 + k] = (sum += undo(step[i])) / 2047.5 - 1; }
    const index = new Uint16Array(m), back = file.words(m);
    let high = -1;
    for (let i = 0; i < m; i++) { index[i] = high + 1 - back[i]; if (index[i] > high) high = index[i]; }
    const ox = file.signed(n), oy = file.signed(n), groove = file.signed(n);
    for (let i = 0; i < n; i++) {
      let x = ox[i] / 127, y = oy[i] / 127; const z = 1 - Math.abs(x) - Math.abs(y);
      if (z < 0) [x, y] = [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1)];
      const l = 127 / Math.hypot(x, y, z), o = i * 20 + 12;
      s[o] = x * l; s[o + 1] = y * l; s[o + 2] = z * l; s[o + 4] = groove[i];
    }
    this.ranges = file.head.ranges; this.triangles = m / 3;
    for (const [label, side, from, count] of this.ranges) if (NAMES[label]) { // The middle of each region on each side, for its number.
      const c = [0, 0, 0]; for (let i = from; i < from + count; i++) for (let k = 0; k < 3; k++) c[k] += f[index[i] * 5 + k] / count;
      (this.middles[NAMES[label]] ||= [])[side] = c;
    }
    this.studio.build(() => {
      const gl = this.studio.gl; this.shader = this.studio.program(VERTEX, FRAGMENT);
      this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, at, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 20, 12);
      gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.BYTE, true, 20, 16);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
    });
    this.loaded = true;
  }
  /** A second picture of the same brain, without loading it twice. */
  borrow(from) { for (const k of ["vao", "shader", "ranges", "middles", "triangles", "loaded"]) Object.defineProperty(this, k, { get: () => from[k] }); }
  set(state) { Object.assign(this.state, state); }
  get still() { return Math.abs(this.gap - this.goal.gap) + Math.abs(this.clear - this.goal.clear) < .004; }
  get goal() { return { gap: this.state.mode === "open" ? 1 : 0, clear: this.state.mode === "inside" ? 1 : 0 }; }
  step(ms, moving) { const k = moving && !this.still ? 1 - Math.exp(-ms / 170) : 1; this.gap += (this.goal.gap - this.gap) * k; this.clear += (this.goal.clear - this.clear) * k; }
  use(eye) {
    const { gl } = this.studio, { p, at } = this.shader, r = eye.r;
    gl.useProgram(p); gl.bindVertexArray(this.vao);
    gl.uniformMatrix4fv(at.view, false, eye.m); gl.uniformMatrix3fv(at.turn, false, [r[0], r[3], r[6], r[1], r[4], r[7], r[2], r[5], r[8]]);
    return at;
  }
  part(at, [, side, from, count]) { const { gl } = this.studio; gl.uniform4f(at.fold, ...this.fold(side)); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, from * 2); }
  /** The halves open like a book, so their inner faces turn to the front. */
  fold(side) { const s = side === 2 ? 0 : side ? 1 : -1, turn = this.gap * -1.25 * s; return [.3 * s, .62 * this.gap * s, Math.cos(turn), Math.sin(turn)]; }
  /** Where a point ends up once the halves have moved. */
  moved(p, side) { const [mid, slide, c, s] = this.fold(side), x = p[0] - mid; return [c * x + s * p[2] + mid + slide, p[1], -s * x + c * p[2]]; }
  solid([label]) { return this.clear < .5 || label > 1 && this.state.on.includes(NAMES[label]) || label > 1 && this.state.chosen === NAMES[label]; }
  paint(eye) {
    if (!this.loaded) return;
    const { gl } = this.studio, at = this.use(eye), { on, chosen } = this.state;
    gl.uniform3f(at.id, 0, 0, 0); gl.uniform1f(at.wipe, this.wipe);
    const paint = (r, glass) => { const name = NAMES[r[0]]; gl.uniform1f(at.glass, glass); gl.uniform1f(at.lit, on.includes(name) ? 1 : 0); gl.uniform1f(at.chosen, name && chosen === name ? 1 : 0); gl.uniform1f(at.quiet, chosen && chosen !== name ? 1 : 0); this.part(at, r); };
    const firm = this.ranges.filter(r => this.solid(r)), glass = this.ranges.filter(r => !this.solid(r));
    for (const r of firm) paint(r, 0);
    if (glass.length) { // Only the nearest layer of glass is drawn, so the folds don't pile up.
      gl.colorMask(false, false, false, false); for (const r of glass) paint(r, 1);
      gl.colorMask(true, true, true, true); gl.depthMask(false); for (const r of glass) paint(r, 1);
      gl.depthMask(true);
    }
  }
  /** Which region is under this point? Solid parts win over glass. */
  pick(eye, x, y) {
    if (!this.loaded || !this.studio.ready) return null;
    const { gl } = this.studio;
    this.studio.begin(eye.w, eye.h); gl.scissor(x, eye.h - 1 - y, 1, 1); gl.disable(gl.BLEND);
    const at = this.use(eye), out = new Uint8Array(4); gl.uniform1f(at.wipe, -9);
    const pass = list => { gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); for (const r of list) { gl.uniform3f(at.id, (r[0] + 1) / 20, 0, 0); this.part(at, r); } gl.readPixels(x, eye.h - 1 - y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, out); return out[3] > 100 ? Math.round(out[0] / 255 * 20) - 1 : -1; };
    let hit = pass(this.ranges.filter(r => this.solid(r)));
    if (hit < 0) hit = pass(this.ranges.filter(r => !this.solid(r)));
    return hit < 0 ? null : { label: hit, region: NAMES[hit] || null };
  }
}
