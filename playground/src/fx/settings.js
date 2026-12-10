// The visual settings: a schema (drives the panel), defaults, and presets. A preset is two parts: `look` (the scene's
// sky, light colours and grade, not exposed as sliders) and `values` (slider and toggle positions it starts from).
// Everything here is plain data, so a game can import it, and the panel can export and import it as JSON.

export const SLIDERS = [
  { group: 'Tone', key: 'exposure', label: 'Exposure', min: -2, max: 2, step: 0.05, def: 0, unit: 'EV' },
  { group: 'Tone', key: 'brightness', label: 'Brightness', min: -0.3, max: 0.3, step: 0.01, def: 0 },
  { group: 'Tone', key: 'contrast', label: 'Contrast', min: 0.5, max: 1.6, step: 0.01, def: 1 },
  { group: 'Tone', key: 'saturation', label: 'Saturation', min: 0, max: 2, step: 0.01, def: 1 },
  { group: 'Tone', key: 'temperature', label: 'Temperature', min: -1, max: 1, step: 0.01, def: 0 },
  { group: 'Light', key: 'ambient', label: 'Ambient light', min: 0, max: 2, step: 0.01, def: 1 },
  { group: 'Light', key: 'shadow', label: 'Shadow intensity', min: 0, max: 1, step: 0.01, def: 0.6 },
  { group: 'Light', key: 'radius', label: 'Light radius', min: 0.3, max: 2, step: 0.01, def: 1 },
  { group: 'Light', key: 'rim', label: 'Character rim light', min: 0, max: 2, step: 0.01, def: 0.7 },
  { group: 'Light', key: 'charKey', label: 'Character night-style light', min: 0, max: 1, step: 0.01, def: 0.8 },
  { group: 'Light', key: 'lightSteps', label: 'Pixel light steps', min: 3, max: 24, step: 1, def: 8 },
  { group: 'Light', key: 'bloom', label: 'Bloom intensity', min: 0, max: 2, step: 0.01, def: 0.5 },
  { group: 'Light', key: 'godrays', label: 'God rays intensity', min: 0, max: 2, step: 0.01, def: 0.5 },
  { group: 'Atmosphere', key: 'fog', label: 'Fog density', min: 0, max: 1.5, step: 0.01, def: 0.4 },
  { group: 'Atmosphere', key: 'grain', label: 'Film grain', min: 0, max: 1, step: 0.01, def: 0.2 },
  { group: 'Atmosphere', key: 'vignette', label: 'Vignette', min: 0, max: 1, step: 0.01, def: 0.35 },
  { group: 'Atmosphere', key: 'particles', label: 'Particle density', min: 0, max: 2, step: 0.01, def: 1 },
  { group: 'Atmosphere', key: 'ditherLevels', label: 'Dither colour steps', min: 6, max: 64, step: 1, def: 32 },
];

export const TOGGLES = [
  { key: 'lighting', label: 'Dynamic lighting', def: true },
  { key: 'shadows', label: 'Character & prop shadows', def: true },
  { key: 'flicker', label: 'Campfire flicker', def: true },
  { key: 'rimLight', label: 'Character light response', def: true },
  { key: 'pixelLight', label: 'Pixelated (stepped) light', def: true },
  { key: 'bloomOn', label: 'Bloom & glow', def: true },
  { key: 'godraysOn', label: 'God rays', def: true },
  { key: 'volumes', label: 'Volumetric light cones', def: true },
  { key: 'grade', label: 'Colour grading', def: true },
  { key: 'fogOn', label: 'Fog & mist', def: true },
  { key: 'grainOn', label: 'Film grain', def: true },
  { key: 'vignetteOn', label: 'Vignette', def: true },
  { key: 'dither', label: 'Dithering', def: false },
  { key: 'dust', label: 'Dust motes', def: true },
  { key: 'fireflies', label: 'Fireflies', def: false },
  { key: 'rain', label: 'Rain', def: false },
  { key: 'embers', label: 'Campfire embers', def: true },
  { key: 'leaves', label: 'Falling leaves', def: false },
];

export function defaultValues() {
  const v = {};
  for (const s of SLIDERS) v[s.key] = s.def;
  for (const t of TOGGLES) v[t.key] = t.def;
  return v;
}

/** the scene look a preset leaves unset falls back to this */
const BASE_LOOK = {
  sky: ['#5f9fd8', '#9cc8e8', '#d8ecf0'],
  body: { kind: 'sun', x: 0.78, y: 0.14, color: '#fff4dc', size: 7 },
  stars: 0,
  clouds: { tint: '#ffffff', amount: 0.8 },
  ambient: '#eef1f4',
  sunLight: { color: '#ffe6c0', strength: 0.18 },
  fog: '#c8dcec',
  mist: 0.35,
  fire: { strength: 0.5, color: '#ff9a40' },
  lamp: { strength: 0, color: '#ffd890' },
  window: { strength: 0.15, color: '#ffc070' },
  emissive: 0.35,
  rays: '#fff2d0',
  rain: '#9fb0c0',
  lift: [0, 0, 0], gamma: 1, gain: [1, 1, 1],
  split: { shadows: '#000000', highlights: '#ffffff', amount: 0 },
  tint: 0,
};

export const PRESETS = {
  natural: {
    label: 'Natural daylight',
    look: {},
    values: { exposure: 0, brightness: 0, contrast: 1.05, saturation: 1.06, temperature: 0.04, ambient: 0.9, shadow: 0.5, radius: 1, rim: 0.4, bloom: 0.25, godrays: 0.45, fog: 0.3, grain: 0.1, vignette: 0.2, particles: 1,
      dust: true, fireflies: false, rain: false, embers: true, leaves: true, dither: false },
  },
  golden: {
    label: 'Golden hour',
    look: {
      sky: ['#3d5a96', '#e89a5c', '#ffd27a'], body: { kind: 'sun', x: 0.2, y: 0.5, color: '#ffc070', size: 9 },
      clouds: { tint: '#ffc898', amount: 0.9 }, ambient: '#d0a488', sunLight: { color: '#ffb468', strength: 0.36 },
      fog: '#f0b880', mist: 0.4, fire: { strength: 0.75, color: '#ff9040' }, lamp: { strength: 0.25, color: '#ffd080' },
      window: { strength: 0.45, color: '#ffb860' }, emissive: 0.55, rays: '#ffc070',
      split: { shadows: '#46386a', highlights: '#ffc070', amount: 0.22 }, gamma: 1.02,
    },
    values: { exposure: 0, brightness: 0, contrast: 1.08, saturation: 1.0, temperature: 0.16, ambient: 0.9, shadow: 0.65, radius: 1.05, rim: 0.9, bloom: 0.6, godrays: 1.25, fog: 0.45, grain: 0.15, vignette: 0.35, particles: 1.1,
      dust: true, fireflies: false, rain: false, embers: true, leaves: true, dither: false },
  },
  sunset: {
    label: 'Nostalgic sunset',
    look: {
      sky: ['#2a2452', '#b0507a', '#ffa070'], body: { kind: 'sun', x: 0.52, y: 0.66, color: '#ff9070', size: 11 },
      clouds: { tint: '#e890a0', amount: 0.8 }, ambient: '#a87a96', sunLight: { color: '#ff8870', strength: 0.3 },
      fog: '#d88a90', mist: 0.5, fire: { strength: 1.0, color: '#ff8a40' }, lamp: { strength: 0.7, color: '#ffc880' },
      window: { strength: 0.8, color: '#ffb070' }, emissive: 0.8, rays: '#ff9a80',
      lift: [0.05, 0.02, 0.07], split: { shadows: '#40285a', highlights: '#ffb088', amount: 0.25 },
    },
    values: { exposure: 0, brightness: 0.02, contrast: 0.92, saturation: 0.95, temperature: 0.18, ambient: 0.85, shadow: 0.55, radius: 1.1, rim: 1.0, bloom: 0.8, godrays: 0.9, fog: 0.55, grain: 0.3, vignette: 0.42, particles: 1,
      dust: true, fireflies: true, rain: false, embers: true, leaves: false, dither: false },
  },
  night: {
    label: 'Cinematic night',
    look: {
      sky: ['#04070f', '#0b1428', '#182640'], body: { kind: 'moon', x: 0.72, y: 0.16, color: '#d6e4ff', size: 6 }, stars: 0.9,
      clouds: { tint: '#33405a', amount: 0.6 }, ambient: '#3c5684', sunLight: { color: '#8aa8e0', strength: 0.1 },
      fog: '#1c2c48', mist: 0.45, fire: { strength: 1.45, color: '#ff8a38' }, lamp: { strength: 1.25, color: '#ffcf80' },
      window: { strength: 1.05, color: '#ffb458' }, emissive: 1.0, rays: '#a8c4ff', rain: '#6a7c98',
      split: { shadows: '#163848', highlights: '#ffb070', amount: 0.3 },
    },
    values: { charKey: 0.35, exposure: 0.15, brightness: 0, contrast: 1.12, saturation: 1.05, temperature: -0.05, ambient: 0.4, shadow: 0.75, radius: 1.1, rim: 1.2, bloom: 1.0, godrays: 0.8, fog: 0.45, grain: 0.25, vignette: 0.5, particles: 1,
      dust: true, fireflies: true, rain: false, embers: true, leaves: false, dither: false },
  },
  fantasy: {
    label: 'Dark fantasy',
    look: {
      sky: ['#08080c', '#1c1218', '#3e1e26'], body: { kind: 'moon', x: 0.24, y: 0.2, color: '#f0c8b0', size: 9 }, stars: 0.35,
      clouds: { tint: '#3a2028', amount: 0.9 }, ambient: '#5a5468', sunLight: { color: '#b08898', strength: 0.14 },
      fog: '#2c2028', mist: 0.7, fire: { strength: 1.7, color: '#ff5a28' }, lamp: { strength: 0.45, color: '#c8e090' },
      window: { strength: 0.35, color: '#ff7a40' }, emissive: 0.9, rays: '#e08870', rain: '#504850',
      lift: [0.0, 0.015, 0.02], split: { shadows: '#1a3a38', highlights: '#d04830', amount: 0.32 },
    },
    values: { exposure: 0.25, brightness: 0, contrast: 1.15, saturation: 0.66, temperature: 0.05, ambient: 0.72, shadow: 0.85, radius: 1.05, rim: 1.4, bloom: 0.75, godrays: 0.7, fog: 0.75, grain: 0.35, vignette: 0.75, particles: 1.2,
      dust: true, fireflies: false, rain: false, embers: true, leaves: false, dither: false },
  },
  rainy: {
    label: 'Rainy melancholy',
    look: {
      sky: ['#353e4a', '#56616e', '#7a8692'], body: { kind: 'none' }, clouds: { tint: '#6a7480', amount: 1 },
      ambient: '#8090a2', sunLight: { color: '#a0b0c0', strength: 0 }, fog: '#8494a4', mist: 0.75,
      fire: { strength: 0.6, color: '#ff9a50' }, lamp: { strength: 1.0, color: '#ffd8a0' }, window: { strength: 0.9, color: '#ffc070' },
      emissive: 0.8, rays: '#e0e8f0', rain: '#a8b8c8',
      split: { shadows: '#20303e', highlights: '#d8e0e8', amount: 0.2 },
    },
    values: { exposure: 0, brightness: 0, contrast: 0.95, saturation: 0.62, temperature: -0.35, ambient: 0.72, shadow: 0.35, radius: 1, rim: 0.6, bloom: 0.5, godrays: 0.7, fog: 0.9, grain: 0.2, vignette: 0.45, particles: 1,
      dust: false, fireflies: false, rain: true, embers: true, leaves: false, dither: false },
  },
  dream: {
    label: 'Dreamlike atmosphere',
    look: {
      sky: ['#6a5ab2', '#d2a2e2', '#ffe2f0'], body: { kind: 'sun', x: 0.62, y: 0.24, color: '#fff0ff', size: 8 },
      clouds: { tint: '#ffe0f4', amount: 1 }, ambient: '#e4cef2', sunLight: { color: '#ffd8f0', strength: 0.2 },
      fog: '#f0d2f2', mist: 0.7, fire: { strength: 0.6, color: '#ffa0a0' }, lamp: { strength: 0.5, color: '#ffe0ff' },
      window: { strength: 0.6, color: '#ffd0e0' }, emissive: 0.8, rays: '#fff0ff',
      lift: [0.06, 0.03, 0.09], split: { shadows: '#4a3a8a', highlights: '#ffd0e8', amount: 0.3 },
    },
    values: { exposure: 0, brightness: 0.04, contrast: 0.86, saturation: 1.15, temperature: 0, ambient: 0.95, shadow: 0.35, radius: 1.2, rim: 0.8, bloom: 1.25, godrays: 1.0, fog: 0.8, grain: 0.08, vignette: 0.3, particles: 1.3,
      dust: true, fireflies: true, rain: false, embers: false, leaves: true, dither: false },
  },
  vintage: {
    label: 'Vintage film',
    look: {
      sky: ['#7a98a0', '#c2c8a6', '#e8dcb6'], body: { kind: 'sun', x: 0.7, y: 0.2, color: '#fff0c8', size: 7 },
      clouds: { tint: '#f4ecd0', amount: 0.8 }, ambient: '#e2d6ba', sunLight: { color: '#ffe8b0', strength: 0.2 }, fog: '#d8ccb0', mist: 0.3,
      fire: { strength: 0.55, color: '#ff9a48' }, lamp: { strength: 0, color: '#ffd890' }, window: { strength: 0.2, color: '#ffc070' }, emissive: 0.4,
      lift: [0.07, 0.06, 0.045], gamma: 0.96, gain: [0.98, 0.97, 0.88], split: { shadows: '#203a32', highlights: '#f2d8a0', amount: 0.3 }, tint: -0.05,
    },
    values: { exposure: 0, brightness: 0, contrast: 0.88, saturation: 0.7, temperature: 0.15, ambient: 0.98, shadow: 0.45, radius: 1, rim: 0.4, bloom: 0.4, godrays: 0.4, fog: 0.35, grain: 0.7, vignette: 0.55, particles: 0.8,
      dust: true, fireflies: false, rain: false, embers: true, leaves: true, dither: true, ditherLevels: 24 },
  },
  neutral: {
    label: 'Neutral / original graphics',
    look: { fire: { strength: 0, color: '#ff9a40' }, window: { strength: 0, color: '#ffc070' }, emissive: 0 },
    values: { exposure: 0, brightness: 0, contrast: 1, saturation: 1, temperature: 0, ambient: 1, shadow: 0, radius: 1, rim: 0, charKey: 0, bloom: 0, godrays: 0, fog: 0, grain: 0, vignette: 0, particles: 1,
      lighting: false, shadows: false, pixelLight: false, flicker: false, rimLight: false, bloomOn: false, godraysOn: false, volumes: false, grade: false, fogOn: false, grainOn: false, vignetteOn: false, dither: false,
      dust: false, fireflies: false, rain: false, embers: false, leaves: false },
  },
};

export const PRESET_ORDER = ['natural', 'golden', 'sunset', 'night', 'fantasy', 'rainy', 'dream', 'vintage', 'neutral'];

/** the full look of a preset (BASE_LOOK under the preset's own) */
export function lookOf(name) {
  const p = PRESETS[name] ?? PRESETS.natural;
  const L = structuredClone(BASE_LOOK);
  for (const [k, v] of Object.entries(p.look)) L[k] = (v && typeof v === 'object' && !Array.isArray(v)) ? { ...L[k], ...v } : v;
  return L;
}

/** the values a preset starts from: defaults, every effect on (unless it says otherwise), then its own */
export function valuesOf(name) {
  const p = PRESETS[name] ?? PRESETS.natural;
  const v = defaultValues();
  for (const t of TOGGLES) if (!['dither', 'fireflies', 'rain', 'leaves'].includes(t.key)) v[t.key] = true;
  return Object.assign(v, p.values);
}
