import { cn } from "@/lib/utils";
export function Logo({ markOnly = false, className }: { markOnly?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        viewBox="0 0 32 32"
        className="size-8 shrink-0 text-brand"
        fill="none"
        aria-hidden="true"
      >
        <path d="M5 7h22v11l-7 7H5V7Z" fill="currentColor" />
        <path
          d="m9 12 7 5 7-5M20 25v-7h7"
          stroke="var(--brand-foreground)"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
      {!markOnly && (
        <span className="text-lg font-bold tracking-[-0.03em]">
          Inbox<span className="font-medium text-muted-foreground">Pilot</span>
        </span>
      )}
    </span>
  );
}
