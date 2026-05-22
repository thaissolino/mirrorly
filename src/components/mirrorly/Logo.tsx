import { cn } from "@/lib/utils";
import logoSrc from "@/assets/logo-mirrorly.png";

interface LogoProps {
  className?: string;
  showWordmark?: boolean;
}

export function Logo({ className, showWordmark = true }: LogoProps) {
  void showWordmark;

  const handleLogoClick = () => {
    window.location.href = "/";
  };

  return (
    <div className={cn("flex items-center cursor-pointer", className)} onClick={handleLogoClick}>
      <img src={logoSrc} alt="Mirrorly" className="h-7 w-auto select-none" draggable={false} />
    </div>
  );
}
