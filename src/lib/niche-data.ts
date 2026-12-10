export type LevelKey = "d" | "p" | "e";

export const LVK: readonly LevelKey[] = ["d", "p", "e"];

export interface LevelInfo {
  label: string;
  short: string;
  rank: number;
  hint: string;
  who: string;
  pts: string[];
}

export const LV: Record<LevelKey, LevelInfo> = {
  d: {
    label: "Découverte",
    short: "Déc.",
    rank: 1,
    hint: "Les bases, sans jargon",
    who: "Vous débutez dans un domaine ou changez de métier.",
    pts: [
      "Zéro jargon, chaque terme expliqué",
      "Le « pourquoi ça compte » en quelques phrases",
      "L’essentiel à retenir",
    ],
  },
  p: {
    label: "Pratique",
    short: "Prat.",
    rank: 2,
    hint: "Ce que ça change pour vous",
    who: "Vous pratiquez au quotidien et voulez agir vite.",
    pts: [
      "Impacts concrets sur votre travail",
      "Actions à lancer cette semaine",
      "Méthodes et outils à l’appui",
    ],
  },
  e: {
    label: "Expert",
    short: "Exp.",
    rank: 3,
    hint: "Analyse, KPI et enjeux stratégiques",
    who: "Vous pilotez une stratégie et arbitrez des budgets.",
    pts: [
      "Indicateurs et signaux faibles",
      "Analyse des enjeux et des arbitrages",
      "Questions à trancher en comité",
    ],
  },
};

export interface DomainInfo {
  slug: string;
  name: string;
  color: string;
  soft: string;
  desc: string;
}

export const DOMAINS: DomainInfo[] = [
  {
    slug: "ia-generative",
    name: "IA générative",
    color: "#7c5cff",
    soft: "#f0ecff",
    desc: "Outils, agents, usages métier",
  },
  {
    slug: "seo-geo",
    name: "SEO & GEO",
    color: "#16a34a",
    soft: "#eafaf0",
    desc: "Moteurs de recherche et assistants IA",
  },
  {
    slug: "social-ads",
    name: "Social Ads",
    color: "#ea580c",
    soft: "#fff1e8",
    desc: "Meta, TikTok, LinkedIn Ads",
  },
  {
    slug: "analytics-data",
    name: "Analytics & Data",
    color: "#0284c7",
    soft: "#e8f5fc",
    desc: "Mesure, consentement, attribution",
  },
  {
    slug: "e-commerce",
    name: "E-commerce",
    color: "#db2777",
    soft: "#fdedf5",
    desc: "Marketplaces, retail media",
  },
  {
    slug: "ux-cro",
    name: "UX & CRO",
    color: "#ca8a04",
    soft: "#fdf6e3",
    desc: "Parcours, conversion, tests A/B",
  },
  {
    slug: "social-media",
    name: "Social Media",
    color: "#0d9488",
    soft: "#e6f7f5",
    desc: "Contenus, créateurs, plateformes",
  },
  {
    slug: "crm-email",
    name: "CRM & Email",
    color: "#4f46e5",
    soft: "#eeeefd",
    desc: "Automation, délivrabilité, fidélité",
  },
];

export function normText(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function slugifyDomain(name: string): string {
  return normText(name)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const FALLBACK_PALETTES = [
  { color: "#7c5cff", soft: "#f0ecff" },
  { color: "#16a34a", soft: "#eafaf0" },
  { color: "#ea580c", soft: "#fff1e8" },
  { color: "#0284c7", soft: "#e8f5fc" },
  { color: "#db2777", soft: "#fdedf5" },
  { color: "#ca8a04", soft: "#fdf6e3" },
  { color: "#0d9488", soft: "#e6f7f5" },
  { color: "#4f46e5", soft: "#eeeefd" },
];

export function getDomainStyle(name: string): DomainInfo {
  const normalized = normText(name || "Veille");
  const exact = DOMAINS.find((d) => normText(d.name) === normalized);
  if (exact) return exact;

  if (normalized.includes("seo") || normalized.includes("geo")) return DOMAINS[1];
  if (normalized.includes("social ads") || normalized.includes("ads")) return DOMAINS[2];
  if (normalized.includes("analytics") || normalized.includes("data")) return DOMAINS[3];
  if (normalized.includes("commerce") || normalized.includes("retail")) return DOMAINS[4];
  if (normalized.includes("ux") || normalized.includes("cro") || normalized.includes("design")) return DOMAINS[5];
  if (normalized.includes("social")) return DOMAINS[6];
  if (normalized.includes("crm") || normalized.includes("email")) return DOMAINS[7];
  if (normalized.includes("ia") || normalized.includes("intelligence")) return DOMAINS[0];

  if (normalized.includes("crypto") || normalized.includes("web3")) {
    return {
      slug: slugifyDomain(name),
      name,
      color: "#ea580c",
      soft: "#fff1e8",
      desc: "Actifs numériques et écosystème Web3",
    };
  }
  if (normalized.includes("finance")) {
    return {
      slug: slugifyDomain(name),
      name,
      color: "#16a34a",
      soft: "#eafaf0",
      desc: "Marchés, fintech et stratégie financière",
    };
  }
  if (normalized.includes("droit") || normalized.includes("juridique")) {
    return {
      slug: slugifyDomain(name),
      name,
      color: "#4f46e5",
      soft: "#eeeefd",
      desc: "Réglementation, conformité et jurisprudence",
    };
  }
  if (normalized.includes("marketing")) {
    return {
      slug: slugifyDomain(name),
      name,
      color: "#db2777",
      soft: "#fdedf5",
      desc: "Acquisition, marque et performance",
    };
  }
  if (normalized.includes("tech") || normalized.includes("dev") || normalized.includes("fullstack")) {
    return {
      slug: slugifyDomain(name),
      name,
      color: "#0284c7",
      soft: "#e8f5fc",
      desc: "Ingénierie, outils et architecture",
    };
  }

  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    hash = (hash * 31 + normalized.charCodeAt(i)) % 997;
  }
  const palette = FALLBACK_PALETTES[hash % FALLBACK_PALETTES.length];
  return {
    slug: slugifyDomain(name) || "veille",
    name: name || "Veille",
    color: palette.color,
    soft: palette.soft,
    desc: "Veille thématique personnalisée",
  };
}

export function getDomainBySlug(slug: string): DomainInfo | undefined {
  return DOMAINS.find((d) => d.slug === slug);
}

export interface ArticleLevelContent {
  chapo: string;
  paras: string[];
  box: string[];
}

export interface NewsItem {
  id: string;
  slug: string;
  domain: string;
  title: string;
  summary: string;
  d: ArticleLevelContent;
  p: ArticleLevelContent;
  e: ArticleLevelContent;
}

export const NEWS: NewsItem[] = [
  {
    id: "n2",
    slug: "assistants-ia-recherche-en-ligne",
    domain: "SEO & GEO",
    title: "Les assistants IA bousculent la recherche en ligne",
    summary:
      "Être cité par les IA devient aussi important qu’être bien classé. Ce que ça change pour votre visibilité.",
    d: {
      chapo:
        "Les assistants IA changent la façon dont on cherche une information. On vous explique simplement ce qui se passe et pourquoi les marques s’y intéressent.",
      paras: [
        "Jusqu’ici, pour trouver une information, on tapait une question dans un moteur de recherche, puis on cliquait sur un site. Aujourd’hui, de plus en plus de personnes posent directement leur question à un assistant IA, qui répond en quelques lignes.",
        "Pour les sites, cela change tout : si l’assistant donne la réponse, l’internaute n’a plus forcément besoin de cliquer. Les marques veulent donc être citées dans ces réponses. C’est ce qu’on appelle le GEO, pour Generative Engine Optimization.",
      ],
      box: [
        "Les assistants IA répondent sans forcément envoyer vers les sites",
        "Être cité devient aussi important qu’être bien classé",
        "Clarté et fiabilité restent les meilleurs atouts",
      ],
    },
    p: {
      chapo:
        "Les assistants IA captent une partie des recherches. Voici ce que ça change pour votre trafic et les actions à lancer dès maintenant.",
      paras: [
        "Les assistants IA synthétisent des réponses à partir de pages qu’ils jugent claires et fiables. Une partie des requêtes informationnelles ne génère donc plus de clic, tandis que le trafic qui arrive via ces assistants est souvent plus qualifié.",
        "Pour être repris, formulez des réponses courtes en début de section, structurez vos pages avec des intertitres explicites, ajoutez des données structurées et citez vos sources. Côté mesure, isolez le trafic venant des assistants IA dans votre outil analytics.",
      ],
      box: [
        "Ajouter une réponse courte en tête de vos 10 pages stratégiques",
        "Vérifier vos données structurées",
        "Créer un segment « trafic assistants IA » dans votre outil analytics",
      ],
    },
    e: {
      chapo:
        "Du classement à la citation : les moteurs de réponse redéfinissent la valeur de la visibilité organique. Analyse des indicateurs et des arbitrages.",
      paras: [
        "Le modèle des dix liens bleus laisse place à une réponse synthétique. La position perd en pertinence au profit de la part de citation : sur un panel de requêtes représentatif, à quelle fréquence votre marque est-elle mentionnée ou sourcée ?",
        "Le pilotage combine visibilité, acquisition et valeur : part de citation, trafic référent IA, puis conversion comparée aux autres canaux. L’arbitrage structurant porte sur l’accès des robots des modèles de langage à vos contenus, entre citation et protection de la valeur éditoriale.",
      ],
      box: [
        "Quels contenus ouvrir ou restreindre au crawl des modèles de langage ?",
        "Quel panel de requêtes pour suivre la part de citation ?",
        "Comment réallouer l’effort entre SEO classique et GEO ?",
      ],
    },
  },
  {
    id: "n1",
    slug: "agents-ia-production-contenus",
    domain: "IA générative",
    title: "Agents IA : jusqu’où automatiser la production de contenus ?",
    summary:
      "Les agents savent enchaîner plusieurs tâches seuls. Comment les tester sans risque pour votre marque.",
    d: {
      chapo:
        "Des agents IA savent désormais enchaîner plusieurs tâches seuls. On vous explique ce que ça veut dire pour le marketing.",
      paras: [
        "Un assistant IA classique répond à une question. Un agent, lui, peut enchaîner plusieurs étapes : chercher une information, rédiger un texte, puis le mettre en forme.",
        "En marketing, cela permet d’automatiser des tâches répétitives, comme décliner un même message en plusieurs formats. Mais un humain doit toujours relire avant publication.",
      ],
      box: [
        "Un agent IA enchaîne plusieurs tâches tout seul",
        "Utile pour les tâches répétitives",
        "La relecture humaine reste indispensable",
      ],
    },
    p: {
      chapo:
        "Les agents IA peuvent prendre en charge une partie de votre production de contenus. Voici comment les tester sans risque.",
      paras: [
        "Commencez par des tâches bien cadrées et peu risquées : déclinaison d’un article en posts sociaux, résumés de webinars, premières versions de fiches produits.",
        "Fixez des règles claires : ton de marque, sources autorisées, validation obligatoire avant publication. Mesurez le temps gagné et le taux de correction pour décider d’aller plus loin.",
      ],
      box: [
        "Choisir une tâche répétitive et peu risquée pour un premier test",
        "Rédiger une charte : ton, sources, validation",
        "Suivre le temps gagné et le taux de correction",
      ],
    },
    e: {
      chapo:
        "Au-delà de la productivité, les agents IA posent des questions de gouvernance, de qualité et de coût total.",
      paras: [
        "La valeur se joue moins sur la génération que sur l’orchestration : accès aux données de marque, contrôle qualité automatisé, traçabilité des sources. Sans ce socle, le gain de volume se paie en risque réputationnel.",
        "Le coût total inclut l’intégration, la supervision humaine et la maintenance des consignes. Un pilote par cas d’usage, avec des indicateurs de qualité et de conversion, permet d’arbitrer entre développement interne et outils du marché.",
      ],
      box: [
        "Quels cas d’usage industrialiser, lesquels garder manuels ?",
        "Qui porte la responsabilité de la validation finale ?",
        "Quel indicateur de qualité pour piloter les agents ?",
      ],
    },
  },
  {
    id: "n3",
    slug: "campagnes-automatisees-social-ads",
    domain: "Social Ads",
    title: "Campagnes automatisées : ce que l’algorithme décide à votre place",
    summary:
      "Le ciblage devient automatique, la créa devient le levier n°1. Comment garder la main.",
    d: {
      chapo:
        "Sur les réseaux sociaux, les plateformes publicitaires automatisent de plus en plus vos campagnes. Voici ce qui se passe en coulisses.",
      paras: [
        "Avant, l’annonceur choisissait précisément qui voyait sa publicité. Aujourd’hui, l’algorithme de la plateforme teste lui-même les audiences, les emplacements et parfois les visuels.",
        "Votre rôle change : vous fournissez de bons contenus et un objectif clair, et l’algorithme cherche les personnes les plus susceptibles d’y répondre.",
      ],
      box: [
        "L’algorithme choisit de plus en plus l’audience",
        "La qualité des visuels devient le levier principal",
        "Un objectif clair aide la machine à apprendre",
      ],
    },
    p: {
      chapo:
        "Les campagnes automatisées réduisent les réglages manuels. Voici comment garder la main sur la performance.",
      paras: [
        "Misez sur la variété créative : plusieurs formats, accroches et visuels permettent à l’algorithme de trouver les combinaisons gagnantes. Renouvelez-les régulièrement pour éviter la lassitude.",
        "Soignez les données de conversion envoyées à la plateforme : un suivi fiable des actions clés améliore directement l’apprentissage de l’algorithme.",
      ],
      box: [
        "Préparer plusieurs variantes créatives par campagne",
        "Vérifier le suivi des conversions côté plateforme",
        "Planifier un renouvellement régulier des visuels",
      ],
    },
    e: {
      chapo:
        "L’automatisation déplace la valeur du ciblage vers la donnée et la créa : un changement de modèle pour les équipes acquisition.",
      paras: [
        "Quand le ciblage devient une boîte noire, l’avantage se reconstruit sur deux actifs : la qualité du signal de conversion et la capacité de production créative. Les équipes doivent s’organiser en conséquence.",
        "La mesure doit être croisée : résultats déclarés par la plateforme, tests d’incrémentalité et modèles de mix marketing. Sans cela, l’automatisation risque de s’attribuer des conversions qui auraient eu lieu de toute façon.",
      ],
      box: [
        "Comment fiabiliser le signal de conversion envoyé aux régies ?",
        "Quelle capacité de production créative viser ?",
        "Quel protocole de test d’incrémentalité ?",
      ],
    },
  },
  {
    id: "n4",
    slug: "mesure-sans-cookies-tiers",
    domain: "Analytics & Data",
    title: "Mesurer sans cookies tiers : par où commencer",
    summary:
      "Consentement, collecte côté serveur, modélisation : les chantiers prioritaires de la mesure.",
    d: {
      chapo:
        "Les cookies tiers reculent. Résultat : il devient plus difficile de suivre le parcours des internautes. Le point, simplement.",
      paras: [
        "Les cookies sont de petits fichiers qui permettent de reconnaître un visiteur. Les cookies dits tiers, déposés par d’autres sites, sont de plus en plus bloqués par les navigateurs et encadrés par la réglementation.",
        "Les entreprises doivent donc mesurer autrement : en demandant le consentement, en s’appuyant sur leurs propres données et en utilisant des estimations statistiques.",
      ],
      box: [
        "Les cookies tiers sont de plus en plus limités",
        "Le consentement de l’internaute est central",
        "Les données propres à l’entreprise prennent de la valeur",
      ],
    },
    p: {
      chapo:
        "Mesurer sans cookies tiers demande de revoir sa configuration. Voici les chantiers à lancer en priorité.",
      paras: [
        "Vérifiez d’abord votre bannière de consentement et la façon dont vos outils réagissent au refus. Une configuration adaptée permet de conserver une partie de la mesure de façon anonymisée.",
        "Envisagez ensuite une collecte côté serveur, qui fiabilise l’envoi des données vers vos outils, et documentez votre plan de taggage pour savoir précisément ce qui est mesuré.",
      ],
      box: [
        "Auditer la bannière de consentement et le comportement des tags",
        "Étudier une collecte côté serveur",
        "Mettre à jour le plan de taggage",
      ],
    },
    e: {
      chapo:
        "La fin des identifiants tiers oblige à reconstruire la mesure autour du consentement, de la donnée first-party et de la modélisation.",
      paras: [
        "La mesure devient hybride : données observées sur les utilisateurs consentants, complétées par de la modélisation pour les autres. Le taux de consentement devient un indicateur à part entière.",
        "Côté attribution, les modèles au parcours perdent en fiabilité. Les approches agrégées, comme le mix marketing et les tests d’incrémentalité, regagnent du terrain pour arbitrer les budgets.",
      ],
      box: [
        "Quel taux de consentement viser, et comment l’améliorer ?",
        "Quelle part de modélisation est acceptable pour le pilotage ?",
        "Faut-il investir dans un modèle de mix marketing ?",
      ],
    },
  },
  {
    id: "n5",
    slug: "retail-media-distributeurs-regies",
    domain: "E-commerce",
    title: "Retail media : pourquoi les distributeurs deviennent des régies",
    summary:
      "Les sites marchands vendent leur audience aux marques. Un nouveau poste de budget, et un nouveau rapport de force.",
    d: {
      chapo:
        "Les grands sites marchands vendent désormais aussi de la publicité. C’est ce qu’on appelle le retail media.",
      paras: [
        "Quand vous voyez un produit sponsorisé en tête des résultats d’un site marchand, c’est du retail media : une marque a payé pour être mise en avant.",
        "Les distributeurs connaissent bien les habitudes d’achat de leurs clients. Ils peuvent donc proposer aux marques des publicités ciblées, au moment où l’on s’apprête à acheter.",
      ],
      box: [
        "Le retail media, c’est de la pub sur les sites marchands",
        "Il s’appuie sur les données d’achat des distributeurs",
        "La publicité apparaît au moment de l’achat",
      ],
    },
    p: {
      chapo:
        "Le retail media devient un poste de budget à part entière. Comment l’aborder côté marque ?",
      paras: [
        "Commencez par les distributeurs qui pèsent le plus dans vos ventes, et fixez un objectif par campagne : visibilité d’un lancement, défense de vos produits phares ou conquête de nouveaux clients.",
        "Demandez des indicateurs de vente réels, pas seulement des clics, et comparez les performances entre distributeurs pour répartir le budget.",
      ],
      box: [
        "Prioriser les distributeurs qui pèsent le plus dans vos ventes",
        "Fixer un objectif par campagne",
        "Exiger des indicateurs de vente, pas seulement des clics",
      ],
    },
    e: {
      chapo:
        "En monétisant leur audience et leurs données, les distributeurs se positionnent comme des régies : un nouveau rapport de force avec les marques.",
      paras: [
        "Le retail media offre aux distributeurs une marge complémentaire au commerce. Pour les marques, il combine visibilité et donnée transactionnelle, mais fragmente la mesure entre de nombreux écosystèmes fermés.",
        "Les enjeux portent sur la standardisation des indicateurs, l’accès aux données via des environnements sécurisés et l’arbitrage entre budgets médias et budgets commerciaux négociés avec les enseignes.",
      ],
      box: [
        "Budget médias ou budget commercial : qui pilote ?",
        "Comment comparer des régies aux indicateurs différents ?",
        "Quel accès aux données négocier ?",
      ],
    },
  },
  {
    id: "n6",
    slug: "micro-interactions-conversion",
    domain: "UX & CRO",
    title: "Micro-interactions : ces détails qui rassurent l’acheteur",
    summary:
      "Un bouton qui réagit, un message clair : de petits détails qui pèsent sur la conversion.",
    d: {
      chapo:
        "Les micro-interactions sont ces petites réactions d’un site à vos actions. Elles comptent plus qu’on ne le croit.",
      paras: [
        "Un bouton qui change d’aspect au clic, un message qui confirme l’ajout au panier, un champ qui signale une erreur : ce sont des micro-interactions.",
        "Elles rassurent l’utilisateur, qui comprend immédiatement ce qui se passe. Un site qui répond clairement inspire confiance, ce qui aide à passer à l’achat.",
      ],
      box: [
        "Ce sont les petites réactions d’un site à vos actions",
        "Elles rassurent et guident l’utilisateur",
        "Un site clair inspire confiance",
      ],
    },
    p: {
      chapo:
        "Bien pensées, les micro-interactions fluidifient le parcours d’achat. Où les placer en priorité ?",
      paras: [
        "Concentrez-vous sur les moments d’incertitude : ajout au panier, saisie de formulaire, paiement. Un retour visuel immédiat évite les doubles clics et les abandons.",
        "Gardez des animations courtes et discrètes, respectez la préférence de réduction des animations et testez chaque changement pour mesurer son effet réel.",
      ],
      box: [
        "Repérer les moments d’incertitude du parcours",
        "Ajouter un retour visuel immédiat sur les actions clés",
        "Tester chaque changement en A/B",
      ],
    },
    e: {
      chapo:
        "Les micro-interactions sont un levier de conversion mesurable, à condition de les intégrer à une démarche d’expérimentation.",
      paras: [
        "Leur effet passe par la réduction de la charge cognitive et de l’incertitude perçue. L’analyse des enregistrements de sessions et des erreurs de formulaire permet de cibler les points de friction à fort impact.",
        "Pour éviter les faux positifs, chaque modification doit être testée sur un volume suffisant et suivie sur des indicateurs secondaires : temps de complétion, taux d’erreur, accessibilité.",
      ],
      box: [
        "Quels points de friction prioriser selon les données ?",
        "Quelle taille d’échantillon pour conclure ?",
        "Comment intégrer l’accessibilité aux critères de succès ?",
      ],
    },
  },
  {
    id: "n7",
    slug: "reseaux-sociaux-moteurs-de-recherche",
    domain: "Social Media",
    title: "Les réseaux sociaux, nouveaux moteurs de recherche",
    summary:
      "On y cherche des idées, des avis, des adresses. Comment rendre vos contenus trouvables.",
    d: {
      chapo:
        "De plus en plus de personnes cherchent des idées et des avis directement sur les réseaux sociaux. Explications.",
      paras: [
        "Pour trouver un restaurant, une recette ou un avis sur un produit, beaucoup d’internautes, surtout les plus jeunes, tapent leur recherche directement dans une application de réseau social.",
        "Pour les marques, cela veut dire que leurs vidéos et publications doivent pouvoir être trouvées, comme un site web sur un moteur de recherche.",
      ],
      box: [
        "Les réseaux sociaux servent aussi à chercher",
        "Les vidéos doivent pouvoir être trouvées",
        "C’est un nouveau terrain pour les marques",
      ],
    },
    p: {
      chapo:
        "Rendre ses contenus trouvables sur les réseaux sociaux demande quelques réflexes simples.",
      paras: [
        "Identifiez les mots que votre audience utilise vraiment, puis intégrez-les à l’oral dans vos vidéos, dans les textes à l’écran, les légendes et les sous-titres.",
        "Organisez vos contenus en séries thématiques et répondez aux questions fréquentes de votre audience : ce sont souvent elles qui sont recherchées.",
      ],
      box: [
        "Lister les questions fréquentes de votre audience",
        "Intégrer les mots-clés à l’oral, à l’écran et en légende",
        "Créer des séries thématiques",
      ],
    },
    e: {
      chapo:
        "La recherche sociale fragmente la découverte : la visibilité se gagne désormais sur plusieurs moteurs aux logiques différentes.",
      paras: [
        "Chaque plateforme combine pertinence du texte, signaux d’engagement et préférences de l’utilisateur. Une stratégie de recherche doit donc couvrir les moteurs classiques, les assistants IA et les plateformes sociales.",
        "L’enjeu organisationnel est de rapprocher les équipes SEO et social autour d’une recherche de mots-clés commune, et de mesurer la part de découverte venant de chaque canal.",
      ],
      box: [
        "Quelle recherche de mots-clés commune au SEO et au social ?",
        "Comment mesurer la découverte par plateforme ?",
        "Quels formats produire pour quels moteurs ?",
      ],
    },
  },
  {
    id: "n8",
    slug: "delivrabilite-emails-spam",
    domain: "CRM & Email",
    title: "Délivrabilité : pourquoi vos emails finissent en spam",
    summary:
      "Authentification, réputation, engagement : les leviers pour arriver en boîte de réception.",
    d: {
      chapo:
        "Vos emails n’arrivent pas toujours dans la boîte de réception. On vous explique pourquoi.",
      paras: [
        "Les messageries trient les emails pour protéger leurs utilisateurs. Si elles doutent de l’expéditeur, le message part dans les spams.",
        "Elles regardent notamment si l’expéditeur est bien identifié, s’il a bonne réputation et si les destinataires ouvrent ou ignorent ses messages.",
      ],
      box: [
        "Les messageries trient les emails automatiquement",
        "Un expéditeur bien identifié inspire confiance",
        "L’engagement des destinataires compte",
      ],
    },
    p: {
      chapo:
        "Les grandes messageries ont renforcé leurs exigences envers les expéditeurs en volume. Voici les bases à vérifier.",
      paras: [
        "Assurez-vous que votre domaine d’envoi est correctement authentifié, proposez une désinscription simple et surveillez votre taux de plaintes.",
        "Nettoyez régulièrement vos listes : retirez les adresses inactives depuis longtemps et privilégiez des envois adaptés aux centres d’intérêt de chaque segment.",
      ],
      box: [
        "Vérifier l’authentification de votre domaine d’envoi",
        "Proposer une désinscription en un clic",
        "Retirer les contacts inactifs depuis longtemps",
      ],
    },
    e: {
      chapo:
        "La délivrabilité devient un sujet de gouvernance de la donnée client autant que de technique.",
      paras: [
        "Les messageries évaluent les expéditeurs dans la durée : authentification, taux de plaintes, engagement. Privilégier le volume au détriment de la pertinence dégrade durablement la réputation du domaine.",
        "Le pilotage passe par une segmentation selon l’engagement, des règles de pression marketing et un suivi régulier des indicateurs fournis par les messageries.",
      ],
      box: [
        "Quelle pression marketing maximale par segment ?",
        "Faut-il séparer domaines transactionnel et marketing ?",
        "Qui suit les indicateurs des messageries ?",
      ],
    },
  },
];

export const TRENDS = [
  "GEO",
  "Agents IA",
  "Consent Mode",
  "Retail media",
  "Recherche sociale",
  "Délivrabilité",
  "Collecte côté serveur",
  "Créa automatisée",
  "Tests A/B",
  "Données first-party",
  "Mix marketing",
  "Part de citation",
];

export const FAQ_ITEMS: { q: string; a: string }[] = [
  {
    q: "Comment Niche adapte-t-il le niveau ?",
    a: "Vous choisissez un niveau pour chaque niche : Découverte, Pratique ou Expert. L’IA réécrit chaque actu selon ce niveau. Vous pouvez en changer à tout moment, y compris pendant une lecture ou une écoute.",
  },
  {
    q: "Les versions audio sont-elles incluses ?",
    a: "Oui, avec la formule Premium : chaque actu est disponible en audio, à votre niveau, avec une transcription synchronisée et une vitesse réglable.",
  },
  {
    q: "D’où viennent les informations ?",
    a: "Chaque actu est sourcée et vérifiée. Les sources sont citées en bas de chaque article pour que vous puissiez approfondir.",
  },
  {
    q: "Quelles niches sont disponibles ?",
    a: "Huit niches du digital : IA générative, SEO & GEO, Social Ads, Analytics & Data, E-commerce, UX & CRO, Social Media et CRM & Email.",
  },
  {
    q: "Puis-je annuler à tout moment ?",
    a: "Oui, en un clic. Toutes les formules incluent une garantie satisfait ou remboursé de 30 jours.",
  },
  {
    q: "Niche existe-t-il pour les équipes ?",
    a: "Oui : la formule Entreprise propose des intégrations API, une sécurité avancée, un support prioritaire et un accompagnement à l’onboarding, sur devis.",
  },
];

export const FEATURES_LIST = [
  {
    slug: "ia-personnalisee",
    icon: "spark" as const,
    title: "IA personnalisée",
    desc: "Le contenu s’adapte à votre niveau et à vos préférences, niche par niche.",
  },
  {
    slug: "notifications-smart",
    icon: "head" as const,
    title: "Version audio",
    desc: "Chaque actu lue à votre niveau, avec transcription synchronisée.",
  },
  {
    slug: "dashboard-intuitif",
    icon: "grid" as const,
    title: "Dashboard intuitif",
    desc: "Suivez votre progression, vos niches et votre historique.",
  },
  {
    slug: "base-de-connaissances",
    icon: "search" as const,
    title: "Base de connaissances",
    desc: "Recherchez dans toutes vos actus passées, en un raccourci.",
  },
  {
    slug: "gain-de-temps",
    icon: "clock" as const,
    title: "Gain de temps",
    desc: "5 minutes par semaine au lieu de plusieurs heures.",
  },
  {
    slug: "sources-verifiees",
    icon: "check" as const,
    title: "Sources vérifiées",
    desc: "Chaque actu est sourcée et vérifiée. Zéro fake news.",
  },
];

export interface PlayableBlock {
  t: "title" | "chapo" | "p";
  x: string;
}

export interface PlayableSentence {
  bi: number;
  x: string;
  len: number;
  start: number;
}

export interface PlayableTrack {
  id: string;
  domain: string;
  title: string;
  href: string;
  blocksByLevel: Record<LevelKey, PlayableBlock[]>;
}

const CPS = 14;

export function newsToTrack(n: NewsItem): PlayableTrack {
  return {
    id: n.id,
    domain: n.domain,
    title: n.title,
    href: `/actus/${n.slug}`,
    blocksByLevel: {
      d: [
        { t: "title", x: n.title + "." },
        { t: "chapo", x: n.d.chapo },
        ...n.d.paras.map((p) => ({ t: "p" as const, x: p })),
      ],
      p: [
        { t: "title", x: n.title + "." },
        { t: "chapo", x: n.p.chapo },
        ...n.p.paras.map((p) => ({ t: "p" as const, x: p })),
      ],
      e: [
        { t: "title", x: n.title + "." },
        { t: "chapo", x: n.e.chapo },
        ...n.e.paras.map((p) => ({ t: "p" as const, x: p })),
      ],
    },
  };
}

export function customTextToTrack(params: {
  id: string;
  domain: string;
  title: string;
  chapo?: string;
  paragraphs: string[];
  href: string;
}): PlayableTrack {
  const blocks: PlayableBlock[] = [
    { t: "title", x: params.title + "." },
    ...(params.chapo ? [{ t: "chapo" as const, x: params.chapo }] : []),
    ...params.paragraphs.filter((p) => p.trim()).map((p) => ({ t: "p" as const, x: p.trim() })),
  ];
  return {
    id: params.id,
    domain: params.domain,
    title: params.title,
    href: params.href,
    blocksByLevel: {
      d: blocks,
      p: blocks,
      e: blocks,
    },
  };
}

export function getTrackSentences(
  track: PlayableTrack,
  lv: LevelKey
): { sentences: PlayableSentence[]; total: number; blocks: PlayableBlock[] } {
  const blocks = track.blocksByLevel[lv] || track.blocksByLevel.p;
  const sentences: PlayableSentence[] = [];
  blocks.forEach((b, bi) => {
    const parts = b.x.match(/[^.!?…]+(?:[.!?…]+[»"]?|$)\s*/g) || [b.x];
    parts.forEach((p) => {
      const trimmed = p.trim();
      if (trimmed) {
        sentences.push({ bi, x: trimmed, len: trimmed.length, start: 0 });
      }
    });
  });
  let acc = 0;
  sentences.forEach((s) => {
    s.start = acc;
    acc += s.len;
  });
  return { sentences, total: acc, blocks };
}

export function estimateTrackDuration(track: PlayableTrack, lv: LevelKey): number {
  const { total } = getTrackSentences(track, lv);
  return total / CPS;
}

export function estimateNewsDuration(n: NewsItem, lv: LevelKey): number {
  return estimateTrackDuration(newsToTrack(n), lv);
}

export function estimateNewsReadMin(n: NewsItem, lv: LevelKey): number {
  const blocks = newsToTrack(n).blocksByLevel[lv];
  const words = blocks.reduce((acc, b) => acc + b.x.split(/\s+/).length, 0);
  return Math.max(1, Math.round(words / 200 + 0.5));
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function waveformHeights(seed: string, count: number): number[] {
  let s = 11;
  for (const c of seed) s += c.charCodeAt(0) * 7;
  return Array.from({ length: count }, (_, i) => {
    s = (s * 9301 + 49297) % 233280;
    const r = s / 233280;
    const env = 0.5 + 0.5 * Math.sin((i / count) * Math.PI);
    return Math.max(0.16, Math.min(1, env * (0.4 + r * 0.7)));
  });
}

export const NEWS_BY_ID: Record<string, NewsItem> = Object.fromEntries(
  NEWS.map((n) => [n.id, n])
);

export const NEWS_BY_SLUG: Record<string, NewsItem> = Object.fromEntries(
  NEWS.map((n) => [n.slug, n])
);
