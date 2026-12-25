import { state, setSetting } from '../core/state.js';
import { progress, kriyaSession, blockSession, session, clock, minutes, isoDay } from '../core/engine.js';
import { KRIYAS, LEVELS, MANTRAS_OUVERTURE, kriya } from '../data/kriyas.js';
import { WEEKS } from '../data/targeted.js';
import { icon, esc } from '../ui/dom.js';
import { figureTag, hydrate } from '../ui/figure.js';
import { levelPicker } from '../ui/common.js';
import { buzz } from '../core/voice.js';

let tab = 'kriyas';
/** Colonne dessinée : une vertèbre par jour, de bas en haut. */
function spine(done) {
  return `<svg class="spine" viewBox="0 0 60 260" role="img" aria-label="${done} vertèbres allumées sur 30, de bas en haut">${Array.from({ length: 30 }, (_, i) => {
    const y = 244 - i * 8, x = 30 + Math.sin(i / 29 * Math.PI * 2) * 6, w = 30 - i * 0.55;
    return `<rect x="${(x - w / 2).toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="6" rx="3" class="${i < done ? 'on' : ''}"/>`;
  }).join('')}</svg>`;
}

export function program(main, which) {
  if (which) tab = which === '30-jours' ? 'jours' : 'kriyas';
  main.dataset.tab = 'programme';
  const draw = () => {
    const s = state(), level = s.settings.level, pr = progress(s.sessions, isoDay());
    main.innerHTML = `<div class="page">
      <header><h1 tabindex="-1">Programme</h1><p class="muted">Les kriyas de la semaine et le parcours de 30 jours.</p></header>
      <div class="seg" role="group" aria-label="Vue du programme"><button type="button" data-tab-to="kriyas" aria-pressed="${tab === 'kriyas'}">Kriyas</button><button type="button" data-tab-to="jours" aria-pressed="${tab === 'jours'}">30 jours</button></div>
      ${tab === 'kriyas' ? `${levelPicker()}
        <ul class="list cards">${KRIYAS.map((x) => { const k = kriyaSession(x.id, level); return `<li class="card">
          <div class="row">${figureTag(k.steps[1].fig, k.steps[1].name, 'thumb')}<div class="grow"><h2>${esc(x.name)}</h2><p class="muted small">${esc(x.focus)}. ${esc(x.chakra)}.</p><p class="meta"><strong>${clock(k.total)}</strong> en ${LEVELS[level].label}</p></div></div>
          <p class="small">${esc(x.intro)}</p>
          <div class="row wrap"><a class="btn ghost grow" href="#/seance/kriya/${x.id}">Voir les étapes</a><a class="btn primary" href="#/pratique/kriya/${x.id}">${icon('play')} Commencer</a></div></li>`; }).join('')}</ul>`
      : `<section class="card row">${spine(pr.done)}<div class="grow"><p class="big-num">${pr.done} / 30</p><p class="muted">jours avec une kriya.</p><p class="small muted">Chaque jour a un bloc ciblé. La kriya reste celle de la semaine.</p></div></section>
        ${[1, 2, 3, 4].map((w) => `<section><h2>Semaine ${w} · ${esc(WEEKS[w].title)}</h2><p class="muted small">${esc(WEEKS[w].aim)}</p><ul class="list">${Array.from({ length: 30 }, (_, i) => i + 1).map((n) => [n, blockSession(n, level)]).filter(([n]) => Math.min(4, Math.ceil(n / 7)) === w).map(([n, b]) => `<li><a class="item ${n === pr.day ? 'current' : ''}" href="#/seance/bloc/${n}"><span class="num ${n <= pr.done ? 'on' : ''}">${n <= pr.done ? icon('check') : n}</span><span class="grow"><strong>Jour ${n} · ${esc(b.title)}</strong><span class="muted small">${minutes(b.total)} min de bloc ciblé${n === pr.day ? ' · aujourd’hui' : ''}</span></span></a></li>`).join('')}</ul></section>`).join('')}`}
    </div>`;
    hydrate(main);
    main.querySelectorAll('[data-tab-to]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.tabTo; buzz(); draw(); main.querySelector(`[data-tab-to="${tab}"]`).focus(); }));
    main.querySelectorAll('[data-level]').forEach((b) => b.addEventListener('click', () => { setSetting('level', b.dataset.level); buzz(); draw(); main.querySelector(`[data-level="${b.dataset.level}"]`).focus(); }));
  };
  draw();
}

export function preview(main, kind, ref) {
  main.dataset.tab = kind === 'kriya' ? 'programme' : 'aujourdhui';
  const draw = () => {
    const level = state().settings.level, s = session(kind, ref, level);
    if (!s) { main.innerHTML = '<div class="page"><h1 tabindex="-1">Séance introuvable</h1><a class="btn primary" href="#/aujourdhui">Retour à aujourd’hui</a></div>'; return; }
    const cautions = [...new Set(s.steps.map((x) => x.caution).filter(Boolean))];
    main.innerHTML = `<div class="page">
      <header class="row"><a class="icon-btn" href="#/${kind === 'kriya' ? 'programme' : 'aujourdhui'}" aria-label="Retour">${icon('back')}</a><div class="grow"><h1 tabindex="-1">${esc(s.title)}</h1><p class="muted">${kind === 'kriya' ? clock(s.total) : minutes(s.total) + ' min'} · ${s.steps.length} étapes</p></div></header>
      <p>${esc(s.intro)}</p>
      ${levelPicker()}
      <a class="btn primary big" href="#/pratique/${kind}/${ref}">${icon('play')} Commencer</a>
      <p class="notice">Vertige, grossesse, douleur vive ou hypertension : saute le souffle de feu et les rétentions, ou repose-toi. En cas de doute, demande à un médecin.${cautions.length ? ' ' + esc(cautions.join(' ')) : ''}</p>
      <ol class="list">${s.steps.map((x, i) => `<li class="item step">${figureTag(x.fig, x.name, 'thumb')}<span class="grow"><strong>${i + 1}. ${esc(x.name)}</strong><span class="small">${esc(x.cue)}</span>${x.adapt ? `<span class="small adapt">${esc(x.adapt)}</span>` : ''}${x.mantra ? MANTRAS_OUVERTURE.map(([a, b]) => `<span class="small"><em>${esc(a)} : « ${esc(b)} »</em></span>`).join('') : ''}</span><span class="muted small">${clock(x.dur)}</span></li>`).join('')}</ol>
      ${s.video ? `<p><a class="btn quiet" href="${s.video}" target="_blank" rel="noopener">${icon('link')} La vidéo d’origine</a>${s.alt ? ` <a class="btn quiet" href="${s.alt}" target="_blank" rel="noopener">${icon('link')} Autre enregistrement</a>` : ''}</p><p class="muted small">Durées des étapes approximatives, tirées des sous-titres de la vidéo.${kriya(ref).choice ? ' Ici la durée est au choix.' : ''}</p>` : ''}
    </div>`;
    hydrate(main);
    main.querySelectorAll('[data-level]').forEach((b) => b.addEventListener('click', () => { setSetting('level', b.dataset.level); buzz(); draw(); main.querySelector(`[data-level="${b.dataset.level}"]`).focus(); }));
  };
  draw();
}
