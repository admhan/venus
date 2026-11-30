import { FormulaireReinitialisation } from "@/components/auth/FormulaireReinitialisation";
import { getRequestLocale } from "@/lib/i18n-server";

export default async function Page() {
  return <FormulaireReinitialisation locale={await getRequestLocale()} />;
}
