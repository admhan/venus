import { notFound } from "next/navigation";
import { PageDemo } from "@/components/questionnaire/PageDemo";
import { categorieParSlug } from "@/content/categories";
import { demo } from "@/lib/demos";
import { getRequestLocale } from "@/lib/i18n-server";

export default async function DemoCategorie({ params }: { params: Promise<{ categorie: string }> }) {
  const categorie = categorieParSlug((await params).categorie);
  if (!categorie) notFound();
  return (
    <PageDemo
      cle={categorie.id}
      etablissement={demo(categorie.id)!}
      locale={await getRequestLocale()}
      retour={`/metiers/${categorie.slug}`}
    />
  );
}
