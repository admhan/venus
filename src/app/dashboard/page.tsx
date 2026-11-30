import { VueEnsemble } from "@/components/dashboard/VueEnsemble";
import { getRequestLocale } from "@/lib/i18n-server";

export default async function Page() {
  return <VueEnsemble locale={await getRequestLocale()} />;
}
