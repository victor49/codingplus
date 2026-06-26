import { LandingFooter, LandingNav } from "@/components/landing/LandingChrome";
import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { Process } from "@/components/landing/Process";
import { Faq } from "@/components/landing/Faq";
import { CtaSection } from "@/components/landing/CtaSection";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <LandingNav />
      <main>
        <Hero />
        <Features />
        <Process />
        <Faq />
        <CtaSection />
      </main>
      <LandingFooter />
    </div>
  );
}
