/**
 * Numérologie pythagoricienne — calculs et fiches des nombres.
 * Utilisé par « Ma numérologie du jour » (/espace/numerologie).
 */

export type NumeroDomain = "amour" | "travail" | "argent" | "sante" | "spirituel" | "general";

export type NumberSheet = {
  n: number;
  title: string;
  keywords: string;
  essence: string;
  force: string;
  ombre: string;
  advice: string;
  domains: Record<Exclude<NumeroDomain, "general">, string>;
};

const LETTER_VALUES: Record<string, number> = {
  a: 1, j: 1, s: 1,
  b: 2, k: 2, t: 2,
  c: 3, l: 3, u: 3,
  d: 4, m: 4, v: 4,
  e: 5, n: 5, w: 5,
  f: 6, o: 6, x: 6,
  g: 7, p: 7, y: 7,
  h: 8, q: 8, z: 8,
  i: 9, r: 9,
};

const VOWELS = new Set(["a", "e", "i", "o", "u", "y"]);

/** Enlève les accents et ne garde que les lettres. */
export function normalizeName(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
}

/** Réduction théosophique en conservant les nombres maîtres 11, 22, 33. */
export function reduce(n: number): number {
  let v = Math.abs(Math.trunc(n));
  while (v > 9 && v !== 11 && v !== 22 && v !== 33) {
    v = String(v)
      .split("")
      .reduce((s, d) => s + Number(d), 0);
  }
  return v;
}

/** Réduction stricte 1–9 (pour les cycles où les maîtres ne s'appliquent pas). */
export function reduceStrict(n: number): number {
  let v = Math.abs(Math.trunc(n));
  while (v > 9) {
    v = String(v)
      .split("")
      .reduce((s, d) => s + Number(d), 0);
  }
  return v;
}

function sumLetters(name: string, filter?: (l: string) => boolean): number {
  return normalizeName(name)
    .split("")
    .filter((l) => (filter ? filter(l) : true))
    .reduce((s, l) => s + (LETTER_VALUES[l] ?? 0), 0);
}

export type NumeroProfile = {
  lifePath: number;
  expression: number;
  soul: number;
  personality: number;
  birthDay: number;
  personalYear: number;
  personalMonth: number;
  personalDay: number;
  dateLabel: string;
  todayLabel: string;
};

/**
 * Calcule le profil complet.
 * @param birthISO date de naissance au format YYYY-MM-DD
 * @param fullName prénom(s) + nom de naissance
 * @param today date de référence pour l'année/mois/jour personnel
 */
export function computeProfile(birthISO: string, fullName: string, today = new Date()): NumeroProfile {
  const [y, m, d] = birthISO.split("-").map(Number) as [number, number, number];

  const lifePath = reduce(reduce(d) + reduce(m) + reduce(y));
  const expression = reduce(sumLetters(fullName));
  const soul = reduce(sumLetters(fullName, (l) => VOWELS.has(l)));
  const personality = reduce(sumLetters(fullName, (l) => !VOWELS.has(l)));
  const birthDay = reduce(d);

  const ty = today.getFullYear();
  const tm = today.getMonth() + 1;
  const td = today.getDate();

  const personalYear = reduce(reduceStrict(d) + reduceStrict(m) + reduceStrict(ty));
  const personalMonth = reduce(reduceStrict(personalYear) + reduceStrict(tm));
  const personalDay = reduce(reduceStrict(personalMonth) + reduceStrict(td));

  const fmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" });

  return {
    lifePath,
    expression,
    soul,
    personality,
    birthDay,
    personalYear,
    personalMonth,
    personalDay,
    dateLabel: fmt.format(new Date(y, m - 1, d)),
    todayLabel: fmt.format(today),
  };
}

export const NUMBER_SHEETS: NumberSheet[] = [
  {
    n: 1,
    title: "L'Initiateur",
    keywords: "impulsion, autonomie, courage, commencement",
    essence:
      "Le 1 est la première étincelle : celle qui ose, qui ouvre le chemin et qui n'attend la permission de personne.",
    force: "Une capacité rare à décider seul, à lancer ce que les autres n'osent pas commencer.",
    ombre: "L'orgueil, l'impatience, la difficulté à demander de l'aide ou à déléguer.",
    advice: "Fais le premier pas concret aujourd'hui, même petit : le 1 se nourrit d'action, pas d'attente.",
    domains: {
      amour: "Tu aimes intensément mais tu as besoin d'espace ; apprends à dire tes besoins plutôt qu'à imposer ton rythme.",
      travail: "Tu es fait pour créer, entreprendre, ouvrir une voie, plus que pour suivre une ligne tracée.",
      argent: "Les revenus viennent par initiative personnelle ; la dépendance financière t'étouffe.",
      sante: "Ton énergie part vite et fort : surveille le surmenage et la tension nerveuse.",
      spirituel: "Ton chemin est celui de l'affirmation juste : être pleinement soi sans écraser les autres.",
    },
  },
  {
    n: 2,
    title: "Le Relieur",
    keywords: "sensibilité, lien, diplomatie, patience",
    essence:
      "Le 2 est l'art du lien : il ressent avant de comprendre, il unit ce qui est séparé et il avance à deux.",
    force: "Une intuition relationnelle très fine, une capacité à apaiser et à faire dialoguer.",
    ombre: "L'effacement, la dépendance affective, la peur du conflit qui fait taire tes besoins.",
    advice: "Choisis une relation et exprime clairement une chose que tu tais depuis trop longtemps.",
    domains: {
      amour: "Le couple est ton terrain d'évolution majeur ; veille à ne pas te dissoudre dans l'autre.",
      travail: "Tu excelles en binôme, en médiation, en accompagnement, en travail d'équipe.",
      argent: "Les rentrées arrivent souvent par des collaborations ou des recommandations.",
      sante: "Ton corps somatise les tensions relationnelles : ventre, dos, sommeil.",
      spirituel: "Ton chemin passe par la réceptivité, l'écoute intérieure et la confiance dans le ressenti.",
    },
  },
  {
    n: 3,
    title: "Le Créateur",
    keywords: "expression, joie, créativité, communication",
    essence:
      "Le 3 est la parole qui devient forme : il crée, raconte, met de la couleur et de la légèreté partout où il passe.",
    force: "Un charisme naturel, une créativité fertile, un talent pour rendre les choses vivantes.",
    ombre: "La dispersion, la superficialité, la fuite dans le divertissement quand ça devient lourd.",
    advice: "Termine une seule chose aujourd'hui, et laisse-la être vue : le 3 grandit quand il ose montrer.",
    domains: {
      amour: "Tu séduis facilement ; la profondeur vient quand tu restes après l'enthousiasme du début.",
      travail: "Écriture, image, enseignement, scène, communication : tout métier d'expression te nourrit.",
      argent: "L'argent circule beaucoup chez toi, dans les deux sens : un cadre simple te protège.",
      sante: "Le 3 se vit dans la voix : exprime plutôt que de retenir.",
      spirituel: "Ta voie est la joie créatrice : créer est pour toi une forme de prière.",
    },
  },
  {
    n: 4,
    title: "Le Bâtisseur",
    keywords: "structure, travail, fiabilité, ancrage",
    essence:
      "Le 4 construit pierre après pierre : il incarne, il dure, il transforme les idées en réalités solides.",
    force: "Une capacité de travail et de persévérance qui finit toujours par payer.",
    ombre: "La rigidité, la peur du changement, le sur-contrôle qui étouffe la spontanéité.",
    advice: "Ajoute une souplesse volontaire à ta journée : change une habitude, même minuscule.",
    domains: {
      amour: "Tu aimes dans la durée et la loyauté ; ose aussi la fantaisie pour ne pas figer la relation.",
      travail: "Gestion, artisanat, immobilier, organisation : tout ce qui demande méthode et constance.",
      argent: "Tu construis lentement mais sûrement ; la sécurité matérielle est un vrai enjeu pour toi.",
      sante: "Ossature, genoux, dos : ton corps te rappelle quand tu portes trop.",
      spirituel: "Ton chemin est d'incarner le sacré dans le concret, pas de le fuir dans l'abstrait.",
    },
  },
  {
    n: 5,
    title: "L'Explorateur",
    keywords: "liberté, mouvement, expérience, adaptation",
    essence:
      "Le 5 est le vent : il goûte, il essaie, il bouge, il refuse toute cage, même confortable.",
    force: "Une adaptabilité remarquable et un appétit de vie qui ouvre des portes inattendues.",
    ombre: "L'instabilité, la fuite, les excès, l'incapacité à s'engager quand ça devient sérieux.",
    advice: "Choisis une seule direction pour les sept prochains jours et tiens-la : ta liberté a besoin d'un axe.",
    domains: {
      amour: "Tu as besoin d'air dans la relation ; l'engagement te libère quand il n'est pas une prison.",
      travail: "Voyage, commerce, relations publiques, métiers changeants : la routine t'éteint.",
      argent: "Rentrées irrégulières mais souvent abondantes : garde une réserve pour les creux.",
      sante: "Sens, nerfs, addictions possibles : la modération est ton exercice spirituel.",
      spirituel: "Ton chemin est l'expérience directe : tu apprends en vivant, pas en théorisant.",
    },
  },
  {
    n: 6,
    title: "Le Gardien du cœur",
    keywords: "amour, responsabilité, beauté, harmonie",
    essence:
      "Le 6 veille sur sa famille et son foyer. Il cultive le beau et le juste. Il répare ce qui est abîmé autour de lui.",
    force: "Une générosité profonde et un sens inné de l'harmonie et du service.",
    ombre: "Le sacrifice excessif, l'ingérence, la culpabilité, l'attente de reconnaissance.",
    advice: "Fais aujourd'hui une chose uniquement pour toi, sans utilité pour personne d'autre.",
    domains: {
      amour: "Le foyer et la relation sont ton centre de gravité ; attention à ne pas materner ton partenaire.",
      travail: "Accompagnement, esthétique, enseignement et conseil te correspondent.",
      argent: "Tu dépenses volontiers pour les autres : apprends à recevoir aussi.",
      sante: "Cœur, poitrine, gorge : les émotions non dites s'y logent.",
      spirituel: "Ta voie est l'amour incarné : aimer sans se perdre est ton apprentissage.",
    },
  },
  {
    n: 7,
    title: "Le Chercheur",
    keywords: "intériorité, analyse, spiritualité, solitude",
    essence:
      "Le 7 creuse : il veut comprendre le dessous des choses et il a besoin de silence pour entendre l'essentiel.",
    force: "Une lucidité et une intuition profondes, une vraie capacité d'étude et de recul.",
    ombre: "L'isolement, le doute permanent, la froideur, le mental qui tourne en boucle.",
    advice: "Sors de ta tête : une marche, une respiration, un contact réel valent mille analyses aujourd'hui.",
    domains: {
      amour: "Tu aimes en profondeur mais tu as besoin de ta grotte ; explique-le plutôt que de disparaître.",
      travail: "Recherche, accompagnement, spiritualité, technique, tout ce qui demande expertise et introspection.",
      argent: "L'argent n'est pas ta motivation première ; il vient par ta compétence rare.",
      sante: "Le 7 a besoin de silence et de temps seul.",
      spirituel: "Ton chemin est la connaissance intérieure : tu es venu comprendre, puis transmettre.",
    },
  },
  {
    n: 8,
    title: "Le Puissant",
    keywords: "pouvoir, matière, justice, ampleur",
    essence:
      "Le 8 travaille la matière et le pouvoir : réussir, gérer, assumer, puis apprendre à utiliser cette force justement.",
    force: "Une autorité naturelle, un sens des affaires et une résistance hors norme.",
    ombre: "La domination, l'obsession du contrôle ou de l'argent, les chutes brutales avant la maturité.",
    advice: "Regarde où tu forces : l'énergie du 8 devient juste quand elle sert plus grand que toi.",
    domains: {
      amour: "Relations intenses, parfois rapport de force ; l'égalité est ton apprentissage.",
      travail: "Direction, finance, entreprise, droit : tu es fait pour piloter de grands ensembles.",
      argent: "Cycles d'abondance et de perte : ta relation à l'argent est un chemin initiatique.",
      sante: "Tension, cœur, fatigue accumulée : tu tiens trop longtemps avant de lâcher.",
      spirituel: "Ton chemin est le pouvoir juste : la matière au service de l'âme.",
    },
  },
  {
    n: 9,
    title: "Le Passeur",
    keywords: "compassion, achèvement, universalité, don",
    essence:
      "Le 9 clôt les cycles : il a une vision large, une compassion vaste, et il est là pour transmettre et laisser partir.",
    force: "Une humanité profonde et une capacité à voir l'ensemble d'une situation.",
    ombre: "Le sauvetage des autres, la nostalgie, la difficulté à terminer ou à couper.",
    advice: "Termine ou lâche une chose qui traîne : le 9 avance en refermant, pas en accumulant.",
    domains: {
      amour: "Tu aimes largement ; le risque est d'aimer un idéal plutôt que la personne réelle.",
      travail: "Humanitaire, art, accompagnement, enseignement : ce qui a du sens avant ce qui rapporte.",
      argent: "L'argent va et vient ; il revient quand tu ne t'y accroches pas.",
      sante: "Sensibilité émotionnelle forte : tu absorbes ce qui ne t'appartient pas.",
      spirituel: "Ton chemin est le détachement aimant et la transmission.",
    },
  },
  {
    n: 11,
    title: "Le Visionnaire (maître)",
    keywords: "inspiration, intuition, révélation, hypersensibilité",
    essence:
      "Le 11 est un 2 amplifié : un canal d'intuition puissant, porteur d'une inspiration qui dépasse sa personne.",
    force: "Une intuition quasi médiumnique et un rayonnement qui inspire les autres.",
    ombre: "La dispersion, le doute de soi, la fuite devant sa propre lumière.",
    advice: "Ancre-toi avant d'agir : respiration, marche, contact avec la terre, ton intuition sera plus nette.",
    domains: {
      amour: "Rencontres karmiques et liens intenses ; ton défi est la stabilité dans l'intensité.",
      travail: "Guidance, art, spiritualité, innovation : tout ce qui transmet une vision.",
      argent: "L'abondance suit l'alignement, pas l'effort forcé.",
      sante: "Le repos n'est pas un luxe pour toi.",
      spirituel: "Ton chemin est d'assumer ton canal sans t'y brûler.",
    },
  },
  {
    n: 22,
    title: "Le Maître bâtisseur",
    keywords: "grande œuvre, réalisation, vision concrète",
    essence:
      "Le 22 est un 4 porté à sa puissance : capable de matérialiser une vision immense et utile au collectif.",
    force: "La rare alliance de la vision et de la capacité d'exécution.",
    ombre: "L'écrasement sous la charge, le perfectionnisme, l'abandon devant l'ampleur de la tâche.",
    advice: "Découpe ton grand projet en une action réalisable aujourd'hui : le 22 se construit par étapes.",
    domains: {
      amour: "Tu as besoin d'un partenaire qui comprenne l'ampleur de ta mission.",
      travail: "Fondation, direction de projet, structures durables, œuvres collectives.",
      argent: "Les moyens arrivent quand le projet sert plus grand que toi.",
      sante: "Surcharge chronique : ton corps demande des rythmes, pas des sprints.",
      spirituel: "Ton chemin est d'incarner le ciel dans la terre.",
    },
  },
  {
    n: 33,
    title: "Le Maître enseignant",
    keywords: "compassion, transformation, dévouement, transmission",
    essence:
      "Le 33 est un 6 élevé : l'amour devenu service, la compassion devenue enseignement et accompagnement.",
    force: "Une capacité d’écoute et de transmission par le cœur, rare et profonde.",
    ombre: "L'oubli de soi, le poids du devoir, le martyre déguisé en générosité.",
    advice: "Pose une limite claire aujourd'hui : servir sans se vider est la leçon du 33.",
    domains: {
      amour: "Tu donnes énormément ; l'équilibre vient quand tu acceptes de recevoir.",
      travail: "Enseignement, accompagnement spirituel, travail social.",
      argent: "Tu as du mal à demander ta juste valeur : la fixer fait partie du chemin.",
      sante: "Fatigue émotionnelle : protège-toi énergétiquement.",
      spirituel: "Ta voie est l'amour inconditionnel mis en pratique, pas en théorie.",
    },
  },
];

export function findNumber(n: number): NumberSheet {
  return NUMBER_SHEETS.find((s) => s.n === n) ?? NUMBER_SHEETS[0]!;
}

const DOMAIN_PATTERNS: { domain: NumeroDomain; words: string[] }[] = [
  { domain: "amour", words: ["amour", "couple", "relation", "conjoint", "mari", "femme", "ex ", "rencontre", "sentiment", "rupture", "séparation", "célibat", "flamme"] },
  { domain: "travail", words: ["travail", "boulot", "job", "métier", "carrière", "poste", "entreprise", "projet", "formation", "reconversion", "collègue", "patron", "mission"] },
  { domain: "argent", words: ["argent", "finance", "revenu", "salaire", "dette", "achat", "maison", "investir", "budget", "prêt", "vente"] },
  { domain: "sante", words: ["santé", "fatigue", "corps", "énergie", "maladie", "sommeil", "stress", "guérison"] },
  { domain: "spirituel", words: ["spirituel", "âme", "mission", "chemin", "karma", "guides", "sens de ma vie", "éveil", "méditation", "intuition"] },
];

export function detectNumeroDomain(question: string): NumeroDomain {
  const q = question.toLowerCase();
  for (const { domain, words } of DOMAIN_PATTERNS) {
    if (words.some((w) => q.includes(w))) return domain;
  }
  return "general";
}
