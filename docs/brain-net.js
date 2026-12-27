// The software network as a volume: an outline of points, eight clusters inside it, and fibres
// between them. It illustrates connectedness. No link has a measured strength, and no cluster
// stands for a brain region. The same seed gives the same network every time.
import { unpack } from "./brain-3d.js";

// Where each function sits: x right, y up, z back. "repair" is outside the outline on purpose.
export const HUBS = {
  judgment: [-.2, .24, -.64], uncertainty: [-.3, .5, -.1], time: [.27, .48, .3], memory: [-.36, .02, .34],
  expression: [.33, .1, -.46], safeguards: [.04, .16, .02], correction: [.3, .04, .62], repair: [.02, -.6, -.74],
};
const IDS = Object.keys(HUBS), CLUSTER = 8; // Cluster 8 is a small one beside memory.
export const CLUSTER_AT = [-.47, -.2, .2];
const TRACTS = [["judgment", "uncertainty"], ["judgment", "expression"], ["judgment", "safeguards"], ["uncertainty", "time"], ["uncertainty", "memory"], ["uncertainty", "expression"], ["uncertainty", "safeguards"],
  ["time", "memory"], ["time", "correction"], ["time", "safeguards"], ["memory", "correction"], ["memory", "expression"], ["memory", "safeguards"], ["expression", "safeguards"], ["expression", "correction"], ["safeguards", "correction"], ["uncertainty", "correction"]];
const COLOR = { ice: [.61, .83, .97], amber: [1, .62, .21], green: [.18, .89, .6], gold: [1, .77, .37], violet: [.8, .52, 1], dawn: [1, .95, .84] };

// Moving pictures the whole network can play, one at a time. They are artistic and measure nothing.
// end: seconds until it is over. hold: the moment shown instead when motion is off. paths: extra routes, with a delay each.
export const SHOWS = {
  dim: { n: 1, end: 15, hold: 4, paths: [] },
  joy: { n: 2, end: 7, hold: 2.6, speed: 1.1, how: "live", color: "gold", paths: TRACTS.map(t => [...t, 0]) },
  confusion: { n: 3, end: 7.5, hold: 3.2, speed: .8, how: "dashed", color: "violet", paths: [["uncertainty", "memory", 0], ["uncertainty", "time", .3], ["uncertainty", "expression", .7], ["uncertainty", "judgment", 1.1], ["uncertainty", "correction", 1.4], ["uncertainty", "safeguards", 1.8]] },
  hope: { n: 4, end: 8, hold: 4.2, speed: .5, how: "live", color: "dawn", paths: [["memory", "safeguards", 0], ["memory", "time", .3], ["safeguards", "uncertainty", .6], ["uncertainty", "judgment", 1], ["time", "uncertainty", 1]] },
};
const step01 = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** How much of a show is left at t seconds: 1, then a gentle settling to 0. */
const settling = (kind, t) => kind === "joy" ? 1 - step01(5.2, 7, t) : kind === "confusion" ? step01(0, 1, t) * (1 - step01(5.6, 7.5, t)) : kind === "hope" ? 1 - step01(5.8, 8, t) : 0;
/** The shader's lamp and tint, for drawing without WebGL. Returns brightness, colour and how much of that colour. */
function look(show, [x, y, z], group) {
  const { kind, t, power } = show;
  if (kind === "dim") {
    const near = (a, more) => distance([x, y, z], a) + more, field = Math.min(near(HUBS.judgment, 0), near(HUBS.correction, .3), near(HUBS.uncertainty, .5)) + (group < 0 ? .3 : 0);
    const down = step01(0, 1, (t - 1 - distance([x, y, z], CLUSTER_AT) * .35) / 1.2), up = step01(0, .4, (t - 5) * .21 - field);
    return [1 - .95 * down * (1 - up) * power, COLOR.ice, 0];
  }
  const left = settling(kind, t) * power, r = Math.hypot(x, y, z * .85);
  if (kind === "joy") { const wave = .5 + .5 * Math.sin(r * 8 - 6 * Math.sin(t * .56)); return [1, mix(mix([1, .4, .68], COLOR.gold, step01(.25, .75, wave)), [1, .62, .86], step01(4.4, 5.8, t)), step01(0, .45, t * 1.25 - r) * left]; }
  if (kind === "confusion") { const patch = step01(.2, 1.6, Math.sin(x * 5 + t * .9) + Math.sin(z * 4 - t * .7) + Math.sin(y * 6 + t * .5)); return [1, mix([.52, .26, .98], [.86, .58, 1], patch), (.35 + .65 * patch) * left]; }
  return [1, mix(mix(COLOR.gold, COLOR.dawn, step01(-.5, .5, y)), [.95, .95, 1], step01(4.6, 6.4, t)), step01(0, .5, t * .55 - .9 - y) * left];
}

function random(seed) {
  return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** A bowed line between two points, the same one every time for the same pair. */
function curve(a, b, bow, n) {
  const mid = mix(a, b, .5).map((v, i) => v + bow[i]), out = [];
  for (let i = 0; i <= n; i++) { const t = i / n; out.push(mix(mix(a, mid, t), mix(mid, b, t), t)); }
  return out;
}
function bowOf(from, to) { // Fibres bow up and outward, or down when the repair station is involved.
  const a = HUBS[from], b = HUBS[to], far = distance(a, b), mid = mix(a, b, .5);
  if (from === "repair" || to === "repair") return [.1, -.05, -.2];
  const side = IDS.indexOf(from) + IDS.indexOf(to);
  return [mid[0] * .5 + (side % 2 ? .1 : -.1) * far, .3 * far, mid[2] * .35 * far];
}

/** Everything that never changes. outline is null if its file didn't load; the clusters still work. */
function geometry(outline) {
  const next = random(3036), bell = () => (next() + next() + next()) * 2 / 3 - 1;
  const lines = [], dots = []; // line: ax ay az bx by bz | facing a, facing b, group, kind   dot: x y z size | facing, group
  const line = (a, b, fa, fb, group, kind) => lines.push(...a, ...b, fa, fb, group, kind);
  const skin = [];
  if (outline) {
    for (let i = 0; i < outline.points.length; i += 3) { const p = [...outline.points.slice(i, i + 3)]; skin.push(p); dots.push(...p, .0052 + next() ** 6 * .008, i / 3, -1); }
    for (let i = 0; i < outline.links.length; i += 2) line(skin[outline.links[i]], skin[outline.links[i + 1]], outline.links[i], outline.links[i + 1], -1, 0);
  }
  const clusters = {};
  const cluster = (group, at, count, wide) => {
    const own = [at];
    for (let tries = 0; own.length < count && tries < 4000; tries++) { const p = at.map(v => v + bell() * wide); if (own.every(q => distance(p, q) > wide * .26)) own.push(p); }
    own.forEach((p, i) => {
      if (i) dots.push(...p, (group === CLUSTER ? .0085 : .0075) + next() * .0055, -1, group);
      own.map((q, j) => [distance(p, q), j]).sort((a, b) => a[0] - b[0]).slice(1, 4).forEach(([, j]) => { if (i < j || !(i % 3)) line(p, own[j], -1, -1, group, 1); });
    });
    return own;
  };
  for (const [i, id] of IDS.entries()) clusters[id] = cluster(i, HUBS[id], id === "repair" ? 20 : 58, id === "repair" ? .1 : .2);
  const small = cluster(CLUSTER, CLUSTER_AT, 13, .075);
  for (const k of [2, 5, 8]) { const c = curve(small[k], clusters.memory[k * 3], [-.03, .02, 0], 6); c.slice(1).forEach((p, i) => line(c[i], p, -1, -1, CLUSTER, 1)); }
  for (const [from, to] of TRACTS) for (let s = 0; s < 6; s++) { // Loose bundles, like fibres in a cable.
    const a = clusters[from][1 + Math.floor(next() * 40)], b = clusters[to][1 + Math.floor(next() * 40)], bow = bowOf(from, to).map(v => v * (.7 + next() * .8) + bell() * .05), c = curve(a, b, bow, 14);
    c.slice(1).forEach((p, i) => line(c[i], p, -1, -1, IDS.indexOf(from), 2 + IDS.indexOf(to) / 10));
  }
  if (skin.length) for (const [i, id] of IDS.entries()) if (id !== "repair") for (let s = 0; s < 15; s++) { // Reaching out to the outline.
    let best = null;
    for (let k = 0; k < 9; k++) { const p = skin[Math.floor(next() * skin.length)]; if (!best || distance(p, HUBS[id]) < distance(best, HUBS[id])) best = p; }
    const a = clusters[id][1 + Math.floor(next() * 40)], c = curve(a, best, [bell() * .07, bell() * .07, bell() * .07], 7);
    c.slice(1).forEach((p, k) => line(c[k], p, -1, -1, i, 1));
  }
  const normal = i => i < 0 ? [0, 0, 0] : [outline.normals[i * 3], outline.normals[i * 3 + 1], outline.normals[i * 3 + 2]];
  const L = new Float32Array(lines.length / 10 * 14), D = new Float32Array(dots.length / 6 * 8);
  for (let i = 0, o = 0; i < lines.length; i += 10, o += 14) L.set([...lines.slice(i, i + 6), ...normal(lines[i + 6]), ...normal(lines[i + 7]), lines[i + 8], lines[i + 9]], o);
  for (let i = 0, o = 0; i < dots.length; i += 6, o += 8) D.set([...dots.slice(i, i + 4), ...normal(dots[i + 4]), dots[i + 5]], o);
  return { lines: L, dots: D };
}

const LIGHT = `
uniform vec4 show; // which one, seconds, strength, how much is left
float lamp(vec3 p, float group) { // Dims outward from one point. Light returns from three others, and the outline last.
  if (show.x < .5 || show.x > 1.5) return 1.;
  float down = smoothstep(0., 1., (show.y - 1. - distance(p, vec3(${CLUSTER_AT})) * .35) / 1.2);
  float field = min(min(distance(p, vec3(${HUBS.judgment})), distance(p, vec3(${HUBS.correction})) + .3), distance(p, vec3(${HUBS.uncertainty})) + .5) + (group < -.5 ? .3 : 0.);
  return 1. - .95 * down * (1. - smoothstep(0., .4, (show.y - 5.) * .21 - field)) * show.z;
}
vec4 tone(vec3 p) { // The colour a show gives this point, and how much of it.
  float t = show.y, left = show.w;
  if (show.x < 1.5) return vec4(0);
  if (show.x < 2.5) { float r = length(p * vec3(1, 1, .85)), wave = .5 + .5 * sin(r * 8. - 6. * sin(t * .56)); return vec4(mix(mix(vec3(1., .4, .68), vec3(1., .77, .37), smoothstep(.25, .75, wave)), vec3(1., .62, .86), smoothstep(4.4, 5.8, t)), smoothstep(0., .45, t * 1.25 - r) * left); }
  if (show.x < 3.5) { float patch_ = smoothstep(.2, 1.6, sin(p.x * 5. + t * .9) + sin(p.z * 4. - t * .7) + sin(p.y * 6. + t * .5)); return vec4(mix(vec3(.52, .26, .98), vec3(.86, .58, 1.), patch_), (.35 + .65 * patch_) * left); }
  return vec4(mix(mix(vec3(1., .77, .37), vec3(1., .95, .84), smoothstep(-.5, .5, p.y)), vec3(.95, .95, 1.), smoothstep(4.6, 6.4, t)), smoothstep(0., .5, t * .55 - .9 - p.y) * left);
}`;
const COMMON = LIGHT + `
uniform mat4 view; uniform vec3 toward; uniform vec4 state[9]; uniform vec4 mood; uniform vec4 rose; uniform float wipe; uniform float form; // state: colour and brightness. mood: outline, inside, fade
vec3 place(vec3 p) { // First light: every point drifts in from somewhere nearby.
  if (form >= 1.) return p;
  vec3 h = fract(sin(vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)))) * 437.585) - .5;
  return p + h * vec3(1.3, 1.1, 1.4) * (1. - smoothstep(0., 1., clamp(form * 1.6 - (h.x + .5) * .6, 0., 1.)));
}
float veil(vec4 at) { return wipe < -5. ? 1. : smoothstep(wipe - .28, wipe + .16, at.x / at.w - at.y / at.w * .22); }
float haze(float w) { return smoothstep(5.45, 3.05, w); }
vec4 shade(vec3 p, vec3 normal, float w, float group, float kind) {
  float h = haze(w); vec3 c = mix(vec3(.2, .3, .72), vec3(.66, .84, 1.), h); float a;
  if (group < -.5) { float f = dot(normal, toward); a = mix(.05, .5, smoothstep(-.3, .75, f)) * (.35 + .65 * h) * mood.x; }
  else {
    int g = int(group + .5); vec4 s = state[g];
    a = (.09 + .25 * h) * mood.y;
    if (kind > 1.5) { a *= .5; s.a = min(s.a, state[int(fract(kind) * 10. + .5)].a); }
    c = mix(c, s.rgb, min(1., abs(s.a) * .85)); a *= s.a < 0. ? .3 : 1. + 2.6 * s.a;
    if (g == 8) { c = mix(mix(c, vec3(.78, .5, .58), rose.x), vec3(.035, .03, .045), rose.z); c = mix(c, vec3(1., .56, .72), rose.y); a = mix(a * 1.5, .92, max(rose.z, rose.y * .8)); return vec4(c * a, a); }
  }
  if (show.x > .5) { vec4 m = tone(p); c = mix(c, m.rgb, m.a * .92); a = min(1., a * (1. + 1.5 * m.a)); }
  return vec4(c * a, a) * lamp(p, group);
}`;
const LINE_V = `layout(location=0) in vec2 corner; layout(location=1) in vec3 a; layout(location=2) in vec3 b; layout(location=3) in vec3 na; layout(location=4) in vec3 nb; layout(location=5) in vec2 kind;
uniform vec2 size; uniform float unit; out vec4 tint; out float across; out float wide;` + COMMON + `
void main() {
  vec4 p = view * vec4(place(a), 1.), q = view * vec4(place(b), 1.); vec4 at = corner.x < .5 ? p : q;
  vec2 dir = (q.xy / q.w - p.xy / p.w) * size; dir = length(dir) > 1e-4 ? normalize(dir) : vec2(1, 0);
  float w = unit * (kind.x < -.5 ? .0042 : .0036) / at.w * 3.6; wide = max(w, 1.1) * .5 + .8;
  tint = shade(corner.x < .5 ? a : b, corner.x < .5 ? na : nb, at.w, kind.x, kind.y) * min(1., w / 1.1) * veil(at) * smoothstep(.55, 1., form); across = corner.y * wide;
  at.xy += vec2(-dir.y, dir.x) * corner.y * wide / size * 2. * at.w; gl_Position = at;
}`;
const LINE_F = `in vec4 tint; in float across; in float wide; out vec4 color; void main() { color = tint * smoothstep(wide, wide - 1.3, abs(across)); if (color.a < .003) discard; }`;
const DOT_V = `layout(location=0) in vec4 at; layout(location=1) in vec3 normal; layout(location=2) in float group;
uniform float unit; out vec4 tint; out float px;` + COMMON + `
void main() { gl_Position = view * vec4(place(at.xyz), 1.); px = max(at.w * unit * 2. / gl_Position.w * 3.6, 1.6); gl_PointSize = px + 1.; tint = shade(at.xyz, normal, gl_Position.w, group, 1.); tint = min(tint * 1.9, vec4(tint.rgb / max(tint.a, .001), 1.)) * veil(gl_Position) * smoothstep(0., .3, form); }`;
const DOT_F = `in vec4 tint; in float px; out vec4 color; void main() { float d = length(gl_PointCoord - .5) * (px + 1.); color = tint * smoothstep(px * .5 + .5, px * .5 - .7, d); if (color.a < .01) discard; }`;
// Lit routes: thick strands with a travelling light, or dashes.
const ROUTE_V = `layout(location=0) in vec2 corner; layout(location=1) in vec4 a; layout(location=2) in vec4 b; layout(location=3) in vec4 look;
uniform mat4 view; uniform vec2 size; uniform float unit; out vec4 tint; out float along; out float across; out float dash; out float wide;` + LIGHT + `
void main() {
  vec4 p = view * vec4(a.xyz, 1.), q = view * vec4(b.xyz, 1.); vec4 at = corner.x < .5 ? p : q;
  vec2 dir = normalize((q.xy / q.w - p.xy / p.w) * size + vec2(1e-5)); wide = max(unit * .0175 * look.w / at.w * 3.6, 1.4);
  along = corner.x < .5 ? a.w : b.w; across = corner.y; dash = fract(look.w) > .45 ? 1. : 0.;
  tint = vec4(look.rgb, (.45 + .55 * smoothstep(5.3, 3.2, at.w)) * lamp(corner.x < .5 ? a.xyz : b.xyz, 0.)); at.xy += vec2(-dir.y, dir.x) * corner.y * wide / size * 2. * at.w; gl_Position = at;
}`;
const ROUTE_F = `in vec4 tint; in float along; in float across; in float dash; in float wide; out vec4 color; uniform float time, live, reach, part;
void main() {
  float d = abs(across), core = smoothstep(.34, .2, d), glow = (1. - d) * (1. - d) * .5, run = exp(-pow(fract(along * .5 - time + .5) - .5, 2.) * 160.) * live;
  if (dash > .5 && fract(along * 5.5) > .56) discard;
  vec3 c = mix(tint.rgb, vec3(1), core * (.3 + run * .7)); float a = min(1., (core * .95 + glow * (.75 + run)) * tint.a * mix(.62, 1., max(run, live * .3 + .4))) * part * smoothstep(0., .25, reach - along);
  color = vec4(c * a, a);
}`;
// Function markers: shaded spheres that really do pass in front of and behind each other.
const MARK_V = `layout(location=0) in vec4 at; layout(location=1) in vec4 look; uniform mat4 view; uniform float unit; out vec4 tint; out float style; out float px; out float dim;` + LIGHT + `
void main() { gl_Position = view * vec4(at.xyz, 1.); px = at.w * unit * 2. / gl_Position.w * 3.6; gl_PointSize = px; vec4 m = tone(at.xyz); dim = lamp(at.xyz, 0.); tint = vec4(mix(look.rgb, m.rgb, m.a * .75), .5 + .5 * smoothstep(5.3, 3.2, gl_Position.w)); style = look.w; }`;
const MARK_F = `in vec4 tint; in float style; in float px; in float dim; out vec4 color; uniform float solid;
void main() {
  vec2 p = (gl_PointCoord - .5) * 2.; float d = length(p), e = 3. / px, ball = .4, a = 0.; vec3 c = tint.rgb;
  if (d < ball) { float z = sqrt(1. - d * d / ball / ball); float l = max(dot(vec3(p / ball * vec2(1, -1), z), normalize(vec3(-.4, .6, .7))), 0.); c = mix(c * .3, mix(c, vec3(1), .4), l); a = solid > .5 ? smoothstep(ball, ball - e, d) : 0.; if (solid > .5 && a < .5) discard; }
  else if (solid > .5) discard;
  else if (style > .5) {
    a = .34 * pow(max(0., 1. - d), 2.);
    float ring = smoothstep(e, 0., abs(d - .66) - .02);
    if (style > 1.5 && style < 2.5) ring *= step(.42, fract(atan(p.y, p.x) * 1.2732 + .2)); // amber: dashed
    if (style > 2.5 && style < 3.5) ring = max(ring, smoothstep(e, 0., abs(d - .84) - .02)); // green: double
    a = max(a, ring * .95);
  }
  a *= tint.a; if (solid < .5) a *= dim; if (a < .01) discard; color = vec4(c * a * (solid > .5 ? dim : 1.), a);
}`;

const STYLE = { ice: 1, amber: 2, green: 3 };

/** The shapes and shaders, shared by every network on the page. */
export class NetShape {
  constructor(studio) { this.studio = studio; this.make(null); }
  async load(url) {
    const file = await unpack(url), n = file.head.points, m = file.head.links, points = new Float32Array(n * 3), normals = new Float32Array(n * 3), links = new Uint16Array(m * 2);
    for (let k = 0; k < 3; k++) { const w = file.words(n); for (let i = 0; i < n; i++) points[i * 3 + k] = w[i] / 2047.5 - 1; }
    const step = file.words(m), gap = file.words(m);
    for (let i = 0, a = 0; i < m; i++) { a += step[i]; links[i * 2] = a; links[i * 2 + 1] = a + gap[i]; }
    const ox = file.signed(n), oy = file.signed(n);
    for (let i = 0; i < n; i++) { let x = ox[i] / 127, y = oy[i] / 127; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) [x, y] = [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1)]; const l = Math.hypot(x, y, z); normals.set([x / l, y / l, z / l], i * 3); }
    this.make({ points, normals, links });
  }
  make(outline) {
    this.data = geometry(outline);
    const again = this.built; this.built = true;
    const upload = () => {
      if (!this.studio.gl) return;
      const { studio } = this, gl = studio.gl, corners = new Float32Array([0, -1, 0, 1, 1, -1, 1, 1]);
      this.programs ||= {};
      Object.assign(this.programs, { line: studio.program(LINE_V, LINE_F), dot: studio.program(DOT_V, DOT_F), route: studio.program(ROUTE_V, ROUTE_F), mark: studio.program(MARK_V, MARK_F) });
      const quads = (data, layout) => { // One small rectangle per line.
        const set = studio.floats(data, layout); gl.bindVertexArray(set.vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, corners, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
        return set;
      };
      this.lines = quads(this.data.lines, [[1, 3, 1], [2, 3, 1], [3, 3, 1], [4, 3, 1], [5, 2, 1]]);
      this.dots = studio.floats(this.data.dots, [[0, 4], [1, 3], [2, 1]]);
      this.routes = quads(new Float32Array(12), [[1, 4, 1], [2, 4, 1], [3, 4, 1]]);
      this.marks = studio.floats(new Float32Array(8), [[0, 4], [1, 4]], studio.gl.DYNAMIC_DRAW);
    };
    if (again) { this.studio.makers[this.studio.makers.indexOf(this.upload)] = upload; upload(); } else if (this.studio.gl) this.studio.build(upload);
    this.upload = upload;
  }
}

/** One network's state. Several can share a NetShape. */
export class Network {
  constructor(shape, { hero = false, cluster = false } = {}) {
    this.shape = shape; this.hero = hero; this.cluster = cluster; this.wipe = -9; this.state = {}; this.glow = new Float32Array(36); this.want = new Float32Array(36); this.mood = [1, 1, 0, 0]; this.goalMood = [1, 1, 0, 0]; this.dirty = true;
    this.rose = { hover: 0, now: [0, 0, 0] }; this.show = this.next = null; this.form = 1;
    this.set({});
  }
  set(state) {
    this.state = state = { lit: {}, paths: [], focus: null, fade: 0, ...state };
    IDS.forEach((id, i) => {
      const c = state.lit[id], away = state.focus && !state.focus.includes(id);
      this.want.set(c ? [...COLOR[c], 1] : [...COLOR.ice, away ? -.75 : 0], i * 4);
    });
    this.want.set([...COLOR.ice, state.focus ? -.75 : 0], 32);
    this.goalMood = [(this.hero ? 1.15 : .8) * (1 - .55 * state.fade), 1 - .35 * state.fade, 0, 0];
    this.strands = this.weave(state.paths);
    const marks = [];
    for (const [id, at] of Object.entries(HUBS)) { const c = state.lit[id], away = state.focus && !state.focus.includes(id); marks.push(...at, c ? .135 : .085, ...(c ? COLOR[c] : away ? [.16, .22, .42] : [.42, .55, .85]), c ? STYLE[c] : id === "repair" ? 2 : 0); }
    this.marks = new Float32Array(marks); this.live = state.paths.some(p => p[3] === "live") ? 1 : 0; this.fresh = true;
  }
  /** Routes between functions, as short pieces of bowed line. late: how far behind the first one it starts. */
  weave(paths, thin = 1) {
    const strands = [];
    for (const [from, to, color, how, late = 0] of paths) {
      const c = COLOR[color], a = HUBS[from], b = HUBS[to], bow = bowOf(from, to), forward = IDS.indexOf(from) < IDS.indexOf(to) ? 1 : -1, count = how === "dashed" || thin < 1 ? 1 : 2;
      for (let s = 0; s < count; s++) {
        const line = curve(a, b, bow.map((v, i) => v + (count > 1 ? (s ? -1 : 1) * [.035, .03, -.03][i] * forward : 0)), 26);
        const thick = how === "dashed" ? 1.5 : how === "live" ? 1.2 * thin : 1.05; let run = late;
        line.slice(1).forEach((p, i) => { const d = distance(line[i], p); strands.push(...line[i], run, ...p, run + d, ...(how === "done" ? c.map(v => v * .72) : c), how === "done" ? .55 - .15 : thick); run += d; });
      }
    }
    return new Float32Array(strands);
  }
  /** Plays one show, or none. Whatever is on now fades out first, so two never overlap. */
  perform(kind, clock, moving) {
    const next = kind ? { kind, power: 1 } : null;
    if (this.show && moving) { this.show.over = true; this.next = next; } else { this.show = null; this.next = next; this.begin(clock, moving); }
    this.settled = false;
  }
  begin(clock, moving) { // Without motion, one still moment stands in for the whole thing.
    const s = this.show = this.next; this.next = null;
    if (!s) return;
    const { hold, paths, color, how } = SHOWS[s.kind];
    s.since = clock - (moving ? 0 : hold * 1000); s.t = (clock - s.since) / 1000;
    s.strands = this.weave(paths.map(([from, to, late]) => [from, to, color, how, late]), .8);
  }
  get still() { return this.settled; }
  step(ms, moving, clock) {
    const k = moving ? 1 - Math.exp(-ms / 150) : 1; let off = 0;
    for (let i = 0; i < 36; i++) { const d = this.want[i] - this.glow[i]; off = Math.max(off, Math.abs(d)); this.glow[i] += d * k; }
    for (let i = 0; i < 2; i++) { const d = this.goalMood[i] - this.mood[i]; off = Math.max(off, Math.abs(d)); this.mood[i] += d * k; }
    if (this.show?.over && (this.show.power -= moving ? ms / 260 : 1) <= 0) this.begin(clock, moving);
    let s = this.show;
    if (s) { s.t = (clock - s.since) / 1000; if (s.kind !== "dim" && s.t >= SHOWS[s.kind].end) s = this.show = null; }
    // The small cluster: one soft swell, then dark until it is put back. Never a flash.
    const dim = s?.kind === "dim" ? s : null, swell = dim ? step01(0, 1, dim.t) * (1 - step01(1, 3, dim.t)) * dim.power : 0;
    this.rose.now = [this.cluster ? .55 + .45 * this.rose.hover : 0, swell * .95, dim ? step01(1, 3, dim.t) * dim.power : 0];
    if (this.form < 1) this.form = moving ? Math.min(1, this.form + ms / 3200) : 1;
    this.settled = off < .004 && this.form === 1 && (!s || !moving || !s.over && s.t > SHOWS[s.kind].end);
  }
  uniforms(program, eye) {
    const { gl } = this.shape.studio, { p, at } = program;
    gl.useProgram(p); gl.uniformMatrix4fv(at.view, false, eye.m); gl.uniform1f(at.unit, eye.pixel / 3.6);
    if (at.wipe) gl.uniform1f(at.wipe, this.wipe);
    if (at.size) gl.uniform2f(at.size, eye.w, eye.h);
    if (at.toward) gl.uniform3f(at.toward, eye.r[6], eye.r[7], eye.r[8]);
    if (at.state) gl.uniform4fv(at.state, this.glow);
    if (at.mood) gl.uniform4fv(at.mood, this.mood);
    if (at.rose) gl.uniform4f(at.rose, ...this.rose.now, 0);
    if (at.form) gl.uniform1f(at.form, this.form);
    const s = this.show;
    if (at.show) gl.uniform4f(at.show, s ? SHOWS[s.kind].n : 0, s ? s.t : 0, s ? s.power : 0, s ? settling(s.kind, s.t) * s.power : 0);
    return at;
  }
  paint(eye, clock) {
    const { shape } = this, { gl } = shape.studio, { programs: P } = shape;
    shape.marks.fill(this.marks); shape.routes.fill(this.strands);
    if (!this.hero) { let at = this.uniforms(P.mark, eye); gl.uniform1f(at.solid, 1); gl.bindVertexArray(shape.marks.vao); gl.drawArrays(gl.POINTS, 0, shape.marks.count); }
    gl.depthMask(false);
    this.uniforms(P.line, eye); gl.bindVertexArray(shape.lines.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, shape.lines.count);
    this.uniforms(P.dot, eye); gl.bindVertexArray(shape.dots.vao); gl.drawArrays(gl.POINTS, 0, shape.dots.count);
    const routes = (live, reach, part) => { if (!shape.routes.count) return; const at = this.uniforms(P.route, eye); gl.uniform1f(at.time, clock / 2600 % 1); gl.uniform1f(at.live, live); gl.uniform1f(at.reach, reach); gl.uniform1f(at.part, part); gl.bindVertexArray(shape.routes.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, shape.routes.count); };
    routes(this.live, 99, step01(.55, 1, this.form));
    const s = this.show;
    if (s?.strands.length) { shape.routes.fill(s.strands); routes(1, s.t * SHOWS[s.kind].speed, settling(s.kind, s.t) * s.power); }
    if (!this.hero) { const at = this.uniforms(P.mark, eye); gl.uniform1f(at.solid, 0); gl.bindVertexArray(shape.marks.vao); gl.drawArrays(gl.POINTS, 0, shape.marks.count); }
    gl.depthMask(true); gl.bindVertexArray(null);
  }
  /** The same network without WebGL: fewer lines, the same places, the same camera. */
  simple(ctx, eye, clock) {
    const { lines, dots } = this.shape.data, css = (c, a) => `rgba(${c.map(v => Math.round(v * 255))},${a})`, far = [[], [], []], groups = new Map(), unit = eye.pixel / 4.1;
    for (let i = 0; i < lines.length; i += 14) {
      const g = lines[i + 12], a = eye.point(lines[i], lines[i + 1], lines[i + 2]), b = eye.point(lines[i + 3], lines[i + 4], lines[i + 5]);
      if (g < 0) { const f = lines[i + 6] * eye.r[6] + lines[i + 7] * eye.r[7] + lines[i + 8] * eye.r[8]; if (f < -.1) continue; far[f > .6 ? 2 : f > .25 ? 1 : 0].push(a, b); }
      else { if (!groups.has(g)) groups.set(g, []); groups.get(g).push(a, b); }
    }
    const show = this.show, dim = p => show ? look(show, p, 0)[0] : 1;
    const stroke = (list, color, w) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i < list.length; i += 2) { ctx.moveTo(list[i][0], list[i][1]); ctx.lineTo(list[i + 1][0], list[i + 1][1]); } ctx.stroke(); };
    const thin = Math.max(1, unit * .0045);
    if (show) { // While something is playing, lines are sorted by the colour they have right now.
      const sorted = new Map(), round = (v, n) => Math.round(v * n) / n; far.length = 0;
      for (let i = 0; i < lines.length; i += 14) {
        const g = lines[i + 12], f = g < 0 ? lines[i + 6] * eye.r[6] + lines[i + 7] * eye.r[7] + lines[i + 8] * eye.r[8] : 1;
        if (g === CLUSTER || f < -.1) continue;
        const at = this.glow[g * 4 + 3], [light, color, much] = look(show, [lines[i], lines[i + 1], lines[i + 2]], g), base = g < 0 ? [.5, .66, .95] : [...this.glow.subarray(g * 4, g * 4 + 3)];
        const key = css(mix(base, color, much * .92).map(v => round(v, 10)), round((g < 0 ? (f > .6 ? .34 : f > .25 ? .2 : .1) * this.mood[0] : at > .5 ? .5 : at < 0 ? .1 : .24) * (1 + much) * light, 25));
        if (!sorted.has(key)) sorted.set(key, []); sorted.get(key).push(eye.point(lines[i], lines[i + 1], lines[i + 2]), eye.point(lines[i + 3], lines[i + 4], lines[i + 5]));
      }
      for (const [color, list] of sorted) stroke(list, color, thin);
      for (const g of groups.keys()) if (g !== CLUSTER) groups.delete(g);
    }
    far.forEach((list, i) => stroke(list, css([.5, .66, .95], [.1, .2, .34][i] * this.mood[0]), thin));
    const r = this.rose.now, pink = mix(mix([.78, .5, .58], [.035, .03, .045], r[2]), [1, .56, .72], r[1]);
    for (const [g, list] of groups) { const s = this.glow.subarray(g * 4, g * 4 + 4); stroke(list, g === CLUSTER ? css(pink, .75) : css([...s.subarray(0, 3)], s[3] > .5 ? .5 : s[3] < 0 ? .1 : .24), thin); }
    for (let i = 0; i < dots.length; i += 8) if (dots[i + 7] >= 0) { const [x, y, , k] = eye.point(dots[i], dots[i + 1], dots[i + 2]), g = dots[i + 7], [light, color, much] = show ? look(show, [dots[i], dots[i + 1], dots[i + 2]], g) : [1, COLOR.ice, 0]; ctx.fillStyle = g === CLUSTER ? css(pink, 1) : css(mix([...this.glow.subarray(g * 4, g * 4 + 3)], color, much), .55 * light); ctx.fillRect(x - dots[i + 3] * k, y - dots[i + 3] * k, dots[i + 3] * k * 2, dots[i + 3] * k * 2); }
    const routes = (s, reach, part) => { for (let i = 0; i < s.length; i += 12) { if (s[i + 3] > reach) continue; const w = s[i + 11], dash = w > 1.4; if (dash && s[i + 3] * 5.5 % 1 > .56) continue; stroke([eye.point(s[i], s[i + 1], s[i + 2]), eye.point(s[i + 4], s[i + 5], s[i + 6])], css([...s.subarray(i + 8, i + 11)], .9 * part * dim([s[i], s[i + 1], s[i + 2]])), Math.max(1.5, unit * .012)); } };
    routes(this.strands, 99, 1); if (show) routes(show.strands, show.t * SHOWS[show.kind].speed, settling(show.kind, show.t) * show.power);
    if (this.hero) return;
    const order = []; for (let i = 0; i < this.marks.length; i += 8) order.push([eye.point(this.marks[i], this.marks[i + 1], this.marks[i + 2]), i]);
    for (const [[x, y, , k], i] of order.sort((a, b) => a[0][2] - b[0][2])) { // Far ones first, so near ones cover them.
      const m = this.marks, radius = m[i + 3] * k * .4, style = m[i + 7], [light, tint, much] = show ? look(show, [m[i], m[i + 1], m[i + 2]], 0) : [1, COLOR.ice, 0], c = mix([m[i + 4], m[i + 5], m[i + 6]], tint, much * .75).map(v => v * light);
      ctx.fillStyle = css(c, 1); ctx.beginPath(); ctx.arc(x, y, radius, 0, 7); ctx.fill();
      if (style) { ctx.strokeStyle = css(c, .95); ctx.lineWidth = Math.max(1.2, unit * .006); ctx.setLineDash(style === 2 ? [radius * .7, radius * .5] : []); for (const ring of style === 3 ? [1.65, 2.1] : [1.65]) { ctx.beginPath(); ctx.arc(x, y, radius * ring, 0, 7); ctx.stroke(); } ctx.setLineDash([]); }
    }
  }
}
