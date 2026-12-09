# Decisions: wardrobe (character customization menu)

- **Deliverable:** ui. One menu screen (index.html + main.js), 320×180, shown at whole-number scales. Choices are
  remembered in localStorage (`zabuza.look`) and can be set from the URL: `?sex=female|male&color=0-5&outfit=0-5&anim=idle|walk|run|light|guard|talk`.
- **Budget:** 60 min (ui).
- **Frame:** 320×180. The smallest thing that has to read is the character's face and hair in a 21 px style
  thumbnail. The sprite cell is 80×56 and the figure is about 44 px tall, about 24 % of the short side. The camera is locked.
- **Input:** the user's own sprites (`assets/characters`: Najwa = FEMALE body, Daffa = MALE body, and their guard
  atlases). These sprites are the authority for the figures, poses and animation: they are used as-is, on the UI
  layer, and are never redrawn. The ask is to customize hair colour, hairstyle and outfit, 6 options each, with
  styles and outfits that differ in SHAPE, not only in colour. The subject: a dressing room at night where the hero
  tries looks in front of a mirror.
- **Planes:** one lit room plane (wall, window, wardrobe, mirror, floor, rug) at z SURFACE; a near drape and valance at
  z .24, ink-dark; and the UI on top. The darkest darks are in the drape and the panel ink. The lightest lights are
  the candle flame and the moon.
- **Shapes:** stone wall (0–1 × 0–.84); arched window (.12–.33 × .1–.5); wardrobe (.33–.5 × .25–.84); mirror
  (.34–.42 × .31–.81); rug ellipse at (.25, .87); drape at the left edge; panel (.52–.98 × .03–.97). Stone blocks
  are a hashed recipe, so no two are alike.
- **Forms:** blocks are bevelled; the wardrobe doors have recessed panels; the mirror frame is a bead; the floor
  boards are flat planes.
- **Materials:** STONE (cool grey; 22×10 px blocks), WOOD (boards and wardrobe), GLASS (window and mirror,
  emissive moon), BRASS (pulls, sconce), RUG, DRAPE, WAX and FLAME (emissive 110).
- **Light:** a cool moon key from the window (az 60, el 35, #a8bce8 .55); fill .38/.42; the sconce is a point light,
  .72 with a held flicker, radius 88, over the wall and the wardrobe; a soft moon light below the window; a contact
  ellipse under the hero.
- **Motion:** the candle flicker (held 1/8 s); the hero plays the chosen preview animation from their own sheet. One-shots
  (light attack) hold, then rest on idle for 0.7 s. Hair and outfit parts follow each frame's anchors.
- **Palette:** the room ramps plus the ramps mixed for lamp and moon light. The UI uses exact unlit colours (ink
  #120c12, frame #9a7448, text #e6d6b4) with a gold accent #f2b648, used only for selection and the DONE button.
- **Customization:**
  - Hair colour: 6 options (Original, Raven, Pink (light), Copper, Ash, Honey). Each is a palette swap in HSL that keeps
    the sprite's own value steps. The hair row shows the head itself in each colour, with its ramp under it.
  - Hairstyle: none. The head is the user's own drawing. A hairstyle row (parts added, then whole heads redrawn) was
    built and then dropped at the user's word: "kepala pake yg sebelumnya aja, cuma ganti warna".
  - Outfit: 6 options, each a recolour plus garment parts that change the silhouette:
    - Traveler: as the sprite is drawn;
    - Wayfarer: a cloak;
    - Courier: a scarf whose tail flies when running;
    - Knight: a plate, a belt and a pauldron;
    - Hunter (male): a fur collar, a strap, a belt and a pouch, with no quiver;
    - White Dress (female, in the same slot): a white blouse with short sleeves, an A-line skirt and an off-white sash;
    - Royal Guard: the user's own guard atlas.
  - The purple Mystic robe was replaced by Hunter at the user's word. The skirt and trousers stay the sprite's own
    shape.
  - Parts are shaded from the upper left. They are outlined in the sprite's own outline colour, and only where
    something was added.
- **Anchor:** none
- **BANNED:** redrawing the user's characters; tabs named after the characters (they read MALE/FEMALE); outfits or
  styles that differ only in colour.
- **Regions to check:** hero on the rug (silhouette and parts at 1×); the hair row (6 heads, 6 colours); the outfit row
  (6 distinct silhouettes); the window (glass, moon, mullions); the lamp pool on the wall (no rings).
- **Later changes, at the user's word:**
  - The female body carries no bag: the strap is found and filled with the shirt beside it.
  - Hands and bare arms on the female body get a thin line in the shade of the cloth beside them.
  - The candle sconce became a brass wall lantern: a wall plate, an arm with a brace, a chain, a cap, glowing panes, a candle and a base.
  - The heavy attack was dropped from the preview.
- **Phones and browsers without WebGL2:**
  - The page fits the screen at whole device-pixel scales, with no zoom, scroll or pull-to-refresh.
  - A rotate hint appears when the phone is upright.
  - Without WebGL2, the same menu runs on a 2D canvas over the room baked from the lit page (`backdrop/`). Re-bake it when the room changes:
    `shot.mjs "index.html?bare=1" --t 0|0.125|0.25|0.375 --scale 1`

## Later changes (round 3)
- Run preview removed; outfits are named Outfit 1–6; the ZABUZA title text is gone from the panel and the tab.
- Short sleeves follow the torso found in each frame (the run of shirt px through the neck's centre), so a lean never punches skin into the dress.
- Female hands: a 1 px line in the sprite's own outline colour (#302526) on the cloth beside them.
- Knight plate and belts are drawn on the torso only (the run of cloth through the spine, stopped by the sprite's lines), so an arm and its hand stay in front of the armour.
- LIGHT attack re-timed after the user's sword-attack reference (stance, anticipation held, smear, hit held, follow-through, recover, overshoot): the user's own guard/heavy/light atlas frames, a whole-px lean, and a computed crescent smear about the shoulder that ends at the blade's tip, drawn behind the body.
- The white dress (female Outfit 5) has long sleeves again at the user's word; the short-sleeve code stays for any outfit that asks for it.
- Light attack, anticipation frame: the blade is carried over the hair to the hand (its last visible cross-section stepped along its own axis), so the sword reads in front of the hair.
- Phones (WebGL path): a finger's pointerleave right after pointerup made every tap read as outside the view; while a finger presses, holds or lifts inside the frame it now counts as inside (main.js, before hits.update).
- Outfit 6: the red Royal Guard disguise replaced by a charcoal coat, gold-cream shirt, gold collar and belt.
- Male face: no nose (the skin past the eye column below the eyes cut back) and a sharper jaw (the back-lower corner cut on a diagonal); his eyes stay the sprite's own, like hers.
- Livelier preview (round 4): the body is still the user's own atlas frames; between them, on the 60 Hz tick, hanging cloth (cloak, scarf, dress hem, ribbon) follows the body a frame late, eased, in half px, with a breath in the idle; the eyes blink every 3.2 s (half, shut, half). The light attack has 13 keys after the reference's timing: wind-up, held anticipation, the swing over the top, smear, a one-tick blade flash on the hit, the smear thinning through follow-through, recover, a 1 px settle. `?grid=1&strip=<anim>&dt=&n=&t0=` lays out the preview's own frames for review.
- In-betweens (round 4): between two of the user's frames the body's bottom arrives first and its top follows. An in-between is Q below a cut and P above it; the cut is a per-column path (a row per column, a row's step at most) found by dynamic programming so that at no px along it do both sides disagree (no tear), one cut low and one high in the rows that change; a pair with no clean cut holds. Only the user's own px are shown. They take the last up-to-two thirds of each frame's time, whole ticks, at most 4 ticks each. Walk: 8 → 18 distinct images a cycle (male), idle: 2 poses → 14 images a loop with the blink and the cloth.
- Timing on whole ticks: a loop's atlas frame is held round(60 / fps) ticks (walk 6: 10 fps, which 60 divides; at 9 fps holds of 6 and 7 ticks plus the in-betweens made 1-tick flashes and a stutter the user saw), its in-betweens sharing that time evenly (2 + 2 + 2 or 3 + 3). The idle is a breath of 96 ticks (1.6 s): frame 3, its two in-betweens, frame 4 and back, eased like a sine so each end holds longest; the hanging cloth breathes with it.

### Idle, round 3 (neat breath)
- The hair sway (4-px segments, jagged) and the head lag/squash (changed the face) are gone.
- Levels 0, 1, 2 px, held 32 / 16 / 32 / 16 ticks (1.6 s). Feet and legs never move.
- Male: everything above ONE waist cut (rows top+20..29, found clean for 2 px) drops 1 or 2 px through the same path.
- Female: her own drawn frame 4 for 1 px, then a cut in her shirt (rows top+17..26) for the second px.

### Blink and walk, round 3
- Blink: half 3 ticks, shut 6, half 3 (0.2 s), every 3.2 s; every second blink is doubled. It now plays in the walk too.
- Walk: the same waist cut as the idle settles frames 2 and 6 by 1 px more, so the body goes 0, 1, 2, 1 px down each
  step (the atlas alone gave 0, 1, 1, 1). Legs and feet are the user's frames untouched; every image holds 2+ ticks.
- Idle depth cut to 1 px at the user's word (2 px read as a squashed body): up 48 ticks, settled 48. He sinks 1 px
  at the waist cut; she shows her own frame 4.

### Light attack, round 3
- Keys timed in whole ticks (6 4 10 3 2 2 3 6 4 4 5 5 8, then 42 at rest): no more 2-or-3-tick jitter from seconds.
- The whole-sprite shifts (dx -1..2, dy 1) are gone: they slid the feet. The feet stay planted; the settle after the
  swing sinks 1 px at the waist (a lower band where an arm blocks the waist band).
- The 20 fps leg rig is out at the user's word ("pake yg sebelumnya"): back to the drawn walk with its 0-1-2-1 bob,
  now quicker, 5 ticks a frame (12 fps, 0.67 s a cycle). In the walk the blink changes only with the frame.
- Idle breath quicker at the user's word: 1.2 s (up 36 ticks, settled 1 px 36).
- Light attack quicker at the user's word: 4 3 7 2 2 2 3 5 3 3 4 4 6 ticks (0.8 s), 36 at rest.

### His face is hers (user's choice "B", with his own hair)
- Over a band about his near eye, her idle face (skin, eyes, the lines touching them) is laid in, lined up on the eye
  glint; his fringe over the eyes stays; his skin in front of her face goes (no nose), behind it his cheek stays.
- What his frame draws that his idle does not (a talking mouth, an eye drawn shut) is kept. Where his eye is drawn
  shut, the idle's eye position moved with the back of the head stands in for the glint. The jaw cut runs first.
