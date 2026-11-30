import Link from "next/link";
import { Logo } from "@/components/Logo";
import { seDeconnecter } from "@/app/espace/actions";

export function CoquilleGestion({ titre, liens, children }: { titre: string; liens: { href: string; label: string }[]; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4">
          <p className="flex items-center gap-2 text-sm font-bold text-nuit">
            <Logo /> starnote · {titre}
          </p>
          <nav className="flex flex-wrap gap-4 text-sm font-medium text-zinc-600">
            {liens.map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-nuit">
                {l.label}
              </Link>
            ))}
          </nav>
          <form action={seDeconnecter} className="ml-auto">
            <button className="text-sm text-zinc-500 hover:text-nuit">Se déconnecter</button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">{children}</main>
    </div>
  );
}

export function Tableau({ entetes, children, vide }: { entetes: string[]; children: React.ReactNode; vide?: string | false }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white">
      <table className="w-full min-w-[40rem] text-left text-sm">
        <thead className="border-b border-zinc-200 text-xs uppercase text-zinc-500">
          <tr>
            {entetes.map((e) => (
              <th key={e} className="px-4 py-3 font-semibold">
                {e}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 [&_td]:px-4 [&_td]:py-3 [&_td]:align-top">{children}</tbody>
      </table>
      {vide && <p className="p-6 text-sm text-zinc-400">{vide}</p>}
    </div>
  );
}
