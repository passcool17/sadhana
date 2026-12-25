// Chronomètre basé sur l’horloge (reste juste après un écran éteint) et écran gardé allumé.
/** ?vitesse=N accélère le temps, pour les tests. */
export const SPEED = Math.min(600, Math.max(1, +new URLSearchParams(location.search).get('vitesse') || 1));
export function ticker(onTick, every = 100) {
  let acc = 0, from = performance.now();
  const value = () => acc + (from === null ? 0 : ((performance.now() - from) / 1000) * SPEED);
  const id = setInterval(() => from !== null && onTick(value()), every);
  return {
    value,
    pause() { if (from !== null) { acc = value(); from = null; } },
    resume() { if (from === null) from = performance.now(); },
    get paused() { return from === null; },
    stop() { clearInterval(id); from = null; },
  };
}
export function wake() {
  let lock = null, off = false;
  const get = () => navigator.wakeLock?.request('screen').then((l) => { if (off) l.release(); else lock = l; }).catch(() => {});
  const again = () => document.visibilityState === 'visible' && get();
  get(); document.addEventListener('visibilitychange', again);
  return () => { off = true; document.removeEventListener('visibilitychange', again); lock?.release(); };
}
