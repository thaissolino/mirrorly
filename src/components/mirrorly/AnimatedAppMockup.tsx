import { useEffect, useState } from "react";
import screen1 from "@/assets/app-screen-1.jpg";
import screen2 from "@/assets/app-screen-2.jpg";
import screen3 from "@/assets/app-screen-3.jpg";
import screen4 from "@/assets/app-screen-4.jpg";
import screen5 from "@/assets/app-screen-5.jpg";
import screen6 from "@/assets/app-screen-6.jpg";

const SCREENS = [
  { src: screen1, label: "Início" },
  { src: screen2, label: "Mentores" },
  { src: screen3, label: "Reflexo" },
  { src: screen4, label: "Ranking" },
  { src: screen5, label: "Evolução" },
  { src: screen6, label: "Relatório" },
];

/**
 * Mockup animado: celular único exibindo, em ordem, as telas reais
 * do app Mirrorly (Início → Mentores → Reflexo → Ranking → Evolução).
 */
export function AnimatedAppMockup() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setIdx((i) => (i + 1) % SCREENS.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-md">
      {/* glows ambientes */}
      <div
        className="pointer-events-none absolute inset-x-10 -bottom-10 h-44 rounded-full bg-primary/30 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-10 left-1/2 h-64 w-[80%] -translate-x-1/2 rounded-full opacity-60 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, oklch(0.72 0.18 265 / 0.35), transparent 70%)",
        }}
        aria-hidden="true"
      />

      <div className="animate-float-slow relative mx-auto w-[82%] max-w-[320px]">
        <div className="relative aspect-[9/19.5] overflow-hidden rounded-[2rem] border border-white/15 bg-[oklch(0.10_0.012_270)] p-1.5 shadow-[0_30px_80px_-20px_oklch(0_0_0_/_0.85)]">
          {/* notch */}
          <div className="absolute left-1/2 top-1.5 z-30 h-4 w-16 -translate-x-1/2 rounded-full bg-black/80" />

          {/* tela */}
          <div className="relative h-full w-full overflow-hidden rounded-[1.6rem] bg-[oklch(0.06_0.012_270)]">
            {SCREENS.map((s, i) => (
              <img
                key={i}
                src={s.src}
                alt={`Tela ${s.label} do Mirrorly`}
                className="absolute inset-0 h-full w-full object-cover object-top transition-all duration-700 ease-out"
                style={{
                  opacity: i === idx ? 1 : 0,
                  transform:
                    i === idx
                      ? "translateY(0px) scale(1)"
                      : "translateY(8px) scale(0.985)",
                }}
                aria-hidden={i !== idx}
                loading={i === 0 ? "eager" : "lazy"}
              />
            ))}
          </div>
        </div>

        {/* dots */}
        <div className="mt-4 flex items-center justify-center gap-1.5">
          {SCREENS.map((s, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Ir para tela ${s.label}`}
              onClick={() => setIdx(i)}
              className="h-1.5 rounded-full transition-all duration-300"
              style={{
                width: i === idx ? 22 : 6,
                background:
                  i === idx
                    ? "linear-gradient(90deg, oklch(0.72 0.18 265), oklch(0.68 0.22 305))"
                    : "oklch(1 0 0 / 0.18)",
                boxShadow:
                  i === idx ? "0 0 12px oklch(0.72 0.18 265 / 0.6)" : "none",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
