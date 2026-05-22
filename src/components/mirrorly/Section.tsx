import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface SectionProps {
  id?: string;
  eyebrow?: string;
  title?: ReactNode;
  className?: string;
  children?: ReactNode;
  centered?: boolean;
}

export function Section({ id, eyebrow, title, className, children, centered = false }: SectionProps) {
  return (
    <section id={id} className={cn("relative px-6 py-20 sm:py-28", className)}>
      <div className={cn("mx-auto max-w-5xl", centered && "text-center")}>
        {eyebrow && (
          <div className={cn("mb-4 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground", centered && "justify-center")}>
            <span className="h-px w-6 bg-gradient-to-r from-transparent to-primary" />
            {eyebrow}
            <span className="h-px w-6 bg-gradient-to-l from-transparent to-primary" />
          </div>
        )}
        {title && (
          <h2 className="mb-10 text-balance text-3xl font-semibold leading-[1.08] tracking-tight sm:mb-12 sm:text-5xl md:text-6xl">
            {title}
          </h2>
        )}
        {children}
      </div>
    </section>
  );
}