import { fetchProducts } from "@/lib/api";
import { mapDJProducts } from "@/lib/apiMapper";
import { HeroSection } from "@/components/home/HeroSection";
import { CategoryBar } from "@/components/home/CategoryBar";
import { TrendingSection } from "@/components/home/TrendingSection";
import { DealsSection } from "@/components/home/DealsSection";
import { AIRecoSection } from "@/components/home/AIRecoSection";
import { BrandsSection } from "@/components/home/BrandsSection";
import { CreatorsSection } from "@/components/home/CreatorsSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { Product } from "@/types";

export default async function HomePage() {
  // Fetch real products server-side (cached 5 min)
  let products: Product[] = [];
  try {
    const fashionCategories = [
      "mens-shirts",
      "womens-dresses",
      "tops",
      "mens-shoes",
      "womens-shoes",
    ];

    // Fetch 2 categories in parallel for speed
    const [shirts, dresses, tops, mensShoes, womensShoes] = await Promise.all(
      fashionCategories.map((cat) =>
        fetchProducts({ category: cat, limit: 8 }).then((r) => mapDJProducts(r.products))
      )
    );

    products = [...shirts, ...dresses, ...tops, ...mensShoes, ...womensShoes];
  } catch {
    // Fallback to empty — components handle empty state gracefully
    products = [];
  }

  const trending = products.filter((p) => p.isTrending).slice(0, 8);
  const newArrivals = products.filter((p) => p.isNew).slice(0, 4);
  const deals = products.filter((p) => p.discount >= 10).slice(0, 4);
  const aiPicks = [...products].sort((a, b) => (b.aiMatch ?? 0) - (a.aiMatch ?? 0)).slice(0, 4);

  return (
    <>
      <HeroSection />
      <CategoryBar />
      <TrendingSection trending={trending} newArrivals={newArrivals} />
      <DealsSection deals={deals} />
      <AIRecoSection aiProducts={aiPicks} />
      <BrandsSection />
      <CreatorsSection />
      <TestimonialsSection />
    </>
  );
}
