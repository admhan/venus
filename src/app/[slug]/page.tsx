import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Questionnaire } from "@/components/questionnaire/Questionnaire";
import { chargerEtablissementPublic } from "@/lib/etablissement-public";
import { getRequestLocale } from "@/lib/i18n-server";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const donnees = await chargerEtablissementPublic((await params).slug);
  return donnees ? { title: donnees.nom.fr, robots: { index: false } } : {};
}

export default async function PageEtablissement({ params }: PageProps) {
  const { slug } = await params;
  const donnees = await chargerEtablissementPublic(slug);
  if (!donnees) notFound();

  const { id: _id, langue, ...etablissement } = donnees;
  void _id;
  const langueUrl = await getRequestLocale();

  return (
    <div className="flex min-h-dvh flex-col items-center sm:justify-center sm:px-4 sm:py-10" style={{ backgroundColor: etablissement.couleur_fond }}>
      <Questionnaire
        etablissement={etablissement}
        source={{ slug }}
        langueInitiale={langueUrl === "en" ? "en" : langue}
      />
    </div>
  );
}
