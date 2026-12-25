import { state, setSetting } from '../core/state.js';
import { LEVELS } from '../data/kriyas.js';
import { icon } from './dom.js';

export function applyTheme() {
  const t = state().settings.theme, root = document.documentElement;
  root.dataset.theme = t;
  const dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#1d1916' : '#f3eee6');
  return dark;
}
export const themeButton = () => {
  const dark = applyTheme();
  return `<button type="button" class="icon-btn" data-theme-toggle aria-label="${dark ? 'Passer au thème clair' : 'Passer au thème sombre'}">${icon(dark ? 'sun' : 'moon')}</button>`;
};
export function bindTheme(root, redraw) {
  root.querySelector('[data-theme-toggle]')?.addEventListener('click', () => {
    setSetting('theme', applyTheme() ? 'light' : 'dark'); applyTheme(); redraw();
    root.querySelector('[data-theme-toggle]')?.focus();
  });
}
export function levelPicker() {
  const level = state().settings.level;
  return `<fieldset class="seg-wrap"><legend>Intensité</legend><div class="seg">${Object.entries(LEVELS).map(([k, v]) => `<button type="button" data-level="${k}" aria-pressed="${k === level}">${v.label}</button>`).join('')}</div><p class="muted small">${LEVELS[level].help}</p></fieldset>`;
}
export const toggleRow = (key, label) => `<label class="toggle"><span>${label}</span><input type="checkbox" role="switch" data-toggle="${key}" ${state().settings[key] ? 'checked' : ''}></label>`;

export const PILIER_URL = 'https://passcool17.github.io/pilier/';
export const PILIER_CARD = `<a class="card ext" data-pilier href="${PILIER_URL}" target="_blank" rel="noopener"><strong>Haltères · Pilier</strong><span class="muted small">Séances d’haltères, dos protégé. S’ouvre à part.</span></a>`;
