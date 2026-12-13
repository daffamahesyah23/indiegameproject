# Decisions: wardrobe (character customization menu)

- **Deliverable:** ui. One menu screen (index.html + main.js), 320×180, shown at whole-number scales. Choices are
  remembered in localStorage (`zabuza.look`) and can be set from the URL: `?sex=female|male&color=0-5&anim=idle|walk|run|light|guard|talk`. No outfit choice: everyone wears Outfit 1.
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
- **Shapes:** stone wall (0-1 × 0-.84); arched window (.12-.33 × .1-.5); wardrobe (.33-.5 × .25-.84); mirror
  (.34-.42 × .31-.81); rug ellipse at (.25, .87); drape at the left edge; panel (.52-.98 × .03-.97). Stone blocks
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
  - Hairstyle: 6 options from the user's own designs (hair.zip, "buat opsi jenis rambut, ini designnya"). Style 1 is
    the sprite's own hair, animated as drawn. Styles 2-6 are the designs' hair, worn over the sprite's own face. An
    earlier hairstyle row (parts added, then whole heads redrawn, not from the user) was dropped at the user's word:
    "kepala pake yg sebelumnya aja, cuma ganti warna".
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
- Run preview removed; outfits are named Outfit 1-6; the ZABUZA title text is gone from the panel and the tab.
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

## Hairstyles from the user's designs (round 1)
- **Input:** `fem.png` and `male.png`, 6 styles each, laid out 3×2. Design 1 is the sprite px for px (eye glint at
  (16,15) + (25,8) = (41,23); the same box).
  - Female: Long Waves (the sprite), Bob, Ponytail, Low Bun, Braid, Straight.
  - Male: Spiky (the sprite), Swept, Messy, Tail, Quiff, Bowl.
- **Taking them to sprite px:** the designs are pixel art blown up about 12.4-12.9×, with blocks of uneven size (10-15
  px).
  - A uniform grid, and then a grid found from colour edges, both lost phase inside a figure. The user saw it: "kok
    jadi berubah", "cewek 5,6 dan cowok 3 masih ga mirip".
  - Each figure is now registered on the sprite itself, since the face and body are the sprite's: a scale and an
    offset per axis, matched first on the face and body, then on the head alone.
  - Each sprite px takes the median of the design's 7×7 px about its centre (replaced in round 2, below).
  - The hair is the px nearest a hair ramp step, plus the outline px round it. A highlight read as skin inside the hair
    is filled. Only hair joined to the head is kept (a neighbour figure's hair is dropped).
  - Where the sprite's own hair was and the design's is not, the design's skin, outline or shirt px are kept (a chin,
    an ear, the shirt's back).
  - The tool is `tools/hair/run.sh <folder with fem.png, male.png>`. It writes `sprites/hair-female.png` and
    `sprites/hair-male.png`: 5 cells of 80×56 each, in the sprite's own colours, laid out about the idle's near eye.
- **Worn in every frame** (`wearHairdo`):
  - The anchor is that frame's near-eye glint. Where the eye is drawn shut, the idle's glint is used, moved with the
    head. Checked against the atlas: the glint and the whole face move together in every frame.
  - The sprite's hair goes, with the lines that edged only it. The new hair is rigid with the head: a 1 px lag on the
    hanging part read as the hair changing shape and was taken out.
  - Over the head, the new hair covers only the face (the skin joined to the eye), its lines and the old hair's place,
    never a hand raised to the head. Below the neck it covers only empty px and the old hair's place.
  - The hair colour row recolours every style.
- **Bugs the user caught** ("banyak bug ... berubah bentuk mata, rambut"), with the fixes:
  - The blink painted its lid in skin over a fringe that reached the eye. A blink now touches only skin and eye
    lines.
  - The blink found no eye under a fringe that covers it, so that style did not blink. The eye is now found before
    the hair is laid.
  - The bob covered the hand raised in the wind-up, and the blade was carried over it. Under a new style the blade's
    hidden stretch is carried over that style's hair, its edge lines and bare px only.
- **Checked:** every style × idle, walk, talk, guard and light, both bodies, against style 1. Face px are identical;
  the only differences left are 1-2 outline px at the hair's ends.
- **Menu:** the HAIR row is now 6 heads (the styles, in the chosen colour, each framed on its own head) over 6 colour
  strips. The label reads `STYLE / COLOUR`. Random, Reset and Done include the style. A look saved before this keeps
  its colour and outfit, and its style returns to 1.

## Hairstyles, round 2: the design's face and eyes, a clean blink
The user's words: "lihat lah detil muka sama matanya banyak yg berubah dari design awal", "animasi kedipnya juga bug
tuh matanya jd berantakan", "MASIH beda harus persis", "liat yg perempuan kepang dan poni", "yang ini rambutnya
kepotong sama ada 1 titik tuh diatas rambut", "pixel warna matanya juga belum sama, yg harusnya ada coklatnya jadi
hitam".
- **Sampling:** each head is sampled on its own grid of pixel edges (a DP over the design's colour edges, gaps of 9-16
  design px), one median per block (`tools/hair/head.py`). The window is sprite px x 16-57, y 6-45: the old one
  (x ≥ 24, y ≤ 40) cut off the ponytail and the ends of the straight hair.
- **The eye:** every design draws the sprite's eye: a glint, a line right of it, two rows under them, and the lower
  right px brown (Najwa 693a34, Daffa 573333, both hair ramp steps, so the eye's brown follows the hair colour, as the
  sprite's does).
  - In the braid and the bangs the glint is thinner than a px, so the median reads it dark. The eye is then found by
    its brown (the glint is one left of it and two up).
  - Each design is shifted so that its glint lands on the sprite's (41,23). The eye's px take the nearer of the
    sprite's two eye colours, never black alone.
  - Only the eye's own three rows, from the glint's column rightward, are read as eye. The dark row over it and the px
    left of it stay hair: read as eye lines they made every design's eye a row taller than the sprite's ("yang kepang
    matanya terlalu besar") and left marks round the shut eye ("pas kedip mata semuanya bug").
- **Two layers** per style in `sprites/hair-<body>.png` (400×112):
  - row 0, the hair;
  - row 1, the face (skin, the eye, its lines and brown) and what shows where the sprite's own hair was.
  - Hair bits of 1-2 px are dropped (the dot above the ponytail). A strand thinner than a px in the design comes out as a 1 px line hanging in the
    air: a run of 2 px or more, 1 px wide, with nothing left, right or under it, is dropped (the tail's, "1 pix aja tuh
    di laki laki kuncir"; a 1 px tip such as the ponytail's stays). A highlight read as skin inside the hair above the
    eyes is filled (two dark dots in the ponytail and the bangs).
- **Worn:** the face layer goes on before the hair.
  - On the face it covers only px that this frame draws as the idle draws them, so whatever a frame animates on the
    face stays that frame's own.
  - The old hair's place always takes it.
- **Blink:** the eye's 2×3 block, whichever style:
  - half shut: the glint becomes a line;
  - shut: the middle row is the lash; the rows above and below, the brown included, are skin;
  - the far eye sits on the face's edge: its top px takes the edge's colour from the px above (a skin px there was a
    notch in the edge);
  - nothing else is touched (a fringe over the eye stays).
- **Checked:**
  - in the idle, every eye px of all 10 styles equals the design layers;
  - blink strips for all 12 styles;
  - walk and light attack sheets;
  - `--strict` 0 errors.
- **What cannot match:** the design's glint is less than a px in some styles; at sprite size it is one whole px.

## Skin tone ("sama buat opsi ganti warna kulit")
- **Tones:** Original (the sprite's), Fair, Rosy, Tan, Brown, Deep. Each tone is 4 steps that replace the sprite's 4
  skin steps (965c4b, b67457, e7ae88, f4cf9f). The eye's glint (f7dbb0) stays as drawn.
- **Applied last in `compose`,** to every SKINK px of the finished frame. That covers:
  - the sprite's skin and a design face;
  - the bare arms of short sleeves;
  - his face, built from hers;
  - a shut eye's lid.
  
  The code before that compares and writes the sprite's own skin colours, so nothing else had to change.
- **Menu:** a SKIN row between HAIR and OUTFIT: 6 swatches, the light step over the shade step.
  - The outfit cells are now 41 px tall and show the figure from the hair down to the knees.
  - Random, Reset and Done include the tone.
  - A look saved before tones existed gets Original.
- **Review sheet:** `?grid=1&sk=1` (idle, walk, light per tone).

## Brow tip (male Tail, Swept)
"itu jidatnya loh maksud gw yg di kuncir cowok": a forehead seen through a gap in the fringe ended in 1 px of the
darkest skin shade, with hair left, right and over it: a dot on the brow. The build now makes that px hair.

## Garments follow each frame's torso; Outfit 4 a plain grey hoodie; the sword in front
- "pas light yang outfit 4 kok ga kebawa armornya": garments were placed on the idle torso moved with the head (0..2 px),
  so in a wind-up or a lean they stayed behind. Now the idle torso's cloth is slid sideways (-8..8 px) to where it best
  lies on THIS frame's cloth, and the garments (cloak, scarf, collar, fur, hood, strap, ...) sit there. The sword's pivot
  and the smear still use the old anchor.
- "tangannya terlihat dibelakang armor" then "ganti aja outfit armor itu jadi hoodie abu abu", "hoodie polos": Outfit 4
  is a plain grey hoodie: the shirt and jacket tinted one mid grey (per body; his open jacket's shirt toned into the
  same grey so the front reads as one cloth), a hood bunched behind the neck, at the back only ("kupluk dibagian depan
  hapus aja"). The armour (plate, pauldron, its belt) is gone.
- "pada semua outfit pastikan di frame animasi light attack pedangnya di depan char", then "rapihkan lah itu ga rapih":
  in the wind-up frames the blade is split into its visible pieces along its axis (the tip, a stray px under the hair,
  the root or hilt by the hand) and each gap is filled on a straight line, over hair and lines only; with the tip alone
  it is carried on along its axis until the hand or the sleeve's outline (never longer than the guard stance's blade).
  It never crosses the face.
- "jidatnya masih ada titik" (male Tail): a skin px walled in by hair above the eyes next to a light hair px is hair now,
  and that lone light px goes dark with it (male style 4 (43,21), (44,21); female style 4 had the same 1 px spike).

## Night light on the figure; PLAY into the playground
- "lightning karakter kena cahaya itu pas malem … gw mau nerapin di semua latar": the preview figure is lit as at
  night: the room's cool dark over it (x0.5-0.66), the sconce's warm light modelling the side facing it and rimming the
  outline there, in 6 held steps. Only the colours are multiplied; review sheets (`?grid=1`) and `?unlit=1` stay unlit.
- "gabungin": PLAY (top left) and DONE bake the look's idle, walk and run rows into an atlas laid out like the game's
  (same cells and rows) and keep it in localStorage (`zabuza.atlas`); PLAY then opens `../playground/?char=wardrobe`,
  where it is the default character and lit by every scene. The playground's panel links back here.

## Film grade
"efek visualnya kayak lighting dan film grades gitu juga terapin di wardrobe": the present pass (engine/gfx/passes/
present.js, `renderer.setFilm`) grades the presented frame per art px: contrast 1.06, cool lifted shadows, warm lights,
a vignette and grain held 1/12 s. The menu panel's rect is left as drawn so its text stays clean. `?film=0` turns it off.
The user wants this look (night light on the figure + film grade) for the whole game.

## Hands in the walk (female)
"animasi perempuan kayak ada outline ketinggalan kalo gerak di bagian tangan": two leftovers by the swinging hand.
- The line drawn round her hands (so they read on a white dress) also ran over the wrist, between the hand and its own
  sleeve; as the hand moved it read as an outline left behind. It is now beside and under the hand only.
- The bag strap is removed from her body, but its brown end (513d32) by the hand was outside the removed box in some
  walk frames. That end is grown into as well, to the waist.

## Walk: the other hairstyles' faces
- "animasi jalan pada kepala perempuan yang lain bug": the rule above that kept the walk's waist settle over the hands
  pushed the cut up into her chin, squashing the face on the settled frames. It is taken out again (the hand leftovers
  were the wrist line and the strap's end, both fixed apart from it).
- "samain sama yang head utama" then "hairswingingnya gausah malah jd jelek": a swing of the design's back hair with
  her own was tried and taken out at the user's word; the designs stay rigid with the head.
- The playground's look is baked with a version (ATLAS_V); one baked before a fix is baked again when the wardrobe opens.
- "outline pas walk masih ada … di kepala perempuan yang lain": after the last outline pass, on the back of the head
  (left of the near eye, top of the head to 14 px below the neck), a lone shirt px walled by lines and the lines with no
  body or hair beside them are taken out.
- "yang disini charnya gausah beranimasi": the OUTFIT cells show the still idle frame; the hairstyle cells still breathe.

## Long hair: the hole behind the back ("bolong rambutnya yg bagian belakang bawah")
- The designs are drawn over the idle, whose back arm hides the hair behind it. In a step or a swing that arm moves
  off and the background showed between the hanging hair and the back. Below the neck, per row: a gap of 1-4 px
  between the last hair px and the first px of the body (left of the torso's centre) is filled with the hair's shade
  tone (ramp step 1), and the outline pass closes its ends. The idle has no such gap, so it is unchanged.

## Playground: no run ("hapus run … yang dipakai cuma yang ada di wardrobe")
- Shift no longer runs; the hero idles and walks, as the wardrobe plays them. The baked atlas keeps its run row (the
  atlas layout), nothing reads it.

## Chin and ear in the hair colour; dots of "skin" in the braid and on the collar
- "di hair yang low bun, braid dan straight ada bug di bagian dagu dan telinga … kalo ganti warna rambut dia berubah
  warna juga": the designs' chin shade and ear were sampled in the hair's light tones (a65d48, cc8063), so they went into
  the hair layer and took the hair colour. tools/hair/build.py now moves a light hair px below the eye that lies on the
  sprite's own skin into the face layer, in the sprite's skin colour (it follows the skin tone, as in the other styles),
  and a light px beside one in its row (the chin line's end) becomes the chin's shade b67457. Bob's ear is fixed by the
  same rule; on him, a px of neck in two styles.
- "yang braid, dibagian rambut belakang ada titik warnanya jadi warna kulit": a lone light px low in the hair (y ≥ 28,
  no light hair beside it) takes the lightest tone of the hair round it. A pocket of 1-3 px of skin by the ear, walled
  all round by hair (y 22-43), was the sprite's ear showing through the design's hair: it becomes the hair tone most
  common on its rim (Braid, Straight, Low Bun, Ponytail; one in the boy's style 2).
- "bread&bob hair when changing skin theres white spot pixel on the forehead": in Bob, Braid and Straight one px of
  forehead in a gap of the fringe, just over the eye, was sampled as a lone light hair px (cc8063, a65d48), so it kept
  its light tone on a darker skin. A lone light hair px above the eye with the face's skin under it is the face's, in
  the sprite's skin: it follows the skin tone. The eye's glint (f7dbb0) stays as drawn on every skin, by design.
- "di outfit female yg manapun bagian atasnya jg ada titik yg seperti warna kulit": the sprite's collar shows one px of
  neck between the strap's runs; with the strap taken out it stood alone in the shirt. It is filled with the shirt.

## The game's animator (round 5)
- Played straight at the fps in anims.json, the playground's and the combat stage's figures stuttered (9 fps is 6.67
  ticks: holds of 7, 7, 6) and the eyes stayed shut 0.55 s: the idle's col 7 (the user's pose A with the eyes shut)
  was held a whole frame at 1.8 fps. The baked atlas also held idle, walk and run only, so on the combat stage the
  figure vanished in every other row.
- `playground/src/world/animator.js` now picks the cell on whole 60 Hz ticks for both: the idle breathes in 1.2 s
  (pose A 36, pose B 36, as the preview), a blink every third breath (half 3, shut 6, half 3; every second one
  doubled), talk 8 ticks a mouth frame with a blink every second pass, walk 5 ticks a frame, the light attack 25
  ticks with its thrust held (the combat hit window is read from it), hurt 19, defeat quickening.
- The bake (ATLAS_V 7) holds every row of the atlas in the user's layout, and col 8 of idle, talk and sit: pose A
  half-shut. A raw atlas has no col 8: there the eye goes straight to shut for the 6 ticks.


## Outfit 1 for all, and the eye px (bake v8)

- "outfitnya gabisa dicustom hapus aja semua pakai outfit 1": the OUTFIT row is gone from the panel, which now ends
  under SKIN with RANDOM, RESET and DONE. Every look wears Outfit 1 (the sprite's own): a URL `?outfit=`, a saved look
  and an older baked look all read as 0. The other outfits' data stays in main.js, unused.
- "di head laki laki ada 1 titik yg ikut berubah warna kalo ganti warna rambut": both sprites draw one px of the eye
  (under the glint) in the hair's second step (his 573333, her 693a34), so it took every hair colour. A lone px of
  that step touching skin is now the eye: it keeps the sprite's colour and is a line, on the sprite and in a
  hairstyle's under-layer. The sprites are unchanged. Checked in every hair colour and every hairstyle.
- ATLAS_V 8: looks baked before are baked again when the wardrobe opens.

## Lying down and getting up (bake v10)
- The user: "pas tiduran bentuknya aneh", then "bikin aja kayak pose berdiri cuman dia berbaring dan matanya merem". The defeat's lying frames (cols 5 to 7) were the hairdo and face overlays laid upright on a tilted body. Now they are the standing pose, eyes shut, turned a quarter counter-clockwise in whole px (head left, face up), its back where the sprite's own lying frame lies. Every px is the composed standing look, only turned.
- The user: "bikin animasi dari tiduran ke duduk atau berdirinya bagus", and "jangan sampai ada yang aneh, seperti bentuk muka yg uncanny". Getting up uses whole poses only, never a face turned part way: lying shut, the eyes open with a slow blink (defeat cols 8 open and 9 half, baked), the sit row (1 px low its first 5 ticks), a blink sitting, then the land's crouch cols 1, 2, 3 to standing. 4.5 s.
- In the wardrobe it is the GETUP preview. In the game it is `SEQUENCES.getup` in `playground/src/world/animator.js` (one-shot, across rows, with a `dy`). An older bake or the raw atlas has no cols 8 and 9: the eyes stay shut lying.

## The minimarket uniform (bake v11)
- The user: "saat diawal juga protagonis memakai baju minimarket sebelum dilipat". A hidden outfit, Seragam, not in the menu: his jacket turns a maroon vest over the shirt turned white, her blouse a maroon polo. Only colours change (the outfit tints), so every frame is the user's own.
- `saveLook` and the rebake store it beside the look as `uniform` in `zabuza.atlas`. The prologue wears it until the uniform is folded into the box.
- `window.__bakeAtlas(look)` bakes an atlas for the tools in `tools/npc` (the raw atlases' uniforms, Bang Feri and Ibu).

