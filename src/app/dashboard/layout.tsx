import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { getRequestLocale } from "@/lib/i18n-server";

export default async function Layout({ children }: { children: React.ReactNode }) {
  return <DashboardShell locale={await getRequestLocale()}>{children}</DashboardShell>;
}
