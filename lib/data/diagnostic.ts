import type { Locale } from "@/lib/i18n";

/**
 * Copy for the /diagnostic funnel: landing (hook, proof, offer), the four-step
 * qualifier and its confirmation. Both languages live here, side by side, so
 * the funnel can be edited in one file without touching the shared dictionary.
 */

export type NeedKey = "strategie" | "web" | "acquisition" | "contenu";
export type StageKey = "launch" | "rebuild" | "grow" | "organize";
export type WhenKey = "asap" | "1-3m" | "3m+" | "explore";
export type BudgetKey = "lt30" | "30-80" | "80-200" | "gt200" | "unknown";

type Choice<K extends string> = { value: K; title: string; hint?: string };

export type DiagnosticCopy = {
  badge: { tag: string; text: string };
  response: string;
  hero: {
    titleLead: string;
    titleAccent: string;
    leadStrong: string;
    lead: string;
    proof: { value: string; label: string; accent?: boolean }[];
  };
  start: {
    step: string;
    time: string;
    title: string;
    help: string;
    privacy: string;
    note: string;
    signName: string;
    signRole: string;
    team: string;
  };
  /** The four entry doors, shared by the hero card and the closing section. */
  doors: { value: NeedKey; title: string; hint: string; short: string }[];
  trust: string;
  problem: {
    kicker: string;
    title: string;
    lead: string;
    /** Every provider, with the line you keep hearing from them. */
    providers: { name: string; says: string }[];
    you: string;
    before: string;
    after: string;
    outcome: string;
    convergedLabel: string;
    todayTag: string;
    todayTitle: string;
    eidenTag: string;
    eidenTitle: string;
    rows: { label: string; today: string; eiden: string }[];
  };
  results: {
    kicker: string;
    title: string;
    read: string;
    cases: {
      slug: string;
      sector: string;
      title: string;
      text: string;
      tags: string[];
      image: string;
      alt: string;
      stat?: { value: string; label: string };
    }[];
  };
  offer: {
    kicker: string;
    title: string;
    promise: string;
    lead: string;
    fitTitle: string;
    fit: string[];
    unfitTitle: string;
    unfit: string[];
    ticketKicker: string;
    ticketTitle: string;
    priceNote: string;
    deliverables: { title: string; text: string }[];
    notes: string[];
  };
  expertise: {
    kicker: string;
    title: string;
    items: { title: string; text: string; tags: string[] }[];
    note: string;
  };
  process: {
    kicker: string;
    title: string;
    steps: { when: string; title: string; text: string }[];
  };
  founder: {
    kicker: string;
    title: string;
    quote: string;
    name: string;
    role: string;
    team: string;
    alt: string;
  };
  faq: {
    kicker: string;
    title: string;
    items: { q: string; a: string }[];
  };
  final: {
    kicker: string;
    titleLead: string;
    titleAccent: string;
    lead: string;
    notes: string[];
  };
  cta: string;
  ctaDock: string;
  q: {
    stepOf: (step: number, total: number) => string;
    sentLabel: string;
    close: string;
    back: string;
    next: string;
    submit: string;
    sending: string;
    retry: string;
    briefTitle: string;
    briefEmpty: string;
    briefLabels: { need: string; stage: string; budget: string; when: string; slot: string };
    s1: { title: string; help: string; unsure: Choice<"unsure"> };
    needs: Choice<NeedKey>[];
    s2: { title: string; help: string };
    stages: Choice<StageKey>[];
    s3: { title: string; help: string; budget: string; when: string };
    /** Amount bands are built from the visitor's currency; only "unknown" uses its title. */
    budgets: Choice<BudgetKey>[];
    budgetWords: { under: string; over: string; currency: string };
    whens: Choice<WhenKey>[];
    s4: {
      title: string;
      help: string;
      slotTitle: string;
      slotNote: string;
      dateLabel: string;
      timeLabel: string;
      morning: string;
      afternoon: string;
      contactTitle: string;
      name: string;
      namePlaceholder: string;
      email: string;
      emailPlaceholder: string;
      phone: string;
      phoneHint: string;
      company: string;
      companyPlaceholder: string;
      message: string;
      messagePlaceholder: string;
      optional: string;
      reassure: string[];
    };
    errors: {
      name: string;
      email: string;
      phone: string;
      date: string;
      time: string;
      send: string;
      sendLink: string;
    };
    done: {
      title: (first: string) => string;
      text: string;
      slot: (slot: string) => string;
      whatsapp: string;
      steps: { title: string; text: string }[];
      home: string;
    };
    labels: {
      need: Record<NeedKey | "unsure", string>;
      stage: Record<StageKey, string>;
      when: Record<WhenKey, string>;
    };
    summaryTitle: string;
    question: string;
    enterHint: string;
    /** One line per step on the left rail, then the line once it is sent. */
    rail: { lines: string[]; done: string };
  };
};

/** A piece of real work for each need, used on the door rows and the qualifier cards. */
export const needImages: Record<NeedKey, string> = {
  strategie: "/work/bopassage/bopassage-brand-board.png",
  web: "/work/bopassage/bopassage-web-desktop.png",
  acquisition: "/work/bopassage/bopassage-meta-ads.webp",
  contenu: "/work/dmc-morocco/content.jpeg",
};

/** The picture behind the left rail at each step: the work, then who calls you back. */
export const railImages = [
  "/work/bopassage/bopassage-brand-board.png",
  "/work/lunja-village/1.jpg",
  "/work/dmc-morocco/content.jpeg",
  "/work/CEO.png",
  "/work/CEO.png",
];

const fr: DiagnosticCopy = {
  badge: { tag: "Offert", text: "Diagnostic de 30 minutes · sans engagement" },
  response: "Réponse sous 8 h",
  hero: {
    titleLead:
      "Vous n'avez pas besoin d'un prestataire de plus. Vous avez besoin que",
    titleAccent: "tout fonctionne ensemble.",
    leadStrong:
      "Stratégie, marque, site, acquisition et contenu, pilotés par une seule équipe.",
    lead: "En 30 minutes, on identifie ce qui freine votre business et par où commencer. Vous repartez avec un plan clair, que l'on travaille ensemble ou non.",
    proof: [
      { value: "+26", label: "entreprises accompagnées" },
      { value: "+22", label: "projets livrés" },
    ],
  },
  start: {
    step: "Étape 1 sur 4",
    time: "≈ 60 secondes",
    title: "Par quoi commence votre projet ?",
    help: "Choisissez le point de départ. Vous pourrez en ajouter d'autres.",
    privacy: "Vos réponses servent uniquement à préparer l'appel.",
    note: "Dites-moi par où commencer. Je lis chaque réponse avant de vous appeler.",
    signName: "Oualid Laati",
    signRole: "Fondateur · vous répond en personne",
    team: "Avec toute l'équipe",
  },
  doors: [
    {
      value: "strategie",
      title: "Ma marque",
      hint: "Positionnement, identité, image",
      short: "Identité, positionnement",
    },
    {
      value: "web",
      title: "Mon site ou mon application",
      hint: "Site, e-commerce, outil sur mesure",
      short: "Site, app, e-commerce",
    },
    {
      value: "acquisition",
      title: "Plus de clients",
      hint: "SEO, GEO, Google & Meta Ads",
      short: "SEO, GEO, Ads",
    },
    {
      value: "contenu",
      title: "Mon contenu",
      hint: "Photo, vidéo, réseaux sociaux",
      short: "Photo, vidéo, social",
    },
  ],
  trust: "Ils nous font confiance",
  problem: {
    kicker: "Pourquoi ça coince",
    title: "Le problème est rarement un seul problème.",
    lead: "Une agence pour le site, une autre pour les réseaux, un freelance pour le logo. Chacun fait bien sa part, et pourtant rien n'avance dans la même direction.",
    providers: [
      { name: "Agence web", says: "On attend toujours vos textes." },
      { name: "Freelance logo", says: "Les fichiers sources ? Payants." },
      { name: "Community manager", says: "C'est quoi, la charte déjà ?" },
      { name: "Media buyer", says: "Le budget pub est épuisé." },
      { name: "Consultant SEO", says: "Il faudrait refaire le site." },
      { name: "Photographe", says: "Dispo dans trois semaines." },
      { name: "Imprimeur", says: "BAT en attente de validation." },
    ],
    you: "Vous",
    before: "7 interlocuteurs, 7 versions de votre projet.",
    after: "1 interlocuteur, 1 plan.",
    outcome: "Votre business avance",
    convergedLabel: "Une seule architecture",
    todayTag: "Aujourd'hui",
    todayTitle: "Des pièces séparées",
    eidenTag: "Avec EIDEN",
    eidenTitle: "Une seule architecture",
    rows: [
      {
        label: "Interlocuteurs",
        today: "Plusieurs prestataires à coordonner vous-même",
        eiden: "Un seul, du diagnostic à la livraison",
      },
      {
        label: "Brief",
        today: "Votre business réexpliqué à chaque nouveau besoin",
        eiden: "Expliqué une fois, partagé par toute l'équipe",
      },
      {
        label: "Stratégie",
        today: "Chacun la sienne, aucune vision commune",
        eiden: "Un plan unique qui guide chaque action",
      },
      {
        label: "Site & marketing",
        today: "Des visites et des campagnes qui ne deviennent pas des clients",
        eiden: "Pensés ensemble pour transformer l'attention en demandes",
      },
      {
        label: "Votre temps",
        today: "Passé à faire le chef de chantier",
        eiden: "Rendu à votre business",
      },
    ],
  },
  results: {
    kicker: "Résultats",
    title: "Ce que ça donne quand tout travaille ensemble.",
    read: "Lire l'étude de cas",
    cases: [
      {
        slug: "lunja-village",
        sector: "Hôtellerie · Taghazout",
        title:
          "Lunja Village : une marque que les clients reconnaissent et réservent en direct.",
        text: "La marque parlait comme un resort alors que les clients étaient surfeurs, nomades et groupes créatifs. Nous avons repositionné le lieu pour ceux qui arrivent vraiment, puis aligné image, contenu et campagnes.",
        tags: ["Stratégie", "Identité", "Digital", "Acquisition"],
        image: "/work/lunja-village/1.jpg",
        alt: "Vue aérienne de Lunja Village au coucher du soleil",
        stat: { value: "+38 %", label: "de réservations directes en 6 mois" },
      },
      {
        slug: "bopassage",
        sector: "Cafés & restaurants",
        title: "Bô Passage : une communication pensée pour attirer et convertir.",
        text: "L'expérience était là. Nous avons repensé la stratégie, l'image et le contenu pour transformer la visibilité en visites et en réservations.",
        tags: ["Marcom", "Branding", "Digital", "Acquisition"],
        image: "/work/bopassage/image web site eiden bo.png",
        alt: "Site et supports de Bô Passage conçus par EIDEN",
      },
      {
        slug: "dmc-morocco",
        sector: "Hôtellerie",
        title: "DMC Hospitality Morocco : un visage pour trente ans d'expertise.",
        text: "Naming, identité, site et contenus : tout ce qu'il fallait pour rendre visible une expertise reconnue dans le métier.",
        tags: ["Naming", "Branding", "Web", "Contenu"],
        image: "/work/dmc-morocco/dmc site image.png",
        alt: "Site et identité de DMC Hospitality Morocco",
      },
    ],
  },
  offer: {
    kicker: "Votre première étape",
    title: "Le Diagnostic EIDEN.",
    promise:
      "30 minutes pour voir clair. Vous repartez avec une direction précise, que l'on travaille ensemble ou non.",
    lead: "Pas de présentation commerciale. On regarde votre situation réelle et on vous dit ce qu'on ferait à votre place. Le devis vient après, seulement si vous le souhaitez : le périmètre fixe le prix, jamais l'inverse.",
    fitTitle: "C'est pour vous si",
    fit: [
      "Vous lancez, repositionnez ou accélérez une activité",
      "Vous jonglez entre plusieurs prestataires",
      "Vous voulez un plan avant de dépenser",
    ],
    unfitTitle: "Moins adapté si",
    unfit: [
      "Vous cherchez uniquement le prix le plus bas",
      "Vous voulez une seule exécution, sans stratégie",
    ],
    ticketKicker: "Diagnostic · 30 min",
    ticketTitle: "Ce que vous obtenez",
    priceNote: "offert, sans engagement",
    deliverables: [
      {
        title: "Une lecture de votre situation",
        text: "Marque, site, acquisition, contenu : ce qui fonctionne et ce qui bloque.",
      },
      {
        title: "Vos priorités, dans l'ordre",
        text: "Ce qu'il faut traiter d'abord, et ce qui peut attendre.",
      },
      {
        title: "Une feuille de route",
        text: "Les étapes, les expertises nécessaires et un calendrier réaliste.",
      },
      {
        title: "Un devis clair, si vous le voulez",
        text: "Envoyé après l'appel. Rien à signer pendant l'échange.",
      },
    ],
    notes: ["Visio ou téléphone", "FR · EN", "Réponse sous 8 h"],
  },
  expertise: {
    kicker: "Une équipe, quatre expertises",
    title: "Tout ce dont votre business a besoin, sous un même toit.",
    items: [
      {
        title: "Stratégie & Identité",
        text: "Qui vous êtes, où vous allez, comment vous devez être perçu.",
        tags: ["Positionnement", "Naming", "Identité visuelle", "Direction artistique"],
      },
      {
        title: "Web & Applications",
        text: "Des outils digitaux construits pour un objectif business.",
        tags: ["Sites", "E-commerce", "Apps web & mobile", "UX/UI"],
      },
      {
        title: "SEO, GEO & Acquisition",
        text: "Être trouvé sur Google et dans les IA, puis convertir.",
        tags: ["SEO", "GEO / IA", "Google Ads", "Meta Ads"],
      },
      {
        title: "Création de contenu",
        text: "Des images et vidéos qui donnent envie de vous choisir.",
        tags: ["Photo", "Vidéo", "Reels", "Motion"],
      },
    ],
    note: "Besoin d'une seule expertise ? C'est possible. On garde la vision d'ensemble pour que chaque action prépare la suivante.",
  },
  process: {
    kicker: "Après votre demande",
    title: "De l'idée à l'exécution, en quatre étapes.",
    steps: [
      {
        when: "Cette semaine",
        title: "On comprend",
        text: "Le diagnostic de 30 minutes : votre business, vos objectifs, vos blocages.",
      },
      {
        when: "Après l'appel",
        title: "On structure",
        text: "Priorités, expertises, calendrier et devis clair. Vous décidez.",
      },
      {
        when: "Le projet",
        title: "On construit",
        text: "Design, développement, contenus, campagnes. On exécute et on lance.",
      },
      {
        when: "Ensuite",
        title: "On fait avancer",
        text: "Suivi mensuel, maintenance, SEO et campagnes : on mesure et on ajuste.",
      },
    ],
  },
  founder: {
    kicker: "Qui vous répond",
    title: "Un interlocuteur, du premier appel à la livraison.",
    quote:
      "Oualid Laati ouvre chaque mission par le diagnostic et reste votre contact jusqu'à la livraison. Stratégie, arbitrages, architecture : rien ne part sans passer par lui.",
    name: "Oualid Laati",
    role: "Fondateur · Chief Architect, EIDEN GROUP",
    team: "Et une équipe marque, marketing, tech et vidéo basée à Agadir.",
    alt: "Oualid Laati, fondateur d'EIDEN GROUP",
  },
  faq: {
    kicker: "Questions fréquentes",
    title: "Avant de réserver.",
    items: [
      {
        q: "Combien coûte un projet avec EIDEN ?",
        a: "Chaque projet est chiffré après le diagnostic : le périmètre, le calendrier et les livrables fixent le prix. Le budget est posé clairement dès le départ, et vous ne signez rien pendant l'appel.",
      },
      {
        q: "Peut-on travailler avec vous pour une seule expertise ?",
        a: "Oui. Vous pouvez commencer par un site, une identité ou une campagne. Nous gardons la vision d'ensemble pour que chaque action prépare la suivante.",
      },
      {
        q: "Combien de temps dure un projet ?",
        a: "Quelques semaines pour un site vitrine ou une identité, davantage pour une plateforme ou un e-commerce. Le calendrier exact figure dans chaque devis, puis il est tenu et suivi.",
      },
      {
        q: "Travaillez-vous dans mon secteur ?",
        a: "Nous avons accompagné l'hôtellerie, la restauration, l'éducation, la santé et le retail. La méthode reste la même : comprendre votre business avant de produire quoi que ce soit.",
      },
      {
        q: "Et si je ne suis pas à Agadir, ou pas au Maroc ?",
        a: "Aucun souci. Nous travaillons partout au Maroc et avec des clients à l'international, sur place ou à distance, en français ou en anglais.",
      },
      {
        q: "Vous occupez-vous du suivi après la livraison ?",
        a: "Oui : maintenance, suivi mensuel, SEO continu et gestion des campagnes Google et Meta.",
      },
    ],
  },
  final: {
    kicker: "Là où le chaos devient architecture",
    titleLead: "Par quoi commence",
    titleAccent: "votre projet ?",
    lead: "Choisissez un point de départ. 60 secondes pour répondre, 30 minutes pour voir clair.",
    notes: ["Offert", "Sans engagement", "Réponse sous 8 h"],
  },
  cta: "Réserver mon diagnostic",
  ctaDock: "Réserver mon diagnostic offert",
  q: {
    stepOf: (step, total) => `Étape ${step} sur ${total}`,
    sentLabel: "Demande envoyée",
    close: "Fermer et revenir à la page",
    back: "Retour",
    next: "Continuer",
    submit: "Réserver mon diagnostic",
    sending: "Envoi en cours…",
    retry: "Réessayer",
    briefTitle: "Votre brief prend forme",
    briefEmpty: "À compléter",
    briefLabels: {
      need: "Besoin",
      stage: "Situation",
      budget: "Budget",
      when: "Démarrage",
      slot: "Créneau",
    },
    s1: {
      title: "Sur quoi voulez-vous avancer ?",
      help: "Plusieurs choix possibles.",
      unsure: {
        value: "unsure",
        title: "Je ne sais pas encore",
        hint: "C'est justement à ça que sert le diagnostic",
      },
    },
    needs: [
      {
        value: "strategie",
        title: "Ma marque",
        hint: "Positionnement, naming, identité, direction artistique",
      },
      {
        value: "web",
        title: "Mon site ou mon application",
        hint: "Site, e-commerce, application web ou mobile",
      },
      {
        value: "acquisition",
        title: "Plus de clients",
        hint: "SEO, GEO, Google Ads, Meta Ads, conversion",
      },
      {
        value: "contenu",
        title: "Mon contenu",
        hint: "Photo, vidéo, reels, réseaux sociaux",
      },
    ],
    s2: {
      title: "Où en est votre activité ?",
      help: "Pour préparer l'appel avec le bon angle.",
    },
    stages: [
      {
        value: "launch",
        title: "Je lance une nouvelle activité",
        hint: "Tout est à construire",
      },
      {
        value: "rebuild",
        title: "Mon image ne suit plus",
        hint: "Marque ou site à repenser",
      },
      {
        value: "grow",
        title: "Je veux accélérer",
        hint: "Plus de visibilité, plus de demandes",
      },
      {
        value: "organize",
        title: "Je veux tout regrouper",
        hint: "Trop de prestataires, pas assez de cohérence",
      },
    ],
    s3: {
      title: "Calendrier et budget envisagés",
      help: "Une estimation suffit. Ça nous permet de vous proposer un plan réaliste dès l'appel.",
      budget: "Budget",
      when: "Démarrage souhaité",
    },
    // Qualification bands, never shown as prices. Amounts per currency live in
    // lib/currency.ts (budgetBounds); these titles are the MAD fallback.
    budgetWords: { under: "Moins de", over: "Plus de", currency: "Devise" },
    budgets: [
      { value: "lt30", title: "Moins de 30 000 MAD" },
      { value: "30-80", title: "30 000 – 80 000 MAD" },
      { value: "80-200", title: "80 000 – 200 000 MAD" },
      { value: "gt200", title: "Plus de 200 000 MAD" },
      { value: "unknown", title: "Je ne sais pas encore" },
    ],
    whens: [
      { value: "asap", title: "Dès que possible" },
      { value: "1-3m", title: "Dans 1 à 3 mois" },
      { value: "3m+", title: "Dans plus de 3 mois" },
      { value: "explore", title: "Je me renseigne" },
    ],
    s4: {
      title: "Dernière étape : quand et où vous joindre ?",
      help: "Choisissez votre créneau de 30 minutes. Nous le confirmons sous 8 h.",
      slotTitle: "Votre créneau",
      slotNote: "Heure du Maroc (GMT+1) · 30 minutes, en visio ou par téléphone",
      dateLabel: "Date",
      timeLabel: "Heure",
      morning: "Matin",
      afternoon: "Après-midi",
      contactTitle: "Vos coordonnées",
      name: "Nom complet",
      namePlaceholder: "Prénom Nom",
      email: "Email professionnel",
      emailPlaceholder: "vous@entreprise.com",
      phone: "Téléphone / WhatsApp",
      phoneHint: "Pour un premier contact plus rapide.",
      company: "Entreprise",
      companyPlaceholder: "Nom ou site web",
      message: "Un détail à partager ?",
      messagePlaceholder: "Votre projet en une ou deux phrases",
      optional: "optionnel",
      reassure: ["Offert et sans engagement", "Aucune donnée partagée", "Réponse sous 8 h"],
    },
    errors: {
      name: "Indiquez votre nom pour que l'on sache à qui répondre.",
      email: "Adresse incomplète. Exemple : vous@entreprise.com",
      phone: "Numéro invalide. Exemple : +212 6 12 34 56 78",
      date: "Choisissez une date pour l'appel.",
      time: "Choisissez une heure pour l'appel.",
      send: "L'envoi n'a pas abouti (connexion ou serveur). Vos réponses sont conservées : réessayez, ou",
      sendLink: "envoyez-les sur WhatsApp",
    },
    done: {
      title: (first) => `C'est noté, ${first}. On vous recontacte sous 8 h.`,
      text: "Votre demande est bien arrivée. Nous préparons l'appel à partir de vos réponses.",
      slot: (slot) => `Créneau demandé : ${slot}. Nous vous le confirmons sous 8 h.`,
      whatsapp: "Une question en attendant ? WhatsApp",
      steps: [
        { title: "Sous 8 h", text: "nous vous contactons pour fixer le créneau." },
        {
          title: "Le diagnostic",
          text: "30 minutes en visio ou par téléphone, avec votre situation déjà en tête.",
        },
        {
          title: "Après l'appel",
          text: "votre feuille de route et, si vous le souhaitez, un devis clair.",
        },
      ],
      home: "Revenir à la page",
    },
    labels: {
      need: {
        strategie: "Marque",
        web: "Site / application",
        acquisition: "Acquisition",
        contenu: "Contenu",
        unsure: "À définir ensemble",
      },
      stage: {
        launch: "Lancement",
        rebuild: "Refonte",
        grow: "Accélération",
        organize: "Regrouper les prestataires",
      },
      when: {
        asap: "Dès que possible",
        "1-3m": "Dans 1 à 3 mois",
        "3m+": "Dans plus de 3 mois",
        explore: "Je me renseigne",
      },
    },
    summaryTitle: "Demande de diagnostic EIDEN",
    question: "Question",
    enterHint: "Entrée ↵",
    rail: {
      lines: [
        "Chaque projet commence par une question simple : par où entrer.",
        "Lancer, refondre, accélérer : l'angle change tout le plan.",
        "Un ordre de grandeur suffit. On ajuste le plan, pas vos ambitions.",
        "C'est Oualid qui vous rappelle, avec vos réponses déjà en tête.",
      ],
      done: "Votre brief est entre de bonnes mains.",
    },
  },
};

const en: DiagnosticCopy = {
  badge: { tag: "Free", text: "30-minute diagnostic · no commitment" },
  response: "Reply within 8 h",
  hero: {
    titleLead: "You don't need one more provider. You need",
    titleAccent: "everything to work together.",
    leadStrong:
      "Strategy, brand, website, acquisition and content, run by a single team.",
    lead: "In 30 minutes we pinpoint what is holding your business back and where to start. You leave with a clear plan, whether we work together or not.",
    proof: [
      { value: "26+", label: "businesses supported" },
      { value: "22+", label: "projects delivered" },
    ],
  },
  start: {
    step: "Step 1 of 4",
    time: "≈ 60 seconds",
    title: "Where does your project start?",
    help: "Pick a starting point. You can add others next.",
    privacy: "Your answers are only used to prepare the call.",
    note: "Tell me where to start. I read every answer before I call you.",
    signName: "Oualid Laati",
    signRole: "Founder · answers you personally",
    team: "With the whole team",
  },
  doors: [
    {
      value: "strategie",
      title: "My brand",
      hint: "Positioning, identity, image",
      short: "Identity, positioning",
    },
    {
      value: "web",
      title: "My website or app",
      hint: "Website, e-commerce, custom tool",
      short: "Website, app, e-commerce",
    },
    {
      value: "acquisition",
      title: "More customers",
      hint: "SEO, GEO, Google & Meta Ads",
      short: "SEO, GEO, Ads",
    },
    {
      value: "contenu",
      title: "My content",
      hint: "Photo, video, social media",
      short: "Photo, video, social",
    },
  ],
  trust: "They trust us",
  problem: {
    kicker: "Why it stalls",
    title: "The problem is rarely just one problem.",
    lead: "One agency for the website, another for social, a freelancer for the logo. Each does their part well, and yet nothing moves in the same direction.",
    providers: [
      { name: "Web agency", says: "Still waiting on your copy." },
      { name: "Logo freelancer", says: "Source files? That's extra." },
      { name: "Community manager", says: "What's the brand guide again?" },
      { name: "Media buyer", says: "Ad budget's run out." },
      { name: "SEO consultant", says: "You'd need a new website." },
      { name: "Photographer", says: "Free in three weeks." },
      { name: "Printer", says: "Proof awaiting sign-off." },
    ],
    you: "You",
    before: "7 contacts, 7 versions of your project.",
    after: "1 contact, 1 plan.",
    outcome: "Your business moves",
    convergedLabel: "One single architecture",
    todayTag: "Today",
    todayTitle: "Separate pieces",
    eidenTag: "With EIDEN",
    eidenTitle: "One single architecture",
    rows: [
      {
        label: "Contacts",
        today: "Several providers you coordinate yourself",
        eiden: "Just one, from diagnostic to delivery",
      },
      {
        label: "Brief",
        today: "Your business re-explained for every new need",
        eiden: "Explained once, shared by the whole team",
      },
      {
        label: "Strategy",
        today: "Everyone has their own, no shared vision",
        eiden: "One plan that guides every action",
      },
      {
        label: "Website & marketing",
        today: "Visits and campaigns that never turn into customers",
        eiden: "Designed together to turn attention into enquiries",
      },
      {
        label: "Your time",
        today: "Spent acting as site foreman",
        eiden: "Given back to your business",
      },
    ],
  },
  results: {
    kicker: "Results",
    title: "What happens when everything works together.",
    read: "Read the case study",
    cases: [
      {
        slug: "lunja-village",
        sector: "Hospitality · Taghazout",
        title: "Lunja Village: a brand guests recognise and book directly.",
        text: "The brand spoke like a resort while its guests were surfers, nomads and creative groups. We repositioned the place for the people who actually come, then aligned image, content and campaigns.",
        tags: ["Strategy", "Identity", "Digital", "Acquisition"],
        image: "/work/lunja-village/1.jpg",
        alt: "Aerial view of Lunja Village at sunset",
        stat: { value: "+38%", label: "direct bookings in 6 months" },
      },
      {
        slug: "bopassage",
        sector: "Cafés & restaurants",
        title: "Bô Passage: communication built to attract and convert.",
        text: "The experience was already there. We rethought strategy, image and content to turn visibility into visits and bookings.",
        tags: ["Marcom", "Branding", "Digital", "Acquisition"],
        image: "/work/bopassage/image web site eiden bo.png",
        alt: "Bô Passage website and materials designed by EIDEN",
      },
      {
        slug: "dmc-morocco",
        sector: "Hospitality",
        title: "DMC Hospitality Morocco: a face for thirty years of expertise.",
        text: "Naming, identity, website and content: everything needed to make a respected expertise visible.",
        tags: ["Naming", "Branding", "Web", "Content"],
        image: "/work/dmc-morocco/dmc site image.png",
        alt: "DMC Hospitality Morocco website and identity",
      },
    ],
  },
  offer: {
    kicker: "Your first step",
    title: "The EIDEN Diagnostic.",
    promise:
      "30 minutes to see clearly. You leave with a precise direction, whether we work together or not.",
    lead: "No sales pitch. We look at your real situation and tell you what we would do in your place. The quote comes after, only if you want it: the scope sets the price, never the other way round.",
    fitTitle: "It's for you if",
    fit: [
      "You are launching, repositioning or scaling a business",
      "You juggle several providers",
      "You want a plan before you spend",
    ],
    unfitTitle: "Less suited if",
    unfit: [
      "You are only looking for the lowest price",
      "You want a one-off execution with no strategy",
    ],
    ticketKicker: "Diagnostic · 30 min",
    ticketTitle: "What you get",
    priceNote: "free, no commitment",
    deliverables: [
      {
        title: "A read of your situation",
        text: "Brand, website, acquisition, content: what works and what's stuck.",
      },
      {
        title: "Your priorities, in order",
        text: "What to tackle first, and what can wait.",
      },
      {
        title: "A roadmap",
        text: "The steps, the expertise required and a realistic timeline.",
      },
      {
        title: "A clear quote, if you want one",
        text: "Sent after the call. Nothing to sign during it.",
      },
    ],
    notes: ["Video or phone", "FR · EN", "Reply within 8 h"],
  },
  expertise: {
    kicker: "One team, four areas of expertise",
    title: "Everything your business needs, under one roof.",
    items: [
      {
        title: "Strategy & Identity",
        text: "Who you are, where you're going, how you should be seen.",
        tags: ["Positioning", "Naming", "Visual identity", "Art direction"],
      },
      {
        title: "Web & Apps",
        text: "Digital tools built for a business goal.",
        tags: ["Websites", "E-commerce", "Web & mobile apps", "UX/UI"],
      },
      {
        title: "SEO, GEO & Acquisition",
        text: "Get found on Google and in AI answers, then convert.",
        tags: ["SEO", "GEO / AI", "Google Ads", "Meta Ads"],
      },
      {
        title: "Content creation",
        text: "Images and videos that make people want to choose you.",
        tags: ["Photo", "Video", "Reels", "Motion"],
      },
    ],
    note: "Need just one area of expertise? That works. We keep the big picture so every action sets up the next.",
  },
  process: {
    kicker: "After your request",
    title: "From idea to execution, in four steps.",
    steps: [
      {
        when: "This week",
        title: "We understand",
        text: "The 30-minute diagnostic: your business, your goals, what's blocking you.",
      },
      {
        when: "After the call",
        title: "We structure",
        text: "Priorities, expertise, timeline and a clear quote. You decide.",
      },
      {
        when: "The project",
        title: "We build",
        text: "Design, development, content, campaigns. We execute and launch.",
      },
      {
        when: "Then",
        title: "We keep it moving",
        text: "Monthly follow-up, maintenance, SEO and campaigns: we measure and adjust.",
      },
    ],
  },
  founder: {
    kicker: "Who answers you",
    title: "One point of contact, from the first call to delivery.",
    quote:
      "Oualid Laati opens every engagement with the diagnostic and stays your contact until delivery. Strategy, trade-offs, architecture: nothing ships without going through him.",
    name: "Oualid Laati",
    role: "Founder · Chief Architect, EIDEN GROUP",
    team: "Backed by a brand, marketing, tech and video team based in Agadir.",
    alt: "Oualid Laati, founder of EIDEN GROUP",
  },
  faq: {
    kicker: "Frequently asked",
    title: "Before you book.",
    items: [
      {
        q: "How much does a project with EIDEN cost?",
        a: "Every project is priced after the diagnostic: the scope, timeline and deliverables set the price. The budget is laid out clearly from the start, and you sign nothing during the call.",
      },
      {
        q: "Can we work with you on a single area?",
        a: "Yes. You can start with a website, an identity or a campaign. We keep the big picture so every action sets up the next.",
      },
      {
        q: "How long does a project take?",
        a: "A few weeks for a showcase website or an identity, longer for a platform or e-commerce. The exact timeline is in every quote, then kept and tracked.",
      },
      {
        q: "Do you work in my industry?",
        a: "We have supported hospitality, restaurants, education, healthcare and retail. The method stays the same: understand your business before producing anything.",
      },
      {
        q: "What if I'm not in Agadir, or not in Morocco?",
        a: "No problem. We work across Morocco and with international clients, on site or remotely, in French or English.",
      },
      {
        q: "Do you handle follow-up after delivery?",
        a: "Yes: maintenance, monthly follow-up, ongoing SEO and management of Google and Meta campaigns.",
      },
    ],
  },
  final: {
    kicker: "Where chaos becomes architecture",
    titleLead: "Where does",
    titleAccent: "your project start?",
    lead: "Pick a starting point. 60 seconds to answer, 30 minutes to see clearly.",
    notes: ["Free", "No commitment", "Reply within 8 h"],
  },
  cta: "Book my diagnostic",
  ctaDock: "Book my free diagnostic",
  q: {
    stepOf: (step, total) => `Step ${step} of ${total}`,
    sentLabel: "Request sent",
    close: "Close and return to the page",
    back: "Back",
    next: "Continue",
    submit: "Book my diagnostic",
    sending: "Sending…",
    retry: "Try again",
    briefTitle: "Your brief is taking shape",
    briefEmpty: "To complete",
    briefLabels: {
      need: "Need",
      stage: "Situation",
      budget: "Budget",
      when: "Start",
      slot: "Slot",
    },
    s1: {
      title: "What do you want to move forward on?",
      help: "Several choices possible.",
      unsure: {
        value: "unsure",
        title: "I don't know yet",
        hint: "That's exactly what the diagnostic is for",
      },
    },
    needs: [
      {
        value: "strategie",
        title: "My brand",
        hint: "Positioning, naming, identity, art direction",
      },
      {
        value: "web",
        title: "My website or app",
        hint: "Website, e-commerce, web or mobile app",
      },
      {
        value: "acquisition",
        title: "More customers",
        hint: "SEO, GEO, Google Ads, Meta Ads, conversion",
      },
      {
        value: "contenu",
        title: "My content",
        hint: "Photo, video, reels, social media",
      },
    ],
    s2: {
      title: "Where is your business at?",
      help: "So we prepare the call from the right angle.",
    },
    stages: [
      {
        value: "launch",
        title: "I'm launching a new business",
        hint: "Everything is still to build",
      },
      {
        value: "rebuild",
        title: "My image no longer keeps up",
        hint: "Brand or website to rethink",
      },
      {
        value: "grow",
        title: "I want to accelerate",
        hint: "More visibility, more enquiries",
      },
      {
        value: "organize",
        title: "I want everything in one place",
        hint: "Too many providers, not enough coherence",
      },
    ],
    s3: {
      title: "Timeline and budget in mind",
      help: "An estimate is enough. It lets us suggest a realistic plan on the call.",
      budget: "Budget",
      when: "Preferred start",
    },
    budgetWords: { under: "Under", over: "Over", currency: "Currency" },
    budgets: [
      { value: "lt30", title: "Under 30,000 MAD" },
      { value: "30-80", title: "30,000 – 80,000 MAD" },
      { value: "80-200", title: "80,000 – 200,000 MAD" },
      { value: "gt200", title: "Over 200,000 MAD" },
      { value: "unknown", title: "I don't know yet" },
    ],
    whens: [
      { value: "asap", title: "As soon as possible" },
      { value: "1-3m", title: "In 1 to 3 months" },
      { value: "3m+", title: "In more than 3 months" },
      { value: "explore", title: "Just exploring" },
    ],
    s4: {
      title: "Last step: when and how do we reach you?",
      help: "Pick your 30-minute slot. We confirm it within 8 h.",
      slotTitle: "Your slot",
      slotNote: "Morocco time (GMT+1) · 30 minutes, by video or phone",
      dateLabel: "Date",
      timeLabel: "Time",
      morning: "Morning",
      afternoon: "Afternoon",
      contactTitle: "Your details",
      name: "Full name",
      namePlaceholder: "First Last",
      email: "Work email",
      emailPlaceholder: "you@company.com",
      phone: "Phone / WhatsApp",
      phoneHint: "For a faster first contact.",
      company: "Company",
      companyPlaceholder: "Name or website",
      message: "Anything to share?",
      messagePlaceholder: "Your project in one or two sentences",
      optional: "optional",
      reassure: ["Free, no commitment", "No data shared", "Reply within 8 h"],
    },
    errors: {
      name: "Add your name so we know who to reply to.",
      email: "Incomplete address. Example: you@company.com",
      phone: "Invalid number. Example: +212 6 12 34 56 78",
      date: "Pick a date for the call.",
      time: "Pick a time for the call.",
      send: "Sending failed (connection or server). Your answers are saved: try again, or",
      sendLink: "send them on WhatsApp",
    },
    done: {
      title: (first) => `Got it, ${first}. We'll be in touch within 8 h.`,
      text: "Your request has arrived. We are preparing the call from your answers.",
      slot: (slot) => `Requested slot: ${slot}. We confirm it within 8 h.`,
      whatsapp: "A question meanwhile? WhatsApp",
      steps: [
        { title: "Within 8 h", text: "we contact you to set the time slot." },
        {
          title: "The diagnostic",
          text: "30 minutes by video or phone, with your situation already in mind.",
        },
        {
          title: "After the call",
          text: "your roadmap and, if you want one, a clear quote.",
        },
      ],
      home: "Back to the page",
    },
    labels: {
      need: {
        strategie: "Brand",
        web: "Website / app",
        acquisition: "Acquisition",
        contenu: "Content",
        unsure: "To define together",
      },
      stage: {
        launch: "Launch",
        rebuild: "Rebuild",
        grow: "Acceleration",
        organize: "Consolidate providers",
      },
      when: {
        asap: "As soon as possible",
        "1-3m": "In 1 to 3 months",
        "3m+": "In more than 3 months",
        explore: "Just exploring",
      },
    },
    summaryTitle: "EIDEN diagnostic request",
    question: "Question",
    enterHint: "Enter ↵",
    rail: {
      lines: [
        "Every project starts with a simple question: where to come in.",
        "Launch, rebuild, accelerate: the angle changes the whole plan.",
        "A ballpark is enough. We adjust the plan, not your ambitions.",
        "Oualid calls you back himself, with your answers already in mind.",
      ],
      done: "Your brief is in good hands.",
    },
  },
};

export const diagnosticCopy: Record<Locale, DiagnosticCopy> = { fr, en };
