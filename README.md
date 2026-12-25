# Sadhana

Kundalini yoga guidé à la voix : kriyas de la semaine, parcours de 30 jours, souffle et journal. PWA en français, sans compte, hors ligne.

**En ligne : https://passcool17.github.io/sadhana/**

## État
**v1.0.0** (25 décembre 2026), testée en local et en ligne dans Chrome. Pas encore testée sur un vrai téléphone ni par le testeur.

## Fonctions
- **Aujourd’hui** : jour x / 30, kriya de la semaine, intensité Doux / Standard (défaut) / Intense, bloc ciblé du jour, pratiques Éveil, Anxiété, Sommeil et Série, semaine.
- **Programme** : Basic Spinal, Third Eye, Clear the Chakras, Crown, Om Swami (pratique des mains), et les 30 jours.
- **Lecteur** : une carte par étape, figure, consigne, minuterie, pause, précédent, passer, écran noir, écran allumé, silence, Sat Nam, puis journal.
- **Souffle** : 7 rythmes, mantras en boucle.
- **Journal** : sensations, nombril, colonne, mot, note ; export et import JSON ; effacement avec confirmation.
- **Voie** : explications, réglages, prudence, sources.

## Choix à connaître
- Les kriyas gardent la durée des vidéos aux trois niveaux ; l’intensité change les adaptations et certains rythmes. En Doux, les blocs ciblés et pratiques courtes sont plus courts.
- Seules les kriyas cochent le parcours de 30 jours (un jour par date).
- Après 7 jours ou plus sans kriya, Basic Spinal est proposé.
- Durées des étapes approximatives (horodatages des vidéos). Om Swami : 3 minutes, durée proposée.
- Sans enregistrement (voix du téléphone) : flexion, savasana, étirement, grenouille, enfant, bascule.

## Développer
```
python3 tools/build-sw.py   # après tout changement de fichier (et changer VERSION à chaque version)
npm test                    # logique
node tests/e2e.mjs          # parcours complet (BASE=<url> pour le site en ligne)
python3 tools/figures.py    # figures SVG
```
`archive/` et `docs/` conservent l’ancienne app (voir docs/STRUCTURE.md).

## Prochaines étapes
- Essai sur le S20 FE (voix, écran allumé, vibration, installation) puis test par le testeur.
- Figures à raffiner selon les retours.
