// Petits outils d’affichage.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const frenchDate = (iso, opts = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(iso + 'T12:00:00').toLocaleDateString('fr-CA', opts);
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const P = { // icônes au trait (Lucide, licence ISC)
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  cal: '<path d="M8 2v4M16 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/><rect width="18" height="18" x="3" y="4" rx="2"/>',
  wind: '<path d="M12.8 19.6A2 2 0 1 0 14 16H2M17.5 8a2.5 2.5 0 1 1 2 4H2M9.8 4.4A2 2 0 1 1 11 8H2"/>',
  book: '<path d="M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>', pause: '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>', prev: '<polygon points="19 20 9 12 19 4 19 20"/><path d="M5 19V5"/>', next: '<polygon points="5 4 15 12 5 20 5 4"/><path d="M19 5v14"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>', check: '<path d="M20 6 9 17l-5-5"/>', vol: '<path d="M11 5 6 9H2v6h4l5 4zM15.54 8.46a5 5 0 0 1 0 7.07"/>',
  mute: '<path d="M11 5 6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6"/>', screen: '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8M12 17v4"/>',
  back: '<path d="m12 19-7-7 7-7M19 12H5"/>', link: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
};
export const icon = (n) => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
export const logo = '<svg class="logo" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="16" cy="16" r="13"/><circle cx="16" cy="16" r="7.5"/><path d="M16 7.5 23.2 20.8H8.8Z" stroke-linejoin="round"/></svg>';

export function toast(text, action, label = 'Annuler') {
  document.querySelector('.toast')?.remove();
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status');
  t.innerHTML = `<span>${esc(text)}</span>${action ? `<button type="button">${label}</button>` : ''}`;
  document.body.append(t);
  const kill = setTimeout(() => t.remove(), action ? 8000 : 4000);
  t.querySelector('button')?.addEventListener('click', () => { clearTimeout(kill); t.remove(); action(); });
}
export function ask(title, text, buttons) {
  return new Promise((res) => {
    const d = document.createElement('dialog'); d.className = 'sheet';
    d.innerHTML = `<h2>${esc(title)}</h2><p>${esc(text)}</p><div class="stack">${buttons.map(([v, l, cls = 'btn ghost']) => `<button type="button" class="${cls}" value="${v}">${l}</button>`).join('')}</div>`;
    d.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) d.close(b.value); else if (e.target === d) d.close(''); });
    d.addEventListener('close', () => { res(d.returnValue); d.remove(); });
    document.body.append(d); d.showModal();
  });
}
