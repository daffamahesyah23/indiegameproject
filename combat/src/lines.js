// What the stand-ins say on the stage. A line marked `false` is a lie the protagonist told (or a belief that is not
// true): once the truth is found in the real world it drops out of the attacks (story bible §6A.1, rule 1).

export const SI_MAPAN = {
  name: 'Si Mapan',
  stage: 'Kantor dari kardus',
  // phase 1: quick, glossy lines
  phase1: [
    { text: 'Gajiku naik.', false: true },
    { text: 'Aku dipromosikan.', false: true },
    { text: 'Kantor aman kok.', false: true },
    { text: 'Ibu pasti bangga.' },
    { text: 'Kamu kan anak baik.' },
  ],
  // phase 2 (under half): the replies the player sent in the prologue, thrown back
  phase2: [
    { text: 'Kantor lancar, Bu.', false: true },
    { text: 'Lagi lembur terus.', false: true },
    { text: 'Bulan depan naik gaji.', false: true },
    { text: 'Nggak usah khawatir.' },
  ],
  // the protagonist's own sentences (real-world truths): the special move
  own: ['Aku nggak kerja kantoran.'],
};

/** the lines a stand-in can still say: the false ones are gone once the truth is known */
export function linesOf(cast, phase, truth) {
  const all = phase === 2 ? cast.phase2 : cast.phase1;
  const kept = truth ? all.filter((l) => !l.false) : all;
  return kept.length ? kept : all.filter((l) => !l.false).length ? all.filter((l) => !l.false) : all;
}
