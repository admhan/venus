import { PageDemo } from "@/components/questionnaire/PageDemo";
import { demo } from "@/lib/demos";
import { getRequestLocale } from "@/lib/i18n-server";

export default async function DemoNeutre() {
  return <PageDemo cle="neutre" etablissement={demo("neutre")!} locale={await getRequestLocale()} retour="/" />;
}
