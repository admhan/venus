import { FormulaireConnexion } from "@/components/connexion/FormulaireConnexion";
import { getRequestLocale } from "@/lib/i18n-server";

export default async function Page() {
  return <FormulaireConnexion locale={await getRequestLocale()} />;
}
