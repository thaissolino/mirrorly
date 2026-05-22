import { cn } from "@/lib/utils";

interface SectionDividerProps {
  className?: string;
  /** Optional symbol shown in the center node. When omitted, divider is a clean line + dot. */
  glyph?: string;
}

/**
 * Decorative horizontal divider used between major sections of the /app page.
 * Pure visual element, no semantic role.
 */
export function SectionDivider({ className, glyph }: SectionDividerProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative mx-auto my-1 flex h-6 w-full max-w-sm items-center justify-center px-8",
        className,
      )}
    >
      <span className="absolute inset-x-6 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-white/8 to-transparent" />
      {glyph ? (
        <span className="relative flex h-6 w-6 items-center justify-center rounded-full border border-primary/20 bg-[oklch(0.11_0.012_270)] font-display text-[9px] font-medium tracking-[0.18em] text-primary/70">
          {glyph}
        </span>
      ) : (
        <span className="relative h-1 w-1 rounded-full bg-primary/50 shadow-[0_0_12px_2px_oklch(0.72_0.18_265_/_0.45)]" />
      )}
    </div>
  );
}