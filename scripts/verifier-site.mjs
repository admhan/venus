// Contrôle d'un site déployé, depuis l'extérieur. N'utilise aucun secret et ne modifie rien.
// Usage : npm run verifier -- https://adresse-du-site

const base = (process.argv[2] || "").replace(/\/+$/, "");
if (!/^https?:\/\//.test(base)) {
  console.error("Usage : npm run verifier -- https://adresse-du-site");
  process.exit(2);
}

const PAGES = [
  "/",
  "/en",
  "/demo",
  "/en/demo",
  ...["beaute", "garages", "artisans", "restauration"].flatMap((m) => [`/metiers/${m}`, `/demo/${m}`]),
  "/inscription",
  "/connexion",
  ...["mentions-legales", "cgv", "confidentialite", "cookies"].map((p) => `/legal/${p}`),
];

const CONTROLES = [
  ...PAGES.map((chemin) => ({ nom: `Page ${chemin}`, chemin, attendu: 200 })),
  // La route répond 401 sans le secret : elle est en ligne et protégée.
  { nom: "Tâche quotidienne protégée", chemin: "/api/cron/quotidien", attendu: 401 },
  // 400 = la route est en ligne et refuse une notification non signée par Stripe.
  { nom: "Webhook Stripe protégé", chemin: "/api/stripe/webhook", methode: "POST", attendu: 400 },
];

let echecs = 0;
for (const { nom, chemin, methode = "GET", attendu } of CONTROLES) {
  let obtenu;
  try {
    const reponse = await fetch(base + chemin, { method: methode, redirect: "manual", signal: AbortSignal.timeout(20_000) });
    obtenu = reponse.status;
  } catch (erreur) {
    obtenu = erreur.cause?.code || erreur.name;
  }
  const ok = obtenu === attendu;
  if (!ok) echecs++;
  console.log(`${ok ? "OK    " : "ÉCHEC "} ${nom}${ok ? "" : ` (attendu ${attendu}, obtenu ${obtenu})`}`);
}

console.log(echecs ? `\n${echecs} contrôle(s) en échec.` : `\n${CONTROLES.length} contrôles réussis.`);
console.log("Ces contrôles ne couvrent ni la base, ni les e-mails, ni le paiement : voir la recette du guide.");
process.exit(echecs ? 1 : 0);
