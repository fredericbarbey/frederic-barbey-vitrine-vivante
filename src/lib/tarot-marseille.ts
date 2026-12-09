/**
 * Tarot de Marseille — moteur de tirage de l'Oracle de l'Académie.
 *
 * Contient les 22 arcanes majeurs (sens droit / inversé, lectures par domaine),
 * le catalogue des tirages (1 à 7 cartes) et l'analyse de la question posée
 * pour choisir automatiquement le tirage le plus juste.
 */

export type TarotDomain = "amour" | "travail" | "argent" | "sante" | "spirituel" | "general";

export type MajorArcana = {
  slug: string;
  name: string;
  number: number;
  keywords: string;
  /** Symbolisme marseillais : image, couleurs, gestes */
  symbolism: string;
  upright: string;
  reversed: string;
  advice: string;
  yesNo: "oui" | "non" | "nuance";
  domains: Record<Exclude<TarotDomain, "general">, string>;
};

export const MAJOR_ARCANA: MajorArcana[] = [
  {
    slug: "le-mat",
    name: "Le Mat",
    number: 0,
    keywords: "liberté, élan, commencement, foi",
    symbolism: "Le voyageur sans numéro, baluchon sur l'épaule, marche vers la droite sans savoir où : il est l'énergie pure, non fixée.",
    upright: "Un mouvement commence, encore informe. Tu es appelé à avancer sans plan complet, guidé par l'instinct plutôt que par la logique. Rien n'est verrouillé : c'est une chance.",
    reversed: "Fuite, dispersion, refus de s'engager. L'élan tourne à vide faute d'ancrage ou parce que la peur déguise l'errance en liberté.",
    advice: "Fais le premier pas, même petit, sans exiger de garantie.",
    yesNo: "nuance",
    domains: {
      amour: "Rencontre imprévisible ou relation qui refuse les étiquettes. Beaucoup de vie, peu de sécurité pour l'instant.",
      travail: "Nouveau départ, changement de voie, projet encore flou mais vivant. Ce n'est pas le moment des contrats définitifs.",
      argent: "Situation mouvante : ni ruine ni fortune, mais imprévisibilité. Évite les engagements longs.",
      sante: "Besoin de mouvement, d'air, de sortir de la routine. Nervosité si l'énergie n'est pas dépensée.",
      spirituel: "Le débutant sacré : tu réapprends à ne pas savoir, et c'est exactement là que l'ouverture se fait.",
    },
  },
  {
    slug: "le-magicien",
    name: "Le Bateleur",
    number: 1,
    keywords: "manifestation, talents, initiative, habileté",
    symbolism: "Debout devant sa table couverte d'outils, une main vers le ciel, l'autre vers la terre : il relie l'intention à la matière.",
    upright: "Tu as déjà tout ce qu'il faut. C'est le moment de commencer, de démarcher, de créer. L'énergie est jeune, agile, pleine de ressources.",
    reversed: "Habileté détournée : bavardage, promesses, manipulation, ou talents éparpillés qui ne se concrétisent pas.",
    advice: "Choisis un seul outil et utilise-le vraiment aujourd'hui.",
    yesNo: "oui",
    domains: {
      amour: "Début d'histoire, séduction, jeu. Vérifie la sincérité derrière le charme.",
      travail: "Lancement, entretien réussi, création d'activité. Tes compétences sont reconnues.",
      argent: "Petites entrées, débrouillardise, revenus par tes talents propres.",
      sante: "Bonne vitalité nerveuse. Attention à l'agitation et au manque de sommeil.",
      spirituel: "Tu passes de la théorie à la pratique : ritualise, expérimente, incarne.",
    },
  },
  {
    slug: "la-papesse",
    name: "La Papesse",
    number: 2,
    keywords: "intuition, patience, savoir secret, gestation",
    symbolism: "Assise, un livre entrouvert sur les genoux, voilée : elle sait mais ne dit pas encore.",
    upright: "Le temps du silence et de l'étude. Quelque chose mûrit en toi, invisible. Ta perception est plus fiable que les faits apparents.",
    reversed: "Repli excessif, froideur, secret qui pèse, ou intuition étouffée par le mental.",
    advice: "Ne force rien. Écris ce que tu ressens avant d'agir.",
    yesNo: "nuance",
    domains: {
      amour: "Sentiments profonds mais peu exprimés, relation discrète ou en attente.",
      travail: "Formation, recherche, dossier en cours d'instruction. Rien d'immédiat.",
      argent: "Prudence, épargne, comptes à vérifier. Une information manque.",
      sante: "Fatigue silencieuse, besoin de repos et d'intériorité. Écoute les signaux faibles.",
      spirituel: "Ouverture médiumnique, travail des rêves, transmission par une figure féminine sage.",
    },
  },
  {
    slug: "l-imperatrice",
    name: "L'Impératrice",
    number: 3,
    keywords: "créativité, abondance, séduction, fécondité",
    symbolism: "Trônant, sceptre et bouclier à l'aigle : elle fait fleurir ce qu'elle touche.",
    upright: "Une énergie fertile t'entoure : projet qui prend forme, désir, beauté, générosité. Ce qui est semé pousse vite.",
    reversed: "Superficialité, dispersion créative, séduction sans profondeur, ou création qui stagne.",
    advice: "Donne une forme concrète et belle à ton idée cette semaine.",
    yesNo: "oui",
    domains: {
      amour: "Attirance, sensualité, relation vivante. Possible annonce heureuse ou naissance.",
      travail: "Créativité reconnue, projet qui grandit, collaboration féconde.",
      argent: "Rentrées agréables, plaisir de dépenser. Garde une limite.",
      sante: "Bonne vitalité, gourmandise. Accorde de l’attention au corps comme à un jardin.",
      spirituel: "Spiritualité incarnée, joyeuse, reliée à la nature et au vivant.",
    },
  },
  {
    slug: "l-empereur",
    name: "L'Empereur",
    number: 4,
    keywords: "structure, autorité, stabilité, décision",
    symbolism: "De profil, jambes croisées en 4, il tient le sceptre : le pouvoir posé, terrestre.",
    upright: "Il faut poser un cadre, décider, tenir. La réussite passe par la discipline, l'ordre et la parole donnée.",
    reversed: "Rigidité, autoritarisme, contrôle qui étouffe, ou au contraire absence totale de cadre.",
    advice: "Fixe une règle claire et respecte-la sans négocier.",
    yesNo: "oui",
    domains: {
      amour: "Relation stable, engagement, parfois un partenaire protecteur mais directif.",
      travail: "Poste solide, contrat, hiérarchie, responsabilité qui s'affirme.",
      argent: "Sécurité matérielle, gestion rigoureuse, investissement durable.",
      sante: "Constitution robuste. Surveille les tensions, le dos, la mâchoire serrée.",
      spirituel: "Besoin d'une pratique régulière et structurée plutôt que d'inspirations éparses.",
    },
  },
  {
    slug: "le-pape",
    name: "Le Pape",
    number: 5,
    keywords: "transmission, guidance, alliance, sens",
    symbolism: "Bénissant deux disciples : il relie le ciel aux hommes par la parole.",
    upright: "Un enseignement, un conseil ou une figure guide arrive. Le sens compte plus que la performance. Bon présage pour tout ce qui est officiel.",
    reversed: "Dogmatisme, conseil mal avisé, dépendance à une autorité, ou perte de repères.",
    advice: "Demande conseil à quelqu'un dont tu respectes l'intégrité.",
    yesNo: "oui",
    domains: {
      amour: "Relation sincère, officialisation, mariage, ou besoin de valeurs communes.",
      travail: "Mentorat, formation, métier de transmission, cadre institutionnel favorable.",
      argent: "Conseil financier avisé, aide d'un tiers, gestion morale de l'argent.",
      sante: "Écoute et soutien. Pour une question de santé, consulte un professionnel de santé.",
      spirituel: "Rencontre d'un enseignant ou d'une voie qui te structure durablement.",
    },
  },
  {
    slug: "l-amoureux",
    name: "L'Amoureux",
    number: 6,
    keywords: "choix, lien, désir, alignement",
    symbolism: "Un homme entre deux figures, l'Amour vise du haut : il faut trancher avec le cœur.",
    upright: "Un choix affectif ou de vie se présente. Le cœur sait déjà ; le mental hésite. Une union, une alliance, une attirance forte.",
    reversed: "Indécision, tiraillement, relation ambivalente, choix fait par peur ou pour plaire.",
    advice: "Choisis ce qui t'agrandit, pas ce qui te rassure.",
    yesNo: "nuance",
    domains: {
      amour: "Carte reine du sentiment : rencontre, déclaration, ou dilemme entre deux liens.",
      travail: "Choix entre deux postes ou deux voies. Associations possibles.",
      argent: "Décision financière à prendre à deux. Évite de trancher dans l'urgence.",
      sante: "Le cœur au sens large : émotions et vitalité liées. Ménage-toi affectivement.",
      spirituel: "Alignement entre ce que tu crois et ce que tu vis. Fin des demi-mesures.",
    },
  },
  {
    slug: "le-chariot",
    name: "Le Chariot",
    number: 7,
    keywords: "victoire, mouvement, volonté, conquête",
    symbolism: "Le jeune roi, deux chevaux de couleurs opposées : avancer suppose de tenir ses forces contraires.",
    upright: "Ça avance, et vite. Déplacement, réussite, reconnaissance. Ta volonté ouvre la route si tu gardes le cap.",
    reversed: "Précipitation, orgueil, avance sans direction, ou blocage frustrant après l'élan.",
    advice: "Fixe la destination avant d'accélérer.",
    yesNo: "oui",
    domains: {
      amour: "Relation qui progresse, déclaration, ou déplacement lié au cœur.",
      travail: "Promotion, réussite d'un projet, mobilité géographique.",
      argent: "Gains liés à l'action et à l'initiative personnelle.",
      sante: "Énergie forte, récupération rapide. Attention aux excès et aux chocs.",
      spirituel: "Traversée initiatique réussie : tu maîtrises mieux tes polarités.",
    },
  },
  {
    slug: "la-justice",
    name: "La Justice",
    number: 8,
    keywords: "équilibre, vérité, karma, décision juste",
    symbolism: "Frontale, glaive et balance : elle pèse et tranche sans passion.",
    upright: "Chaque chose est remise à sa juste place. Bilan, contrat, décision officielle, rétablissement d'un équilibre. La vérité sort.",
    reversed: "Déséquilibre, jugement partial, culpabilité, procédure qui traîne.",
    advice: "Sois exact : dans tes mots, tes comptes et tes engagements.",
    yesNo: "nuance",
    domains: {
      amour: "Relation où l'équité compte. Clarification, parfois séparation juste.",
      travail: "Contrat, régularisation, évaluation. Ce qui est mérité arrive.",
      argent: "Comptes, impôts, remboursement. Rien ne se perd, rien ne se triche.",
      sante: "Rééquilibrage nécessaire : sommeil, alimentation, charge mentale.",
      spirituel: "Loi de cause à effet visible. Répare ce qui doit l'être.",
    },
  },
  {
    slug: "l-ermite",
    name: "L'Ermite",
    number: 9,
    keywords: "retrait, sagesse, lenteur, lucidité",
    symbolism: "Un vieillard, lanterne à la main, avance seul dans la nuit : il éclaire un pas à la fois.",
    upright: "Temps de retrait et de maturation. La réponse viendra du silence, pas de l'agitation. Lenteur féconde, sagesse gagnée.",
    reversed: "Isolement, tristesse, refus d'aide, ou blocage prolongé qui n'aboutit à rien.",
    advice: "Accorde-toi un vrai temps seul avant de trancher.",
    yesNo: "non",
    domains: {
      amour: "Solitude choisie ou relation en pause. Une histoire discrète, mûre, lente.",
      travail: "Travail de fond, expertise, ou attente d'une décision. Rien de rapide.",
      argent: "Sobriété, économies, dépenses réduites au nécessaire.",
      sante: "Repos indispensable, convalescence, énergie basse mais réparatrice.",
      spirituel: "Retraite intérieure : c'est là que l'essentiel se dévoile.",
    },
  },
  {
    slug: "la-roue-de-fortune",
    name: "La Roue de Fortune",
    number: 10,
    keywords: "cycle, tournant, destin, opportunité",
    symbolism: "Une roue à manivelle, trois animaux : ce qui monte descend, ce qui descend remonte.",
    upright: "Un cycle se termine, un autre commence. Événement extérieur qui change la donne, souvent favorablement. Le mouvement n'est pas de ton fait.",
    reversed: "Répétition d'un même schéma, retour en arrière, timing défavorable.",
    advice: "Accompagne le mouvement au lieu de le retenir.",
    yesNo: "oui",
    domains: {
      amour: "Retour d'une personne, tournant relationnel, rencontre karmique.",
      travail: "Changement de poste ou d'orientation par les circonstances.",
      argent: "Fluctuations : rentrée inattendue possible, dépense imprévue aussi.",
      sante: "Cycles corporels, hormones, alternance de formes. Rien de figé.",
      spirituel: "Compréhension d'un cycle de vie qui se répétait. Il peut se clore.",
    },
  },
  {
    slug: "la-force",
    name: "La Force",
    number: 11,
    keywords: "courage, maîtrise douce, désir, ténacité",
    symbolism: "Une femme ouvre calmement la gueule du lion : la puissance n'a pas besoin de violence.",
    upright: "Tu as la force nécessaire, et elle est douce. Maîtrise de tes pulsions, courage tranquille, capacité à tenir dans la durée.",
    reversed: "Emportement, force employée contre soi, ou peur qui paralyse malgré la capacité.",
    advice: "Agis avec fermeté et sans dureté, surtout envers toi.",
    yesNo: "oui",
    domains: {
      amour: "Passion maîtrisée, réconciliation possible, lien fort et charnel.",
      travail: "Tu tiens bon et tu obtiens. Négociation gagnée par le calme.",
      argent: "Redressement progressif par la constance.",
      sante: "Énergie et régularité. Respecte ton rythme et tes besoins de repos.",
      spirituel: "Travail sur l'ombre et le désir : intégrer plutôt que réprimer.",
    },
  },
  {
    slug: "le-pendu",
    name: "Le Pendu",
    number: 12,
    keywords: "suspension, lâcher-prise, autre regard, don",
    symbolism: "Suspendu par un pied, mains cachées derrière le dos, serein : il accepte l'attente.",
    upright: "Pause imposée qui sert. Le renversement de perspective libère la solution. Don de soi, parfois sacrifice consenti.",
    reversed: "Immobilisme stérile, sentiment d'être victime, sacrifice inutile.",
    advice: "Cesse de pousser. Regarde la situation à l'envers.",
    yesNo: "non",
    domains: {
      amour: "Relation en suspens, attente, amour qui demande de la patience ou du renoncement.",
      travail: "Projet gelé, période d'incubation, changement de point de vue nécessaire.",
      argent: "Fonds bloqués, budget en attente. Ne force pas.",
      sante: "Repos forcé, immobilisation. Écoute ce que le corps réclame.",
      spirituel: "Initiation par le lâcher-prise : accepter de ne pas maîtriser.",
    },
  },
  {
    slug: "la-mort",
    name: "L'Arcane XIII",
    number: 13,
    keywords: "fin nécessaire, nettoyage, transformation, renaissance",
    symbolism: "Le squelette faucheur, sans nom sur la carte : il coupe pour que la vie reprenne.",
    upright: "Quelque chose s'achève, et c'est libérateur. Nettoyage radical, page tournée, place nette pour du neuf. Ce n'est pas une carte de mort physique.",
    reversed: "Refus de la fin, deuil non fait, situation qui pourrit faute d'être tranchée.",
    advice: "Laisse partir ce qui est déjà fini.",
    yesNo: "non",
    domains: {
      amour: "Fin d'un cycle relationnel ou mue profonde de la relation.",
      travail: "Départ, licenciement, reconversion. Libération à moyen terme.",
      argent: "Fin d'une source de revenu, remise à zéro budgétaire.",
      sante: "Élimination, détox, sortie d'un long épisode. Renouvellement cellulaire.",
      spirituel: "Mort initiatique de l'ancienne version de toi.",
    },
  },
  {
    slug: "temperance",
    name: "Tempérance",
    number: 14,
    keywords: "harmonie, circulation, transformation, juste dose",
    symbolism: "Un ange verse un liquide d'un vase à l'autre : l'échange sans perte.",
    upright: "Apaisement, réconciliation, circulation retrouvée. Les choses se rééquilibrent doucement. Carte associée à l’harmonie intérieure.",
    reversed: "Stagnation, mélange mal dosé, patience à bout, échanges rompus.",
    advice: "Va doucement et régulièrement plutôt que fort et par à-coups.",
    yesNo: "oui",
    domains: {
      amour: "Entente retrouvée, tendresse, relation qui se fluidifie.",
      travail: "Collaboration harmonieuse, médiation réussie, rythme soutenable.",
      argent: "Équilibre budgétaire, remboursements échelonnés.",
      sante: "Invitation au repos et à l’équilibre. Cette lecture symbolique ne prédit aucun résultat de santé.",
      spirituel: "Pratique du souffle et exploration des ressentis énergétiques. Alchimie intérieure.",
    },
  },
  {
    slug: "le-diable",
    name: "Le Diable",
    number: 15,
    keywords: "attachement, désir, ombre, puissance brute",
    symbolism: "Deux petits êtres liés au socle par une corde lâche : ils pourraient partir.",
    upright: "Force de désir considérable, mais aussi dépendance. Passion, argent, ambition, secret. Ce qui te tient te donne aussi de l'énergie.",
    reversed: "Libération d'un lien toxique, prise de conscience, ou emprise qui s'aggrave.",
    advice: "Nomme précisément ce à quoi tu es attaché.",
    yesNo: "nuance",
    domains: {
      amour: "Attirance magnétique, passion charnelle, parfois relation dépendante ou cachée.",
      travail: "Ambition puissante, contrat lucratif mais contraignant, ambiance sous tension.",
      argent: "Argent qui arrive et qui lie : crédits, dettes, gains rapides.",
      sante: "Addictions, excès, tensions nerveuses. Le corps réclame de la sobriété.",
      spirituel: "Rencontre de l'ombre : elle contient ta puissance non intégrée.",
    },
  },
  {
    slug: "la-tour",
    name: "La Maison Dieu",
    number: 16,
    keywords: "libération brutale, révélation, éclatement, vérité",
    symbolism: "La tour foudroyée, deux corps projetés au sol dans une pluie de couleurs : la chute qui ouvre.",
    upright: "Un événement casse une structure devenue trop étroite. C'est brusque mais libérateur. Vérité qui éclate, sortie soudaine.",
    reversed: "Effondrement retenu, crise qui traîne, refus de voir ce qui craque.",
    advice: "Ne rebâtis pas à l'identique ce qui vient de tomber.",
    yesNo: "nuance",
    domains: {
      amour: "Rupture soudaine ou coup de foudre. Rien de tiède.",
      travail: "Changement imposé, fin brutale, mais espace neuf ensuite.",
      argent: "Dépense imprévue, choc financier, réorganisation obligatoire.",
      sante: "Crise aiguë, décharge de tension. Souvent suivi d'un mieux net.",
      spirituel: "Éveil brutal, kundalini, effondrement des vieilles croyances.",
    },
  },
  {
    slug: "l-etoile",
    name: "L'Étoile",
    number: 17,
    keywords: "espérance, transformation, inspiration, protection",
    symbolism: "Une femme nue verse deux cruches dans l'eau sous une grande étoile : elle donne sans retenue, elle est protégée.",
    upright: "La lumière revient. Aide reçue, confiance retrouvée, chemin qui s'éclaire. Carte de bon augure, surtout après une épreuve.",
    reversed: "Doute, découragement, aide qui tarde, vulnérabilité exposée.",
    advice: "Laisse-toi aider : quelqu'un veille sur toi.",
    yesNo: "oui",
    domains: {
      amour: "Rencontre douce et sincère, apaisement, amour qui répare.",
      travail: "Projet inspiré, reconnaissance, aide providentielle.",
      argent: "Amélioration progressive, soutien financier possible.",
      sante: "Invitation à retrouver ton élan et à respecter ton rythme.",
      spirituel: "Guidance claire, protection, ouverture des dons. Carte très favorable.",
    },
  },
  {
    slug: "la-lune",
    name: "La Lune",
    number: 18,
    keywords: "inconscient, rêves, brouillard, sensibilité",
    symbolism: "Deux chiens hurlent, une écrevisse au fond du bassin : les profondeurs remontent.",
    upright: "Zone d'ombre et d'émotion. Ce que tu perçois est vrai, mais déformé. Rêves marquants, nostalgie, imagination puissante.",
    reversed: "Illusion levée, ou au contraire mensonge, peur, confusion accrue.",
    advice: "N'agis pas sur une peur nocturne : attends la lumière du jour.",
    yesNo: "non",
    domains: {
      amour: "Sentiments troubles, non-dits, relation idéalisée ou à distance.",
      travail: "Informations incomplètes, ambiance floue. Vérifie avant de signer.",
      argent: "Manque de visibilité, promesse vague. Prudence.",
      sante: "Sensibilité, sommeil agité, émotions somatisées. Cycles féminins.",
      spirituel: "Grande réceptivité psychique. Protège-toi et note tes rêves.",
    },
  },
  {
    slug: "le-soleil",
    name: "Le Soleil",
    number: 19,
    keywords: "clarté, joie, réussite, fraternité",
    symbolism: "Deux enfants sous un soleil rayonnant : la lumière partagée, la simplicité retrouvée.",
    upright: "Tout s'éclaire. Réussite, entente, joie simple, vérité chaleureuse. Ce qui était compliqué devient évident.",
    reversed: "Éclat trompeur, orgueil, réussite en surface, ou lumière qui tarde à revenir.",
    advice: "Dis les choses simplement, à visage découvert.",
    yesNo: "oui",
    domains: {
      amour: "Relation heureuse, sincère, officialisée. Entente rayonnante.",
      travail: "Succès visible, projet abouti, équipe soudée.",
      argent: "Situation saine, gains clairs et mérités.",
      sante: "Vitalité et énergie rayonnante, dans une lecture symbolique.",
      spirituel: "Illumination joyeuse : la spiritualité devient simple et incarnée.",
    },
  },
  {
    slug: "le-jugement",
    name: "Le Jugement",
    number: 20,
    keywords: "appel, renaissance, annonce, révélation",
    symbolism: "L'ange sonne, trois personnages se relèvent : quelque chose de neuf naît d'un ancien tombeau.",
    upright: "Un appel intérieur ou une nouvelle extérieure change la donne. Renaissance, reconnaissance, retrouvailles, vocation qui s'impose.",
    reversed: "Appel ignoré, jugement dur envers soi, nouvelle qui tarde.",
    advice: "Réponds à ce qui t'appelle depuis longtemps.",
    yesNo: "oui",
    domains: {
      amour: "Retrouvailles, seconde chance, relation qui renaît autrement.",
      travail: "Nouvelle opportunité, vocation, reconnaissance publique.",
      argent: "Régularisation, somme attendue qui arrive.",
      sante: "Renouveau, reprise d'élan.",
      spirituel: "Appel de l'âme : ta mission se précise.",
    },
  },
  {
    slug: "le-monde",
    name: "Le Monde",
    number: 21,
    keywords: "accomplissement, plénitude, ouverture, réussite totale",
    symbolism: "Une danseuse dans une couronne, entourée des quatre vivants : le cycle complet.",
    upright: "Aboutissement. Ce que tu as construit trouve sa forme. Ouverture au monde, voyage, reconnaissance large, cycle complet et harmonieux.",
    reversed: "Aboutissement retardé, projet presque abouti, monde trop petit pour toi.",
    advice: "Célèbre, puis ouvre plus grand.",
    yesNo: "oui",
    domains: {
      amour: "Union épanouie, relation qui se réalise pleinement, parfois à l'étranger.",
      travail: "Réussite majeure, expansion, international.",
      argent: "Abondance stable, fruit d'un long travail.",
      sante: "Plénitude, équilibre corps-esprit retrouvé.",
      spirituel: "Intégration : le savoir devient être. Fin d'un grand cycle initiatique.",
    },
  },
];

export function findArcana(slug: string): MajorArcana | undefined {
  return MAJOR_ARCANA.find((c) => c.slug === slug);
}

/* ------------------------------- Tirages ---------------------------------- */

export type SpreadId = "eclairage" | "oui-non" | "choix" | "evolution" | "croix" | "chemin";

export type Spread = {
  id: SpreadId;
  name: string;
  count: number;
  tagline: string;
  positions: { label: string; role: string }[];
  bestFor: string;
};

export const SPREADS: Spread[] = [
  {
    id: "eclairage",
    name: "L'Éclairage",
    count: 1,
    tagline: "Une carte, une réponse essentielle",
    bestFor: "Une question simple, l'énergie d'un moment, un conseil immédiat.",
    positions: [{ label: "Le cœur de la réponse", role: "l'essence de la situation et le conseil central" }],
  },
  {
    id: "oui-non",
    name: "Oui / Non nuancé",
    count: 2,
    tagline: "Deux cartes : la tendance et la condition",
    bestFor: "Une question fermée (« est-ce que… ? », « vais-je… ? »).",
    positions: [
      { label: "La tendance", role: "l'orientation dominante de la réponse" },
      { label: "La condition", role: "ce qui doit être respecté pour que cela se réalise" },
    ],
  },
  {
    id: "choix",
    name: "Le Carrefour",
    count: 4,
    tagline: "Deux voies pesées carte contre carte",
    bestFor: "Un dilemme entre deux options (« dois-je A ou B ? »).",
    positions: [
      { label: "Toi maintenant", role: "l'état intérieur du consultant face au choix" },
      { label: "Voie A", role: "ce que produit la première option" },
      { label: "Voie B", role: "ce que produit la seconde option" },
      { label: "Le conseil du tarot", role: "l'orientation la plus juste au regard des deux voies" },
    ],
  },
  {
    id: "evolution",
    name: "Passé · Présent · Devenir",
    count: 3,
    tagline: "Le fil du temps d'une situation",
    bestFor: "Comprendre l'évolution d'une situation ou d'une relation.",
    positions: [
      { label: "Racine (passé)", role: "ce qui a construit la situation" },
      { label: "Présent", role: "l'énergie active aujourd'hui" },
      { label: "Devenir", role: "la tendance des semaines à venir si rien ne change" },
    ],
  },
  {
    id: "croix",
    name: "La Croix marseillaise",
    count: 5,
    tagline: "Le tirage classique en cinq positions",
    bestFor: "Une question importante, complexe, avec des enjeux multiples.",
    positions: [
      { label: "La situation", role: "le cadre réel de la question" },
      { label: "L'obstacle", role: "ce qui freine, consciemment ou non" },
      { label: "La ressource", role: "l'appui disponible, intérieur ou extérieur" },
      { label: "Ce qui se joue en profondeur", role: "la dimension cachée, karmique ou émotionnelle" },
      { label: "La synthèse", role: "l'issue probable et la voie de résolution" },
    ],
  },
  {
    id: "chemin",
    name: "Le Chemin d'âme",
    count: 7,
    tagline: "Sept cartes pour une grande question de vie",
    bestFor: "Un bilan, une mission de vie, une traversée spirituelle.",
    positions: [
      { label: "Où tu en es", role: "l'état d'être actuel" },
      { label: "Ce qui se termine", role: "le cycle qui s'achève" },
      { label: "L'épreuve", role: "ce que la vie te demande de traverser" },
      { label: "Le don", role: "la ressource d'âme disponible" },
      { label: "L'appui extérieur", role: "l'aide, les personnes ou circonstances qui soutiennent" },
      { label: "Le pas à faire", role: "l'action concrète du moment" },
      { label: "L'horizon", role: "ce qui s'ouvre si le pas est fait" },
    ],
  },
];

export function getSpread(id: SpreadId): Spread {
  return SPREADS.find((s) => s.id === id) ?? SPREADS[0]!;
}

/* --------------------- Analyse de la question posée ------------------------ */

const DOMAIN_HINTS: { domain: Exclude<TarotDomain, "general">; words: string[] }[] = [
  {
    domain: "amour",
    words: ["amour", "couple", "conjoint", "mari", "femme", "compagn", "relation", "rencontre", "ex ", "mon ex", "sentiment", "aime", "aimer", "flamme jumelle", "âme sœur", "ame soeur", "rupture", "divorce", "séduire", "seduire", "célibat", "celibat"],
  },
  {
    domain: "travail",
    words: ["travail", "boulot", "emploi", "job", "carrière", "carriere", "entretien", "patron", "collègue", "collegue", "entreprise", "projet pro", "reconversion", "formation", "études", "etudes", "activité", "activite", "client"],
  },
  {
    domain: "argent",
    words: ["argent", "finance", "revenu", "salaire", "dette", "crédit", "credit", "achat", "vendre", "vente", "maison", "immobilier", "investir", "budget"],
  },
  {
    domain: "sante",
    words: ["santé", "sante", "maladie", "fatigue", "guérison", "guerison", "corps", "sommeil", "douleur", "énergie basse", "burn"],
  },
  {
    domain: "spirituel",
    words: ["spirituel", "âme", "ame ", "mission de vie", "chemin de vie", "guide", "médium", "medium", "don", "karma", "éveil", "eveil", "méditation", "meditation", "intuition", "vie antérieure", "vie anterieure", "énergie", "energie"],
  },
];

const norm = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function detectDomain(question: string): TarotDomain {
  const q = norm(question);
  let best: { domain: TarotDomain; score: number } = { domain: "general", score: 0 };
  for (const hint of DOMAIN_HINTS) {
    let score = 0;
    for (const w of hint.words) if (q.includes(norm(w))) score += 1;
    if (score > best.score) best = { domain: hint.domain, score };
  }
  return best.domain;
}

/** Choisit le tirage le plus adapté à la formulation de la question. */
export function detectSpread(question: string): SpreadId {
  const q = norm(question).trim();
  if (!q) return "eclairage";

  const isChoice =
    /\b(ou bien|plutot que|ou est-ce que)\b/.test(q) ||
    (/\b(dois-je|faut-il|je choisis|choisir entre|entre)\b/.test(q) && /\bou\b/.test(q));
  if (isChoice) return "choix";

  const isYesNo =
    /^(est-ce que|va-t-|vais-je|est-il|est-elle|sera-t|puis-je|aurai-je|reviendra|vais je|dois je)/.test(q) ||
    /\b(est-ce que|vais-je|va-t-il|va-t-elle|reviendra-t)\b/.test(q);
  if (isYesNo) return "oui-non";

  const isLifePath =
    /\b(mission de vie|chemin de vie|sens de ma vie|mon ame|mon âme|karma|incarnation|grande question|bilan|ou vais-je dans la vie)\b/.test(q);
  if (isLifePath) return "chemin";

  const isTimeline = /\b(evolue|evolution|avenir|futur|prochains mois|va devenir|se termine|comment cela va|suite)\b/.test(q);
  if (isTimeline) return "evolution";

  const isComplex = q.split(/\s+/).length >= 12 || /\b(pourquoi|comment|que dois-je faire|situation|bloque|coince)\b/.test(q);
  if (isComplex) return "croix";

  return "eclairage";
}

/* ------------------------------- Le tirage --------------------------------- */

export type DrawnCard = {
  slug: string;
  name: string;
  number: number;
  reversed: boolean;
  positionLabel: string;
  positionRole: string;
};

/** Tirage aléatoire sans remise, avec sens droit ou inversé. */
export function drawCards(spread: Spread): DrawnCard[] {
  const deck = [...MAJOR_ARCANA];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j]!, deck[i]!];
  }
  return spread.positions.map((p, i) => {
    const card = deck[i]!;
    return {
      slug: card.slug,
      name: card.name,
      number: card.number,
      reversed: Math.random() < 0.32,
      positionLabel: p.label,
      positionRole: p.role,
    };
  });
}

/* ------------------- Disposition visuelle des tirages ---------------------- */

export type SpreadLayout = {
  /** Nombre de colonnes de la grille. */
  columns: number;
  /** Lignes `grid-template-areas` (sans les guillemets). */
  areas: string[];
  /** Nom de la zone CSS pour la carte à l'index `i`. */
  areaFor: (i: number) => string;
};

/**
 * Définit la disposition visuelle de chaque tirage : la Croix marseillaise
 * s'affiche en croix, le Carrefour en losange, le Chemin d'âme en serpent, etc.
 */
export function spreadLayout(id: SpreadId): SpreadLayout {
  switch (id) {
    case "eclairage":
      return { columns: 3, areas: [". c1 ."], areaFor: () => "c1" };
    case "oui-non":
      return { columns: 3, areas: ["c1 . c2"], areaFor: (i) => `c${i + 1}` };
    case "evolution":
      return { columns: 3, areas: ["c1 c2 c3"], areaFor: (i) => `c${i + 1}` };
    case "choix":
      // Losange : toi en haut, voie A / voie B, conseil en bas.
      return {
        columns: 3,
        areas: [". c1 .", "c2 . c3", ". c4 ."],
        areaFor: (i) => `c${i + 1}`,
      };
    case "croix":
      // Croix : ressource en haut, situation / synthèse / profondeur au centre,
      // obstacle en bas.
      return {
        columns: 3,
        areas: [". c3 .", "c1 c5 c4", ". c2 ."],
        areaFor: (i) => `c${i + 1}`,
      };
    case "chemin":
      // Chemin serpent : montée à droite puis redescente.
      return {
        columns: 4,
        areas: ["c1 c2 c3 c4", ". c7 c6 c5"],
        areaFor: (i) => `c${i + 1}`,
      };
  }
}
