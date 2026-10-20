"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Loader2Icon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { deleteFaq, saveFaq } from "@/app/admin/actions";
import { FAQ_CATEGORY_LABEL } from "@/lib/labels";
import type { Faq, FaqCategory } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { FormField, inputClass, NativeSelect, riseClass, riseDelay, StatusPill, textareaClass } from "./ui";
import { cn } from "@/lib/utils";

type Draft = Omit<Faq, "id"> & { id?: string };

const blank = (propertyId: string | null): Draft => ({
  propertyId,
  category: "ownership_legal",
  question: "",
  answer: "",
  showOnHome: false,
  sortOrder: 0,
  isPublished: true,
});

export function FaqManager({
  faqs,
  properties,
  initialProperty,
}: {
  faqs: Faq[];
  properties: { id: string; title: string }[];
  initialProperty: string | null;
}) {
  const router = useRouter();
  const [scope, setScope] = useState<string>(initialProperty ?? "global");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();

  const propertyId = scope === "global" ? null : scope;
  const visible = faqs.filter((f) => f.propertyId === propertyId).sort((a, b) => a.sortOrder - b.sortOrder);

  function save() {
    if (!draft) return;
    startTransition(async () => {
      const result = await saveFaq(draft);
      if (result.ok) {
        toast.success(result.message ?? "Saved");
        setDraft(null);
        setErrors({});
        router.refresh();
      } else {
        setErrors(result.fieldErrors ?? {});
        toast.error(result.message);
      }
    });
  }

  function remove(f: Faq) {
    if (!window.confirm(`Delete "${f.question}"? This can't be undone.`)) return;
    startTransition(async () => {
      const result = await deleteFaq(f.id);
      if (result.ok) {
        toast.success(result.message ?? "Deleted");
        router.refresh();
      } else toast.error(result.message);
    });
  }

  return (
    <div className="grid gap-8">
      <div className={cn("flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between", riseClass)} style={riseDelay(1)}>
        <FormField label="Showing" htmlFor="scope" className="sm:w-96">
          <NativeSelect id="scope" value={scope} onChange={(e) => setScope(e.target.value)}>
            <option value="global">Site-wide FAQ (FAQ page & home)</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                Property: {p.title}
              </option>
            ))}
          </NativeSelect>
        </FormField>
        <Button size="lg" className="h-11 px-4" onClick={() => setDraft(blank(propertyId))}>
          <PlusIcon /> Add question
        </Button>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-6 py-14 text-center text-sm text-muted-foreground">
          No questions yet. Add the ones buyers ask you most on WhatsApp.
        </p>
      ) : (
        <ul className="divide-y divide-border border-y border-border">
          {visible.map((f, n) => (
            <li key={f.id} className={cn("grid grid-cols-[minmax(0,1fr)_auto] gap-4 py-5", riseClass)} style={riseDelay(n + 2)}>
              <div className="min-w-0">
                <p className="text-[1.0625rem] leading-snug font-medium tracking-[-0.015em]">{f.question}</p>
                <p className="mt-1.5 line-clamp-2 max-w-prose text-sm leading-relaxed text-muted-foreground">{f.answer}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <StatusPill>{FAQ_CATEGORY_LABEL[f.category]}</StatusPill>
                  {f.showOnHome && (
                    <StatusPill tone="primary">On home</StatusPill>
                  )}
                  {!f.isPublished && <StatusPill tone="warning">Hidden</StatusPill>}
                </div>
              </div>
              <div className="flex shrink-0 gap-1">
                <Button variant="ghost" className="size-11 md:size-9" aria-label={`Edit: ${f.question}`} onClick={() => setDraft({ ...f })}>
                  <PencilIcon />
                </Button>
                <Button variant="ghost" className="size-11 hover:bg-destructive/10 hover:text-destructive md:size-9" aria-label={`Delete: ${f.question}`} onClick={() => remove(f)} disabled={pending}>
                  <Trash2Icon />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={draft !== null} onOpenChange={(open) => !open && setDraft(null)}>
        <DialogContent className="gap-6 bg-card sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-[1.375rem] font-light tracking-[-0.025em]">{draft?.id ? "Edit question" : "New question"}</DialogTitle>
            <DialogDescription>Write it the way buyers ask it; answer plainly in two to four sentences.</DialogDescription>
          </DialogHeader>
          {draft && (
            <div className="grid gap-4">
              <FormField label="Question" htmlFor="q" error={errors.question}>
                <Input id="q" value={draft.question} onChange={(e) => setDraft({ ...draft, question: e.target.value })} className={inputClass} />
              </FormField>
              <FormField label="Answer" htmlFor="a" error={errors.answer}>
                <Textarea id="a" rows={6} value={draft.answer} onChange={(e) => setDraft({ ...draft, answer: e.target.value })} className={textareaClass} />
              </FormField>
              <div className="grid gap-4 sm:grid-cols-[1fr_100px]">
                <FormField label="Category" htmlFor="c">
                  <NativeSelect id="c" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as FaqCategory })}>
                    {Object.entries(FAQ_CATEGORY_LABEL).map(([k, l]) => (
                      <option key={k} value={k}>
                        {l}
                      </option>
                    ))}
                  </NativeSelect>
                </FormField>
                <FormField label="Order" htmlFor="o">
                  <Input id="o" inputMode="numeric" value={String(draft.sortOrder)} onChange={(e) => setDraft({ ...draft, sortOrder: Number(e.target.value.replace(/\D/g, "")) || 0 })} className={inputClass} />
                </FormField>
              </div>
              <div className="flex flex-wrap gap-6">
                {draft.propertyId === null && (
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
                    <Switch checked={draft.showOnHome} onCheckedChange={(v) => setDraft({ ...draft, showOnHome: v })} /> Show on home page
                  </label>
                )}
                <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
                  <Switch checked={draft.isPublished} onCheckedChange={(v) => setDraft({ ...draft, isPublished: v })} /> Published
                </label>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" size="lg" className="h-11 px-4" onClick={() => setDraft(null)}>
              Cancel
            </Button>
            <Button size="lg" className="h-11 px-5" onClick={save} disabled={pending}>
              {pending && <Loader2Icon className="animate-spin" />} Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
