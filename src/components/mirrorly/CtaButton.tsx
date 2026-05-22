import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface CtaButtonProps {
  children: ReactNode;
  href?: string;
  variant?: "primary" | "ghost" | "outline" | "premium";
  size?: "sm" | "md" | "lg";
  showArrow?: boolean;
  className?: string;
  onClick?: () => void;
}

export function CtaButton({
  children,
  href = "#",
  variant = "primary",
  size = "md",
  showArrow = false,
  className,
  onClick,
}: CtaButtonProps) {
  const sizes = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-sm",
    lg: "px-8 py-4 text-base",
  };

  const variants = {
    primary:
      "bg-foreground text-background hover:bg-foreground/90 shadow-[0_10px_40px_-10px_oklch(0.72_0.18_265_/_0.5)] hover:shadow-[0_10px_60px_-5px_oklch(0.72_0.18_265_/_0.7)]",
    ghost:
      "text-foreground hover:bg-white/5 border border-white/10",
    outline:
      "border border-white/15 text-foreground hover:bg-white/5 backdrop-blur-sm",
    premium:
      "text-white bg-gradient-to-r from-primary via-[oklch(0.72_0.18_285)] to-[oklch(0.68_0.22_305)] shadow-[0_10px_40px_-10px_oklch(0.72_0.18_265_/_0.7)] hover:shadow-[0_14px_50px_-8px_oklch(0.72_0.18_265_/_0.85)] hover:brightness-110",
  };

  return (
    <a
      href={href}
      onClick={(e) => {
        if (!onClick) return;
        // If a real href is provided (non-anchor), let the browser navigate
        // and just fire the side-effect callback. Otherwise treat the button
        // as a pure action trigger.
        if (!href || href === "#") {
          e.preventDefault();
        }
        onClick();
      }}
      className={cn(
        "group inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]",
        sizes[size],
        variants[variant],
        className,
      )}
    >
      {children}
      {showArrow && (
        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
      )}
    </a>
  );
}