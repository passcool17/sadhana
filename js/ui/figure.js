// Posture : SVG locaux intégrés à la page pour suivre les couleurs du thème, sans fond ni bord.
import { POSES } from '../data/poses.js';
const cache = new Map();
const load = (f) => cache.get(f) || cache.set(f, fetch(`exercises/svg/${f}.svg`).then((r) => (r.ok ? r.text() : Promise.reject(r.status))).catch(() => { cache.delete(f); return ''; })).get(f);

export async function mountFigure(el, pose, label) {
  el.dataset.pose = pose; el.setAttribute('role', 'img'); el.setAttribute('aria-label', label);
  const frames = await Promise.all(Array.from({ length: POSES[pose] || 1 }, (_, i) => load(`${pose}-${i + 1}`)));
  if (el.dataset.pose !== pose) return;
  el.innerHTML = frames.map((s, i) => s.replace('<svg ', `<svg aria-hidden="true" focusable="false" class="frame${i ? '' : ' on'}" `)).join('');
}
/** Affiche l’image qui correspond à la phase (0 à 1). */
export function setFrame(el, ratio) {
  const f = el.children; if (f.length < 2) return;
  const i = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : Math.min(f.length - 1, Math.max(0, Math.round(ratio * (f.length - 1))));
  if (f[i].classList.contains('on')) return;
  for (const [k, x] of [...f].entries()) x.classList.toggle('on', k === i);
}
export const figureTag = (pose, label, cls = '') => `<div class="figure ${cls}" data-mount="${pose}" data-label="${label.replace(/"/g, '&quot;')}"></div>`;
export const hydrate = (root) => root.querySelectorAll('[data-mount]').forEach((el) => mountFigure(el, el.dataset.mount, el.dataset.label));
