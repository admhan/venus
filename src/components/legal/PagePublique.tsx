import { Nav } from "@/components/landing/Nav";
import { Footer } from "@/components/landing/Footer";
import { BandeauCookiesClient } from "@/components/legal/BandeauCookies";
import { lirePageLegale } from "@/lib/pages-legales";
import { getDict, localizedHref, type Locale } from "@/lib/i18n";

export async function BandeauCookies({ locale }: { locale: Locale }) {
  const dict = getDict(locale).cookies;
  const page = await lirePageLegale("cookies", locale);
  return (
    <BandeauCookiesClient
      texte={page.contenu}
      accepter={dict.accept}
      plus={dict.more}
      lien={localizedHref(locale, "/legal/confidentialite")}
    />
  );
}

/** Habillage commun des pages du site vitrine. */
export function PagePublique({
  locale,
  chemin,
  children,
}: {
  locale: Locale;
  /** Adresse française de la page, pour le bouton de changement de langue. */
  chemin: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <Nav locale={locale} chemin={chemin} />
      <main className="flex-1">{children}</main>
      <Footer locale={locale} />
      <BandeauCookies locale={locale} />
    </div>
  );
}
