"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { updateInquiryStatus } from "@/app/admin/actions";
import { STATUS_LABEL } from "@/lib/labels";
import type { InquiryStatus } from "@/lib/types";
import { NativeSelect } from "./ui";

export function InquiryStatusSelect({ id, status }: { id: string; status: InquiryStatus }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [pending, startTransition] = useTransition();

  return (
    <NativeSelect
      aria-label="Inquiry status"
      value={value}
      disabled={pending}
      className="h-11 w-full bg-background md:h-10"
      onChange={(e) => {
        const next = e.target.value as InquiryStatus;
        const previous = value;
        setValue(next);
        startTransition(async () => {
          const result = await updateInquiryStatus(id, next);
          if (!result.ok) {
            setValue(previous);
            toast.error(result.message);
          } else {
            toast.success(`Marked as ${STATUS_LABEL[next].toLowerCase()}`);
            router.refresh();
          }
        });
      }}
    >
      {(Object.keys(STATUS_LABEL) as InquiryStatus[]).map((s) => (
        <option key={s} value={s}>
          {STATUS_LABEL[s]}
        </option>
      ))}
    </NativeSelect>
  );
}
