import Link from "next/link";
import { getDict, localizedHref, type Locale } from "@/lib/i18n";

export function Footer({ locale }: { locale: Locale }) {
  const dict = getDict(locale).footer;
  const liens = [
    { href: "/legal/mentions-legales", label: dict.mentions },
    { href: "/legal/cgv", label: dict.terms },
    { href: "/legal/confidentialite", label: dict.privacy },
  ];

  return (
    <footer className="border-t border-zinc-200 bg-white py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-6 text-center text-sm text-zinc-500 lg:flex-row lg:justify-between">
        <p>
          © {new Date().getFullYear()} Starnote. {dict.rights}
        </p>
        <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2">
          {liens.map((l) => (
            <Link key={l.href} href={localizedHref(locale, l.href)} className="hover:text-nuit">
              {l.label}
            </Link>
          ))}
          <a href="mailto:contact@getstarnote.com" className="hover:text-nuit">
            contact@getstarnote.com
          </a>
        </nav>
      </div>
    </footer>
  );
}
