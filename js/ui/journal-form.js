import { SENSATIONS } from '../data/kriyas.js';
import { addJournal } from '../core/state.js';
import { isoDay } from '../core/engine.js';
import { buzz } from '../core/voice.js';

const pick = (name, legend, opts, type = 'radio') => `<fieldset class="pick"><legend>${legend}</legend><div class="chips">${opts.map(([v, l]) => `<label class="chip"><input type="${type}" name="${name}" value="${v}"><span>${l}</span></label>`).join('')}</div></fieldset>`;
export const journalForm = (submitOutside = false) => `<form id="journal-form" class="journal" novalidate>
  ${pick('feelings', 'Sensations', SENSATIONS.map((v) => [v, v]), 'checkbox')}
  <details><summary>Nombril et colonne (au choix)</summary>
    ${pick('navel', 'Nombril', [['froid', 'Froid'], ['tiède', 'Tiède'], ['chaud', 'Chaud']])}
    ${pick('spine', 'Colonne', [['lourde', 'Lourde'], ['neutre', 'Neutre'], ['vive', 'Vive']])}
  </details>
  <label class="field"><span>Un mot</span><input name="word" maxlength="40" autocomplete="off"></label>
  <label class="field"><span>Note</span><textarea name="note" maxlength="1000" rows="3"></textarea></label>
  <p class="error" role="alert"></p>
  ${submitOutside ? '' : '<button type="submit" class="btn primary big">Enregistrer</button>'}</form>`;

export function bindJournal(form, meta, done) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const entry = { date: isoDay(), ref: meta.ref || '', title: meta.title || 'Note', feelings: f.getAll('feelings'), navel: f.get('navel') || '', spine: f.get('spine') || '', word: f.get('word').trim(), note: f.get('note').trim() };
    const err = form.querySelector('.error');
    if (!entry.feelings.length && !entry.navel && !entry.spine && !entry.word && !entry.note) { err.scrollIntoView({ block: 'nearest' }); err.textContent = 'Choisis une sensation ou écris un mot avant d’enregistrer.'; return; }
    if (!addJournal(entry)) { err.textContent = 'Impossible d’enregistrer sur cet appareil (mémoire pleine ou navigation privée).'; return; }
    buzz(); done();
  });
}
