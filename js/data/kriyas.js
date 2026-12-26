// Les kriyas, d’après les vidéos citées (résumé en français). Temps en secondes, tirés des horodatages : approximatifs.
// Chaque étape va de « t » à l’étape suivante ; « hold » = début de la rétention de fin de bloc.
const OUVERTURE = (end) => ({ t: 0, name: 'Ouverture', fig: 'namaste', breath: 'free', voice: 'Frotte les paumes, puis joins-les au cœur. Grandis à l’inspiration. Mains sur les genoux, index contre le pouce.', audio: 'k-ouverture',
  cue: 'Frotte les paumes. Mains jointes au cœur, grandis la colonne. Chante les mantras, ou écoute. Puis mains sur les genoux, index contre le pouce (Gyan mudra).', mantra: true });
const FERMETURE = (t, end) => ({ t, end, name: 'Fermeture · Sat Nam', fig: 'namaste', breath: 'free', voice: 'Mains jointes au cœur. Grande inspiration, et chante Sat Nam. Menton vers la poitrine. Gratitude.', audio: 'k-cloture',
  cue: 'Mains jointes au cœur. Grande inspiration, chante Sat Nam. Menton vers la poitrine : merci au corps, à l’esprit et au souffle.' });
const RELAX = (t, cue) => ({ t, name: 'Relaxation', fig: 'savasana', breath: 'free', voice: 'Relaxation. Laisse le souffle libre.', audio: 'k-relaxation', cue: cue || 'Assis, ou allongé sur le dos, bras et jambes écartés. Silence. Laisse le souffle libre.' });

export const HOLD_AUDIO = 'k-hold';
export const HOLD_VOICE = 'Grande inspiration. Retiens, et serre le bas.';

export const KRIYAS = [
  { id: 'basic-spinal', name: 'Basic Spinal', full: 'Basic Spinal Energy Series', total: 1305, focus: 'Colonne, fondation', chakra: 'Toute la colonne',
    video: 'https://www.youtube.com/watch?v=4j6woJsHf78', alt: 'https://www.youtube.com/watch?v=Hn4vRmsk9hg',
    intro: 'La base. Ce n’est pas une séance douce : rythme avec le souffle, rétentions, puis Sat Kriya.',
    steps: [
      OUVERTURE(),
      { t: 161, hold: 218, name: 'Flexion de la colonne, assis en tailleur', fig: 'flexEasy', breath: 'sync', voice: 'Flexion de la colonne. Inspire, le cœur en avant. Expire, vers l’arrière.', audio: 'k-flexion-tailleur',
        cue: 'Inspire : le cœur va vers l’avant. Expire : vers l’arrière. Yeux vers le point entre les sourcils.', doux: 'Plus lent.', intense: 'Plus rapide si tu te sens énergique.' },
      { t: 251, hold: 327, name: 'Flexion, assis sur les talons', fig: 'flexHeels', breath: 'sync', voice: 'Assis sur les talons. Même flexion.', audio: 'k-flexion-talons',
        cue: 'Mains sur les cuisses. Inspire vers l’avant, expire vers l’arrière.', doux: 'Genoux ou chevilles sensibles : reste en tailleur.', intense: 'Plus rapide, nombril engagé.' },
      { t: 355, hold: 429, name: 'Torsion, mains aux épaules', fig: 'twist', breath: 'sync', voice: 'Mains aux épaules, coudes levés. Inspire à gauche, expire à droite.', audio: 'k-torsion-epaules',
        cue: 'Doigts devant, pouces derrière, bras parallèles au sol. Inspire à gauche, expire à droite. Nombril fort.', doux: 'Ralentis la torsion.', intense: 'Torsion rapide, le nombril tient.' },
      { t: 459, hold: 512, name: 'Prise de l’ours au cœur', fig: 'bearHeart', breath: 'sync', voice: 'Mains accrochées devant le cœur. Inspire, coude gauche en haut. Expire, coude droit en haut.', audio: 'k-ours-coeur',
        cue: 'Mains accrochées devant le cœur, tire comme pour les séparer. Coudes en balançoire : gauche en haut à l’inspiration, droit à l’expiration.', holdCue: 'Bras à l’horizontale, tire les mains. Serre le bas.' },
      { t: 539, end: 636, hold: 608, name: 'Flexion, mains sur les genoux', fig: 'flexEasy', breath: 'sync', voice: 'Flexion de la colonne, mains sur les genoux.', audio: 'k-flexion-genoux',
        cue: 'Inspire : cœur en avant. Expire : vers l’arrière.', doux: 'Ralentis.', intense: 'Plus rapide, amplitude complète.' },
      { t: 645, hold: 704, name: 'Haussements d’épaules', fig: 'shrugs', breath: 'quick', audio: 'shrugs',
        cue: 'Mains sur les genoux. Inspire : épaules aux oreilles. Expire : laisse tomber. Le plus vite possible.', holdCue: 'Épaules en haut. Retiens, serre le bas, grandis.', doux: 'Rythme modéré.', intense: 'Aussi vite que tu peux.' },
      { t: 728, name: 'Cercles de cou', fig: 'neck', breath: 'long', swap: 787, voice: 'Cercles de cou, lents et lourds.', audio: 'k-cercles-cou-lourds',
        cue: 'Menton à la poitrine. Inspire : oreille vers l’épaule gauche. Expire : demi-cercle devant vers la droite. Cou solide : cercle complet. Change de sens à mi-temps.', doux: 'Cou tendre : reste au demi-cercle devant.' },
      { t: 846, end: 980, name: 'Prise de l’ours : gorge, puis tête', fig: 'bearThroat', figs: ['bearThroat', 'bearHead'], cycle: 21, breath: 'free', voice: 'Mains accrochées devant la gorge. Inspire, retiens, serre le bas et tire.', audio: 'k-ours-gorge',
        cue: 'Devant la gorge : inspire, retiens, serre et tire. Expire tout, retiens vide, serre et tire. Inspire, mains au-dessus de la tête, même chose. 3 tours.', doux: 'Retiens moins longtemps.', intense: 'Tire de toutes tes forces.' },
      { t: 992, events: [[1036, 'Commence le chant : « Sat », nombril rentré ; « Nam », relâche.', 'e-commence-chant'], [1114, 'Inspire encore, retiens, serre le bas.', 'e-inspire-encore'], [1122, 'Expire tout. Retiens poumons vides, serre le bas, remonte le diaphragme.', 'e-expire-tout']], hold: 1103, name: 'Sat Kriya', fig: 'satKriya', breath: 'satnam', audio: 'sat-kriya',
        cue: 'Sur les talons, bras tendus vers le haut, index pointés. « Sat » : rentre le nombril. « Nam » : relâche.', holdCue: 'Inspire et retiens, serre le bas, énergie jusqu’au bout des doigts. Expire, retiens encore. Puis retiens vide et remonte le diaphragme.',
        doux: 'Trop fatigant : pose les bras sur le sommet de la tête.', intense: 'Bras bien tendus jusqu’au bout.' },
      { ...RELAX(1145, 'Assis en tailleur, ou allongé sur le dos. Silence, environ une minute et demie.'), events: [[1168, 'Silence.', 'e-silence']] },
      FERMETURE(1238, 1281),
    ] },
  { id: 'third-eye', name: 'Third Eye', full: 'Third Eye · glande pituitaire', total: 1120, focus: 'Troisième œil', chakra: 'Ajna',
    video: 'https://www.youtube.com/watch?v=LY2oTVtAbAE', intro: 'Souffle puissant par le nez, mains vigoureuses, langue et claquements, puis mantra au front.',
    after: true, steps: [
      OUVERTURE(),
      { t: 170, hold: 320, name: 'Doigts en V, nez plissé', fig: 'peace', breath: 'strong', voice: 'Index et majeur tendus. Plisse le nez. Souffle puissant par le nez.', audio: 'k-doigts-v',
        cue: 'Index et majeur tendus, les autres sous les pouces. Plisse le nez. Inspire et expire puissamment. Yeux au troisième œil.', doux: 'Souffle moins fort, plus lent.', intense: 'Souffle puissant, sans ralentir.' },
      { t: 356, events: [[427, 'Mets de la vigueur dans les mains.', 'e-vigueur-mains']], hold: 488, name: 'Mains en griffes, bouche en O', fig: 'claws', breath: 'quick', voice: 'Doigts en griffes. Souffle par la bouche en forme de O.', audio: 'k-griffes',
        cue: 'Doigts en griffes, bouge les mains avec vigueur et projette l’énergie. Souffle par la bouche en O.', holdCue: 'Inspire, une main tendue devant. Retiens, serre le bas. Change de côté.', doux: 'Mouvement plus calme.', intense: 'Accélère avec vigueur.' },
      { t: 548, events: [[704, 'Encore une fois : paumes pressées, serre le bas.', 'e-encore-paumes']], end: 739, hold: 674, name: 'Langue et claquements', fig: 'clap', breath: 'sync', voice: 'Inspire, sors la langue et tape des mains. Expire, écarte les mains et rentre la langue.', audio: 'k-langue-claquements',
        cue: 'À l’inspiration : langue sortie au maximum, tape des mains. À l’expiration : écarte les mains, rentre la langue. Par le nez.', holdCue: 'Inspire, langue dehors, retiens et serre le bas. Expire, rentre la langue.' },
      { t: 744, events: [[771, 'Chante « Waheguru Wahe Jio ».', 'e-chante-waheguru']], end: 942, hold: 917, name: 'Doigts au front · Waheguru', fig: 'forehead', breath: 'mantra', voice: 'Bout des doigts au milieu du front. Chante : Waheguru, Wahe Jio.', audio: 'k-doigts-front',
        cue: 'Bout des doigts au milieu du front, pouce contre la tête, coudes au repos. Chante « Waheguru Wahe Jio ».' },
      RELAX(945, 'Assis ou allongé sur le dos. Silence, environ une minute.'),
      FERMETURE(1024, 1093),
    ] },
  { id: 'clear-chakras', name: 'Clear the Chakras', full: 'Clear the Chakras', total: 1678, focus: 'Les chakras, de bas en haut', chakra: 'Racine à couronne',
    video: 'https://www.youtube.com/watch?v=G11snycHPLM', intro: 'Une montée complète. Souffle de feu, rotations, torsions, épaules rapides, halo.',
    steps: [
      OUVERTURE(),
      { t: 160, end: 279, hold: 243, name: 'Racine · souffle de feu', fig: 'gyan', breath: 'fire', voice: 'Serre le bas et garde le verrou. Souffle de feu.', audio: 'k-racine-feu',
        cue: 'Assis, index contre pouce. Serre le bas et garde-le. Souffle de feu : court, rapide, par le nez, le ventre pompe.', doux: 'Feu lent, ou souffle long et profond. Garde le verrou.', intense: 'Feu à rythme de pompe, sans ralentir.' },
      { t: 290, end: 455, hold: 406, swap: 360, name: 'Moulin soufi', fig: 'sufi', breath: 'long', audio: 'sufi',
        cue: 'Mains sur les genoux, le bassin fait des cercles. Inspire devant, expire derrière. Nombril rentré. Change de sens à mi-temps.', doux: 'Petits cercles lents.' },
      { t: 460, end: 559, hold: 521, name: 'Nombril · flexion', fig: 'flexShins', breath: 'sync', voice: 'Tiens le tibia avant. Flexion de la colonne, nombril rentré.', audio: 'k-nombril-flexion',
        cue: 'Tiens le tibia avant. Inspire : cœur en avant. Expire : vers l’arrière.', doux: 'Plus lent.', intense: 'Plus rapide si tu te sens énergique.' },
      { t: 569, end: 677, hold: 647, name: 'Triangle du bas, puis cœur', fig: 'flexHeels', breath: 'sync', voice: 'Sur les talons. Flexion, puis porte l’attention au cœur.', audio: 'k-triangle-bas',
        cue: 'Sur les talons, sinon en tailleur. Flexion, attention au bassin. Puis au cœur : omoplates serrées à l’inspiration.', doux: 'Genoux sensibles : reste en tailleur.' },
      { t: 690, end: 794, hold: 763, name: 'Cœur · torsion', fig: 'twist', breath: 'sync', voice: 'Mains aux épaules. Inspire à gauche, expire à droite.', audio: 'k-coeur-torsion',
        cue: 'Mains aux épaules. Tourne depuis la taille : gauche à l’inspiration, droite à l’expiration.', doux: 'Plus lent.', intense: 'Rapide et stable.' },
      { t: 807, end: 897, hold: 873, name: 'Gorge · épaules', fig: 'shrugs', breath: 'quick', audio: 'shrugs',
        cue: 'Inspire : épaules vers les oreilles. Expire : laisse tomber. Aussi vite que confortable.', intense: 'Le plus vite possible.', doux: 'Rythme modéré.' },
      { t: 900, end: 1025, name: 'Cercles de cou', fig: 'neck', breath: 'long', swap: 963, voice: 'Cercles de cou, lents.', audio: 'k-cercles-cou-lents',
        cue: 'Menton à la poitrine, roule lentement d’une épaule à l’autre. Change de sens à mi-temps.', doux: 'Cou tendre : demi-cercle devant seulement.' },
      { t: 1027, end: 1157, hold: 1111, name: 'Troisième œil · feu à quatre pattes', fig: 'cowFire', breath: 'fire', voice: 'À quatre pattes, ventre bas, menton levé. Souffle de feu.', audio: 'k-feu-quatre-pattes',
        cue: 'Genoux sous les hanches, mains sous les épaules. Ventre bas, menton levé. Souffle de feu. Après : front au sol ou posture de l’enfant.', doux: 'Feu ralenti.' },
      { t: 1166, end: 1322, hold: 1268, name: 'Couronne · chat-vache', fig: 'catcow', breath: 'sync', audio: 'cat-cow',
        cue: 'Inspire : ventre bas, menton levé. Expire : dos rond. Imagine une lumière qui sort du sommet de la tête.' },
      { t: 1335, hold: 1412, name: 'Halo · souffle de feu', fig: 'halo', breath: 'fire', voice: 'Mains croisées, bras en halo autour de la tête. Souffle de feu.', audio: 'k-halo-feu',
        cue: 'Assis, mains croisées (Venus mudra), bras en halo autour de la tête, épaules détendues. Souffle de feu.', doux: 'Mains posées sur la tête ou au cœur.', intense: 'Halo tenu jusqu’au bout.' },
      RELAX(1438, 'Allongé ou assis, index contre pouce. Silence.'),
      FERMETURE(1562, 1652),
    ] },
  { id: 'crown', name: 'Crown', full: 'Crown · glande pinéale', total: 1010, focus: 'Couronne', chakra: 'Sahasrara', after: true,
    video: 'https://www.youtube.com/watch?v=RmyA7JWIm9w', intro: 'Trois mudras au-dessus de la tête que l’on tire fort, puis les bras en V. Pas une méditation molle.',
    steps: [
      OUVERTURE(),
      { t: 158, events: [[189, 'Pointe de la langue au centre du palais.', 'e-langue-palais']], hold: 276, swap: 220, name: 'Échauffement · moulin soufi', fig: 'sufi', breath: 'long', audio: 'sufi',
        cue: 'Le bassin fait des cercles. Pointe de la langue au palais, yeux vers le sommet de la tête. Change de sens à mi-temps.', doux: 'Cercles lents.' },
      { t: 310, hold: 408, name: 'Venus mudra au-dessus de la tête', fig: 'venus', breath: 'long', voice: 'Mains croisées au-dessus de la tête. Tire pour les séparer. Souffle long et profond.', audio: 'k-venus-mudra',
        cue: 'Doigts croisés au-dessus de la tête, un pouce sur l’autre. Tire de toutes tes forces. Souffle long, langue au palais. Après la rétention : mains en Gyan mudra, reste en présence.', doux: 'Pose les mains sur la tête.', intense: 'Tire jusqu’à trembler.' },
      { t: 485, hold: 589, name: 'Shakti mudra, pouces séparés', fig: 'shakti', breath: 'long', voice: 'Doigts croisés, pouces séparés. Tire. Souffle long et profond.', audio: 'k-shakti-pouces',
        cue: 'Doigts croisés, pouces écartés vers l’arrière. Tire les mains et les pouces. Puis contemplation, mains en Gyan mudra.', doux: 'Mains sur la tête.', intense: 'Tire jusqu’à trembler.' },
      { t: 658, hold: 753, name: 'Shakti mudra de Jupiter', fig: 'jupiter', breath: 'long', voice: 'Pouces joints, index joints, au-dessus de la tête. Tire.', audio: 'k-shakti-jupiter',
        cue: 'Doigts croisés sauf index et pouces, joints par le bout. Au-dessus de la tête, tire. Puis contemplation.', doux: 'Mains sur la tête.', intense: 'Tire jusqu’à trembler.' },
      { t: 802, hold: 883, name: 'Bras en V', fig: 'vArms', breath: 'long', voice: 'Bras en V, comme pour recevoir la lumière.', audio: 'k-bras-v',
        cue: 'Bras en V, colonne longue, épaules détendues. Regard vers le sommet de la tête. Puis reste en présence.', doux: 'Si tu ne peux pas tenir, imagine que tu tiens.' },
      FERMETURE(950, 986),
    ] },
  { id: 'om-swami', name: 'Om Swami · Agya', full: 'Om Swami #15 · pratique des mains', total: 180, focus: 'Agya (front)', chakra: 'Ajna', choice: true,
    video: 'https://www.youtube.com/watch?v=C_Unj1fIjAg', intro: 'La vidéo (40 min) est surtout un enseignement. Ici : seulement la pratique des mains, en solo. La vidéo ne fixe pas la durée ; 3 minutes proposées. Occasionnel.',
    steps: [
      { t: 0, name: 'Installation', fig: 'gyan', breath: 'long', voice: 'Assieds-toi, tête droite. Respire doucement.', audio: 'k-installation', cue: 'Assis, tête droite. Sur une chaise : pieds au sol, sans chaussettes. Respire doucement.', doux: 'Prends une chaise, dos soutenu, pieds au sol. Prépare un coussin ou une table pour le coude.' },
      { t: 30, name: 'Paume devant le front', fig: 'agya', breath: 'long', voice: 'La paume devant le front, sans toucher. L’autre main au sol.', audio: 'k-paume-front', cue: 'Le milieu de la paume devant le front (ou un peu plus haut), à quelques millimètres, sans toucher. L’autre main touche le sol.', doux: 'Coude posé sur la table ou le coussin, épaules relâchées. Si le bras fatigue, baisse la main, respire, puis reviens. Sur une chaise, la main libre reste sur la cuisse.' },
      { t: 120, name: 'Mantra intérieur', fig: 'agya', breath: 'long', voice: 'Garde la main. Répète le mantra en silence.', audio: 'k-mantra-interieur', cue: 'Répète intérieurement le Kundalini Maha Mantra au point du front. La vidéo n’en donne pas le texte : utilise le tien, ou reste en silence.', doux: 'Garde l’appui du coude. Tu peux aussi poser les deux mains et rester au point du front.' },
    ] },
];
export const kriya = (id) => KRIYAS.find((k) => k.id === id);

export const MANTRAS_OUVERTURE = [
  ['Adi Mantra, 3 fois', 'Om Namo Gurudev Namo'],
  ['Mangala Charan, 3 fois', 'Ad Guray Nameh, Jugad Guray Nameh, Sat Guray Nameh, Siri Guru Devay Nameh'],
];

// Semaine type, à répéter. Index = Date.getDay() (0 = dimanche).
export const WEEK = [
  { day: 'Dimanche', options: ['basic-spinal', 'third-eye'], note: 'Entretien.' },
  { day: 'Lundi', options: ['basic-spinal'], note: 'Fondation.' },
  { day: 'Mardi', options: ['third-eye'], note: 'Ouverture haute.' },
  { day: 'Mercredi', options: ['basic-spinal'], note: 'Fondation.' },
  { day: 'Jeudi', options: ['clear-chakras'], note: 'Le pont.' },
  { day: 'Vendredi', options: ['crown', 'basic-spinal'], note: 'Si tu es disponible.' },
  { day: 'Samedi', options: ['basic-spinal'], note: 'Repos, ou Basic Spinal si tu es disponible.', rest: true },
];
export const RULES = [
  'Basic Spinal au moins 3 fois par semaine.',
  'Vise 4 à 5 séances propres : mieux que 7 irrégulières.',
  'Agitation ou pression dans la tête après Third Eye ou Crown : le lendemain, Basic Spinal.',
  'Après une pause : reprise en douceur avec Basic Spinal, sans rattrapage.',
  'Om Swami : de temps en temps, pas tous les jours.',
];
export const SENSATIONS = ['chaleur', 'pression', 'calme', 'agitation'];
export const LEVELS = {
  doux: { label: 'Doux', help: 'Même kriya, rythme ralenti et adaptations. Blocs ciblés raccourcis.' },
  standard: { label: 'Standard', help: 'Le rythme et les durées des vidéos.' },
  intense: { label: 'Intense', help: 'Mêmes durées, rythme de pompe et traction forte.' },
};
