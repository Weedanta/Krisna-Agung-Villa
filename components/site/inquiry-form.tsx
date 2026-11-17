"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { ArrowUpRightIcon, CheckIcon } from "lucide-react";
import { INTENT_LABEL } from "@/lib/labels";
import type { InquiryIntent } from "@/lib/types";
import { buildInquiryMessage, formatPhone, whatsappLink } from "@/lib/whatsapp";
import { currentCampaign, track } from "@/lib/analytics";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ASK_EVENT, type AskDetail } from "./ask";
import { WhatsAppIcon } from "./icons";
import { cn } from "@/lib/utils";

function localToday() {
  return new Intl.DateTimeFormat("en-CA").format(new Date());
}

const noopSubscribe = () => () => {};

type Chip = { label: string; intent: InquiryIntent; message: string };

/** A pill-shaped choice built on a native radio, so arrow keys and forms work as usual. */
const choiceClass =
  "relative flex min-h-12 cursor-pointer items-center rounded-lg border px-4 py-3 text-sm transition-colors duration-300 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent";

/**
 * Inquiry form that hands off to WhatsApp: nothing is stored or emailed. On submit it composes a
 * message from the fields and opens a chat with the sales team, pre-filled and ready to send.
 */
export function InquiryForm({
  propertyTitle,
  villaOptions = [],
  chips = [],
  defaultIntent = "general",
  whatsappNumber,
}: {
  /** On a villa page: the villa the message is about. */
  propertyTitle?: string;
  /** On the contact page: villa types the visitor can pick from. */
  villaOptions?: string[];
  chips?: Chip[];
  defaultIntent?: InquiryIntent;
  whatsappNumber: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const uid = useId();
  const [intent, setIntent] = useState<InquiryIntent>(defaultIntent);
  const [message, setMessage] = useState("");
  // Text filled in by a quick request; sent as the opening line rather than repeated as the message.
  const [preset, setPreset] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [sentHref, setSentHref] = useState<string | null>(null);
  const today = useSyncExternalStore(noopSubscribe, localToday, () => "");

  useEffect(() => {
    const onAsk = (e: Event) => {
      const { intent: i, message: m } = (e as CustomEvent<AskDetail>).detail;
      setIntent(i);
      setMessage(m);
      setPreset(m);
      setNameError(null);
      setSentHref(null);
      setTimeout(() => formRef.current?.querySelector<HTMLInputElement>("input[name=name]")?.focus({ preventScroll: true }), 500);
    };
    window.addEventListener(ASK_EVENT, onAsk);
    return () => window.removeEventListener(ASK_EVENT, onAsk);
  }, []);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const field = (k: string) => String(fd.get(k) ?? "").trim();
    const name = field("name");
    if (name.length < 2) {
      setNameError("Please tell us your name.");
      formRef.current?.querySelector<HTMLInputElement>("input[name=name]")?.focus();
      return;
    }
    setNameError(null);
    const typed = field("message");
    const fromPreset = preset !== "" && typed === preset.trim();
    const villa = propertyTitle ?? field("villa");
    const text = buildInquiryMessage({
      intent,
      name,
      country: field("country"),
      villa,
      preferredDate: field("preferredDate"),
      message: fromPreset ? "" : typed,
      request: fromPreset ? typed : undefined,
      ref: currentCampaign(),
      pageUrl: propertyTitle ? window.location.href.split("#")[0] : undefined,
    });
    const href = whatsappLink(whatsappNumber, text);
    track("generate_lead", { lead_type: intent, villa_type: villa ? villa.split(",")[0] : undefined, page: window.location.pathname });
    // Opened from the submit gesture, so popup blockers allow it; fall back to this tab if not.
    const opened = window.open(href, "_blank", "noopener,noreferrer");
    if (!opened) window.location.href = href;
    setSentHref(href);
  }

  const fieldClass = "h-12 rounded-lg bg-card px-4 text-base md:text-sm";

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-8" aria-describedby={`${uid}-note`}>
      <fieldset>
        <legend className="text-sm font-medium">What would you like to do?</legend>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(Object.keys(INTENT_LABEL) as InquiryIntent[]).map((key) => (
            <label
              key={key}
              className={cn(
                choiceClass,
                intent === key ? "border-foreground bg-foreground text-card" : "border-input bg-card text-foreground hover:border-foreground/50",
              )}
            >
              <input type="radio" name="intent" value={key} checked={intent === key} onChange={() => setIntent(key)} className="sr-only" />
              {INTENT_LABEL[key]}
            </label>
          ))}
        </div>
      </fieldset>

      {chips.length > 0 && (
        <div>
          <p id={`${uid}-chips`} className="text-sm text-muted-foreground">
            Or start from a common request
          </p>
          <div role="group" aria-labelledby={`${uid}-chips`} className="mt-3 flex flex-wrap gap-2">
            {chips.map((c) => (
              <button
                key={c.label}
                type="button"
                aria-pressed={message === c.message}
                onClick={() => {
                  setIntent(c.intent);
                  setMessage(c.message);
                  setPreset(c.message);
                }}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-full border px-4 text-sm transition-colors duration-300",
                  message === c.message ? "border-foreground text-foreground" : "border-border text-muted-foreground hover:border-foreground hover:text-foreground",
                )}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="grid content-start gap-2">
          <Label htmlFor={`${uid}-name`}>Your name</Label>
          <Input
            id={`${uid}-name`}
            name="name"
            required
            autoComplete="name"
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? `${uid}-name-err` : undefined}
            className={fieldClass}
          />
          {nameError && (
            <p id={`${uid}-name-err`} className="text-sm text-destructive">
              {nameError}
            </p>
          )}
        </div>
        <div className="grid content-start gap-2">
          <Label htmlFor={`${uid}-country`}>Country (optional)</Label>
          <Input id={`${uid}-country`} name="country" autoComplete="country-name" className={fieldClass} />
        </div>

        {!propertyTitle && villaOptions.length > 0 && (
          <div className="grid content-start gap-2">
            <Label htmlFor={`${uid}-villa`}>Villa type (optional)</Label>
            <select
              id={`${uid}-villa`}
              name="villa"
              defaultValue=""
              className="h-12 rounded-lg border border-input bg-card px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"
            >
              <option value="">Not sure yet</option>
              {villaOptions.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        )}

        {intent === "viewing" && (
          <div className="grid animate-rise content-start gap-2">
            <Label htmlFor={`${uid}-date`}>Preferred visit date (optional)</Label>
            <Input id={`${uid}-date`} type="date" name="preferredDate" min={today || undefined} className={fieldClass} />
          </div>
        )}
      </div>

      <div className="grid gap-2">
        <Label htmlFor={`${uid}-message`}>Message (optional)</Label>
        <Textarea
          id={`${uid}-message`}
          name="message"
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={propertyTitle ? `Your question about ${propertyTitle}` : "How can we help?"}
          className="min-h-36 rounded-lg bg-card px-4 py-3 text-base md:text-sm"
        />
      </div>

      {sentHref && (
        <div role="status" className="flex animate-rise items-start gap-3 rounded-lg bg-secondary px-5 py-4 text-sm">
          <CheckIcon className="mt-0.5 size-4 shrink-0 text-success" strokeWidth={2} aria-hidden="true" />
          <p>
            WhatsApp should now be open with your message ready. Just press send.{" "}
            <a href={sentHref} target="_blank" rel="noopener noreferrer" className="text-accent underline decoration-accent/35 underline-offset-4 hover:decoration-accent">
              Didn&apos;t open? Tap here.
            </a>
          </p>
        </div>
      )}

      <div className="flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p id={`${uid}-note`} className="text-sm text-muted-foreground">
          Opens WhatsApp to {formatPhone(whatsappNumber)} with your message filled in.
        </p>
        <Button type="submit" size="xl" className="rounded-full sm:min-w-56">
          <WhatsAppIcon className="size-4" />
          {intent === "viewing" ? "Request a site visit" : "Send on WhatsApp"}
          <ArrowUpRightIcon className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </form>
  );
}
