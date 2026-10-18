"use client";

import Script from "next/script";
import { useActionState, useEffect, useId, useRef, useState, startTransition, type FormEvent } from "react";
import { CheckCircle2Icon, Loader2Icon } from "lucide-react";
import { submitInquiry, type InquiryState } from "@/app/actions/inquiry";
import { HONEYPOT_FIELD, TIMELINES, validateInquiry } from "@/lib/inquiry-schema";
import { INTENT_LABEL } from "@/lib/labels";
import type { InquiryIntent } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ASK_EVENT, type AskDetail } from "./ask";
import { WhatsAppIcon } from "./icons";
import { cn } from "@/lib/utils";

const TIMELINE_LABEL: Record<(typeof TIMELINES)[number], string> = {
  "<3m": "Within 3 months",
  "3-6m": "3–6 months",
  ">6m": "Later than 6 months",
};

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

function localToday() {
  return new Intl.DateTimeFormat("en-CA").format(new Date());
}

type Chip = { label: string; intent: InquiryIntent; message: string };

export function InquiryForm({
  propertyId,
  propertyTitle,
  source,
  chips = [],
  defaultIntent = "general",
  responsePromise,
  whatsappNumber,
}: {
  propertyId?: string;
  propertyTitle?: string;
  source: "property_page" | "contact_page";
  chips?: Chip[];
  defaultIntent?: InquiryIntent;
  responsePromise: string;
  whatsappNumber: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const uid = useId();
  const [state, formAction, pending] = useActionState<InquiryState, FormData>(submitInquiry, { status: "idle" });
  const [intent, setIntent] = useState<InquiryIntent>(defaultIntent);
  const [message, setMessage] = useState("");
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const [timezone, setTimezone] = useState("");
  const [today, setToday] = useState("");

  useEffect(() => {
    setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone);
    setToday(localToday());
    const onAsk = (e: Event) => {
      const { intent: i, message: m } = (e as CustomEvent<AskDetail>).detail;
      setIntent(i);
      setMessage(m);
      setClientErrors({});
      setTimeout(() => formRef.current?.querySelector<HTMLInputElement>("input[name=name]")?.focus({ preventScroll: true }), 500);
    };
    window.addEventListener(ASK_EVENT, onAsk);
    return () => window.removeEventListener(ASK_EVENT, onAsk);
  }, []);

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
      setMessage("");
      setIntent(defaultIntent);
    }
  }, [state, defaultIntent]);

  const errors = { ...state.fieldErrors, ...clientErrors };
  const err = (field: string) => errors[field];

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const raw: Record<string, unknown> = {};
    for (const [k, v] of fd.entries()) if (typeof v === "string") raw[k] = v;
    // Client check uses the visitor's local date; the server re-checks against Bali time.
    const result = validateInquiry(raw, localToday());
    if (!result.success && !result.spam) {
      setClientErrors(result.fieldErrors);
      const first = Object.keys(result.fieldErrors)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setClientErrors({});
    startTransition(() => formAction(fd));
  }

  if (state.status === "success") {
    return (
      <div role="status" className="flex flex-col items-start gap-4 rounded-xl border border-border bg-card p-8">
        <CheckCircle2Icon className="size-10 text-success" strokeWidth={1.4} />
        <h3 className="font-display text-[2rem] leading-tight">Thank you — your message is with us.</h3>
        <p className="text-body text-muted-foreground">
          {responsePromise} during service hours. If it&apos;s urgent, WhatsApp is the fastest way to reach us.
        </p>
        <Button asChild variant="outline" size="xl">
          <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="size-4" /> Open WhatsApp
          </a>
        </Button>
      </div>
    );
  }

  const fieldClass = "h-12 bg-card px-4 text-base md:text-sm";

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-6" aria-describedby={`${uid}-promise`}>
      {TURNSTILE_SITE_KEY && <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />}
      <input type="hidden" name="propertyId" value={propertyId ?? ""} />
      <input type="hidden" name="source" value={source} />
      <input type="hidden" name="visitorTimezone" value={timezone} />
      {/* Honeypot: hidden from people, tempting for bots */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Company website <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <fieldset>
        <legend className="mb-3 text-sm font-semibold">What would you like to do?</legend>
        <input type="hidden" name="intent" value={intent} />
        <div role="radiogroup" aria-label="Intent" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(Object.keys(INTENT_LABEL) as InquiryIntent[]).map((key) => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={intent === key}
              onClick={() => setIntent(key)}
              className={cn(
                "min-h-12 rounded-md border px-3 py-2 text-left text-sm font-medium transition-colors",
                intent === key ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/50",
              )}
            >
              {INTENT_LABEL[key]}
            </button>
          ))}
        </div>
      </fieldset>

      {chips.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">Quick questions</p>
          <div className="flex flex-wrap gap-2">
            {chips.map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={() => {
                  setIntent(c.intent);
                  setMessage(c.message);
                }}
                className="rounded-full border border-border bg-background px-4 py-2 text-sm transition-colors hover:border-primary hover:text-primary"
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {intent === "viewing" && (
        <div className="grid gap-6 rounded-lg bg-secondary p-5 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor={`${uid}-date`}>Preferred date</Label>
            <Input
              id={`${uid}-date`}
              type="date"
              name="preferredDate"
              min={today || undefined}
              aria-invalid={Boolean(err("preferredDate"))}
              aria-describedby={err("preferredDate") ? `${uid}-date-err` : undefined}
              className={fieldClass}
            />
            {err("preferredDate") && <FieldError id={`${uid}-date-err`}>{err("preferredDate")}</FieldError>}
          </div>
          <fieldset className="grid gap-2">
            <legend className="mb-2 text-sm font-medium">How would you like to view?</legend>
            <div className="flex gap-2">
              {(
                [
                  ["onsite", "On site"],
                  ["video", "Video call"],
                ] as const
              ).map(([value, label]) => (
                <label
                  key={value}
                  className="flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-card text-sm font-medium has-checked:border-primary has-checked:text-primary"
                >
                  <input type="radio" name="viewingMode" value={value} className="accent-(--primary)" />
                  {label}
                </label>
              ))}
            </div>
            {err("viewingMode") && <FieldError>{err("viewingMode")}</FieldError>}
            {timezone && <p className="text-xs text-muted-foreground">We&apos;ll suggest times in your time zone ({timezone}).</p>}
          </fieldset>
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Your name" name="name" id={`${uid}-name`} error={err("name")} required autoComplete="name" className={fieldClass} />
        <Field
          label="Email"
          name="email"
          type="email"
          id={`${uid}-email`}
          error={err("email")}
          required
          autoComplete="email"
          className={fieldClass}
        />
        <Field
          label="WhatsApp / phone (optional)"
          name="phone"
          type="tel"
          id={`${uid}-phone`}
          placeholder="+61 412 345 678"
          autoComplete="tel"
          className={fieldClass}
        />
        <Field label="Country (optional)" name="country" id={`${uid}-country`} autoComplete="country-name" className={fieldClass} />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Budget (optional)" name="budgetRange" id={`${uid}-budget`} placeholder="e.g. €300k–€400k" className={fieldClass} />
        <div className="grid gap-2">
          <Label htmlFor={`${uid}-timeline`}>When are you planning to decide? (optional)</Label>
          <select
            id={`${uid}-timeline`}
            name="purchaseTimeline"
            defaultValue=""
            className="h-12 rounded-md border border-input bg-card px-4 text-base md:text-sm"
          >
            <option value="">Not sure yet</option>
            {TIMELINES.map((t) => (
              <option key={t} value={t}>
                {TIMELINE_LABEL[t]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor={`${uid}-message`}>Message</Label>
        <Textarea
          id={`${uid}-message`}
          name="message"
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={propertyTitle ? `Your question about ${propertyTitle}…` : "How can we help?"}
          aria-invalid={Boolean(err("message"))}
          aria-describedby={err("message") ? `${uid}-message-err` : undefined}
          className="min-h-32 bg-card px-4 py-3 text-base md:text-sm"
        />
        {err("message") && <FieldError id={`${uid}-message-err`}>{err("message")}</FieldError>}
      </div>

      <div className="grid gap-2">
        <label className="flex items-start gap-3 text-sm text-muted-foreground">
          <input type="checkbox" name="consent" className="mt-0.5 size-4 shrink-0 accent-(--primary)" aria-invalid={Boolean(err("consent"))} />
          <span>
            I agree that Villa Krisna Agung may use these details to answer my inquiry, as described in the{" "}
            <a href="/privacy" className="text-primary underline underline-offset-4">
              privacy policy
            </a>
            .
          </span>
        </label>
        {err("consent") && <FieldError>{err("consent")}</FieldError>}
      </div>

      {TURNSTILE_SITE_KEY && <div className="cf-turnstile" data-sitekey={TURNSTILE_SITE_KEY} data-theme="light" />}

      {state.status === "error" && state.message && (
        <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {state.message}
        </p>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Button type="submit" size="xl" disabled={pending} className="sm:min-w-56">
          {pending ? <Loader2Icon className="animate-spin" /> : null}
          {pending ? "Sending…" : intent === "viewing" ? "Request a viewing" : "Send message"}
        </Button>
        <p id={`${uid}-promise`} className="text-sm text-muted-foreground">
          {responsePromise}, 08:00–20:00 WITA.
        </p>
      </div>
    </form>
  );
}

function FieldError({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <p id={id} className="text-sm text-destructive">
      {children}
    </p>
  );
}

function Field({
  label,
  name,
  id,
  error,
  className,
  ...props
}: { label: string; name: string; id: string; error?: string } & React.ComponentProps<"input">) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-err` : undefined}
        className={className}
        {...props}
      />
      {error && <FieldError id={`${id}-err`}>{error}</FieldError>}
    </div>
  );
}
