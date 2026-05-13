import { HeroSection } from "@/components/home/HeroSection";
import { CategoryBar } from "@/components/home/CategoryBar";
import { TrendingSection } from "@/components/home/TrendingSection";
import { DealsSection } from "@/components/home/DealsSection";
import { AIRecoSection } from "@/components/home/AIRecoSection";
import { BrandsSection } from "@/components/home/BrandsSection";
import { CreatorsSection } from "@/components/home/CreatorsSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CategoryBar />
      <TrendingSection />
      <DealsSection />
      <AIRecoSection />
      <BrandsSection />
      <CreatorsSection />
      <TestimonialsSection />
    </>
  );
}
