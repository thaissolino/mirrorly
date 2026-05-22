import type { ReactNode } from "react";
import { Nav } from "./Nav";
import { Footer } from "./Footer";

interface PageShellProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
}

export function PageShell({ eyebrow, title, subtitle, children }: PageShellProps) {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-background text-foreground">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute left-[10%] top-[20%] h-[500px] w-[500px] rounded-full opacity-30 blur-3xl"
          style={{ background: "radial-gradient(circle, oklch(0.72 0.18 265 / 0.25), transparent 70%)" }}
        />
        <div
          className="absolute right-[5%] top-[80%] h-[600px] w-[600px] rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, oklch(0.78 0.2 290 / 0.22), transparent 70%)" }}
        />
      </div>

      <Nav />

      <section className="relative px-6 pt-36 pb-12 sm:pt-44">
        <div className="mx-auto max-w-4xl text-center">
          {eyebrow && (
            <div className="mb-4 flex items-center justify-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
              <span className="h-px w-6 bg-gradient-to-r from-transparent to-primary" />
              {eyebrow}
              <span className="h-px w-6 bg-gradient-to-l from-transparent to-primary" />
            </div>
          )}
          <h1 className="text-balance text-3xl font-semibold leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {subtitle}
            </p>
          )}
        </div>
      </section>

      <section className="relative px-6 pb-24">
        <div className="mx-auto max-w-5xl">{children}</div>
      </section>

      <Footer />
    </main>
  );
}

export function ProseBlock({ children }: { children: ReactNode }) {
  return (
    <div className="glass rounded-3xl border border-white/10 bg-white/[0.02] p-8 sm:p-12 space-y-8 text-foreground/85 leading-relaxed">
      {children}
    </div>
  );
}

export function ProseSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="mb-3 text-xl font-semibold text-foreground sm:text-2xl">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
        {children}
      </div>
    </div>
  );
}