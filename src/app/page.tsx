import { PagePublique } from "@/components/legal/PagePublique";
import { Hero } from "@/components/landing/Hero";
import { Activites } from "@/components/landing/Activites";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Trust } from "@/components/landing/Trust";
import { Tarifs } from "@/components/landing/Tarifs";
import { Faq } from "@/components/landing/Faq";
import { getRequestLocale } from "@/lib/i18n-server";

export default async function Accueil() {
  const locale = await getRequestLocale();
  return (
    <PagePublique locale={locale} chemin="/">
      <Hero locale={locale} />
      <Activites locale={locale} />
      <HowItWorks locale={locale} />
      <Trust locale={locale} />
      <Tarifs locale={locale} />
      <Faq locale={locale} />
    </PagePublique>
  );
}
