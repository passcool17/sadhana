// Lecteur plein écran, une carte par étape : prêt → séance → silence → journal.
import { state, addSession, setSetting } from '../core/state.js';
import { session, breathPhase, clock, minutes, isoDay } from '../core/engine.js';
import { HOLD_AUDIO, MANTRAS_OUVERTURE, LEVELS } from '../data/kriyas.js';
import { icon, esc, ask } from '../ui/dom.js';
import { figureTag, hydrate, mountFigure, setFrame } from '../ui/figure.js';
import { journalForm, bindJournal } from '../ui/journal-form.js';
import { unlock, say, cue, bell, buzz, stop } from '../core/voice.js';
import { ticker, wake } from '../core/timer.js';
import { go } from '../core/router.js';

export function player(main, kind, ref) {
  main.dataset.tab = '';
  const level = state().settings.level;
  const s = session(kind, ref, level);
  if (!s) { go('aujourdhui'); return null; }
  document.body.classList.add('in-player');
  let i = 0, t = null, release = null, flags = {}, lastLabel = '', spoken = 0;
  const done = s.steps.map(() => 0); // secondes pratiquées par étape
  const practiced = () => done.reduce((a, b) => a + b, 0);
  const enough = () => practiced() >= s.total * 0.5;
  let recorded = false;
  const record = () => {
    if (recorded || !enough()) return;
    recorded = addSession({ date: isoDay(), kind: s.kind, ref: s.ref, title: s.title, minutes: minutes(practiced()), level });
  };
  const halt = () => { t?.stop(); t = null; stop(); };

  function ready() {
    main.innerHTML = `<div class="player solo"><header class="player-top"><a class="icon-btn" href="#/seance/${kind}/${ref}" aria-label="Retour">${icon('back')}</a><p class="grow muted">${LEVELS[level].label}</p></header>
      <section class="card stage"><h1 tabindex="-1">${esc(s.title)}</h1>${figureTag(s.steps[0].fig, s.steps[0].name, 'hero-fig')}<p>${esc(s.intro)}</p><p class="meta"><strong>${kind === 'kriya' ? clock(s.total) : minutes(s.total) + ' min'}</strong> · ${s.steps.length} étapes</p><p class="muted small">Monte le volume. L’écran reste allumé.</p></section>
      <footer class="player-bottom"><button type="button" class="btn primary big" data-begin>${icon('play')} C’est parti</button></footer></div>`;
    hydrate(main);
    main.querySelector('[data-begin]').addEventListener('click', () => { unlock(); release = wake(); buzz(); bell(); stage(); show(0); });
  }

  function stage() {
    main.innerHTML = `<div class="player"><header class="player-top">
        <button type="button" class="icon-btn" data-quit aria-label="Quitter la séance">${icon('x')}</button>
        <p class="grow"><strong>${esc(s.title)}</strong><span class="muted small" data-count></span></p>
        <button type="button" class="icon-btn" data-voice></button>
        <button type="button" class="icon-btn" data-black aria-label="Écran noir">${icon('screen')}</button></header>
      <div class="progress" aria-hidden="true"><i></i></div>
      <section class="card stage" aria-labelledby="step-name" tabindex="0">
        <div class="visual"><div class="figure"></div><p class="phase" data-phase></p><div class="breathbar" aria-hidden="true"><i></i></div></div>
        <div class="words"><h1 id="step-name" tabindex="-1"></h1><p class="hold" role="status" hidden></p><p class="cue"></p><p class="adapt small"></p><div class="extra small"></div></div>
      </section>
      <footer class="player-bottom">
        <div class="ring" role="timer" aria-label="Temps restant de l’étape"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle cx="22" cy="22" r="19" class="arc" pathLength="100"/></svg><span data-time></span></div>
        <button type="button" class="btn ghost" data-prev aria-label="Étape précédente">${icon('prev')}</button>
        <button type="button" class="btn primary grow" data-pause></button>
        <button type="button" class="btn ghost" data-next>Passer ${icon('next')}</button></footer>
      <div class="black" hidden><p data-black-name></p><p class="phase" data-black-phase></p><p class="time" data-black-time></p><button type="button" class="btn ghost" data-wake>Allumer l’écran</button></div></div>`;
    const q = (x) => main.querySelector(x);
    q('[data-quit]').addEventListener('click', quit);
    q('[data-prev]').addEventListener('click', () => { buzz(); leave(); show(Math.max(0, i - 1)); });
    q('[data-next]').addEventListener('click', () => { buzz(); leave(); next(); });
    q('[data-pause]').addEventListener('click', () => { buzz(); if (t.paused) t.resume(); else { t.pause(); stop(); } paint(); });
    q('[data-voice]').addEventListener('click', () => { setSetting('voice', !state().settings.voice); if (!state().settings.voice) stop(); paint(); });
    const black = (v) => { q('.black').hidden = !v; for (const el of main.querySelectorAll('.player > :not(.black)')) el.inert = v; q(v ? '[data-wake]' : '[data-black]').focus(); };
    q('[data-black]').addEventListener('click', () => black(true));
    q('[data-wake]').addEventListener('click', () => black(false));
  }

  function paint() {
    const p = main.querySelector('[data-pause]'), v = main.querySelector('[data-voice]');
    p.innerHTML = t?.paused ? `${icon('play')} Reprendre` : `${icon('pause')} Pause`;
    const on = state().settings.voice;
    v.innerHTML = icon(on ? 'vol' : 'mute'); v.setAttribute('aria-label', on ? 'Couper la voix' : 'Activer la voix');
  }

  function note(text) { const h = main.querySelector('.hold'); h.textContent = text; h.hidden = false; main.querySelector('.words').scrollTop = 0; }

  function show(n) {
    halt(); i = n; done[i] = 0; flags = {}; lastLabel = ''; spoken = 0;
    const x = s.steps[i], q = (y) => main.querySelector(y);
    q('[data-count]').textContent = `Étape ${i + 1} sur ${s.steps.length}`;
    q('.progress i').style.width = `${(i / s.steps.length) * 100}%`;
    q('#step-name').textContent = x.name;
    q('.cue').textContent = x.cue;
    q('.adapt').textContent = x.adapt || '';
    q('.hold').hidden = true;
    q('.extra').innerHTML = (x.mantra ? MANTRAS_OUVERTURE.map(([a, b]) => `<p><strong>${esc(a)}</strong><br>${esc(b)}</p>`).join('') : '') + (x.lines?.length ? `<ul class="bullets">${x.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : '') + (x.caution || x.breath === 'fire' ? `<p class="notice">${esc(x.caution || 'Vertige, grossesse, douleur : passe ou respire long.')}</p>` : '');
    q('.stage').scrollTop = 0; q('.words').scrollTop = 0;
    mountFigure(q('.figure'), x.fig, x.name);
    q('[data-prev]').disabled = i === 0;
    q('[data-black-name]').textContent = x.name;
    // Les kriyas n’utilisent que des voix enregistrées : jamais la voix du téléphone.
    say(x.audio, s.kind === 'kriya' ? null : x.voice || x.cue, x.id && 'c-' + x.id);
    t = ticker((el) => tick(x, el));
    paint(); tick(x, 0);
  }

  function tick(x, el) {
    const q = (y) => main.querySelector(y), left = x.dur - el;
    done[i] = Math.min(el, x.dur);
    if (left <= 0) { bell(true); buzz(20); return next(); }
    const holding = x.holdAt != null && el >= x.holdAt;
    const p = holding ? { label: 'Retiens', fill: 1 } : breathPhase(x.breath, el, { ratio: state().settings.ratio, level });
    q('[data-time]').textContent = q('[data-black-time]').textContent = clock(left);
    q('.arc').style.strokeDashoffset = String(100 * Math.min(1, el / x.dur));
    q('.breathbar i').style.transform = `scaleX(${Math.max(0.06, p.fill).toFixed(3)})`;
    setFrame(q('.figure'), p.fill);
    if (p.label !== lastLabel) {
      lastLabel = p.label;
      q('[data-phase]').textContent = q('[data-black-phase]').textContent = p.label;
      // La voix marque les premiers souffles, puis se tait.
      if (el > 6 && spoken < 8 && !['fire', 'quick', 'free'].includes(x.breath)) { cue(p.label); spoken++; }
    }
    if (holding && !flags.hold) {
      flags.hold = true; buzz(30); bell(true);
      note(`Fin du bloc. ${x.holdCue || 'Grande inspiration, retiens. Serre le bas : anus, organes sexuels, nombril. Puis expire et relâche.'}`);
      say(HOLD_AUDIO, null);
    }
    if (x.swapAt != null && el >= x.swapAt && !flags.swap) { flags.swap = true; buzz(30); say('change-sens', null); note('Change de sens.'); }
    for (const [n, ev] of (x.events || []).entries()) {
      if (el >= ev.at && !flags['e' + n]) { flags['e' + n] = true; if (el - ev.at < 3) { buzz(20); bell(true); say(ev.audio, null); note(ev.text); } }
    }
    if (x.endAt != null && el >= x.endAt && !flags.end) {
      flags.end = true;
      const after = s.steps[i + 1];
      note(after ? `Transition. Prépare : ${after.name}.` : 'La vidéo se termine ici. Reste en silence.');
      bell(true);
    }
    if (x.figs) {
      const fig = x.figs[Math.floor(el / x.cycle) % x.figs.length];
      if (q('.figure').dataset.pose !== fig) mountFigure(q('.figure'), fig, x.name);
    }
    // Blocs ciblés : « change de côté / de direction » à mi-temps.
    if (x.id && !flags.half && el >= x.dur / 2 && x.dur >= 30) {
      const v = x.voice || '';
      const k = v.includes('côté') && v.includes('mi-temps') ? ['change-cote', 'Change de côté.'] : v.includes('direction') ? ['change-direction', 'Change de direction.'] : v.includes('de sens') ? ['change-sens', 'Change de sens.'] : null;
      flags.half = true;
      if (k) { say(...k); note(k[1]); }
    }
  }

  const leave = () => { if (t) done[i] = Math.min(t.value(), s.steps[i].dur); };
  function next() { if (i + 1 < s.steps.length) show(i + 1); else finish(); }

  function finish() {
    halt(); record(); bell();
    main.innerHTML = `<div class="player solo"><header class="player-top"><p class="grow muted">${esc(s.title)}</p></header>
      <section class="card stage quiet-end"><h1 tabindex="-1">Silence. Sat Nam.</h1>${figureTag('namaste', 'Mains jointes', 'hero-fig')}<p>Rien à faire. Laisse le corps intégrer.</p><p class="time" data-time>1:00</p></section>
      <footer class="player-bottom"><button type="button" class="btn primary big" data-skip>Passer au journal</button></footer></div>`;
    hydrate(main);
    main.querySelector('h1').focus();
    t = ticker((el) => { if (el >= 60) { bell(); journal(); } else main.querySelector('[data-time]').textContent = clock(60 - el); });
    main.querySelector('[data-skip]').addEventListener('click', journal);
  }

  function journal() {
    halt(); release?.(); release = null;
    main.innerHTML = `<div class="player solo"><header class="player-top"><p class="grow muted">${esc(s.title)}</p></header>
      <section class="card stage" tabindex="0" aria-label="Journal de la séance"><h1 tabindex="-1">Comment tu te sens ?</h1><p class="muted small" data-recorded>${recorded ? (s.kind === 'kriya' ? 'Kriya cochée dans ton parcours.' : 'Séance notée. Seules les kriyas cochent le jour.') : 'Moins de la moitié pratiquée : la séance n’est pas cochée.'}</p>
      ${s.after ? '<p class="small">Si tu sens agitation ou pression dans la tête, demain ce sera Basic Spinal.</p>' : ''}${journalForm(true)}</section>
      <footer class="player-bottom"><a class="btn quiet" href="#/aujourdhui">Sans noter</a><button type="submit" form="journal-form" class="btn primary grow">Enregistrer</button></footer></div>`;
    main.querySelector('h1').focus();
    bindJournal(main.querySelector('form'), s, () => go('journal'));
  }

  async function quit() {
    const was = t.paused, cur = t, step = i; t.pause(); stop(); paint(); leave();
    const choice = await ask('Quitter la séance ?', enough() ? 'Tu as fait au moins la moitié : tu peux la cocher.' : 'Elle ne sera pas cochée.',
      [['stay', 'Continuer', 'btn primary'], ...(enough() ? [['keep', 'Terminer et cocher']] : []), ['quit', 'Quitter sans cocher']]);
    if (t !== cur || i !== step) return;
    if (choice === 'keep') finish();
    else if (choice === 'quit') go('aujourdhui');
    else { if (!was) t.resume(); paint(); }
  }

  ready();
  return () => { halt(); release?.(); document.body.classList.remove('in-player'); };
}
