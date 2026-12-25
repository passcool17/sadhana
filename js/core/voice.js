// Voix : MP3 enregistrés quand ils existent, sinon synthèse vocale en français. Cloche en Web Audio.
import { state } from './state.js';
import { AUDIO } from '../data/audio.js';
const have = new Set(AUDIO);
let player, ctx, token = 0;

export function unlock() {
  try { ctx ||= new AudioContext(); ctx.resume(); } catch { /* sans son */ }
  player ||= new Audio();
}
export function stop() {
  token++; window.speechSynthesis?.cancel();
  if (player) { player.onended = null; player.onerror = null; player.pause(); }
}
function tts(text) {
  const synth = window.speechSynthesis; if (!synth || !text) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'fr-CA'; u.rate = 0.9;
  const voices = synth.getVoices();
  u.voice = voices.find((v) => v.lang.replace('_', '-') === 'fr-CA') || voices.find((v) => v.lang.startsWith('fr')) || null;
  synth.cancel(); synth.speak(u);
}
/** Dit un fichier enregistré (nom sans .mp3), ou le texte si le fichier manque. */
export function say(name, text, then) {
  if (!state().settings.voice) return;
  stop();
  if (!name || !have.has(name)) return tts(text);
  const mine = token;
  player ||= new Audio();
  player.volume = 1; player.playbackRate = 1;
  player.onerror = () => mine === token && tts(text);
  player.onended = then && have.has(then) ? () => { if (mine === token) say(then); } : null;
  player.src = `audio/${name}.mp3`;
  player.play().catch(() => mine === token && tts(text));
}
/** Mot de souffle (« Inspire », « Sat »…) : ne coupe jamais une consigne en cours. */
export function cue(label) {
  if (!state().settings.voice) return;
  if ((player && !player.paused && !player.ended) || window.speechSynthesis?.speaking) return;
  const name = { Inspire: 'inspire', Expire: 'expire', Retiens: 'hold', Vide: 'empty', Sat: 'sat', Nam: 'nam' }[label];
  if (name) say(name, label);
}
/** Mantra en boucle. Renvoie la fonction d’arrêt. */
export function loop(clips, text, volume) {
  stop();
  const mine = token; let i = 0, timer = 0;
  player ||= new Audio();
  const next = () => {
    if (mine !== token) return;
    const c = clips[i++ % clips.length];
    if (!c || !have.has(c.name)) {
      const u = new SpeechSynthesisUtterance(text); u.lang = 'fr-CA'; u.rate = 0.7; u.volume = volume();
      u.onend = () => { if (mine === token) timer = setTimeout(next, 1500); };
      return window.speechSynthesis?.speak(u);
    }
    player.src = `audio/${c.name}.mp3`; player.playbackRate = c.rate || 1; player.preservesPitch = true; player.volume = volume();
    player.onended = () => { timer = setTimeout(next, c.gap * 1000); };
    player.play().catch(() => {});
  };
  next();
  return () => { clearTimeout(timer); stop(); };
}
export function setVolume(v) { if (player) player.volume = v; }
export function bell(soft = false) {
  if (!state().settings.sound || !ctx) return;
  for (const [f, delay, gain, len] of soft ? [[528, 0, 0.05, 1.1], [792, 0.02, 0.025, 0.8]] : [[256, 0, 0.12, 2.2], [384, 0.02, 0.06, 1.8], [640, 0.03, 0.02, 1.2]]) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + delay;
    o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(1e-4, t + len);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + 0.05);
  }
}
export const buzz = (ms = 10) => { if (state().settings.haptic) navigator.vibrate?.(ms); };
