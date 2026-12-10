// The control panel: built from the settings schema, so a new slider or toggle in settings.js shows up here by itself.
// It only edits the shared `state` and calls `onChange`; it never touches the renderer.

import { SLIDERS, TOGGLES, PRESETS, PRESET_ORDER } from '../fx/settings.js';
import { CHARACTERS } from '../world/character.js';

const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== undefined) e.setAttribute(k, v);
  }
  for (const k of kids) if (k != null) e.append(k);
  return e;
};

const LOOK_COLOURS = [
  ['Sky top', (L) => L.sky, 0], ['Sky middle', (L) => L.sky, 1], ['Sky horizon', (L) => L.sky, 2],
  ['Ambient light', (L) => L, 'ambient'], ['Sun / moon light', (L) => L.sunLight, 'color'], ['Fog & mist', (L) => L, 'fog'],
  ['Campfire', (L) => L.fire, 'color'], ['Street lamp', (L) => L.lamp, 'color'], ['Window', (L) => L.window, 'color'],
];
const LOOK_AMOUNTS = [
  ['Campfire strength', (L) => L.fire, 'strength', 0, 2.5], ['Street lamp strength', (L) => L.lamp, 'strength', 0, 2.5],
  ['Window strength', (L) => L.window, 'strength', 0, 2.5], ['Sun / moon light', (L) => L.sunLight, 'strength', 0, 1],
  ['Emissive glow', (L) => L, 'emissive', 0, 2], ['Ground mist', (L) => L, 'mist', 0, 1.2], ['Grade: split toning', (L) => L.split, 'amount', 0, 0.6],
];

export function createPanel(root, state, api) {
  const inputs = new Map();
  const section = (title, open, ...kids) => el('details', { class: 'sec', ...(open ? { open: '' } : {}) }, el('summary', {}, title), ...kids);

  // header
  const fps = el('span', { class: 'fps' }, '-- fps');
  const header = el('div', { class: 'head' },
    el('div', { class: 'title' }, 'VFX Playground'), fps,
    el('a', { class: 'icon', href: '../wardrobe/', title: 'Back to the wardrobe: change the character' }, 'Wardrobe'),
    el('button', { class: 'icon', title: 'Hide panel (H)', onclick: () => api.togglePanel(false) }, '⟩'));

  // presets
  const presetSel = el('select', { onchange: (e) => api.applyPreset(e.target.value) },
    ...PRESET_ORDER.map((k) => el('option', { value: k }, PRESETS[k].label)));
  const presetGrid = el('div', { class: 'chips' }, ...PRESET_ORDER.map((k, i) => el('button', { class: 'chip', 'data-p': k, title: `${PRESETS[k].label} (${i + 1})`, onclick: () => api.applyPreset(k) }, PRESETS[k].label)));

  // compare
  const cmp = el('input', { type: 'checkbox', onchange: (e) => { state.compare = e.target.checked; api.onChange(); } });
  const split = el('input', { type: 'range', min: 0, max: 1, step: 0.001, value: state.split, oninput: (e) => { state.split = +e.target.value; api.onChange(); } });

  // sliders, grouped
  const groups = {};
  for (const s of SLIDERS) {
    const out = el('output', {}, fmt(state.values[s.key], s));
    const inp = el('input', { type: 'range', min: s.min, max: s.max, step: s.step, value: state.values[s.key],
      oninput: (e) => { state.values[s.key] = +e.target.value; out.textContent = fmt(state.values[s.key], s); api.onChange(); },
      ondblclick: () => { state.values[s.key] = s.def; sync(); api.onChange(); } });
    inputs.set(s.key, { inp, out, s });
    (groups[s.group] ??= []).push(el('label', { class: 'row', title: 'Double-click to reset' }, el('span', {}, s.label), out, inp));
  }
  const toggles = TOGGLES.map((t) => {
    const inp = el('input', { type: 'checkbox', onchange: (e) => { state.values[t.key] = e.target.checked; api.onChange(); } });
    inputs.set(t.key, { inp, t });
    return el('label', { class: 'tog' }, inp, el('span', {}, t.label));
  });

  // look: colours and light strengths of the current preset
  const lookRows = [];
  for (const [label, get, key] of LOOK_COLOURS) {
    const inp = el('input', { type: 'color', oninput: (e) => { get(state.look)[key] = e.target.value; api.onChange(); } });
    lookRows.push(() => { inp.value = get(state.look)[key]; });
    inputs.set('look:' + label, { inp });
    lookRows.push(el('label', { class: 'row colour' }, el('span', {}, label), inp));
  }
  for (const [label, get, key, min, max] of LOOK_AMOUNTS) {
    const out = el('output', {});
    const inp = el('input', { type: 'range', min, max, step: 0.01, oninput: (e) => { get(state.look)[key] = +e.target.value; out.textContent = (+e.target.value).toFixed(2); api.onChange(); } });
    lookRows.push(() => { inp.value = get(state.look)[key]; out.textContent = (+get(state.look)[key]).toFixed(2); });
    lookRows.push(el('label', { class: 'row' }, el('span', {}, label), out, inp));
  }
  const syncLook = lookRows.filter((r) => typeof r === 'function');

  // character
  const charSel = el('select', { onchange: (e) => api.setCharacter(e.target.value) }, ...Object.entries(CHARACTERS).map(([k, c]) => el('option', { value: k }, c.label)));

  // settings io
  const file = el('input', { type: 'file', accept: 'application/json,.json', style: 'display:none', onchange: async (e) => { const f = e.target.files[0]; if (f) api.importJSON(await f.text()); e.target.value = ''; } });
  const paste = el('textarea', { rows: 3, placeholder: 'Paste settings JSON here, then Apply' });
  const msg = el('div', { class: 'msg' });

  root.append(
    header,
    el('div', { class: 'body' },
      section('Preset', true, presetSel, presetGrid),
      section('Compare', true,
        el('label', { class: 'tog' }, cmp, el('span', {}, 'Before / after (C) — drag the divider')),
        el('label', { class: 'row' }, el('span', {}, 'Divider'), el('output', {}, ''), split)),
      ...Object.entries(groups).map(([g, rows], i) => section(g, i < 2, ...rows)),
      section('Effects', true, el('div', { class: 'toggles' }, ...toggles)),
      section('Scene colours & light strengths', false, ...lookRows.filter((r) => typeof r !== 'function')),
      section('Character', false, el('label', { class: 'row' }, el('span', {}, 'Sprite'), el('output', {}, ''), charSel),
        el('div', { class: 'hint' }, 'A / D or ← / → to walk, hold Shift to run. The sprite is drawn as is: lighting and effects never repaint it.')),
      section('Settings', true,
        el('div', { class: 'btns' },
          el('button', { onclick: () => api.resetPreset(), title: 'Back to the current preset' }, 'Reset preset'),
          el('button', { onclick: () => api.resetAll(), title: 'Back to the defaults' }, 'Reset all'),
          el('button', { onclick: () => api.exportJSON() }, 'Export JSON'),
          el('button', { onclick: () => api.copyJSON() }, 'Copy JSON'),
          el('button', { onclick: () => file.click() }, 'Import JSON'),
          el('button', { onclick: () => api.fullscreen() }, 'Fullscreen (F)')),
        paste, el('div', { class: 'btns' }, el('button', { onclick: () => { if (paste.value.trim()) api.importJSON(paste.value); } }, 'Apply pasted JSON')), file, msg),
      el('div', { class: 'hint keys' }, 'Keys: 1–9 presets · C compare · H hide panel · F fullscreen · R reset preset'),
    ),
  );

  function sync() {
    presetSel.value = state.preset;
    for (const b of presetGrid.children) b.classList.toggle('on', b.dataset.p === state.preset);
    cmp.checked = state.compare; split.value = state.split;
    for (const [k, r] of inputs) {
      if (r.s) { r.inp.value = state.values[k]; r.out.textContent = fmt(state.values[k], r.s); }
      else if (r.t) r.inp.checked = !!state.values[k];
    }
    for (const f of syncLook) f();
    charSel.value = state.character;
  }
  sync();
  return {
    sync,
    setFps(v) { fps.textContent = `${v.toFixed(0)} fps`; },
    message(t) { msg.textContent = t; clearTimeout(this._mt); this._mt = setTimeout(() => { msg.textContent = ''; }, 3500); },
  };
}

function fmt(v, s) { return s.step >= 1 ? String(Math.round(v)) : (+v).toFixed(2) + (s.unit ? ' ' + s.unit : ''); }
