"use client";

import { useActionState } from "react";
import { Loader2Icon } from "lucide-react";
import { signIn } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { inputClass } from "./ui";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(signIn, {});
  return (
    <form action={action} className="grid gap-5">
      <input type="hidden" name="next" value={next} />
      <div className="grid gap-2">
        <Label htmlFor="email" className="text-[0.8125rem] font-medium">
          Email
        </Label>
        <Input id="email" name="email" type="email" autoComplete="email" required className={`${inputClass} h-12`} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="password" className="text-[0.8125rem] font-medium">
          Password
        </Label>
        <Input id="password" name="password" type="password" autoComplete="current-password" required className={`${inputClass} h-12`} />
      </div>
      {state.error && (
        <p role="alert" className="rounded-md border border-destructive/20 bg-destructive/[0.06] px-4 py-3 text-sm text-destructive">
          {state.error}
        </p>
      )}
      <Button type="submit" size="xl" disabled={pending} className="mt-1 w-full tracking-normal">
        {pending && <Loader2Icon className="animate-spin" />} Sign in
      </Button>
      <p className="text-label leading-relaxed">Accounts are created by the owner in Supabase. There is no public sign-up.</p>
    </form>
  );
}
