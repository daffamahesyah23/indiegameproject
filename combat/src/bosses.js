// The bosses, as data. A boss is a name, its HP, the user's own atlas it is drawn with (mirrored and tinted, never
// redrawn) and its moves. Adding a boss is adding an entry here. The names are placeholders (PROVISIONAL) until the
// story's boss list is approved (story/STORY_BIBLE.md).
//
// A move always starts with a tell (the boss flashes and holds still) so the player can read it:
//   slash: steps in and cuts; a guard (K) facing him stops it
//   shot:  throws a bolt along the floor; a guard stops it
//   slam:  marks the ground where you stand and strikes it; a guard does NOT stop it: walk out of the mark
// tell, act, rest: whole ticks (1/60 s). weight: how often it is picked. dmg: HP it takes from you.

export const MOVES = {
  slash: { tell: 30, rest: 34, dmg: 12, reach: 36, dash: 150, blockable: true },
  shot: { tell: 26, rest: 28, dmg: 9, speed: 120, blockable: true },
  slam: { tell: 48, rest: 40, dmg: 18, radius: 26, blockable: false },
};

export const BOSSES = [
  {
    id: 'penjaga', name: 'Penjaga', hp: 160, atlas: 'disguise/najwa-ancient-guard.png', tint: [0.9, 0.86, 0.96],
    moves: { slash: 3, shot: 1, slam: 1 }, gap: [0.9, 1.5], speed: 34,
  },
  {
    id: 'kesatria', name: 'Kesatria Hitam', hp: 200, atlas: 'disguise/daffa-guard.png', tint: [0.72, 0.7, 0.86],
    moves: { slash: 2, shot: 2, slam: 2 }, gap: [0.6, 1.2], speed: 40,
  },
];
