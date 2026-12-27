// The optional soundtrack. Nothing is downloaded or heard until someone asks for it.
// The file is never changed. The piece fades to silence at the end and opens quietly, which would
// leave a two-second hole at every repeat, so each pass begins while the last one is dying away.
export const OVERLAP = 1.9; // seconds. Every note of every pass is still heard in full.

/** Where the music starts and ends once decoded. MP3 adds a little silence at each end and notes how much. */
export function loopPoints(file, buffer) {
  const b = new Uint8Array(file), text = (at, n) => String.fromCharCode(...b.subarray(at, at + n)), long = at => (b[at] << 24 | b[at + 1] << 16 | b[at + 2] << 8 | b[at + 3]) >>> 0;
  let at = -1;
  for (let i = 0; i < 4096 && at < 0; i++) if (b[i] === 73 && text(i, 4) === "Info" || b[i] === 88 && text(i, 4) === "Xing") at = i;
  if (at < 0) return [0, buffer.duration];
  const has = long(at + 4), frames = long(at + 8), p = at + 8 + (has & 1 ? 4 : 0) + (has & 2 ? 4 : 0) + (has & 4 ? 100 : 0) + (has & 8 ? 4 : 0) + 21;
  const before = b[p] << 4 | b[p + 1] >> 4, after = (b[p + 1] & 15) << 8 | b[p + 2], rate = 44100, music = (frames * 1152 - before - after) / rate;
  const extra = buffer.duration - music; // Most browsers have already trimmed it. Trim it here for any that haven't.
  if (extra < .002) return [0, Math.min(music, buffer.duration)];
  const start = Math.min(extra, (before + 529) / rate);
  return [start, start + music];
}

/** Lays the dying end over the quiet opening, in memory, and returns the seamless loop. */
export function overlap(buffer, [from, to], seconds = OVERLAP) {
  const rate = buffer.sampleRate, n = Math.round(seconds * rate), a = Math.round(from * rate), b = Math.min(buffer.length, Math.round(to * rate));
  if (b - a < 4 * n) return [from, to];
  for (let c = 0; c < buffer.numberOfChannels; c++) { const d = buffer.getChannelData(c); for (let i = 0; i < n; i++) d[a + i] += d[b - n + i]; }
  return [a / rate, (b - n) / rate];
}

export class Soundtrack {
  constructor(url, changed) { this.url = url; this.changed = changed; this.state = "off"; this.volume = .3; this.place = 0; } // off, loading, on, unavailable
  async play() {
    if (this.state === "on") return;
    this.wanted = true; clearTimeout(this.rest);
    if (this.source) { this.fade(this.volume, .3); return this.tell("on"); } // Still fading out: turn the same stream back up.
    this.tell("loading");
    if (this.busy) return; // Already on its way: tapping again never starts a second stream.
    this.busy = true;
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!this.context) { this.context = new Context(); this.gain = this.context.createGain(); this.gain.gain.value = 0; this.gain.connect(this.context.destination); }
      await Promise.race([this.context.resume(), new Promise((_, no) => setTimeout(() => no(new Error("The browser did not allow sound")), 4000))]);
      if (!this.buffer) {
        const answer = await fetch(this.url); if (!answer.ok) throw new Error(String(answer.status));
        const file = await answer.arrayBuffer(), copy = file.slice(0); // Decoding empties the original.
        this.buffer = await new Promise((yes, no) => this.context.decodeAudioData(file, yes, no)?.catch?.(no));
        this.loop = overlap(this.buffer, loopPoints(copy, this.buffer));
      }
      if (!this.wanted) { this.context.suspend(); return this.tell("off"); }
      const s = this.source = this.context.createBufferSource(), [from, to] = this.loop;
      s.buffer = this.buffer; s.loop = true; s.loopStart = from; s.loopEnd = to; s.connect(this.gain);
      this.began = this.context.currentTime - this.place; s.start(0, from + this.place); this.fade(this.volume, .8); this.tell("on");
    } catch (error) { const asked = this.wanted; this.wanted = false; this.reason = error; this.context?.suspend?.(); this.tell(asked ? "unavailable" : "off"); }
    finally { this.busy = false; }
  }
  /** Fades out and remembers the place. The stream ends only once it is silent, so there is never a second one. */
  pause() {
    this.wanted = false;
    if (this.state === "loading") return this.tell("off");
    if (this.state !== "on") return;
    this.place = this.position; this.fade(0, .25); clearTimeout(this.rest);
    this.rest = setTimeout(() => { this.source.stop(); this.source.disconnect(); this.source = null; this.context.suspend(); }, 350); this.tell("off");
  }
  get position() { const span = this.loop[1] - this.loop[0]; return ((this.context.currentTime - this.began) % span + span) % span; }
  fade(to, seconds) { const g = this.gain.gain, now = this.context.currentTime; g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(to, now + seconds); }
  loud(v) { this.volume = v; if (this.state === "on") this.fade(v, .08); }
  /** Quiet while the page is out of sight, back when it returns. */
  away(hidden) { if (hidden && (this.state === "on" || this.state === "loading")) { this.pause(); this.later = true; } else if (!hidden && this.later) { this.later = false; this.play(); } }
  tell(state) { this.state = state; this.changed(this); }
}
