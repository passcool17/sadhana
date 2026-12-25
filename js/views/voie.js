import { state, setSetting } from '../core/state.js';
import { WEEK, RULES, MANTRAS_OUVERTURE, KRIYAS, kriya } from '../data/kriyas.js';
import { icon } from '../ui/dom.js';
import { levelPicker, toggleRow, applyTheme, PILIER_CARD } from '../ui/common.js';
import { bell, buzz, say, unlock, stop } from '../core/voice.js';

export function voie(main) {
  main.dataset.tab = 'voie';
  const draw = () => {
    const s = state().settings;
    main.innerHTML = `<div class="page">
      <header><h1 tabindex="-1">La voie</h1><p class="muted">La voix explique la posture, dit quoi serrer, marque les premiers souffles, puis se tait.</p></header>
      <img class="bowl" src="media/bowl.webp" width="800" height="600" alt="Bol de cuivre posé sur du lin">
      <section class="card"><h2>Réglages</h2>${levelPicker()}
        ${toggleRow('voice', 'Voix')}${toggleRow('sound', 'Cloche')}${toggleRow('haptic', 'Vibration')}
        <fieldset class="seg-wrap"><legend>Thème</legend><div class="seg">${[['auto', 'Auto'], ['light', 'Clair'], ['dark', 'Sombre']].map(([v, l]) => `<button type="button" data-theme-set="${v}" aria-pressed="${s.theme === v}">${l}</button>`).join('')}</div></fieldset>
        <button type="button" class="btn ghost" data-test>${icon('vol')} Essayer la voix et la cloche</button></section>
      ${PILIER_CARD}
      <section><h2>Les mots, simplement</h2><dl>
        <dt>Serrer le bas (Mulbandh)</dt><dd>Contracter l’anus et les organes sexuels, rentrer le nombril. On le fait en retenant le souffle, à la fin d’un bloc.</dd>
        <dt>Gyan mudra</dt><dd>Mains sur les genoux, le bout de l’index touche le pouce.</dd>
        <dt>Venus mudra</dt><dd>Doigts croisés, un pouce posé sur l’autre.</dd>
        <dt>Souffle de feu</dt><dd>Souffle court et rapide par le nez, le ventre pompe. Si c’est trop, respire long et profond.</dd>
        <dt>Troisième œil</dt><dd>Le point entre les sourcils. Les yeux montent doucement, sans forcer.</dd>
        <dt>Sat Nam</dt><dd>« La vérité est mon nom ». C’est le mot qui ferme la séance.</dd></dl></section>
      <section><h2>Ouvrir et fermer</h2><p>Frotte les paumes, mains jointes au cœur, grandis la colonne, puis chante.</p>${MANTRAS_OUVERTURE.map(([a, b]) => `<p class="mantra"><strong>${a}</strong><br>${b}</p>`).join('')}<p>Pour fermer : mains jointes, un long Sat Nam, menton vers la poitrine, gratitude.</p><p class="muted small">Ce texte d’ouverture vient de la vidéo Third Eye. Les autres vidéos ont le même moment, sans paroles transcrites.</p></section>
      <section><h2>La semaine type</h2><ul class="list">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<li class="item"><strong>${WEEK[d].day}</strong><span class="grow end">${WEEK[d].rest ? 'Repos ou Basic Spinal' : WEEK[d].options.map((o) => kriya(o).name).join(' ou ')}</span></li>`).join('')}</ul></section>
      <section><h2>Repères</h2><ul class="bullets">${RULES.map((r) => `<li>${r}</li>`).join('')}</ul></section>
      <section><h2>Prudence</h2><p class="notice">Adapte ou repose-toi au besoin. Étourdi : arrête un moment et bois de l’eau. Genoux sensibles : reste en tailleur. Cou tendre : demi-cercle seulement. Grossesse, hypertension ou condition médicale : demande à un médecin avant.</p></section>
      <section><h2>Sources</h2><ul class="sources">${KRIYAS.map((k) => `<li><a href="${k.video}" target="_blank" rel="noopener"><span>${k.full} <span class="muted small">· ${k.id === 'om-swami' ? 'Om Swami' : 'Yogigems'}</span></span></a></li>`).join('')}</ul>
        <p class="muted small">Résumés en français ; durées approximatives. Blocs ciblés, la plupart des voix enregistrées et la photo : ancienne app Sadhana ; 12 sons ajoutés avec la voix de synthèse edge-tts (fr-CA, Sylvie). Polices Figtree et Fraunces (licence OFL). Icônes Lucide (licence ISC). Figures créées pour cette app : dessins générés par IA, puis vectorisés. Version 1.1.0.</p></section>
    </div>`;
    const again = (sel) => { draw(); main.querySelector(sel)?.focus({ preventScroll: true }); };
    main.querySelectorAll('[data-level]').forEach((b) => b.addEventListener('click', () => { setSetting('level', b.dataset.level); buzz(); again(`[data-level="${b.dataset.level}"]`); }));
    main.querySelectorAll('[data-toggle]').forEach((b) => b.addEventListener('change', () => { setSetting(b.dataset.toggle, b.checked); if (!b.checked && b.dataset.toggle === 'voice') stop(); buzz(); }));
    main.querySelectorAll('[data-theme-set]').forEach((b) => b.addEventListener('click', () => { setSetting('theme', b.dataset.themeSet); applyTheme(); again(`[data-theme-set="${b.dataset.themeSet}"]`); }));
    main.querySelector('[data-test]').addEventListener('click', () => { unlock(); bell(); setTimeout(() => say('hello', 'Je te guide. Sat Nam.'), 700); });
  };
  draw();
  return stop;
}
