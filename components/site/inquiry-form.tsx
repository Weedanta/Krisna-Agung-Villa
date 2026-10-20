"use client";

import Script from "next/script";
import { useActionState, useEffect, useId, useRef, useState, useSyncExternalStore, startTransition, type FormEvent } from "react";
import { CheckIcon, Loader2Icon } from "lucide-react";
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
  "3-6m": "In 3 to 6 months",
  ">6m": "Later than 6 months",
};

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

function localToday() {
  return new Intl.DateTimeFormat("en-CA").format(new Date());
}

const noopSubscribe = () => () => {};

type Chip = { label: string; intent: InquiryIntent; message: string };

/** A pill-shaped choice built on a native radio, so arrow keys and forms work as usual. */
const choiceClass =
  "relative flex min-h-12 cursor-pointer items-center rounded-lg border px-4 py-3 text-sm transition-colors duration-300 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent";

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
  // Browser-only values: empty during server render, filled in after hydration.
  const timezone = useSyncExternalStore(noopSubscribe, () => Intl.DateTimeFormat().resolvedOptions().timeZone, () => "");
  const today = useSyncExternalStore(noopSubscribe, localToday, () => "");

  useEffect(() => {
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
      <div role="status" className="flex animate-rise flex-col items-start gap-5 py-4">
        <span className="grid size-12 place-items-center rounded-full bg-success text-card">
          <CheckIcon className="size-5" strokeWidth={2} aria-hidden="true" />
        </span>
        <h3 className="text-h2 text-balance">Thank you. Your message is with us.</h3>
        <p className="max-w-lg text-body text-muted-foreground">
          {responsePromise} during service hours. If it&apos;s urgent, WhatsApp is the fastest way to reach us.
        </p>
        <Button asChild variant="outline" size="xl" className="rounded-full">
          <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="size-4" /> Open WhatsApp
          </a>
        </Button>
      </div>
    );
  }

  const fieldClass = "h-12 rounded-lg bg-card px-4 text-base md:text-sm";

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-8" aria-describedby={`${uid}-promise`}>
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
            Or start from a common question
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

      {intent === "viewing" && (
        <div className="grid animate-rise gap-6 rounded-xl bg-secondary p-5 sm:grid-cols-2 md:p-6">
          <div className="grid content-start gap-2">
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
          <fieldset className="grid content-start gap-2" aria-describedby={err("viewingMode") ? `${uid}-mode-err` : undefined}>
            <legend className="mb-2 text-sm font-medium">How would you like to view?</legend>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["onsite", "On site"],
                  ["video", "Video call"],
                ] as const
              ).map(([value, label]) => (
                <label
                  key={value}
                  className={cn(
                    choiceClass,
                    "justify-center border-input bg-card has-checked:border-foreground has-checked:bg-foreground has-checked:text-card",
                  )}
                >
                  <input type="radio" name="viewingMode" value={value} className="sr-only" />
                  {label}
                </label>
              ))}
            </div>
            {err("viewingMode") && <FieldError id={`${uid}-mode-err`}>{err("viewingMode")}</FieldError>}
            {timezone && <p className="text-sm text-muted-foreground">We&apos;ll suggest times in your time zone ({timezone}).</p>}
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
          label="WhatsApp or phone (optional)"
          name="phone"
          type="tel"
          id={`${uid}-phone`}
          placeholder="+61 412 345 678"
          autoComplete="tel"
          className={fieldClass}
        />
        <Field label="Country (optional)" name="country" id={`${uid}-country`} autoComplete="country-name" className={fieldClass} />
        <Field label="Budget (optional)" name="budgetRange" id={`${uid}-budget`} placeholder="e.g. EUR 300k to 400k" className={fieldClass} />
        <div className="grid content-start gap-2">
          <Label htmlFor={`${uid}-timeline`}>When do you plan to decide? (optional)</Label>
          <select
            id={`${uid}-timeline`}
            name="purchaseTimeline"
            defaultValue=""
            className="h-12 rounded-lg border border-input bg-card px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"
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
          placeholder={propertyTitle ? `Your question about ${propertyTitle}` : "How can we help?"}
          aria-invalid={Boolean(err("message"))}
          aria-describedby={err("message") ? `${uid}-message-err` : undefined}
          className="min-h-36 rounded-lg bg-card px-4 py-3 text-base md:text-sm"
        />
        {err("message") && <FieldError id={`${uid}-message-err`}>{err("message")}</FieldError>}
      </div>

      <div className="grid gap-2">
        <label className="flex cursor-pointer items-start gap-3 text-sm text-muted-foreground">
          <input
            type="checkbox"
            name="consent"
            className="mt-0.5 size-5 shrink-0 accent-(--foreground)"
            aria-invalid={Boolean(err("consent"))}
            aria-describedby={err("consent") ? `${uid}-consent-err` : undefined}
          />
          <span>
            I agree that Villa Krisna Agung may use these details to answer my inquiry, as described in the{" "}
            <a href="/privacy" className="text-accent underline decoration-accent/35 underline-offset-4 hover:decoration-accent">
              privacy policy
            </a>
            .
          </span>
        </label>
        {err("consent") && <FieldError id={`${uid}-consent-err`}>{err("consent")}</FieldError>}
      </div>

      {TURNSTILE_SITE_KEY && <div className="cf-turnstile" data-sitekey={TURNSTILE_SITE_KEY} data-theme="light" />}

      {state.status === "error" && state.message && (
        <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {state.message}
        </p>
      )}

      <div className="flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p id={`${uid}-promise`} className="text-sm text-muted-foreground">
          {responsePromise}, 08:00-20:00 WITA.
        </p>
        <Button type="submit" size="xl" disabled={pending} className="rounded-full sm:min-w-56">
          {pending ? <Loader2Icon className="animate-spin" aria-hidden="true" /> : null}
          {pending ? "Sending..." : intent === "viewing" ? "Request a viewing" : "Send message"}
        </Button>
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
    <div className="grid content-start gap-2">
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
