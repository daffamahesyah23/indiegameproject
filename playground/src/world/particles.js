// Environmental particles on the CPU, drawn as whole art pixels. One shared wind moves all of them, so the dust, the
// rain's slant, the leaves and the grass agree. Each particle is emitted as points: [x, y, r, g, b, mode], where
// mode 0 = lit (it shows only as much as the light where it is: dust in a sunbeam, rain under a lamp) and
// mode 0.5 = rain (lit, plus a faint sheen of its own), mode 1 = emissive (fireflies, embers: they glow and feed the bloom).

import { rng } from '../core/pixel.js';

export function windAt(t) { return 0.55 + 0.35 * Math.sin(t * 0.13) + 0.18 * Math.sin(t * 0.71 + 1.2); }

export class Particles {
  constructor(world, view) {
    this.world = world; this.view = view; this.r = rng(99);
    this.dust = []; this.flies = []; this.rain = []; this.splash = []; this.embers = []; this.leaves = [];
    this.out = new Float32Array(6 * 6000); this.count = 0;
    this.lights = [];
  }

  /** keep each pool at its target size */
  _fill(pool, n, make) { while (pool.length < n) pool.push(make(true)); if (pool.length > n) pool.length = n; }

  update(dt, t, camX, s) {
    const r = this.r, V = this.view, W = this.world, wind = windAt(t), d = s.particles;
    // dust: slow motes in a box around the view, drifting with the wind, bobbing
    this._fill(this.dust, s.dust ? Math.round(90 * d) : 0, () => ({ x: camX + r.range(-20, V.w + 20), y: r.range(40, W.footY + 10), ph: r.range(0, 6.28), sp: r.range(0.4, 1) }));
    for (const p of this.dust) {
      p.x += (wind * 4 * p.sp + Math.sin(t * 0.7 + p.ph) * 1.5) * dt;
      p.y += Math.sin(t * 0.9 + p.ph * 2) * 1.2 * dt - 0.4 * dt;
      if (p.x < camX - 24) p.x += V.w + 44; if (p.x > camX + V.w + 24) p.x -= V.w + 44;
      if (p.y < 30) p.y = W.footY + 8;
    }
    // fireflies: wander near the ground and the bushes, blink in held steps
    this._fill(this.flies, s.fireflies ? Math.round(18 * d) : 0, () => ({ x: camX + r.range(0, V.w), y: r.range(W.footY - 60, W.footY + 6), vx: 0, vy: 0, ph: r.range(0, 10), per: r.range(2.5, 5) }));
    this.lights.length = 0;
    for (const p of this.flies) {
      p.vx += r.range(-1, 1) * 30 * dt; p.vy += r.range(-1, 1) * 24 * dt;
      p.vx *= 0.96; p.vy *= 0.96; p.vx = Math.max(-9, Math.min(9, p.vx)); p.vy = Math.max(-6, Math.min(6, p.vy));
      p.x += (p.vx + wind * 1.5) * dt; p.y += p.vy * dt;
      if (p.y < W.footY - 80) p.vy += 8 * dt; if (p.y > W.footY + 10) p.vy -= 8 * dt;
      if (p.x < camX - 30) p.x += V.w + 60; if (p.x > camX + V.w + 30) p.x -= V.w + 60;
      const ph = ((t + p.ph) % p.per) / p.per;
      p.on = ph < 0.45 ? Math.round(Math.sin(ph / 0.45 * Math.PI) * 4) / 4 : 0;   // held steps, not a smooth fade
      if (p.on > 0) this.lights.push({ x: p.x, y: p.y, b: p.on });
    }
    // rain: streaks falling in screen space, slanted by the wind; splashes where they land
    this._fill(this.rain, s.rain ? Math.round(360 * d) : 0, () => ({ x: r.range(-30, V.w + 30), y: r.range(-V.h, V.h), sp: r.range(230, 300), z: r.range(0.6, 1) }));
    this.camPrev ??= camX; const dCam = camX - this.camPrev; this.camPrev = camX;
    for (const p of this.rain) {
      p.x += (-dCam * p.z) + wind * 50 * p.z * dt; p.y += p.sp * p.z * dt;
      const ground = W.footY + (p.z - 0.6) * 40;
      if (p.y > ground) {
        if (r() < 0.5) this.splash.push({ x: p.x, y: ground, t: 0 });
        p.y = r.range(-40, -4); p.x = r.range(-30, V.w + 30);
      }
      if (p.x > V.w + 40) p.x -= V.w + 70; if (p.x < -40) p.x += V.w + 70;
    }
    for (const q of this.splash) q.t += dt;
    this.splash = this.splash.filter((q) => q.t < 0.12);
    // embers from the campfire: rise, waver, fade in steps
    const fire = W.fire;
    if (s.embers && s.fireOn) { this.emberAcc = (this.emberAcc ?? 0) + dt * 9 * d; while (this.emberAcc > 1) { this.emberAcc--; this.embers.push({ x: fire.x + r.range(-3, 3), y: fire.y - 6, vx: r.range(-4, 4), vy: r.range(-26, -14), life: 0, max: r.range(0.8, 2) }); } }
    for (const e of this.embers) { e.life += dt; e.vx += (wind * 10 + Math.sin(e.life * 7 + e.max * 9) * 20) * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.vy *= 0.995; }
    this.embers = this.embers.filter((e) => e.life < e.max);
    // leaves: drift down from the canopies, spinning (two-px flakes that flip)
    const trees = W.casters.filter((c) => c.kind === 'tree');
    if (s.leaves) { this.leafAcc = (this.leafAcc ?? 0) + dt * 1.6 * d; while (this.leafAcc > 1) { this.leafAcc--; const tr = r.pick(trees); this.leaves.push({ x: r.range(tr.x0, tr.x1), y: tr.top + r.range(4, 20), ph: r.range(0, 6), c: r.pick([[0.62, 0.56, 0.22], [0.72, 0.42, 0.16], [0.42, 0.56, 0.22]]) }); } }
    for (const l of this.leaves) { l.y += 11 * dt; l.x += (wind * 14 + Math.sin(t * 2 + l.ph) * 10) * dt; }
    this.leaves = this.leaves.filter((l) => l.y < W.footY + 8);
  }

  /** points for this frame, in screen px: `add` (light: lit or emissive) and `solid` (painted into the scene, lit like it) */
  build(camX, s, look) {
    const o = this.out; let n = 0;
    const put = (x, y, c, mode) => { if (n >= o.length) return; o[n++] = Math.floor(x) + 0.5; o[n++] = Math.floor(y) + 0.5; o[n++] = c[0]; o[n++] = c[1]; o[n++] = c[2]; o[n++] = mode; };
    this.solidOut ??= new Float32Array(6 * 1000); let m = 0; const so = this.solidOut;
    const solid = (x, y, c) => { if (m >= so.length) return; so[m++] = Math.floor(x) + 0.5; so[m++] = Math.floor(y) + 0.5; so[m++] = c[0]; so[m++] = c[1]; so[m++] = c[2]; so[m++] = 0; };
    for (const p of this.dust) put(p.x - camX, p.y, [0.55, 0.52, 0.45], 0);
    for (const p of this.flies) if (p.on > 0) {
      const g = [0.75 * p.on, 1.0 * p.on, 0.45 * p.on];
      put(p.x - camX, p.y, g, 1);
      if (p.on > 0.7) { const h = [g[0] * 0.35, g[1] * 0.35, g[2] * 0.35]; put(p.x - camX + 1, p.y, h, 1); put(p.x - camX - 1, p.y, h, 1); put(p.x - camX, p.y + 1, h, 1); put(p.x - camX, p.y - 1, h, 1); }
    }
    const rc = look.rainRGB;
    for (const p of this.rain) { const len = p.z > 0.85 ? 4 : 3; for (let k = 0; k < len; k++) put(p.x - k * 0.25, p.y - k, [rc[0] * p.z, rc[1] * p.z, rc[2] * p.z], 0.5); }
    for (const q of this.splash) { const k = q.t < 0.06 ? 1 : 2; put(q.x - k, q.y - 1, rc, 0.5); put(q.x + k, q.y - 1, rc, 0.5); }
    for (const e of this.embers) {
      const f = 1 - e.life / e.max, step = Math.ceil(f * 3) / 3;
      put(e.x - camX, e.y, [1.0 * step, 0.55 * step * step, 0.18 * step * step], 1);
    }
    for (const l of this.leaves) { const flip = Math.sin(l.y * 0.4 + l.ph) > 0; solid(l.x - camX, l.y, l.c); if (flip) solid(l.x - camX + 1, l.y, l.c); }
    this.count = (n + m) / 6;
    return { add: o.subarray(0, n), solid: so.subarray(0, m) };
  }
}
