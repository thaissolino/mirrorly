import { Home, Brain, MessageCircle, Trophy, TrendingUp, type LucideIcon } from "lucide-react";

export type AppTab = "inicio" | "mentores" | "reflexo" | "ranking" | "evolucao";

type Item = {
  id: AppTab;
  label: string;
  icon: LucideIcon;
};

const ITEMS: Item[] = [
  { id: "inicio", label: "Início", icon: Home },
  { id: "mentores", label: "Mentores", icon: Brain },
  { id: "reflexo", label: "Reflexo", icon: MessageCircle },
  { id: "ranking", label: "Ranking", icon: Trophy },
  { id: "evolucao", label: "Evolução", icon: TrendingUp },
];

/**
 * Bottom navigation premium — estilo aplicativo nativo.
 * O item "Reflexo" é o centro destacado, com glow primary.
 * Demais itens usam pill discreta no estado ativo.
 */
export function AppBottomNav({
  active,
  onChange,
}: {
  active: AppTab;
  onChange: (tab: AppTab) => void;
}) {
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.06] bg-[oklch(0.10_0.012_270)]/95 backdrop-blur-xl"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="mx-auto grid w-full max-w-2xl grid-cols-5 items-end gap-1 px-3 pb-2 pt-2 sm:px-6">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          const isCenter = item.id === "reflexo";

          if (isCenter) {
            return (
              <li key={item.id} className="flex justify-center">
                <button
                  type="button"
                  onClick={() => onChange(item.id)}
                  aria-label={item.label}
                  aria-current={isActive ? "page" : undefined}
                  className="group relative -mt-6 flex flex-col items-center gap-1"
                >
                  <span
                    className="relative flex h-14 w-14 items-center justify-center rounded-full text-white shadow-[0_12px_30px_-8px_oklch(0.72_0.18_265_/_0.85)] transition-transform duration-300 group-hover:-translate-y-[2px] group-active:scale-95"
                    style={{
                      backgroundImage:
                        "linear-gradient(135deg, oklch(0.72 0.18 265) 0%, oklch(0.68 0.22 295) 100%)",
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-1 -z-10 rounded-full bg-primary/40 blur-md"
                    />
                    <Icon className="h-6 w-6" />
                  </span>
                  <span
                    className={
                      "text-[10px] font-medium tracking-tight transition " +
                      (isActive ? "text-primary" : "text-foreground/55")
                    }
                  >
                    {item.label}
                  </span>
                </button>
              </li>
            );
          }

          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onChange(item.id)}
                aria-label={item.label}
                aria-current={isActive ? "page" : undefined}
                className="group relative flex w-full flex-col items-center gap-1 py-1.5"
              >
                <span
                  className={
                    "flex h-9 w-12 items-center justify-center rounded-2xl transition " +
                    (isActive
                      ? "bg-primary/15 text-primary ring-1 ring-primary/30"
                      : "text-foreground/55 group-hover:text-foreground/80")
                  }
                >
                  <Icon className="h-5 w-5" strokeWidth={isActive ? 2.2 : 1.8} />
                </span>
                <span
                  className={
                    "text-[10px] font-medium tracking-tight transition " +
                    (isActive ? "text-primary" : "text-foreground/55")
                  }
                >
                  {item.label}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}