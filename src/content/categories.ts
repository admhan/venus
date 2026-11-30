/**
 * TEXTES DES CATÉGORIES — fichier à mettre à jour avec les textes, questions et
 * réponses définitifs. Chaque texte existe en français (fr) et en anglais (en).
 * Les prix ci-dessous sont des valeurs de départ : ils se modifient ensuite
 * depuis l'espace administrateur → Réglages, sans toucher au code.
 */
import type { Parcours, Texte } from "@/lib/parcours/types";
import { opt, plusieurs, prestation, resultat, t, un } from "@/content/outils";

export type IdCategorie = "beaute" | "garage" | "artisans" | "restauration";

export interface Categorie {
  id: IdCategorie;
  /** Segment d'adresse : /metiers/<slug> et /en/industries/<slug>. */
  slug: string;
  nom: Texte;
  metiers: Texte;
  accroche: Texte;
  description: Texte;
  benefices: { titre: Texte; description: Texte }[];
  demo: { nom: string; couleur: string; couleurFond: string };
  prixAnnuelCentimes: number;
  modele: Parcours;
}

const accueil = (qualite = un("accueil", "Comment s'est passé l'accueil ?", "How were you welcomed?", [
  opt("excellent", "Excellent", "Excellent"),
  opt("bon", "Bon", "Good"),
  opt("correct", "Correct", "Fair"),
  opt("decevant", "Décevant", "Disappointing"),
])) => qualite;

const benefices = (lieuFr: string, lieuEn: string) => [
  {
    titre: t("Un avis en moins d'une minute", "A review in under a minute"),
    description: t(
      `Votre client scanne le QR code ou touche la carte NFC ${lieuFr}, répond à quelques questions et son avis est prêt.`,
      `Your customer scans the QR code or taps the NFC card ${lieuEn}, answers a few questions and the review is ready.`
    ),
  },
  {
    titre: t("Des questions qui parlent de votre métier", "Questions that fit your trade"),
    description: t(
      "Le questionnaire s'adapte à la prestation choisie. Vous modifiez les questions et les réponses depuis votre espace.",
      "The questionnaire adapts to the service chosen. You can edit questions and answers from your account."
    ),
  },
  {
    titre: t("Des avis précis et crédibles", "Detailed, believable reviews"),
    description: t(
      "L'IA s'appuie sur les réponses détaillées de chaque client, qui relit et modifie son avis avant de le publier.",
      "The AI builds on each customer's detailed answers, and they read and edit the review before posting it."
    ),
  },
];

export const CATEGORIES: Categorie[] = [
  {
    id: "beaute",
    slug: "beaute",
    nom: t("Beauté et bien-être", "Beauty and wellness"),
    metiers: t(
      "Instituts, spas, barbiers, coiffeurs, ongleries, tatoueurs et perceurs",
      "Beauty salons, spas, barbers, hairdressers, nail bars, tattoo and piercing studios"
    ),
    accroche: t("Chaque cliente ravie mérite un avis.", "Every delighted client deserves a review."),
    description: t(
      "À la sortie du soin, vos clients répondent à quelques questions sur la prestation réalisée et publient un avis détaillé sur Google.",
      "After their appointment, your clients answer a few questions about the service and post a detailed Google review."
    ),
    benefices: benefices("à l'accueil", "at your front desk"),
    demo: { nom: "Institut Lumière", couleur: "#8a4b6b", couleurFond: "#faf3f6" },
    prixAnnuelCentimes: 60000,
    modele: {
      questionPrestation: t("Pour quelle prestation êtes-vous venu(e) ?", "Which service did you come for?"),
      prestations: [
        prestation("extensions", "Extensions de cils", "Lash extensions", [
          un("ext-style", "Quel style avez-vous choisi ?", "Which style did you choose?", [
            opt("cil", "Cil à cil", "Classic", [
              un("ext-cil-effet", "Comment trouvez-vous le rendu ?", "How does it look?", [
                opt("naturel", "Très naturel", "Very natural"),
                opt("regard", "Il ouvre le regard", "It opens up my eyes"),
                opt("discret", "Trop discret", "Too subtle"),
              ]),
            ]),
            opt("volume", "Volume russe", "Russian volume", [
              un("ext-vol-intensite", "Quelle intensité ?", "What intensity?", [
                opt("leger", "Volume léger", "Light volume", [
                  plusieurs("ext-vol-leger", "Qu'avez-vous apprécié ?", "What did you like?", [
                    opt("souple", "La légèreté", "How light it feels"),
                    opt("naturel", "L'effet naturel", "The natural effect"),
                  ]),
                ]),
                opt("intense", "Volume intense", "Full volume"),
              ]),
            ]),
            opt("hybride", "Pose mixte", "Hybrid set"),
          ]),
          plusieurs("ext-confort", "Et pendant la pose ?", "And during the appointment?", [
            opt("confort", "Installation confortable", "Comfortable"),
            opt("douceur", "Gestes très doux", "Very gentle"),
            opt("conseils", "Bons conseils d'entretien", "Helpful aftercare advice"),
            opt("long", "Un peu long", "A bit long"),
          ]),
        ]),
        prestation("rehaussement", "Rehaussement de cils", "Lash lift", [
          un("reh-teinture", "Avec une teinture ?", "With a tint?", [
            opt("oui", "Oui", "Yes", [
              un("reh-couleur", "La couleur vous convient-elle ?", "Are you happy with the colour?", [
                opt("ideale", "Idéale", "Just right"),
                opt("claire", "Un peu claire", "A bit light"),
              ]),
            ]),
            opt("non", "Non", "No"),
          ]),
          resultat("reh"),
        ]),
        prestation("soin", "Soin du visage ou du corps", "Facial or body treatment", [
          plusieurs("soin-sensations", "Qu'avez-vous ressenti ?", "How did it feel?", [
            opt("detente", "Un vrai moment de détente", "Truly relaxing"),
            opt("peau", "Peau plus douce et lumineuse", "Softer, brighter skin"),
            opt("conseils", "Conseils personnalisés", "Personalised advice"),
          ]),
          resultat("soin"),
        ]),
        prestation("massage", "Massage ou spa", "Massage or spa", [
          plusieurs("massage-points", "Qu'avez-vous apprécié ?", "What did you enjoy?", [
            opt("calme", "L'ambiance calme", "The calm atmosphere"),
            opt("technique", "La qualité du massage", "The quality of the massage"),
            opt("proprete", "La propreté", "Cleanliness"),
          ]),
        ]),
        prestation("ongles", "Ongles", "Nails", [
          un("ongles-type", "Quelle pose ?", "What did you have done?", [
            opt("semi", "Vernis semi-permanent", "Gel polish"),
            opt("gel", "Pose en gel ou capsules", "Gel or acrylic extensions", [
              un("ongles-forme", "La forme est-elle celle souhaitée ?", "Is the shape what you wanted?", [
                opt("oui", "Tout à fait", "Absolutely"),
                opt("presque", "À peu près", "Roughly"),
              ]),
            ]),
            opt("pedi", "Beauté des pieds", "Pedicure"),
          ]),
          resultat("ongles"),
        ]),
        prestation("coiffure", "Coiffure", "Hairdressing", [
          plusieurs("coif-actes", "Qu'avez-vous fait ?", "What did you have done?", [
            opt("coupe", "Coupe", "Cut"),
            opt("couleur", "Couleur ou mèches", "Colour or highlights", [
              un("coif-couleur-rendu", "La couleur correspond-elle à votre souhait ?", "Is the colour what you hoped for?", [
                opt("oui", "Parfaitement", "Perfectly"),
                opt("presque", "Presque", "Almost"),
                opt("non", "Pas vraiment", "Not really"),
              ]),
            ]),
            opt("brushing", "Brushing ou coiffage", "Blow-dry or styling"),
          ]),
          resultat("coif"),
        ]),
        prestation("barbier", "Barbier", "Barber", [
          plusieurs("barb-actes", "Qu'avez-vous fait ?", "What did you have done?", [
            opt("coupe", "Coupe", "Haircut"),
            opt("barbe", "Taille de barbe", "Beard trim"),
            opt("rasage", "Rasage à l'ancienne", "Traditional shave"),
          ]),
          resultat("barb"),
        ]),
        prestation("tatouage", "Tatouage", "Tattoo", [
          plusieurs("tat-points", "Qu'avez-vous apprécié ?", "What did you like?", [
            opt("dessin", "Le travail du dessin", "The design work"),
            opt("hygiene", "L'hygiène irréprochable", "Spotless hygiene"),
            opt("ecoute", "L'écoute de mon projet", "They listened to my idea"),
            opt("soins", "Les explications de cicatrisation", "Clear aftercare instructions"),
          ]),
          resultat("tat"),
        ]),
        prestation("piercing", "Piercing", "Piercing", [
          plusieurs("pier-points", "Qu'avez-vous apprécié ?", "What did you like?", [
            opt("hygiene", "L'hygiène", "Hygiene"),
            opt("douceur", "La rapidité et la douceur", "Quick and gentle"),
            opt("conseils", "Les conseils de soin", "Aftercare advice"),
          ]),
        ]),
      ],
      questionsCommunes: [accueil()],
    },
  },
  {
    id: "garage",
    slug: "garages",
    nom: t("Garages, carrosseries et contrôle technique", "Garages, body shops and vehicle inspection"),
    metiers: t(
      "Garages, carrossiers, centres de contrôle technique",
      "Repair garages, body shops, vehicle inspection centres"
    ),
    accroche: t("La confiance se lit dans vos avis.", "Trust shows in your reviews."),
    description: t(
      "À la remise des clés, vos clients décrivent l'intervention et publient un avis qui rassure les prochains conducteurs.",
      "When they pick up their keys, customers describe the work done and post a review that reassures the next driver."
    ),
    benefices: benefices("au comptoir", "at your counter"),
    demo: { nom: "Garage des Tilleuls", couleur: "#1f4e5f", couleurFond: "#eef4f5" },
    prixAnnuelCentimes: 60000,
    modele: {
      questionPrestation: t("Pour quelle intervention êtes-vous venu(e) ?", "What did you come in for?"),
      prestations: [
        prestation("entretien", "Entretien ou révision", "Service or maintenance", [
          plusieurs("ent-points", "Qu'avez-vous apprécié ?", "What did you appreciate?", [
            opt("delai", "Rendez-vous rapide", "Quick appointment"),
            opt("devis", "Devis clair", "Clear quote"),
            opt("heure", "Véhicule prêt à l'heure", "Car ready on time"),
          ]),
        ]),
        prestation("reparation", "Réparation mécanique", "Mechanical repair", [
          un("rep-panne", "Quel était le problème ?", "What was the problem?", [
            opt("freins", "Freinage", "Brakes"),
            opt("moteur", "Moteur", "Engine", [
              un("rep-diag", "Le diagnostic vous a-t-il été expliqué ?", "Was the diagnosis explained to you?", [
                opt("clair", "Oui, très clairement", "Yes, very clearly"),
                opt("partiel", "En partie", "Partly"),
                opt("non", "Non", "No"),
              ]),
            ]),
            opt("elec", "Électricité ou électronique", "Electrics or electronics"),
          ]),
          resultat("rep"),
        ]),
        prestation("carrosserie", "Carrosserie", "Bodywork", [
          un("car-type", "Quel travail a été réalisé ?", "What work was done?", [
            opt("choc", "Réparation après un choc", "Accident repair", [
              un("car-assurance", "Et les démarches avec l'assurance ?", "And the insurance paperwork?", [
                opt("geree", "Prises en charge par le garage", "Handled by the garage"),
                opt("moi", "Je m'en suis occupé(e)", "I handled it"),
              ]),
            ]),
            opt("rayures", "Rayures ou bosses", "Scratches or dents"),
            opt("vitrage", "Vitrage", "Glass"),
          ]),
          resultat("car"),
        ]),
        prestation("pneus", "Pneus", "Tyres", [
          plusieurs("pneu-points", "Qu'avez-vous apprécié ?", "What did you appreciate?", [
            opt("rapide", "Montage rapide", "Fast fitting"),
            opt("conseil", "Bons conseils", "Good advice"),
            opt("prix", "Prix correct", "Fair price"),
          ]),
        ]),
        prestation("controle", "Contrôle technique", "Vehicle inspection", [
          plusieurs("ct-points", "Comment s'est passé le contrôle ?", "How did the inspection go?", [
            opt("ponctuel", "Passage à l'heure", "Seen on time"),
            opt("explique", "Résultats bien expliqués", "Results clearly explained"),
            opt("attente", "Attente un peu longue", "Rather a long wait"),
          ]),
        ]),
      ],
      questionsCommunes: [accueil()],
    },
  },
  {
    id: "artisans",
    slug: "artisans",
    nom: t("Artisans du bâtiment", "Building tradespeople"),
    metiers: t(
      "Plombiers, électriciens, couvreurs, chauffagistes, serruriers, dépanneurs",
      "Plumbers, electricians, roofers, heating engineers, locksmiths, repair services"
    ),
    accroche: t("Un chantier bien fait doit se savoir.", "A job well done deserves to be known."),
    description: t(
      "À la fin de l'intervention, envoyez le lien par SMS ou présentez votre carte NFC : le client publie son avis depuis chez lui.",
      "When the job is finished, text the link or hand over your NFC card: your customer posts a review from home."
    ),
    benefices: benefices("que vous présentez chez lui", "you hand them on site"),
    demo: { nom: "Atelier Martin Dépannage", couleur: "#9a4f12", couleurFond: "#fbf4ec" },
    prixAnnuelCentimes: 60000,
    modele: {
      questionPrestation: t("Quel type d'intervention a été réalisé ?", "What kind of work was done?"),
      prestations: [
        prestation("plomberie", "Plomberie", "Plumbing", [
          un("plomb-type", "De quoi s'agissait-il ?", "What was it about?", [
            opt("fuite", "Une fuite", "A leak", [
              un("plomb-urgence", "Était-ce une urgence ?", "Was it an emergency?", [
                opt("oui", "Oui", "Yes", [
                  un("plomb-delai", "En combien de temps l'artisan est-il intervenu ?", "How quickly did they come?", [
                    opt("heures", "Dans les heures qui ont suivi", "Within a few hours"),
                    opt("jour", "Le lendemain", "The next day"),
                    opt("plus", "Plus tard", "Later"),
                  ]),
                ]),
                opt("non", "Non", "No"),
              ]),
            ]),
            opt("sanitaire", "Installation sanitaire", "Bathroom or kitchen fitting"),
            opt("debouchage", "Débouchage", "Unblocking"),
          ]),
          resultat("plomb"),
        ]),
        prestation("electricite", "Électricité", "Electrical work", [
          un("elec-type", "De quoi s'agissait-il ?", "What was it about?", [
            opt("panne", "Une panne", "A fault"),
            opt("norme", "Mise aux normes", "Compliance upgrade"),
            opt("install", "Nouvelle installation", "New installation"),
          ]),
          resultat("elec"),
        ]),
        prestation("couverture", "Toiture et couverture", "Roofing", [
          un("toit-type", "De quoi s'agissait-il ?", "What was it about?", [
            opt("reparation", "Réparation", "Repair"),
            opt("renovation", "Rénovation", "Renovation"),
            opt("entretien", "Nettoyage et entretien", "Cleaning and upkeep"),
          ]),
          resultat("toit"),
        ]),
        prestation("chauffage", "Chauffage", "Heating", [
          un("chauf-type", "De quoi s'agissait-il ?", "What was it about?", [
            opt("panne", "Dépannage", "Breakdown"),
            opt("entretien", "Entretien annuel", "Annual service"),
            opt("remplacement", "Remplacement d'un équipement", "Equipment replacement"),
          ]),
          resultat("chauf"),
        ]),
        prestation("serrurerie", "Serrurerie", "Locksmith", [
          un("serr-type", "De quoi s'agissait-il ?", "What was it about?", [
            opt("porte", "Ouverture de porte", "Locked out"),
            opt("serrure", "Changement de serrure", "Lock replacement"),
            opt("securite", "Sécurisation", "Security upgrade"),
          ]),
          resultat("serr"),
        ]),
        prestation("depannage", "Autre dépannage", "Other repairs", [resultat("dep")]),
      ],
      questionsCommunes: [
        plusieurs("chantier", "Qu'avez-vous apprécié chez l'artisan ?", "What did you appreciate about the tradesperson?", [
          opt("ponctuel", "Ponctualité", "Punctuality"),
          opt("devis", "Devis clair et respecté", "Clear quote, price respected"),
          opt("propre", "Chantier laissé propre", "Left the place clean"),
          opt("explications", "Explications claires", "Clear explanations"),
        ]),
      ],
    },
  },
  {
    id: "restauration",
    slug: "restauration",
    nom: t("Restauration", "Food and drink"),
    metiers: t(
      "Restaurants, bars, cafés, boulangeries, traiteurs, restauration rapide",
      "Restaurants, bars, cafes, bakeries, caterers, fast food"
    ),
    accroche: t("Du bon moment à table au bon avis.", "From a great meal to a great review."),
    description: t(
      "Avec l'addition ou au comptoir, vos clients racontent ce qu'ils ont goûté et publient leur avis en quelques secondes.",
      "With the bill or at the counter, guests say what they enjoyed and post their review in seconds."
    ),
    benefices: benefices("posée sur la table ou au comptoir", "on the table or counter"),
    demo: { nom: "La Table du Verger", couleur: "#2f6b3f", couleurFond: "#f1f6ef" },
    prixAnnuelCentimes: 60000,
    modele: {
      questionPrestation: t("Qu'êtes-vous venu(e) faire ?", "What brought you in?"),
      prestations: [
        prestation("repas", "Repas sur place", "Dining in", [
          un("repas-moment", "À quel moment ?", "When was it?", [
            opt("midi", "Déjeuner", "Lunch"),
            opt("soir", "Dîner", "Dinner", [
              un("repas-occasion", "Pour quelle occasion ?", "What was the occasion?", [
                opt("couple", "En tête-à-tête", "A date"),
                opt("amis", "Entre amis ou en famille", "With friends or family"),
                opt("travail", "Repas professionnel", "Business meal"),
              ]),
            ]),
            opt("brunch", "Brunch", "Brunch"),
          ]),
          plusieurs("repas-points", "Qu'avez-vous apprécié ?", "What did you enjoy?", [
            opt("cuisine", "La cuisine", "The food"),
            opt("frais", "Les produits frais", "Fresh produce"),
            opt("cadre", "Le cadre", "The setting"),
            opt("prix", "Le rapport qualité-prix", "Value for money"),
          ]),
        ]),
        prestation("verre", "Bar ou café", "Drinks or coffee", [
          plusieurs("bar-points", "Qu'avez-vous apprécié ?", "What did you enjoy?", [
            opt("boissons", "Les boissons", "The drinks"),
            opt("ambiance", "L'ambiance", "The atmosphere"),
            opt("terrasse", "La terrasse", "The terrace"),
          ]),
        ]),
        prestation("boulangerie", "Boulangerie ou pâtisserie", "Bakery or pastry", [
          plusieurs("boul-produits", "Qu'avez-vous pris ?", "What did you get?", [
            opt("pain", "Du pain", "Bread"),
            opt("viennoiseries", "Des viennoiseries", "Pastries"),
            opt("patisserie", "Une pâtisserie", "A cake"),
            opt("sale", "Du salé", "Something savoury"),
          ]),
          resultat("boul"),
        ]),
        prestation("traiteur", "Service traiteur", "Catering", [
          un("trait-evenement", "Pour quel événement ?", "For what event?", [
            opt("mariage", "Mariage ou fête de famille", "Wedding or family party"),
            opt("entreprise", "Événement d'entreprise", "Corporate event"),
            opt("autre", "Réception privée", "Private reception"),
          ]),
          resultat("trait"),
        ]),
        prestation("emporter", "À emporter ou restauration rapide", "Takeaway or fast food", [
          plusieurs("emp-points", "Qu'avez-vous apprécié ?", "What did you enjoy?", [
            opt("rapide", "La rapidité", "Speed"),
            opt("gout", "Le goût", "Taste"),
            opt("portions", "Les portions", "Portion size"),
          ]),
        ]),
      ],
      questionsCommunes: [
        un("service", "Comment s'est passé le service ?", "How was the service?", [
          opt("excellent", "Attentionné et rapide", "Attentive and quick"),
          opt("bon", "Agréable", "Pleasant"),
          opt("lent", "Un peu lent", "A bit slow"),
          opt("decevant", "Décevant", "Disappointing"),
        ]),
      ],
    },
  },
];

export function categorieParId(id: string): Categorie {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

export function categorieParSlug(slug: string): Categorie | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

/** Copie du modèle de la catégorie limitée aux prestations proposées par l'établissement. */
export function parcoursDepuisModele(id: string, prestations?: string[]): Parcours {
  const modele: Parcours = structuredClone(categorieParId(id).modele);
  if (prestations?.length) {
    const choisies = modele.prestations.filter((p) => prestations.includes(p.id));
    if (choisies.length) modele.prestations = choisies;
  }
  return modele;
}

/** Démo neutre de la page d'accueil, valable pour n'importe quel commerce. */
export const DEMO_NEUTRE = {
  nom: { fr: "Votre établissement", en: "Your business" },
  couleur: "#2F5597",
  couleurFond: "#eef2f7",
  parcours: {
    questionPrestation: t("Quel était le motif de votre visite ?", "What was the reason for your visit?"),
    prestations: [
      prestation("achat", "Un achat", "A purchase", [
        plusieurs("achat-points", "Qu'avez-vous apprécié ?", "What did you like?", [
          opt("choix", "Le choix", "The selection"),
          opt("conseil", "Les conseils", "The advice"),
          opt("prix", "Le rapport qualité-prix", "Value for money"),
        ]),
      ]),
      prestation("service", "Une prestation de service", "A service", [resultat("service")]),
    ],
    questionsCommunes: [accueil()],
  } satisfies Parcours,
};
