"use client";
import { LayoutGrid, List, SlidersHorizontal } from "lucide-react";
import { useShopStore } from "@/lib/store";
import { SortOption } from "@/types";

const SORTS: { value: SortOption; label: string }[] = [
  { value: "relevance", label: "Relevance" },
  { value: "popularity", label: "Popularity" },
  { value: "newest", label: "New Arrivals" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Customer Rating" },
];

interface SortBarProps {
  count: number;
  onMobileFilter?: () => void;
}

export function SortBar({ count, onMobileFilter }: SortBarProps) {
  const { sort, setSort, filters } = useShopStore();

  const activeFiltersCount =
    filters.brands.length +
    filters.sizes.length +
    filters.colors.length +
    (filters.rating ? 1 : 0) +
    (filters.delivery ? 1 : 0);

  return (
    <div className="flex items-center justify-between gap-4 py-4 mb-4 border-b border-zinc-800">
      <div className="flex items-center gap-3">
        <button
          onClick={onMobileFilter}
          className="lg:hidden flex items-center gap-2 px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-sm font-medium text-zinc-300 hover:text-white hover:border-zinc-500 transition-all relative"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
          {activeFiltersCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-violet-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
              {activeFiltersCount}
            </span>
          )}
        </button>
        <p className="text-sm text-zinc-400">
          <strong className="text-white">{count.toLocaleString()}</strong> products
        </p>
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden sm:block text-sm text-zinc-500">Sort by:</span>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortOption)}
          className="bg-zinc-900 border border-zinc-700 text-white text-sm rounded-xl px-3 py-2 outline-none focus:border-violet-500 transition-colors cursor-pointer"
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
