import { getDict, type Locale } from "@/lib/i18n";

export function ConfirmationEmail({ email, locale }: { email: string; locale: Locale }) {
  const dict = getDict(locale).inscription;
  return (
    <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
      <h2 className="text-lg font-semibold text-emerald-900">{dict.confirmTitle}</h2>
      <p className="mt-3 text-sm text-emerald-900">
        {dict.confirmText} <strong className="break-all">{email}</strong>. {dict.confirmNext}
      </p>
    </div>
  );
}
