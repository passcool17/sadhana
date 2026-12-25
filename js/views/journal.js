import { state, removeJournal, resetAll, exportText, importText } from '../core/state.js';
import { isoDay, progress } from '../core/engine.js';
import { icon, esc, toast, ask, frenchDate, cap } from '../ui/dom.js';
import { journalForm, bindJournal } from '../ui/journal-form.js';

export function journal(main) {
  main.dataset.tab = 'journal';
  const draw = () => {
    const s = state();
    const entries = s.journal.slice().reverse().sort((a, b) => b.date.localeCompare(a.date));
    const total = s.sessions.reduce((a, x) => a + x.minutes, 0);
    main.innerHTML = `<div class="page">
      <header><h1 tabindex="-1">Journal</h1><p class="muted">${progress(s.sessions, isoDay()).done} / 30 jours. ${s.sessions.length} séance(s), ${total} min.</p></header>
      <section class="card">${journalForm()}</section>
      <section><h2>Mes notes</h2>${entries.length ? `<ol class="list">${entries.map((e) => `<li class="item entry"><span class="grow"><strong>${cap(frenchDate(e.date))}</strong><span class="muted small">${esc(e.title)}</span>
        ${e.feelings.length || e.navel || e.spine ? `<span class="small">${[...e.feelings, e.navel && 'nombril ' + e.navel, e.spine && 'colonne ' + e.spine].filter(Boolean).map(esc).join(', ')}</span>` : ''}${e.word ? `<span class="word">${esc(e.word)}</span>` : ''}${e.note ? `<span class="small">${esc(e.note)}</span>` : ''}</span>
        <button type="button" class="icon-btn" data-del="${esc(e.id)}" aria-label="Supprimer la note du ${frenchDate(e.date)}">${icon('x')}</button></li>`).join('')}</ol>` : '<p class="muted">Pas encore de note. Après une séance, choisis une sensation puis Enregistrer.</p>'}</section>
      <section class="card"><h2>Sauvegarde</h2><p class="small muted">Tout reste sur ce téléphone. Exporte un fichier pour garder une copie.</p>
        <div class="row wrap"><button type="button" class="btn ghost grow" data-export>Exporter</button><label class="btn ghost grow file">Importer<input type="file" accept=".json,application/json" data-import></label></div>
        <button type="button" class="btn quiet" data-reset>Tout effacer</button></section>
    </div>`;
    bindJournal(main.querySelector('form'), { title: 'Note libre' }, draw);
    main.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
      const undo = removeJournal(b.dataset.del); draw();
      if (undo) toast('Note supprimée.', () => { undo(); if (main.dataset.tab === 'journal') draw(); });
    }));
    main.querySelector('[data-export]').addEventListener('click', () => {
      const url = URL.createObjectURL(new Blob([exportText()], { type: 'application/json' }));
      const a = Object.assign(document.createElement('a'), { href: url, download: `sadhana-${isoDay()}.json` });
      a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    main.querySelector('[data-import]').addEventListener('change', async (e) => {
      const file = e.target.files[0]; if (!file) return;
      const text = await file.text();
      if (await ask('Remplacer les données ?', 'La sauvegarde remplace le journal et le parcours de ce téléphone.', [['ok', 'Remplacer', 'btn primary'], ['no', 'Annuler']]) !== 'ok') { e.target.value = ''; return; }
      const err = importText(text);
      if (!err) draw();
      toast(err || 'Sauvegarde importée.');
    });
    main.querySelector('[data-reset]').addEventListener('click', async () => {
      if (await ask('Tout effacer ?', 'Le journal et le parcours de 30 jours seront effacés de ce téléphone. C’est définitif.', [['ok', 'Effacer', 'btn primary'], ['no', 'Annuler']]) === 'ok') { resetAll(); draw(); }
    });
  };
  draw();
}
