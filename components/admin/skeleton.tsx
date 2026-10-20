import { Skeleton } from "@/components/ui/skeleton";

export function AdminListSkeleton() {
  return (
    <div className="grid gap-8" aria-hidden="true">
      <div className="grid gap-3">
        <Skeleton className="h-11 w-56 bg-secondary/70" />
        <Skeleton className="h-4 w-80 max-w-full bg-secondary/70" />
      </div>
      <div className="grid gap-px overflow-hidden rounded-xl border border-border bg-border">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex items-center gap-4 bg-card p-4">
            <Skeleton className="aspect-[4/3] w-20 shrink-0 bg-secondary/70" />
            <div className="grid flex-1 gap-2">
              <Skeleton className="h-4 w-1/2 bg-secondary/70" />
              <Skeleton className="h-3 w-1/3 bg-secondary/70" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
