import type { Metadata } from "next";
import Faq from "@/components/landing/Faq";
import FinalCta from "@/components/landing/FinalCta";
import GameTeaser from "@/components/landing/GameTeaser";
import Hero from "@/components/landing/Hero";
import HowItWorks from "@/components/landing/HowItWorks";
import Levels from "@/components/landing/Levels";
import PathfinderBand from "@/components/landing/PathfinderBand";
import PathTrail from "@/components/landing/PathTrail";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function LandingPage() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <Levels />
      <PathTrail />
      <GameTeaser />
      <PathfinderBand />
      <Faq />
      <FinalCta />
    </>
  );
}
