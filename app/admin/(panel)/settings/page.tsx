import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/settings-form";
import { getAdminContext } from "@/lib/admin-data";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const [ctx, settings] = await Promise.all([getAdminContext(), getSettings()]);
  return (
    <div className="grid gap-8">
      <AdminPageHeader title="Settings" description="Contact details, exchange rates and home page text — no developer needed." />
      <SettingsForm settings={settings} demo={ctx.demo} />
    </div>
  );
}
