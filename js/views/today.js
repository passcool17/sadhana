import { state, setSetting } from '../core/state.js';
import { progress, recommend, weekDays, isoDay, kriyaSession, blockSession, miniSession, minutes, clock } from '../core/engine.js';
import { KRIYAS, WEEK, LEVELS, kriya } from '../data/kriyas.js';
import { icon, logo, esc, cap, frenchDate } from '../ui/dom.js';
import { figureTag, hydrate } from '../ui/figure.js';
import { buzz } from '../core/voice.js';
import { themeButton, bindTheme, levelPicker, PILIER_URL } from '../ui/common.js';

let chosen = null;
export function today(main) {
  main.dataset.tab = 'aujourdhui';
  const draw = () => {
    const s = state(), level = s.settings.level, date = isoDay();
    const rec = recommend(s.sessions, s.journal, date), pr = progress(s.sessions, date);
    const id = chosen && rec.options.includes(chosen) ? chosen : rec.id;
    const k = kriyaSession(id, level), block = blockSession(pr.day, level);
    const didToday = s.sessions.filter((x) => x.date === date);
    const kDone = didToday.some((x) => x.kind === 'kriya' && x.ref === id);
    main.innerHTML = `<div class="page today">
      <header class="page-head"><a class="brand" href="#/aujourdhui">${logo}<span>Sadhana</span></a>${themeButton()}</header>
      <section aria-label="Parcours de 30 jours">
        <h1 tabindex="-1">Jour ${pr.day} <span class="muted small">· ${pr.done} / 30 faits</span></h1>
        <div class="bar30" aria-hidden="true">${Array.from({ length: 30 }, (_, i) => `<i class="${i < pr.done ? 'on' : ''}"></i>`).join('')}</div>
      </section>
      <section class="card hero" aria-labelledby="h-kriya">
        <p class="muted small">${cap(frenchDate(date))}. ${esc(rec.plan.note)}</p>
        <h2 id="h-kriya">${esc(k.title)}</h2>
        ${rec.reason ? `<p class="notice" role="note">${esc(rec.reason)}</p>` : ''}
        ${rec.options.length > 1 ? `<div class="chips" role="group" aria-label="Choix du jour">${rec.options.map((o) => `<button type="button" class="chip" data-pick="${o}" aria-pressed="${o === id}">${esc(kriya(o).name)}</button>`).join('')}</div>` : ''}
        ${figureTag(k.steps[1].fig, k.steps[1].name, 'hero-fig')}
        <p class="muted small">${esc(k.intro)}</p>
        <p class="meta"><strong data-kriya-duration>${clock(k.total)}</strong> · ${LEVELS[level].label}${kDone ? ` · <span class="done">${icon('check')} Fait aujourd’hui</span>` : ''}</p>
        <a class="btn primary big" data-start href="#/pratique/kriya/${id}">${icon('play')} ${kDone ? 'Refaire la kriya' : 'Commencer'}</a>
        <a class="btn quiet" href="#/seance/kriya/${id}">Voir la séance</a>
      </section>
      ${levelPicker()}
      <section class="card" aria-labelledby="h-block">
        <p class="muted small">Bloc ciblé du jour ${pr.day} : colonne, nombril, souffle. En plus de la kriya, au choix.</p>
        <h2 id="h-block">${esc(block.title)}</h2>
        <p class="muted">${esc(block.intro)}</p>
        <p class="meta"><strong data-block-duration>${minutes(block.total)} min</strong>${didToday.some((x) => x.kind === 'bloc') ? ` · <span class="done">${icon('check')} Fait</span>` : ''}</p>
        <div class="row wrap"><a class="btn ghost grow" href="#/pratique/bloc/${pr.day}">Faire le bloc</a><a class="btn quiet" href="#/seance/bloc/${pr.day}">Détail</a></div>
      </section>
      <section aria-labelledby="h-mini"><h2 id="h-mini">Pratiques courtes</h2>
        <div class="minis">${['eveil', 'anxiete', 'sommeil', 'serie'].map((m) => { const x = miniSession(m, level); return `<a class="card mini" href="#/seance/mini/${m}"><strong>${esc(x.title)}</strong><span class="muted small" data-mini="${m}">${minutes(x.total)} min</span></a>`; }).join('')}</div>
        <p class="muted small">Elles ne cochent pas le jour.</p></section>
      <section aria-labelledby="h-week"><div class="row between"><h2 id="h-week">Cette semaine</h2><a class="link" href="#/programme">Programme</a></div>
        <ol class="week">${weekDays(date).map((d) => {
          const done = s.sessions.some((x) => x.date === d.date && x.kind === 'kriya');
          const short = WEEK[d.weekday].rest ? 'Repos' : kriya(WEEK[d.weekday].options[0]).name.replace(' the Chakras', '').replace('Basic Spinal', 'Spinal').replace('Third Eye', 'Ajna');
          return `<li class="${d.date === date ? 'today' : ''} ${done ? 'done' : ''}"><b>${WEEK[d.weekday].day.slice(0, 3)}</b><span>${short}</span>${done ? icon('check') + '<span class="visually-hidden">fait</span>' : ''}</li>`;
        }).join('')}</ol></section>
      <a class="link" data-pilier href="${PILIER_URL}" target="_blank" rel="noopener">Haltères · Pilier</a>
      <section aria-labelledby="h-all"><h2 id="h-all">Les kriyas</h2>
        <ul class="list">${KRIYAS.map((x) => `<li><a class="item" href="#/seance/kriya/${x.id}"><span class="grow"><strong>${esc(x.name)}</strong><span class="muted small">${esc(x.focus)}</span></span><span class="muted">${minutes(x.total)} min</span></a></li>`).join('')}</ul></section>
    </div>`;
    hydrate(main);
    bindTheme(main, draw);
    main.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => { chosen = b.dataset.pick; buzz(); draw(); main.querySelector(`[data-pick="${chosen}"]`)?.focus(); }));
    main.querySelectorAll('[data-level]').forEach((b) => b.addEventListener('click', () => { setSetting('level', b.dataset.level); buzz(); draw(); main.querySelector(`[data-level="${b.dataset.level}"]`)?.focus(); }));
  };
  draw();
}
