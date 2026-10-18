"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Loader2Icon } from "lucide-react";
import { saveSettings } from "@/app/admin/actions";
import type { SiteSettings } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField, inputClass, Panel } from "./ui";

export function SettingsForm({ settings, demo }: { settings: SiteSettings; demo: boolean }) {
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget).entries());
    startTransition(async () => {
      const result = await saveSettings(values);
      if (result.ok) {
        setErrors({});
        toast.success(result.message ?? "Saved");
        router.refresh();
      } else {
        setErrors(result.fieldErrors ?? {});
        toast.error(result.message);
      }
    });
  }

  const field = (name: string, label: string, defaultValue: string | number, hint?: string, type = "text") => (
    <FormField label={label} htmlFor={name} error={errors[name]} hint={hint}>
      <Input id={name} name={name} type={type} defaultValue={String(defaultValue)} className={inputClass} aria-invalid={Boolean(errors[name])} />
    </FormField>
  );

  return (
    <form onSubmit={onSubmit} className="grid gap-6">
      {demo && (
        <p className="rounded-lg border border-warning/40 bg-warning/10 px-4 py-3 text-sm">Demo mode: changes are not saved until Supabase is connected.</p>
      )}

      <Panel title="Contact & promise" description="Shown in the header, footer, contact page and next to every form.">
        <div className="grid gap-5 sm:grid-cols-2">
          {field("whatsapp", "WhatsApp number", `+${settings.whatsapp}`, "With country code, e.g. +62 812 3456 7890")}
          {field("email", "Email", settings.email, undefined, "email")}
          {field("serviceHours", "Service hours", settings.serviceHours)}
          {field("responsePromise", "Response promise", settings.responsePromise, "Keep it realistic — visitors will hold you to it.")}
          <FormField label="Office address" htmlFor="address" className="sm:col-span-2">
            <Input id="address" name="address" defaultValue={settings.address} className={inputClass} />
          </FormField>
        </div>
      </Panel>

      <Panel title="Exchange rates" description="1 IDR in each currency. Used for the “≈ €…” estimates next to prices.">
        <div className="grid gap-5 sm:grid-cols-4">
          {field("fxEUR", "EUR", settings.fxRates.EUR)}
          {field("fxUSD", "USD", settings.fxRates.USD)}
          {field("fxAUD", "AUD", settings.fxRates.AUD)}
          {field("fxUpdatedAt", "Rate date", settings.fxRates.updatedAt, undefined, "date")}
        </div>
      </Panel>

      <Panel title="Home page hero">
        <div className="grid gap-5 sm:grid-cols-2">
          {field("heroHeadline", "Headline", settings.hero.headline)}
          {field("heroEmphasis", "Emphasised words (italic)", settings.hero.emphasis)}
          <FormField label="Sub-headline" htmlFor="heroSubheadline" className="sm:col-span-2">
            <Textarea id="heroSubheadline" name="heroSubheadline" rows={3} defaultValue={settings.hero.subheadline} className="bg-card" />
          </FormField>
          <FormField label="Hero image URL" htmlFor="heroImageUrl" error={errors.heroImageUrl} hint="Leave empty to keep the current photo." className="sm:col-span-2">
            <Input id="heroImageUrl" name="heroImageUrl" defaultValue="" placeholder={settings.hero.imageUrl} className={inputClass} />
          </FormField>
        </div>
      </Panel>

      <Panel title="Company">
        <div className="grid gap-5 sm:grid-cols-2">
          {field("companyName", "Company name", settings.companyName)}
          {field("tagline", "Tagline", settings.tagline)}
          {field("nib", "Business registration (NIB)", settings.nib)}
          {field("foundedYear", "Founded", settings.foundedYear)}
          {field("instagram", "Instagram URL", settings.socials.instagram ?? "")}
          {field("facebook", "Facebook URL", settings.socials.facebook ?? "")}
        </div>
      </Panel>

      <div>
        <Button type="submit" size="xl" disabled={pending}>
          {pending && <Loader2Icon className="animate-spin" />} Save settings
        </Button>
      </div>
    </form>
  );
}
