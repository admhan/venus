import Link from "next/link";
import { Logo } from "@/components/Logo";
import { getDict, localizedHref, type Locale } from "@/lib/i18n";

export function Nav({ locale, chemin }: { locale: Locale; chemin: string }) {
  const dict = getDict(locale).nav;
  const autre: Locale = locale === "fr" ? "en" : "fr";
  const liens = [
    { href: "/#activites", label: dict.sectors },
    { href: "/#comment-ca-marche", label: dict.howItWorks },
    { href: "/#tarifs", label: dict.pricing },
    { href: "/connexion", label: dict.login },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-black/5 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href={localizedHref(locale, "/")} className="flex items-center gap-2 text-lg font-bold tracking-tight text-nuit">
          <Logo />
          starnote
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-zinc-600 lg:flex">
          {liens.map((l) => (
            <Link key={l.href} href={localizedHref(locale, l.href)} className="hover:text-nuit">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          {/* Rechargement complet volontaire : la langue est décidée par le serveur. */}
          <a href={localizedHref(autre, chemin)} hrefLang={autre} className="text-sm font-medium text-zinc-600 hover:text-nuit">
            {dict.switchTo}
          </a>
          <Link
            href={localizedHref(locale, "/inscription")}
            className="rounded-full bg-nuit px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-signal"
          >
            {dict.start}
          </Link>
        </div>
      </div>
      <nav className="flex justify-between gap-3 overflow-x-auto whitespace-nowrap px-4 pb-3 text-[13px] font-medium text-zinc-600 lg:hidden">
        {liens.map((l) => (
          <Link key={l.href} href={localizedHref(locale, l.href)}>
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
