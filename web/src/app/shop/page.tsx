"use client";
import { useState, useEffect, useCallback } from "react";
import { FilterSidebar } from "@/components/shop/FilterSidebar";
import { SortBar } from "@/components/shop/SortBar";
import { ProductCard } from "@/components/shop/ProductCard";
import { SkeletonCard } from "@/components/ui/SkeletonCard";
import { useShopStore } from "@/lib/store";
import { fetchProducts } from "@/lib/api";
import { mapDJProducts } from "@/lib/apiMapper";
import { Product } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import { X, RefreshCw } from "lucide-react";
import { FASHION_CATEGORIES } from "@/lib/api";

const ALL_CATEGORY = "all";

export default function ShopPage() {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState(ALL_CATEGORY);
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const { sort, filters } = useShopStore();
  const PAGE_SIZE = 20;

  const load = useCallback(
    async (reset = false) => {
      setLoading(true);
      setError(null);
      const skip = reset ? 0 : page * PAGE_SIZE;
      try {
        // Determine sort params
        let sortBy: string | undefined;
        let order: "asc" | "desc" | undefined;
        if (sort === "price_asc") { sortBy = "price"; order = "asc"; }
        else if (sort === "price_desc") { sortBy = "price"; order = "desc"; }
        else if (sort === "rating") { sortBy = "rating"; order = "desc"; }

        const res = await fetchProducts({
          limit: PAGE_SIZE,
          skip,
          category: activeCategory !== ALL_CATEGORY ? activeCategory : undefined,
          q: searchInput.trim() || undefined,
          sortBy,
          order,
        });

        const mapped = mapDJProducts(res.products);
        setProducts((prev) => reset ? mapped : [...prev, ...mapped]);
        setHasMore(skip + res.products.length < res.total);
        if (reset) setPage(0);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load products");
      } finally {
        setLoading(false);
      }
    },
    [activeCategory, searchInput, sort, page]
  );

  // Reload when category, search or sort changes
  useEffect(() => {
    load(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCategory, searchInput, sort]);

  // Client-side filter on loaded products
  const filtered = products.filter((p) => {
    if (filters.brands.length > 0 && !filters.brands.includes(p.brand)) return false;
    if (filters.sizes.length > 0 && !p.sizes.some((s) => filters.sizes.includes(s))) return false;
    if (filters.colors.length > 0 && !p.colors.some((c) => filters.colors.includes(c))) return false;
    if (filters.rating !== null && p.rating < filters.rating) return false;
    if (p.price < filters.priceRange[0] || p.price > filters.priceRange[1]) return false;
    return true;
  });

  // Client-side sort for popularity/newest (not supported by API directly)
  const sorted = [...filtered];
  if (sort === "newest") sorted.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
  if (sort === "popularity") sorted.sort((a, b) => b.reviewCount - a.reviewCount);

  return (
    <div className="min-h-screen bg-of-black">
      {/* Page header */}
      <div className="bg-gradient-to-b from-zinc-900/80 to-transparent py-6 px-4 md:px-6 border-b border-zinc-800/50">
        <div className="max-w-[1400px] mx-auto">
          <h1 className="text-2xl md:text-3xl font-extrabold text-white mb-1">Shop</h1>
          <p className="text-sm text-zinc-400">Live products · AI try-on · 60–90 min delivery</p>
        </div>
      </div>

      {/* Category pills (horizontal scroll) */}
      <div className="sticky top-[88px] z-30 bg-zinc-950/90 backdrop-blur-xl border-b border-zinc-800">
        <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-3">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            <button
              onClick={() => setActiveCategory(ALL_CATEGORY)}
              className={`shrink-0 px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
                activeCategory === ALL_CATEGORY
                  ? "bg-white text-black border-white"
                  : "border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white"
              }`}
            >
              All
            </button>
            {FASHION_CATEGORIES.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => setActiveCategory(cat.slug)}
                className={`shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold border transition-all whitespace-nowrap ${
                  activeCategory === cat.slug
                    ? "bg-violet-600 text-white border-violet-600"
                    : "border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white"
                }`}
              >
                <span>{cat.icon}</span>
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 md:px-6 pb-16 pt-4">
        {/* Search bar */}
        <div className="mb-4">
          <div className="relative max-w-lg">
            <input
              type="text"
              placeholder="Search products…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-700 focus:border-violet-500 text-white placeholder:text-zinc-500 rounded-2xl px-5 py-3 text-sm outline-none transition-colors"
            />
            {searchInput && (
              <button
                onClick={() => setSearchInput("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <SortBar count={sorted.length} onMobileFilter={() => setMobileFiltersOpen(true)} />

        <div className="flex gap-6">
          {/* Desktop sidebar */}
          <div className="hidden lg:block">
            <FilterSidebar />
          </div>

          {/* Products */}
          <div className="flex-1 min-w-0">
            {error && (
              <div className="flex flex-col items-center justify-center py-16 text-center gap-4">
                <p className="text-red-400 font-medium">{error}</p>
                <button
                  onClick={() => load(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-zinc-800 rounded-xl text-sm text-zinc-300 hover:text-white"
                >
                  <RefreshCw className="w-4 h-4" /> Retry
                </button>
              </div>
            )}

            {!error && sorted.length === 0 && !loading ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <p className="text-4xl mb-4">😔</p>
                <p className="text-xl font-bold text-white mb-2">No products found</p>
                <p className="text-zinc-400 text-sm">Try a different category or search term</p>
              </div>
            ) : (
              <>
                <motion.div layout className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                  <AnimatePresence>
                    {sorted.map((product, i) => (
                      <motion.div
                        key={product.id}
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.25, delay: i < 12 ? i * 0.04 : 0 }}
                      >
                        <ProductCard product={product} showAIMatch />
                      </motion.div>
                    ))}
                    {loading &&
                      Array.from({ length: 8 }).map((_, i) => (
                        <div key={`sk-${i}`}><SkeletonCard /></div>
                      ))}
                  </AnimatePresence>
                </motion.div>

                {/* Load more */}
                {hasMore && !loading && (
                  <div className="flex justify-center mt-10">
                    <button
                      onClick={() => { setPage((p) => p + 1); load(); }}
                      className="px-8 py-3 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white font-semibold rounded-2xl transition-colors flex items-center gap-2"
                    >
                      <RefreshCw className="w-4 h-4" /> Load More
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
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
