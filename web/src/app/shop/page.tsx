"use client";
import { useState, useMemo } from "react";
import { FilterSidebar } from "@/components/shop/FilterSidebar";
import { SortBar } from "@/components/shop/SortBar";
import { ProductCard } from "@/components/shop/ProductCard";
import { products } from "@/lib/mockData";
import { useShopStore } from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

export default function ShopPage() {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const { sort, filters } = useShopStore();

  const filtered = useMemo(() => {
    let list = [...products];
    if (filters.brands.length > 0) list = list.filter((p) => filters.brands.includes(p.brand));
    if (filters.sizes.length > 0) list = list.filter((p) => p.sizes.some((s) => filters.sizes.includes(s)));
    if (filters.colors.length > 0) list = list.filter((p) => p.colors.some((c) => filters.colors.includes(c)));
    if (filters.rating !== null) list = list.filter((p) => p.rating >= filters.rating!);
    if (filters.priceRange[1] < 10000) list = list.filter((p) => p.price <= filters.priceRange[1]);
    if (filters.priceRange[0] > 0) list = list.filter((p) => p.price >= filters.priceRange[0]);
    switch (sort) {
      case "price_asc": list.sort((a, b) => a.price - b.price); break;
      case "price_desc": list.sort((a, b) => b.price - a.price); break;
      case "rating": list.sort((a, b) => b.rating - a.rating); break;
      case "newest": list.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0)); break;
      case "popularity": list.sort((a, b) => b.reviewCount - a.reviewCount); break;
    }
    return list;
  }, [sort, filters]);

  return (
    <div className="min-h-screen bg-of-black">
      <div className="bg-gradient-to-b from-zinc-900/80 to-transparent py-6 px-4 md:px-6 mb-2">
        <div className="max-w-[1400px] mx-auto">
          <h1 className="text-2xl md:text-3xl font-extrabold text-white mb-1">All Products</h1>
          <p className="text-sm text-zinc-400">Shop with AI try-on &amp; fast local delivery.</p>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 md:px-6 pb-16">
        <SortBar count={filtered.length} onMobileFilter={() => setMobileFiltersOpen(true)} />
        <div className="flex gap-6">
          <div className="hidden lg:block">
            <FilterSidebar />
          </div>
          <div className="flex-1 min-w-0">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <p className="text-4xl mb-4">😔</p>
                <p className="text-xl font-bold text-white mb-2">No products found</p>
                <p className="text-zinc-400 text-sm">Try adjusting your filters</p>
              </div>
            ) : (
              <motion.div layout className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                <AnimatePresence>
                  {filtered.map((product, i) => (
                    <motion.div
                      key={product.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.3, delay: i < 8 ? i * 0.05 : 0 }}
                    >
                      <ProductCard product={product} showAIMatch />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileFiltersOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-50 lg:hidden"
              onClick={() => setMobileFiltersOpen(false)}
            />
            <motion.div
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="fixed left-0 top-0 bottom-0 w-80 bg-zinc-950 z-50 overflow-y-auto p-4 border-r border-zinc-800 lg:hidden"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-white">Filters</h2>
                <button onClick={() => setMobileFiltersOpen(false)} className="p-2 hover:bg-zinc-800 rounded-xl">
                  <X className="w-5 h-5 text-zinc-400" />
                </button>
              </div>
              <FilterSidebar onClose={() => setMobileFiltersOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
