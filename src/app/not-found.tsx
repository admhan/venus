import Link from "next/link";
import { getDict, localizedHref } from "@/lib/i18n";
import { getRequestLocale } from "@/lib/i18n-server";

export default async function PageIntrouvable() {
  const locale = await getRequestLocale();
  const dict = getDict(locale).notFound;
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="text-2xl font-semibold text-nuit">{dict.title}</h1>
      <p className="text-sm text-zinc-500">{dict.description}</p>
      <Link href={localizedHref(locale, "/")} className="mt-3 rounded-full bg-nuit px-6 py-3 text-sm font-semibold text-white">
        {dict.cta}
      </Link>
    </div>
  );
}
