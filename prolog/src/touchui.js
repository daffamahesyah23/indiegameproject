// The touch controls, drawn on the HUD at the art resolution like everything else (whole px, scaled up by a whole
// number with the rest of the picture, so they stay crisp): an analog stick on the left that appears under the thumb
// wherever it lands, an action button on the right that says what it does, and a menu button. Each part is baked once
// into a small canvas: a disc whose edge is lit from the upper left in whole steps (the game's own key), no smooth
// gradients, no outlines drawn with a pen.

const LX = -0.55, LY = -0.83;
export const STICK_R = 21, KNOB_R = 10, TRAVEL = 13, ACT_R = 19;

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
const hex = (c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];

/** a disc of radius r: fn(nx, ny, d) gives [colour, alpha] per px (nx, ny the px's place on the disc, d its distance 0..1) */
function disc(r, fn) {
  const s = r * 2 + 2, c = canvas(s, s), g = c.getContext('2d'), img = g.createImageData(s, s), D = img.data;
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const nx = (x + 0.5 - s / 2) / r, ny = (y + 0.5 - s / 2) / r, d = Math.hypot(nx, ny);
    if (d > 1) continue;
    const v = fn(nx, ny, d); if (!v) continue;
    const [col, a] = v, [R, G, B] = hex(col), i = (y * s + x) * 4;
    D[i] = R; D[i + 1] = G; D[i + 2] = B; D[i + 3] = Math.round(a * 255);
  }
  g.putImageData(img, 0, 0);
  return c;
}
/** a ball lit from the upper left, in the steps of a ramp, with a dark rim on its shade side */
function ball(r, ramp, a = 1) {
  return disc(r, (nx, ny, d) => {
    const nz = Math.sqrt(Math.max(0, 1 - d * d)), l = (nx * LX + ny * LY) * 0.8 + nz * 0.45;
    let k = Math.round(1 + l * (ramp.length - 1.4)); k = Math.max(0, Math.min(ramp.length - 1, k));
    if (d > 0.86) k = Math.max(0, Math.min(k, nx * LX + ny * LY > 0.25 ? ramp.length - 2 : 0));        // the rim: lit side catches light
    if (d < 0.36 && nx < -0.05 && ny < -0.05 && d > 0.12) k = ramp.length - 1;                          // the highlight
    return [ramp[k], a];
  });
}

let SP = null;
function sprites() {
  if (SP) return SP;
  const RING = [0x2a2c3a, 0x4a4c5e, 0x8a8a98, 0xcfc6b0, 0xefe6d2];
  // the stick's well: a dark, see-through dish, its rim a raised ring lit on the upper left, arrows to either side
  const base = disc(STICK_R, (nx, ny, d) => {
    const lit = nx * LX + ny * LY;
    if (d > 0.84) return [lit > 0.3 ? RING[4] : lit > -0.2 ? RING[3] : RING[2], 0.85];
    if (d > 0.76) return [lit > 0 ? RING[1] : RING[0], 0.8];
    return [0x0e1018, 0.42 + (1 - d) * 0.08];
  });
  const bg = base.getContext('2d'), c = STICK_R + 1;
  bg.fillStyle = '#efe6d2';
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) bg.fillRect(c + s * (STICK_R - 9 + k), c - 3 + k, 1, 7 - k * 2);
  const knob = ball(KNOB_R, [0x3a3440, 0x6a6270, 0xa49ca8, 0xd8d0c0, 0xf4eee0]);
  const knobOn = ball(KNOB_R, [0x4a3418, 0x8a6430, 0xc8902c, 0xf2b648, 0xffe2a0]);
  const act = ball(ACT_R, [0x2a1e14, 0x5a3e1c, 0x9a6a28, 0xc8902c, 0xf2b648, 0xffdc8a], 0.92);
  const actOn = ball(ACT_R, [0x1e160e, 0x3e2a14, 0x6a4a20, 0x9a6a28, 0xc8902c, 0xe8b860], 0.96);
  // the menu button: a small dark plate with three bars
  const menu = canvas(20, 16), mg = menu.getContext('2d');
  mg.fillStyle = 'rgba(14,16,24,0.7)'; mg.fillRect(1, 0, 18, 16); mg.fillRect(0, 1, 20, 14);
  mg.fillStyle = '#4a4c5e'; mg.fillRect(1, 15, 18, 1);
  mg.fillStyle = '#efe6d2'; for (let k = 0; k < 3; k++) mg.fillRect(5, 4 + k * 4, 10, 2);
  SP = { base, knob, knobOn, act, actOn, menu };
  return SP;
}

/** where the controls sit when no thumb is on them */
export const HOME = { stick: [42, 216 - 42], act: [384 - 40, 216 - 40], act2: [384 - 86, 216 - 24], menu: [384 - 24, 4] };
const ACT2_R = 18;

/**
 * Draw the controls. st: { walk (the stick can be used now), stick ({ ox, oy, x, y } or null), act (shown),
 * actOn (held), label (what the button does), menu (shown) }; hud: the HUD (text, measure); t: time
 */
export function drawTouch(hud, st) {
  const g = hud.canvas.getContext('2d'), S = sprites();
  if (st.walk) {
    const s = st.stick, ox = s ? s.ox : HOME.stick[0], oy = s ? s.oy : HOME.stick[1];
    let dx = 0, dy = 0;
    if (s) { dx = s.x - s.ox; dy = s.y - s.oy; const l = Math.hypot(dx, dy); if (l > TRAVEL) { dx *= TRAVEL / l; dy *= TRAVEL / l; } }
    g.globalAlpha = s ? 1 : 0.62;
    g.drawImage(S.base, Math.round(ox - STICK_R - 1), Math.round(oy - STICK_R - 1));
    g.drawImage(s && Math.abs(dx) > 4 ? S.knobOn : S.knob, Math.round(ox + dx - KNOB_R - 1), Math.round(oy + dy - KNOB_R - 1));
    g.globalAlpha = 1;
  }
  if (st.act) {
    const [ax, ay] = HOME.act, on = st.actOn;
    g.globalAlpha = on ? 1 : 0.78;
    g.drawImage(on ? S.actOn : S.act, ax - ACT_R - 1, ay - ACT_R - 1 + (on ? 1 : 0));
    g.globalAlpha = 1;
    // bold when it fits inside the button, the plain face for a longer word
    const lab = st.label, fit = hud.measure(lab, true) <= ACT_R * 2 - 8, w = hud.measure(lab, fit), dy = on ? 1 : 0;
    hud.text(lab, ax - Math.round(w / 2) + 1, ay - 3 + dy, '#2a1a0c', fit);
    hud.text(lab, ax - Math.round(w / 2), ay - 4 + dy, on ? '#ffffff' : '#fff2d0', fit);
  }
  // the second button (Bab 2's fight: the guard), smaller, to the left of the first, held down
  if (st.act2) {
    const [bx, by] = HOME.act2, on = st.act2.on;
    S.act2 ??= ball(ACT2_R, [0x141a24, 0x2a3a52, 0x3e5a80, 0x5a80a8, 0x86aad0, 0xc0dcf0], 0.92);
    S.act2On ??= ball(ACT2_R, [0x0e121a, 0x1e2a3e, 0x2e4462, 0x3e5a80, 0x5a80a8, 0x9ac0e0], 0.96);
    g.globalAlpha = on ? 1 : 0.78; g.drawImage(on ? S.act2On : S.act2, bx - ACT2_R - 1, by - ACT2_R - 1 + (on ? 1 : 0)); g.globalAlpha = 1;
    const lab = st.act2.label, fit = hud.measure(lab, true) <= ACT2_R * 2 - 6, w = hud.measure(lab, fit), dy = on ? 1 : 0;
    hud.text(lab, bx - Math.round(w / 2) + 1, by - 3 + dy, '#0a1018', fit);
    hud.text(lab, bx - Math.round(w / 2), by - 4 + dy, '#eef6ff', fit);
  }
  if (st.menu) { g.globalAlpha = 0.9; g.drawImage(S.menu, HOME.menu[0], HOME.menu[1]); g.globalAlpha = 1; }
}
/** whether an art px is on the action button, the menu button */
export const onAct2 = (x, y) => Math.hypot(x - HOME.act2[0], y - HOME.act2[1]) <= ACT2_R + 4;
export const onAct = (x, y) => Math.hypot(x - HOME.act[0], y - HOME.act[1]) <= ACT_R + 4;
export const onMenu = (x, y) => x >= HOME.menu[0] - 4 && y <= HOME.menu[1] + 20;
