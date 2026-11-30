import type { Metadata } from "next";
import { CoquilleGestion } from "@/components/gestion/Coquille";
import { exigerAdmin } from "@/lib/auth/roles";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "Administration — Starnote", robots: { index: false } };

export default async function LayoutAdmin({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) notFound();
  await exigerAdmin();
  return (
    <CoquilleGestion
      titre="Administration"
      liens={[
        { href: "/admin", label: "Établissements" },
        { href: "/admin/commerciaux", label: "Commerciaux" },
        { href: "/admin/reglages", label: "Réglages" },
        { href: "/admin/pages-legales", label: "Pages légales" },
      ]}
    >
      {children}
    </CoquilleGestion>
  );
}
