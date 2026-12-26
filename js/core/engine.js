// Logique pure (testée avec node) : séances, cédule, 30 jours, souffle.
import { KRIYAS, WEEK } from '../data/kriyas.js';
import { EXERCISES, DAYS, EXTRAS } from '../data/targeted.js';

export const isoDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
export const clock = (s) => { const t = Math.max(0, Math.ceil(s - 1e-6)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
export const minutes = (s) => Math.max(1, Math.round(s / 60));

export const FIG = { neck: 'neck', shrugs: 'shrugs', 'spinal-flex': 'legsFlex', 'cat-cow': 'catcow', 'long-deep': 'mudra', 'long-exhale': 'mudra', savasana: 'savasana', 'spinal-twist': 'twist',
  'side-bend': 'sideBend', 'life-nerve': 'lifeNerve', 'life-nerve-both': 'lifeBoth', 'stretch-pose': 'stretch', frog: 'frog', baby: 'baby', rock: 'rock', 'fire-sit': 'mudra', box: 'mudra',
  'sat-kriya': 'satKriya', cobra: 'cobra', satnama: 'mudra', ego: 'ego', sufi: 'sufi', pump: 'pump', crow: 'crow', bear: 'bearHeart', camel: 'camel', nadi: 'nadi', archer: 'archer',
  'third-eye': 'mudra', 'med-breath': 'mudra', lion: 'lion', bow: 'bow', 'sat-nam': 'namaste', open: 'namaste', close: 'namaste' };
const BREATH = { 'long-deep': 'long', fire: 'fire', box: 'box', 'sat-kriya': 'satnam', mantra: 'free', still: 'free' };

export function kriyaSession(id, level = 'standard') {
  const k = KRIYAS.find((x) => x.id === id); if (!k) return null;
  const steps = k.steps.map((s, i) => {
    const dur = (k.steps[i + 1]?.t ?? k.total) - s.t;
    return { ...s, dur, holdAt: s.hold ? s.hold - s.t : null, swapAt: s.swap ? s.swap - s.t : null, endAt: s.end ? s.end - s.t : null, events: (s.events || []).map(([at, text, audio]) => ({ at: at - s.t, text, audio })), adapt: level === 'standard' ? '' : s[level] || '' };
  });
  return { kind: 'kriya', ref: id, title: k.name, level, after: !!k.after, video: k.video, alt: k.alt, intro: k.intro, steps, total: k.total };
}

function targetedSession(kind, ref, d, level) {
  const steps = d.items.map(([id, sec, soft]) => {
    const x = EXERCISES[id];
    return { id, name: x.name, fig: FIG[id], dur: level === 'doux' ? soft : sec, cue: x.setup, lines: x.steps, cues: x.cues, voice: x.voice, audio: x.audio, caution: x.caution,
      breath: id === 'long-exhale' ? 'exhale' : BREATH[x.breath] || 'free', adapt: '', mantraText: x.mantra };
  });
  return { kind, ref, title: d.title, level, intro: d.intention, restore: d.restore, steps, total: steps.reduce((a, s) => a + s.dur, 0) };
}
export const blockSession = (n, level = 'standard') => { const d = DAYS[n - 1]; return d ? targetedSession('bloc', String(n), d, level) : null; };
export const miniSession = (id, level = 'standard') => (EXTRAS[id] ? targetedSession('mini', id, EXTRAS[id], level) : null);
export const session = (kind, ref, level) => (kind === 'kriya' ? kriyaSession(ref, level) : kind === 'bloc' ? blockSession(+ref, level) : kind === 'mini' ? miniSession(ref, level) : null);

/** Seules les kriyas comptent dans le parcours de 30 jours (un jour par date). */
export function progress(sessions, today = isoDay()) {
  const dates = new Set(sessions.filter((s) => s.kind === 'kriya').map((s) => s.date));
  const done = Math.min(30, dates.size);
  return { done, day: Math.min(30, dates.has(today) ? Math.max(1, done) : done + 1), doneToday: dates.has(today) };
}

/** Kriya proposée aujourd’hui, avec la raison quand on s’écarte de la semaine type. */
export function recommend(sessions, journal, today = isoDay()) {
  const weekday = new Date(today + 'T12:00:00').getDay();
  const plan = WEEK[weekday];
  const base = { weekday, plan, options: plan.options, id: plan.options[0], reason: '' };
  const force = (reason) => ({ ...base, id: 'basic-spinal', options: ['basic-spinal', ...plan.options.filter((o) => o !== 'basic-spinal')], reason });
  const rough = journal.find((e) => daysBetween(e.date, today) === 1 && ['third-eye', 'crown'].includes(e.ref) && e.feelings.some((f) => f === 'agitation' || f === 'pression'));
  if (rough) return force('Hier tu as noté agitation ou pression après Third Eye ou Crown : aujourd’hui, Basic Spinal.');
  const last = sessions.filter((s) => s.kind === 'kriya').map((s) => s.date).sort().at(-1);
  if (last && daysBetween(last, today) >= 7) return force('Après une pause : reprise en douceur avec Basic Spinal, sans rattrapage.');
  return base;
}

export function weekDays(today = isoDay()) {
  const d = new Date(today + 'T12:00:00'); const offset = (d.getDay() + 6) % 7; // lundi en premier
  return Array.from({ length: 7 }, (_, i) => { const x = new Date(d); x.setDate(d.getDate() - offset + i); return { date: isoDay(x), weekday: x.getDay() }; });
}

/** Phase du souffle au temps t (secondes). fill : 0 poumons vides, 1 pleins. */
export function breathPhase(kind, t, { ratio = '4-4', level = 'standard' } = {}) {
  const cyc = (a, b) => { const x = t % (a + b); return x < a ? { label: 'Inspire', fill: x / a, n: Math.floor(t / (a + b)) } : { label: 'Expire', fill: 1 - (x - a) / b, n: Math.floor(t / (a + b)) }; };
  if (kind === 'long' || kind === 'nose') return cyc(...ratio.split('-').map(Number));
  if (kind === 'exhale') return cyc(4, 8);
  if (kind === 'sync') { const half = level === 'doux' ? 3 : level === 'intense' ? 1.25 : 2; return cyc(half, half); }
  if (kind === 'strong') { const half = level === 'doux' ? 2.5 : 1.5; return cyc(half, half); }
  if (kind === 'quick') { const half = level === 'doux' ? 1 : level === 'intense' ? 0.5 : 0.7; return cyc(half, half); }
  if (kind === 'fire') { const hz = level === 'doux' ? 0.8 : level === 'intense' ? 2 : 1.5; return { label: 'Souffle de feu', fill: (Math.sin(t * Math.PI * 2 * hz) + 1) / 2, n: 0 }; }
  if (kind === 'box') { const x = t % 16; const n = Math.floor(t / 16); return x < 4 ? { label: 'Inspire', fill: x / 4, n } : x < 8 ? { label: 'Retiens', fill: 1, n } : x < 12 ? { label: 'Expire', fill: 1 - (x - 8) / 4, n } : { label: 'Vide', fill: 0, n }; }
  if (kind === 'satnam') { const p = level === 'doux' ? 1.6 : 1.25; const sat = t % p < p * 0.45; return { label: sat ? 'Sat' : 'Nam', fill: sat ? 1 : 0.15, n: Math.floor(t / p) }; }
  return { label: 'Souffle libre', fill: 0.45 + Math.sin(t * 0.8) * 0.1, n: 0 };
}
