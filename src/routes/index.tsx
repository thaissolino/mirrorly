import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { fbqViewContent } from "@/lib/meta-pixel";
import { Nav } from "@/components/mirrorly/Nav";
import { Hero } from "@/components/mirrorly/Hero";
import { Problem } from "@/components/mirrorly/Problem";
import { Product } from "@/components/mirrorly/Product";
import { HowItWorks } from "@/components/mirrorly/HowItWorks";
import { AppPreview } from "@/components/mirrorly/AppPreview";
import { SocialProof } from "@/components/mirrorly/SocialProof";
import { Pricing } from "@/components/mirrorly/Pricing";
import { FinalCta } from "@/components/mirrorly/FinalCta";
import { Footer } from "@/components/mirrorly/Footer";
import { MirrorlySession } from "@/components/mirrorly/MirrorlySession";
import { Reveal } from "@/components/mirrorly/Reveal";
import { Manifesto } from "@/components/mirrorly/Manifesto";
import { MirrorComparison } from "@/components/mirrorly/MirrorComparison";
import { PremiumWaitlistDialog } from "@/components/mirrorly/PremiumWaitlistDialog";

export const Route = createFileRoute("/")({
  head: () => ({
    links: [
      { rel: "canonical", href: "https://mirrorly.com.br/" },
    ],
  }),
  component: Index,
});

function Index() {
  useEffect(() => {
    fbqViewContent({ content_name: "Landing Page", content_category: "home" });
  }, []);
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-background text-foreground">
      {/* Ambient background orbs to keep transitions fluid between sections */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute left-[10%] top-[40%] h-[500px] w-[500px] rounded-full opacity-30 blur-3xl"
          style={{ background: "radial-gradient(circle, oklch(0.72 0.18 265 / 0.25), transparent 70%)" }}
        />
        <div
          className="absolute right-[5%] top-[120%] h-[600px] w-[600px] rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, oklch(0.78 0.2 290 / 0.22), transparent 70%)" }}
        />
        <div
          className="absolute left-[20%] top-[220%] h-[500px] w-[500px] rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, oklch(0.72 0.18 265 / 0.2), transparent 70%)" }}
        />
      </div>

      <Nav />
      <Hero />
      <Reveal><Problem /></Reveal>
      <div className="bg-surface-elevated">
        <Reveal><Product /></Reveal>
        <Reveal><HowItWorks /></Reveal>
      </div>
      <Reveal><Manifesto /></Reveal>
      <div className="bg-surface-elevated">
        <Reveal><MirrorComparison /></Reveal>
      </div>
      <div className="bg-surface-elevated">
        <Reveal><AppPreview /></Reveal>
        <Reveal><SocialProof /></Reveal>
      </div>
      <Reveal><Pricing /></Reveal>
      <Reveal><FinalCta /></Reveal>
      <Footer />
      <MirrorlySession />
      <PremiumWaitlistDialog origem="landing-modal" />
    </main>
  );
}
