// The visual effects renderer: owns the render targets and runs the passes in order. It knows nothing about the
// playground's world: a frame description (`FrameInput`, below) comes in, a picture goes out. A game can reuse it by
// building the same description from its own scene.
//
//   scene ─► shadows ─► lighting ─► god rays ─► particles ─► bloom ─► post ─► present
//
// All passes run at the art resolution (bloom and god rays at half and quarter of it), so every effect lands on the
// same pixel grid as the art and the picture is upscaled once, by a whole number, at the end.

import { target, bindTarget } from '../core/gl.js';
import { createScenePass } from './passes/scene.js';
import { createShadowPass } from './passes/shadows.js';
import { createLightPass } from './passes/lighting.js';
import { createGodrayPass } from './passes/godrays.js';
import { createParticlePass } from './passes/particles.js';
import { createBloomPass } from './passes/bloom.js';
import { createPostPass } from './passes/post.js';
import { createPresentPass } from './passes/present.js';
import { geometry } from '../core/gl.js';

/**
 * @typedef {object} FrameInput
 * @property {number[]} res            art resolution [w, h]
 * @property {object} sky              { top, mid, hor, bodyCol: rgb, body: [x, y, size, kind 0 none|1 sun|2 moon], stars }
 * @property {object[]} sprites        back to front: { tex, emis?, src, dst, flip?, depth, flag, sway?, phase?, tint? }
 * @property {Float32Array} solidPoints painted particles (leaves)
 * @property {Float32Array} points     light particles (dust, rain, fireflies, embers)
 * @property {object[]} casters        { tex, src, foot, size, flip?, contact? }
 * @property {object[]} shadowLights   { x, y, z, radius, channel, strength }
 * @property {object|null} sunShadow   { shear, strength }
 * @property {object[]} lights         { x, y, z?, color, radius, channel? }
 * @property {number[]} ambient        rgb
 * @property {number[]} sun            rgb of the sun or moon's direct light
 * @property {number[]} sunDir         direction toward it, screen space
 * @property {object} values           the settings (sliders and toggles)
 * @property {object} grade            { lift, gamma, gain, splitS, splitH, splitAmt, tint }
 */
export function createRenderer(gl, floatRT, W, H) {
  const geo = geometry(gl);
  const T = {
    enc: floatRT ? 1 : 0.25,      // light is stored /4 where the GPU cannot render half floats
    scene: target(gl, W, H, [{}, {}], floatRT),
    shadow: target(gl, W, H, [{}], floatRT),
    light: target(gl, W, H, [{ hdr: true }], floatRT),
    god: target(gl, W / 2, H / 2, [{ filter: gl.LINEAR }], floatRT),
    part: target(gl, W, H, [{ hdr: true }], floatRT),
    bloomA: target(gl, W / 2, H / 2, [{ hdr: true, filter: gl.LINEAR }], floatRT),
    bloomB: target(gl, W / 2, H / 2, [{ hdr: true, filter: gl.LINEAR }], floatRT),
    bloomC: target(gl, W / 4, H / 4, [{ hdr: true, filter: gl.LINEAR }], floatRT),
    bloomD: target(gl, W / 4, H / 4, [{ hdr: true, filter: gl.LINEAR }], floatRT),
    final: target(gl, W, H, [{}], floatRT),
  };
  const passes = {
    scene: createScenePass(gl, geo), shadows: createShadowPass(gl, geo), light: createLightPass(gl, geo), god: createGodrayPass(gl, geo),
    part: createParticlePass(gl), bloom: createBloomPass(gl, geo), post: createPostPass(gl, geo), present: createPresentPass(gl, geo),
  };
  const clear = (t, c = [0, 0, 0, 0]) => { bindTarget(gl, t); gl.clearColor(...c); gl.clear(gl.COLOR_BUFFER_BIT); };

  return {
    targets: T,
    /** @param {FrameInput} F */
    render(F) {
      const v = F.values;
      clear(T.scene); passes.scene.draw(F);
      clear(T.shadow);
      if (v.shadows && F.lightingOn) passes.shadows.draw({ res: F.res, casters: F.casters, lights: F.shadowLights, sun: F.sunShadow });
      bindTarget(gl, T.light); passes.light.draw(F, T);
      clear(T.god, [0, 0, 0, 1]);
      if (v.godraysOn && F.godSun) passes.god.draw(F, T);
      clear(T.part); passes.part.draw(F, T);
      if (v.bloomOn && v.bloom > 0) passes.bloom.draw(F, T); else { clear(T.bloomA, [0, 0, 0, 1]); clear(T.bloomC, [0, 0, 0, 1]); }
      bindTarget(gl, T.final); passes.post.draw(F, T);
    },
    present(canvasW, canvasH, compare, split) { return passes.present.draw(T, canvasW, canvasH, compare, split); },
  };
}
