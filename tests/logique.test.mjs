import { test } from "node:test";
import assert from "node:assert/strict";
import { CATEGORIES, DEMO_NEUTRE, parcoursDepuisModele } from "@/content/categories";
import { schemaParcours, tousLesTextes } from "@/lib/parcours/schema";
import { identifiantsValides } from "@/lib/parcours/validation";
import { etapes, totalEstime, transcription, lireNote } from "@/lib/parcours/moteur";
import { etatAbonnement } from "@/lib/abonnement/etat";
import { ajouterMois, debutDuTerme, finDuTerme, montantEcheance } from "@/lib/abonnement/formules";
import { schemaFacturation, cleErreur } from "@/lib/facturation/schema";
import { lienAvisValide } from "@/lib/google-lien";
import { parametresSession, parametresClient, MENTION_FRANCHISE } from "@/lib/stripe/parametres";
import { dictFr } from "@/dictionaries/fr";
import { dictEn } from "@/dictionaries/en";

const parcoursTous = [...CATEGORIES.map((c) => [c.id, c.modele]), ["neutre", DEMO_NEUTRE.parcours]];
// Mots identiques dans les deux langues.
const IDENTIQUES = new Set(["Brunch", "Massage", "Excellent", "Barbier", "Piercing"]);

test("chaque modèle est valide et entièrement bilingue", () => {
  for (const [nom, parcours] of parcoursTous) {
    assert.ok(schemaParcours.safeParse(parcours).success, `${nom} : schéma`);
    assert.ok(identifiantsValides(parcours), `${nom} : identifiants`);
    for (const t of tousLesTextes(parcours)) {
      assert.ok(t.fr && t.en, `${nom} : texte manquant ${JSON.stringify(t)}`);
      if (t.fr === t.en) assert.ok(IDENTIQUES.has(t.fr), `${nom} : non traduit « ${t.fr} »`);
      assert.doesNotMatch(t.en, /[àâçéèêëîïôûùœ]/i, `${nom} : accent français dans « ${t.en} »`);
    }
  }
});

test("les dictionnaires ont exactement les mêmes clés et aucun texte français côté anglais", () => {
  const parcourir = (a, b, chemin) => {
    assert.deepEqual(Object.keys(a).sort(), Object.keys(b).sort(), chemin);
    for (const k of Object.keys(a)) {
      if (typeof a[k] === "object") parcourir(a[k], b[k], `${chemin}.${k}`);
      else if (!["nav.switchTo", "dashboardQuestions.french"].includes(`${chemin}.${k}`.slice(1)))
        assert.doesNotMatch(b[k], /[àâçéèêëîïôûùœ]/i, `${chemin}.${k} : ${b[k]}`);
    }
  };
  parcourir(dictFr, dictEn, "");
});

test("aucune mention de l'ancien établissement dans les contenus", () => {
  assert.doesNotMatch(JSON.stringify([dictFr, dictEn, CATEGORIES, DEMO_NEUTRE]), /finest|lash studio/i);
});

test("entonnoir : les sous-questions dépendent de la prestation, sur plusieurs niveaux", () => {
  const p = parcoursDepuisModele("beaute");
  const ids = (r) => etapes(p, r).map((q) => q.id);
  const ext = { prestation: { ids: ["extensions"] } };
  assert.ok(ids(ext).includes("ext-style"));
  assert.ok(!ids(ext).includes("reh-teinture"));
  assert.ok(!ids(ext).includes("ext-vol-intensite"));
  const volume = { ...ext, "ext-style": { ids: ["volume"] } };
  assert.ok(ids(volume).includes("ext-vol-intensite"));
  const leger = { ...volume, "ext-vol-intensite": { ids: ["leger"] } };
  assert.ok(ids(leger).includes("ext-vol-leger"), "niveau 4");
  assert.deepEqual(ids(leger).slice(-3), ["accueil", "note", "commentaire"]);
  const reh = ids({ prestation: { ids: ["rehaussement"] } });
  assert.ok(reh.includes("reh-teinture") && !reh.includes("ext-style"));
});

test("entonnoir : transcription complète, sans les branches abandonnées, dans la bonne langue", () => {
  const p = parcoursDepuisModele("beaute");
  const r = {
    prestation: { ids: ["extensions"] },
    "ext-style": { ids: ["volume"] },
    "ext-vol-intensite": { ids: ["intense"] },
    "reh-teinture": { ids: ["oui"] }, // reste d'une branche abandonnée
    "ext-confort": { ids: ["douceur", "__autre"], autre: "Great music" },
    note: { ids: ["2"] },
    commentaire: { texte: "Too long a wait" },
  };
  const en = transcription(p, r, "en");
  const texte = JSON.stringify(en);
  assert.match(texte, /Russian volume/);
  assert.match(texte, /Full volume/);
  assert.match(texte, /Very gentle, Great music/);
  assert.match(texte, /2\/5/);
  assert.match(texte, /Too long a wait/);
  assert.doesNotMatch(texte, /tint|Volume russe|Gestes/);
  assert.equal(lireNote(r), 2);
});

test("progression : total stable avant le choix, et limité aux prestations choisies", () => {
  const p = parcoursDepuisModele("beaute", ["extensions", "piercing"]);
  assert.deepEqual(p.prestations.map((x) => x.id), ["extensions", "piercing"]);
  assert.equal(totalEstime(p, {}), totalEstime(p, { prestation: { ids: ["extensions"] } }));
  assert.equal(etapes(p, { prestation: { ids: ["__autre"] } }).length, 4);
});

test("lien d'avis Google : seuls les liens g.page/r/…/review passent", () => {
  assert.ok(lienAvisValide("https://g.page/r/CdZ8kq_x-9AbEAI/review"));
  for (const mauvais of [
    "", "https://g.page/r//review", "http://g.page/r/abc/review", "https://g.page/r/abc",
    "https://maps.google.com/xyz", "https://g.page.evil.com/r/abc/review",
    "https://g.page/r/abc/review?x=1", "https://share.google/abc", "https://g.page/mon-institut/review",
  ]) assert.ok(!lienAvisValide(mauvais), mauvais);
});

const fact = {
  raison_sociale: "Exemple SAS", adresse: "1 rue de la Paix", code_postal: "75001", ville: "Paris", pays: "FR",
  siret: "552 081 317 66522", email_facturation: "compta@exemple.fr", tva_intra: "", representant: "Camille Martin",
};

test("facturation : SIRET contrôlé, TVA obligatoire dans l'UE hors France", () => {
  assert.equal(schemaFacturation.parse(fact).siret, "55208131766522");
  const err = (patch) => {
    const r = schemaFacturation.safeParse({ ...fact, ...patch });
    return r.success ? null : cleErreur(r.error);
  };
  assert.equal(err({ siret: "12345678901234" }), "siret");
  assert.equal(err({ pays: "BE", siret: "0403170701" }), "vatRequired");
  assert.equal(err({ pays: "BE", siret: "0403170701", tva_intra: "FR12345678901" }), "vatInvalid");
  assert.equal(err({ pays: "BE", siret: "0403170701", tva_intra: "BE 0403.170.701" }), null);
  assert.equal(err({ pays: "CH", siret: "CHE-123" }), null);
  assert.equal(err({ representant: "" }), "invalidRequest");
});

const base = {
  statut_abonnement: "aucun", periode_fin: null, resiliation_demandee: false, impaye_depuis: null,
  acces_manuel_jusqu_au: null, suspendu_manuellement: false, facturation: null, lien_paiement_envoye_le: null,
};
const maintenant = new Date("2026-11-26T12:00:00Z");
const dans = (j) => new Date(maintenant.getTime() + j * 86_400_000).toISOString();

test("statuts : accès, statut commercial et statut d'abonnement", () => {
  const e = (p) => etatAbonnement({ ...base, ...p }, maintenant);
  const v = (p) => [e(p).acces, e(p).statutVente, e(p).statutAffiche];
  assert.deepEqual(v({}), [false, "en_configuration", "en_attente"]);
  assert.deepEqual(v({ facturation: {} }), [false, "en_attente_paiement", "en_attente"]);
  assert.deepEqual(v({ statut_abonnement: "actif", periode_fin: dans(200) }), [true, "actif", "actif"]);
  assert.deepEqual(v({ statut_abonnement: "actif", periode_fin: dans(10) }), [true, "a_renouveler", "actif"]);
  assert.deepEqual(v({ statut_abonnement: "actif", periode_fin: dans(200), resiliation_demandee: true }), [true, "a_renouveler", "actif"]);
  assert.deepEqual(v({ statut_abonnement: "impaye", impaye_depuis: dans(-13), periode_fin: dans(200) }), [true, "actif", "impaye"]);
  assert.deepEqual(v({ statut_abonnement: "impaye", impaye_depuis: dans(-15), periode_fin: dans(200) }), [false, "expire", "impaye"]);
  assert.deepEqual(v({ statut_abonnement: "resilie", periode_fin: dans(-1) }), [false, "expire", "resilie"]);
  assert.deepEqual(v({ acces_manuel_jusqu_au: dans(90) }), [true, "actif", "actif"]);
  assert.deepEqual(v({ acces_manuel_jusqu_au: dans(-1) }), [false, "expire", "resilie"]);
  assert.deepEqual(v({ statut_abonnement: "actif", periode_fin: dans(200), suspendu_manuellement: true }), [false, "expire", "suspendu"]);
});

test("échéances : montants et termes annuels", () => {
  assert.equal(montantEcheance(60000, 3), 20000);
  assert.ok(montantEcheance(49000, 3) * 3 <= 49000);
  assert.equal(ajouterMois(new Date("2027-01-31T10:00:00Z"), 1).toISOString(), "2027-02-28T10:00:00.000Z");
  const s = Date.parse("2026-11-26T10:00:00Z") / 1000;
  const an2 = finDuTerme(s, 12);
  assert.equal(debutDuTerme(s, s + 3600, 12), s);
  assert.equal(debutDuTerme(s, an2 - 3600, 12), an2, "facture de renouvellement juste avant l'anniversaire");
  assert.equal(debutDuTerme(s, an2 + 70 * 86400, 12), an2);
});

test("Stripe : franchise de TVA par défaut, Stripe Tax prêt à l'activation", () => {
  const opts = { clientId: "c", entrepriseId: "e", totalCentimes: 60000, echeances: 3, nomProduit: "X", locale: "fr", successUrl: "s", cancelUrl: "c" };
  const sans = parametresSession({ ...opts, tvaActive: false });
  assert.equal(sans.automatic_tax, undefined);
  assert.equal(sans.line_items[0].price_data.unit_amount, 20000);
  assert.deepEqual(sans.line_items[0].price_data.recurring, { interval: "month", interval_count: 1 });
  assert.equal(parametresSession({ ...opts, echeances: 1, tvaActive: false }).line_items[0].price_data.recurring.interval_count, 12);
  const avec = parametresSession({ ...opts, tvaActive: true });
  assert.deepEqual(avec.automatic_tax, { enabled: true });
  assert.equal(avec.line_items[0].price_data.tax_behavior, "exclusive");
  const vendeur = { nom: "Moi EI", forme_juridique: "", adresse: "Paris", siren: "123", immatriculation: "", email: "a@b.fr", telephone: "", mentions_complementaires: "" };
  const f = schemaFacturation.parse(fact);
  assert.match(parametresClient(f, { vendeur, tvaActive: false }, "fr").invoice_settings.footer, new RegExp(MENTION_FRANCHISE.replaceAll(".", "\\.")));
  assert.doesNotMatch(parametresClient(f, { vendeur, tvaActive: true }, "fr").invoice_settings.footer, /293 B/);
});
