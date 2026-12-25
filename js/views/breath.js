import { state, save, setSetting } from '../core/state.js';
import { breathPhase, clock } from '../core/engine.js';
import { icon, esc } from '../ui/dom.js';
import { figureTag, hydrate } from '../ui/figure.js';
import { unlock, say, cue, bell, buzz, loop, stop, setVolume } from '../core/voice.js';
import { wake, ticker } from '../core/timer.js';

export const BREATHS = [
  { id: 'long', name: 'Longue', fig: 'mudra', help: 'Inspire calme, expire calme. Pour arriver, ou redescendre.', intro: ['lab-long', 'Inspire par le nez, expire plus lent.'] },
  { id: 'fire', name: 'Feu', fig: 'gyan', help: 'Souffle rapide par le nez, le ventre pompe. Jamais le soir. Jamais si vertige.', intro: ['lab-fire', 'Petit souffle de feu.'], risk: true },
  { id: 'box', name: 'Carrée', fig: 'mudra', help: '4 temps partout : inspire, retiens, expire, pause. Pour l’agitation mentale.', intro: ['lab-box', 'Même durée. Inspire, retiens, expire, pause.'] },
  { id: 'satnam', name: 'Sat Nam', fig: 'satKriya', help: 'Sur « Sat », rentre le nombril. Sur « Nam », relâche.', intro: ['lab-sat', 'Sat sur l’inspire, Nam sur l’expire.'] },
  { id: 'strong', name: 'Nez puissant', fig: 'peace', help: 'Souffle fort par le nez plissé, comme dans Third Eye.', intro: [null, 'Plisse le nez. Souffle puissant par le nez.'], risk: true },
  { id: 'quick', name: 'Bouche en O', fig: 'claws', help: 'Souffle par la bouche en forme de O, comme dans Third Eye.', intro: [null, 'La bouche en forme de O. Souffle.'], risk: true },
  { id: 'nose', name: 'Couronne', fig: 'gyan', help: 'Long, lent et profond, pointe de la langue au palais, yeux vers le sommet de la tête (Crown).', intro: [null, 'Langue au palais. Respire long, lent et profond.'] },
];
const MANTRAS = [
  { id: 'sat', name: 'Sat Nam', text: 'Sat Nam', clips: [{ name: 'sat', gap: 0.45 }, { name: 'nam', gap: 1.1 }] },
  { id: 'wahe', name: 'Wahe Guru', text: 'Wahe Guru', clips: [{ name: 'wahe', gap: 1.6 }] },
  { id: 'ong', name: 'Ong Namo', text: 'Ong Namo Guru Dev Namo', clips: [{ name: 'ong', gap: 1.8 }] },
  { id: 'long', name: 'Long Sat Nam', text: 'Sat Nam', clips: [{ name: 'sat', rate: 0.72, gap: 2.6 }, { name: 'nam', rate: 0.72, gap: 3.4 }] },
  { id: 'wahejio', name: 'Waheguru Wahe Jio', text: 'Waheguru, Wahe Jio', clips: [null] },
];
const HELP = [
  ['Pourquoi', 'Le souffle fait la kriya. Ici tu apprends un rythme. Les yeux peuvent se fermer.'],
  ['Un à la fois', 'Un bouton, une intention. Choisis un seul souffle, pas tous d’affilée.'],
  ['Feu', 'Nez seulement, le ventre pompe. Arrête si vertige, grossesse ou douleur. Pas le soir.'],
  ['Comment', 'Choisis le souffle et la durée, puis Démarrer. Le cercle grossit à l’inspiration et rétrécit à l’expiration.'],
];
const PICK = { id: 'long', min: 3, reps: 11, mode: 'min' };

export function breath(main) {
  main.dataset.tab = 'souffle';
  let stopRun = null, stopMantra = null, playing = '';
  const help = () => {
    const d = document.createElement('dialog'); d.className = 'sheet help';
    d.innerHTML = `<h2>Avant le premier souffle</h2><div class="slides" tabindex="0">${HELP.map(([t, b], i) => `<article><h3>${i + 1} / ${HELP.length} · ${t}</h3><p>${b}</p></article>`).join('')}</div><p class="muted small">Glisse pour lire la suite.</p><button type="button" class="btn primary">Entrer</button>`;
    d.querySelector('button').addEventListener('click', () => d.close());
    d.addEventListener('close', () => { state().helpSeen = true; save(); d.remove(); });
    document.body.append(d); d.showModal(); d.querySelector('button').focus();
  };
  const stopLoop = () => { stopMantra?.(); stopMantra = null; playing = ''; };
  const draw = () => {
    const b = BREATHS.find((x) => x.id === PICK.id), s = state().settings, sat = b.id === 'satnam';
    main.innerHTML = `<div class="page">
      <header class="row between"><div><h1 tabindex="-1">Souffle</h1><p class="muted">Un souffle à la fois.</p></div><button type="button" class="btn quiet" data-help>Aide</button></header>
      <div class="chips" role="group" aria-label="Type de souffle">${BREATHS.map((x) => `<button type="button" class="chip" data-breath="${x.id}" aria-pressed="${x.id === b.id}">${x.name}</button>`).join('')}</div>
      <section class="card">${figureTag(b.fig, b.name, 'hero-fig')}<p>${b.help}</p>${b.risk ? '<p class="notice">Vertige, grossesse, douleur vive, hypertension : choisis Longue.</p>' : ''}
      ${['long', 'nose'].includes(b.id) ? `<div class="seg" role="group" aria-label="Rythme inspire-expire">${['4-4', '4-6', '4-8'].map((r) => `<button type="button" data-ratio="${r}" aria-pressed="${r === s.ratio}">${r}<small>${{ '4-4': 'stable', '4-6': 'calme', '4-8': 'soir' }[r]}</small></button>`).join('')}</div>` : ''}
      ${sat ? `<p class="small">En répétitions</p><div class="seg" role="group" aria-label="Répétitions">${[3, 7, 11, 31].map((n) => `<button type="button" data-reps="${n}" aria-pressed="${PICK.mode === 'reps' && PICK.reps === n}">${n}</button>`).join('')}</div><p class="small">ou en minutes</p>` : ''}
      <div class="seg" role="group" aria-label="Durée">${[1, 3, 7, 11].map((n) => `<button type="button" data-min="${n}" aria-pressed="${PICK.mode === 'min' && PICK.min === n}">${n} min</button>`).join('')}</div>
      <button type="button" class="btn primary big" data-go>${icon('play')} Démarrer</button></section>
      <section><h2>Mantras en boucle</h2><label class="range"><span>Volume des mantras</span><input type="range" min="0" max="1" step="0.05" value="${s.volume}" data-volume></label>
        <ul class="list">${MANTRAS.map((m) => `<li><button type="button" class="item" data-mantra="${m.id}" aria-pressed="${playing === m.id}"><span class="grow"><strong>${m.name}</strong></span><span class="muted small">${playing === m.id ? 'En cours. Toucher pour arrêter' : 'Écouter'}</span></button></li>`).join('')}</ul></section>
      <section><h2>Quand l’ouvrir</h2><ul class="bullets"><li>Pressé ou agité : Longue 4-6 ou 4-8, 3 min.</li><li>Avant un jour avec Sat Kriya : Feu 1 à 3 min, puis 1 min de Longue.</li><li>Tête qui tourne : Carrée, 3 min.</li><li>Pas le temps : Sat Nam, 3 min.</li></ul></section>
    </div>`;
    hydrate(main);
    const on = (sel, fn) => main.querySelectorAll(sel).forEach((el) => el.addEventListener('click', () => { buzz(); fn(el); }));
    const redraw = (sel) => { draw(); main.querySelector(sel)?.focus({ preventScroll: true }); };
    on('[data-help]', help);
    on('[data-breath]', (el) => { PICK.id = el.dataset.breath; if (PICK.id !== 'satnam') PICK.mode = 'min'; redraw(`[data-breath="${PICK.id}"]`); });
    on('[data-ratio]', (el) => { setSetting('ratio', el.dataset.ratio); redraw(`[data-ratio="${el.dataset.ratio}"]`); });
    on('[data-min]', (el) => { PICK.min = +el.dataset.min; PICK.mode = 'min'; redraw(`[data-min="${PICK.min}"]`); });
    on('[data-reps]', (el) => { PICK.reps = +el.dataset.reps; PICK.mode = 'reps'; redraw(`[data-reps="${PICK.reps}"]`); });
    on('[data-go]', run);
    on('[data-mantra]', (el) => {
      const m = MANTRAS.find((x) => x.id === el.dataset.mantra), was = playing;
      stopLoop();
      if (was !== m.id) { unlock(); playing = m.id; stopMantra = loop(m.clips, m.text, () => state().settings.volume); }
      redraw(`[data-mantra="${m.id}"]`);
    });
    main.querySelector('[data-volume]').addEventListener('input', (e) => { setSetting('volume', +e.target.value); setVolume(+e.target.value); });
  };
  const run = () => {
    stopLoop(); unlock();
    const b = BREATHS.find((x) => x.id === PICK.id), s = state().settings;
    const total = b.id === 'satnam' && PICK.mode === 'reps' ? PICK.reps * (s.level === 'doux' ? 1.6 : 1.25) : PICK.min * 60;
    const d = document.createElement('dialog'); d.className = 'pacer'; d.setAttribute('aria-label', `Souffle ${b.name}`);
    d.innerHTML = `<p class="muted">${esc(b.name)}</p><div class="orb" aria-hidden="true"><i></i></div><p class="phase" role="status"></p><p class="time" data-time>${clock(total)}</p><div class="stack"><button type="button" class="btn primary big" data-end>Terminer</button><button type="button" class="btn ghost" data-quit>Fermer</button></div>`;
    document.body.append(d); d.showModal();
    const orb = d.querySelector('.orb i'), phase = d.querySelector('.phase'), time = d.querySelector('[data-time]');
    let settle = 0, last = '', spoken = 0;
    const release = wake(); say(...b.intro);
    let t = ticker((el) => {
      if (settle) { time.textContent = clock(settle - el); if (el >= settle) end(); return; }
      const p = breathPhase(b.id, el, { ratio: s.ratio, level: s.level });
      orb.style.transform = `scale(${(0.45 + p.fill * 0.55).toFixed(3)})`;
      if (p.label !== last) { last = p.label; phase.textContent = p.label; if (el > 3 && spoken < 12 && b.id !== 'fire') { cue(p.label); spoken++; } if (!['fire', 'quick', 'satnam'].includes(b.id)) buzz(16); }
      time.textContent = clock(total - el);
      if (el >= total) rest();
    });
    const rest = () => { t.stop(); stop(); bell(); settle = 20; phase.textContent = 'Retour au calme'; orb.style.transform = 'scale(.6)'; d.querySelector('[data-end]').textContent = 'Revenir'; t = ticker(tickRest); };
    const tickRest = (el) => { time.textContent = clock(settle - el); if (el >= settle) end(); };
    const end = () => { if (d.open) d.close(); };
    d.querySelector('[data-end]').addEventListener('click', () => (settle ? end() : rest()));
    d.querySelector('[data-quit]').addEventListener('click', end);
    d.addEventListener('close', () => { t.stop(); release(); stop(); d.remove(); stopRun = null; });
    stopRun = end;
  };
  draw();
  if (!state().helpSeen) help();
  return () => { stopRun?.(); stopLoop(); document.querySelector('dialog.help')?.close(); };
}
