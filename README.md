# Sadhana

Kundalini yoga guidé à la voix : kriyas de la semaine, parcours de 30 jours, souffle et journal. PWA en français, sans compte, hors ligne.

**En ligne : https://passcool17.github.io/sadhana/**

## État
**v1.1.1** (25 décembre 2026), testée en local et en ligne dans Chrome sans écran. Pas encore testée sur un vrai téléphone ; pas écoutée par une oreille humaine.

### Nouveau dans la 1.1.1
- Étirement : tête et épaules relevées, talons décollés. Om Swami : paume calme devant le front. Doigts au front : au-dessus des sourcils, yeux visibles.
- Mouvements : deux poses distinctes qui suivent le souffle ; les postures tenues ont une seule image fixe.
- Voix : 49 MP3 **edge-tts fr-CA-SylvieNeural** adoucis (12 refaits, 37 nouveaux pour les kriyas), 115 sons en tout. Les kriyas n’utilisent plus la voix du téléphone, même en cas d’échec de lecture (le texte reste à l’écran).

Points faibles :
- Contrôle automatique des 49 voix (rapport de Voix) : 45 réussis, 2 avertissements (`k-ours-coeur`, `k-cercles-cou-lourds`), 2 échecs (`e-chante-waheguru`, `k-cercles-cou-lents`) attribués à la reconnaissance vocale Whisper. Pas vérifiés à l’oreille.
- Le mantra « Waheguru, Wahe Jio » en boucle de la page Souffle utilise encore la voix du téléphone.
- Dessins générés par IA ; étirement et épaules retouchés par déformation géométrique ; la torsion change surtout la tête et les coudes ; la 2e image du lion reste peu de temps.

### Nouveau dans la 1.1.0
- 44 postures redessinées au trait : dessins **générés par IA** puis vectorisés (clair et sombre). Certaines deuxièmes images bougent très peu ou sont une déformation de la première ; étirement : tête non soulevée ; doigts au front : mains devant une partie des yeux.
- 12 MP3 ajoutés (flexion, savasana, étirement, grenouille, enfant, bascule, et leurs rappels « quoi serrer »), voix de synthèse **edge-tts fr-CA-SylvieNeural** ; timbre plus clair que les 66 sons d’origine. Le rappel est de nouveau joué après la consigne.
- Fins de blocs et repères aux horodatages des vidéos.
- Consigne Doux pour Om Swami ; liens de la Voie d’au moins 44 px ; « Enregistrer » visible en paysage ; lien vers Pilier (Voie et Aujourd’hui).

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
- Exercices ciblés et kriyas (consignes, rétentions, repères) : sons enregistrés.
- Sans horodatage exact : les étapes d’Om Swami et l’alternance des 3 tours de la prise de l’ours (environ 21 s).

## Développer
```
python3 tools/build-sw.py   # après tout changement de fichier (et changer VERSION à chaque version)
npm test                    # logique
node tests/e2e.mjs          # parcours complet (BASE=<url> pour le site en ligne)
python3 tools/vectorize.py  # figures SVG (dessins de tools/art/, générés par IA ; demande numpy et opencv)
```
`archive/` et `docs/` conservent l’ancienne app (voir docs/STRUCTURE.md).

## Prochaines étapes
- Essai sur le S20 FE (voix, écran allumé, vibration, installation) puis test par le testeur.
- Retouches des dessins selon les retours.
