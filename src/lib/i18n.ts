import { dictFr } from "@/dictionaries/fr";
import { dictEn } from "@/dictionaries/en";

export type Locale = "fr" | "en";

export type Dictionary = typeof dictFr;

export function getDict(locale: Locale): Dictionary {
  return locale === "en" ? dictEn : dictFr;
}

export function localizedHref(locale: Locale, path: string): string {
  if (locale !== "en") return path;
  if (path === "/") return "/en";
  if (path.startsWith("/#")) return `/en${path.slice(1)}`;
  return `/en${path.replace(/^\/metiers\//, "/industries/")}`;
}

export function formaterPrix(centimes: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === "en" ? "en-GB" : "fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: centimes % 100 === 0 ? 0 : 2,
  }).format(centimes / 100);
}

export function formaterDate(date: string | Date, locale: Locale = "fr"): string {
  return new Date(date).toLocaleDateString(locale === "en" ? "en-GB" : "fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Paris",
  });
}
