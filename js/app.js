import { start, render } from './core/router.js';
import { today } from './views/today.js';
import { program, preview } from './views/program.js';
import { breath } from './views/breath.js';
import { journal } from './views/journal.js';
import { voie } from './views/voie.js';
import { player } from './views/player.js';
import { applyTheme } from './ui/common.js';
import { icon, toast } from './ui/dom.js';

applyTheme();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); if (!document.body.classList.contains('in-player')) render(); });
document.getElementById('nav').innerHTML = [['aujourdhui', 'sun', 'Aujourd’hui'], ['programme', 'cal', 'Programme'], ['souffle', 'wind', 'Souffle'], ['journal', 'book', 'Journal'], ['voie', 'flame', 'Voie']]
  .map(([id, ic, label]) => `<a href="#/${id}" data-tab="${id}">${icon(ic)}<span>${label}</span></a>`).join('');
start({ aujourdhui: today, programme: program, souffle: breath, journal, voie, seance: preview, pratique: player }, document.getElementById('view'));

if ('serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (had) toast('Nouvelle version prête.', () => location.reload(), 'Recharger');
  });
}
