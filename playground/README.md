# Pixel VFX Playground

A standalone browser playground for testing the visual direction of the game: dynamic 2D light, shadows, bloom, god
rays, fog, grading and particles, over a temporary procedural world, with the game's own character sprites.

Run it from the repository root (the page reads the atlases in `../wardrobe/sprites/`):

```bash
python3 -m http.server 8000
```

then open http://localhost:8000/playground/ . Online: https://daffamahesyah23.github.io/indiegameproject/playground/

## Controls

- A / D or ← / → walk; the camera follows. There is no run: the playground plays only the animations the wardrobe shows.
- 1–9 presets, C before/after compare (drag the divider), H hide the panel, F fullscreen, R reset the preset.
- The panel: presets, every slider (double-click one to reset it), effect toggles, scene colours and light strengths,
  character choice, Reset preset / Reset all, Export / Copy / Import JSON, fullscreen and an FPS counter. Settings are
  kept in the browser between visits.
- URL parameters for captures: `?preset=night&t=4&x=560&panel=0&char=daffa&compare=1` (`t` freezes time at that second).

## The art stays as it is

The sprites are drawn whole, 1 art px = 1 screen px × a whole-number scale, nearest sampling, and are never repainted:
light and effects are computed in separate buffers and composited on top. With the **Neutral / original** preset the
character's pixels in the output are byte-identical to the atlas.

## Structure (reusable in the game)

```
src/core/      gl.js (WebGL2 helpers), pixel.js (pixel painting, colour utilities)
src/fx/        renderer.js (owns render targets, runs the passes), settings.js (schema, presets: plain data)
src/fx/passes/ scene, shadows, lighting, godrays, particles, bloom, post, present: one effect each
src/world/     environment.js (the placeholder world), character.js, particles.js (dust, fireflies, rain, embers, leaves)
src/ui/        panel.js (built from the settings schema)
src/main.js    boot, input, camera, and the per-frame description handed to the renderer
```

The renderer takes a plain frame description (sprites back to front, lights, shadow casters, particles, settings; see
the `FrameInput` typedef in `src/fx/renderer.js`) and knows nothing about this world, so a game can build the same
description from its own scene. Everything runs at the art resolution (384×216) and is upscaled once at the end.

## Wardrobe and character light

- Pick a look in the wardrobe (`/wardrobe/`), press **PLAY**: the playground opens with that character
  (it stays the default until another is picked; the panel's **Wardrobe** button goes back).
- **Character night-style light** (Light group): every scene lights the character the way a lamp does at night: the
  surroundings' light pulled down on the figure, a warm key beside it (the campfire's colour) and a rim on the outline.
- Point lights reach the play plane fully, the mid trees only faintly and the far layers not at all.
- No WebGL2 in the browser (hardware acceleration off, a blocked GPU): the playground falls back to a CPU renderer in
  a 2D canvas (`src/fx/renderer2d.js`) with the same lighting, character light, fog, grade, vignette and grain; cast
  shadows, god rays and bloom halos are left out. `?gl=0` forces it.

## Keeping it light

- The world moves on a fixed 1/60 s tick, and a frame is drawn only after a tick: a 120 or 144 Hz screen draws the
  same pictures with half the work or less.
- The 2D fallback gives the same bytes as before, faster: the sky is painted once per preset (and per star twinkle
  step), each lamp lights only the box its radius covers, the grade's constants and the vignette are worked out once,
  layers are copied without per-pixel scaling, and the black bars round the frame are filled only when the canvas
  changes size.
- The clouds' layer wraps: each bank is painted on a wider plate and what runs past the right edge is folded back to
  the left, so no cloud ends in a cut at the seam.
