"use client";
import { ChevronDown, ChevronUp, SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";
import { useShopStore } from "@/lib/store";

const BRANDS = ["UrbanVibe", "DenimCo", "StepLab", "TailorMade", "Bloom", "Basics", "Carry Studio"];
const SIZES_CLOTHING = ["XS", "S", "M", "L", "XL", "XXL"];
const SIZES_SHOES = ["6", "7", "8", "9", "10", "11"];
const COLORS = ["Black", "White", "Navy", "Olive", "Beige", "Charcoal", "Indigo", "Cream"];
const RATINGS = [4, 3, 2, 1];
const DELIVERY = ["Same Day", "Next Day", "2-3 Days"];

function Section({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-zinc-800 pb-4 mb-4">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full text-left mb-3"
      >
        <span className="text-sm font-semibold text-white">{title}</span>
        {open ? <ChevronUp className="w-4 h-4 text-zinc-400" /> : <ChevronDown className="w-4 h-4 text-zinc-400" />}
      </button>
      {open && <div className="space-y-2">{children}</div>}
    </div>
  );
}

function CheckItem({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex items-center gap-2.5 cursor-pointer group">
      <div
        onClick={onChange}
        className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
          checked ? "bg-violet-500 border-violet-500" : "border-zinc-600 group-hover:border-zinc-400"
        }`}
      >
        {checked && <span className="text-white text-[10px] font-bold">✓</span>}
      </div>
      <span className="text-sm text-zinc-400 group-hover:text-zinc-200 transition-colors">{label}</span>
    </label>
  );
}

export function FilterSidebar({ onClose }: { onClose?: () => void }) {
  const { filters, setFilter, resetFilters } = useShopStore();

  function toggleArray<T>(arr: T[], val: T): T[] {
    return arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val];
  }

  const hasActive =
    filters.brands.length > 0 ||
    filters.sizes.length > 0 ||
    filters.colors.length > 0 ||
    filters.rating !== null ||
    filters.delivery !== null ||
    filters.priceRange[0] > 0 ||
    filters.priceRange[1] < 10000;

  return (
    <aside className="w-64 shrink-0">
      <div className="sticky top-[148px] bg-zinc-900 border border-zinc-800 rounded-2xl p-5 max-h-[calc(100vh-180px)] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-violet-400" />
            <span className="font-bold text-white">Filters</span>
          </div>
          <div className="flex gap-2">
            {hasActive && (
              <button
                onClick={resetFilters}
                className="text-xs text-red-400 hover:text-red-300 font-medium transition-colors"
              >
                Clear All
              </button>
            )}
            {onClose && (
              <button onClick={onClose} className="p-1 text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Price Range */}
        <Section title="Price Range">
          <div className="space-y-3">
            <input
              type="range"
              min={0}
              max={10000}
              step={100}
              value={filters.priceRange[1]}
              onChange={(e) => setFilter("priceRange", [filters.priceRange[0], +e.target.value])}
              className="w-full accent-violet-500"
            />
            <div className="flex justify-between text-xs text-zinc-400">
              <span>₹{filters.priceRange[0].toLocaleString()}</span>
              <span>₹{filters.priceRange[1].toLocaleString()}</span>
            </div>
          </div>
        </Section>

        {/* Brands */}
        <Section title="Brand">
          {BRANDS.map((b) => (
            <CheckItem
              key={b}
              label={b}
              checked={filters.brands.includes(b)}
              onChange={() => setFilter("brands", toggleArray(filters.brands, b))}
            />
          ))}
        </Section>

        {/* Sizes */}
        <Section title="Size" defaultOpen={false}>
          <div className="flex flex-wrap gap-2">
            {[...SIZES_CLOTHING, ...SIZES_SHOES].map((s) => (
              <button
                key={s}
                onClick={() => setFilter("sizes", toggleArray(filters.sizes, s))}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                  filters.sizes.includes(s)
                    ? "bg-violet-500 border-violet-500 text-white"
                    : "border-zinc-700 text-zinc-400 hover:border-zinc-500"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </Section>

        {/* Colors */}
        <Section title="Color" defaultOpen={false}>
          <div className="flex flex-wrap gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setFilter("colors", toggleArray(filters.colors, c))}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                  filters.colors.includes(c)
                    ? "bg-violet-500 border-violet-500 text-white"
                    : "border-zinc-700 text-zinc-400 hover:border-zinc-500"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </Section>

        {/* Rating */}
        <Section title="Customer Rating" defaultOpen={false}>
          {RATINGS.map((r) => (
            <button
              key={r}
              onClick={() => setFilter("rating", filters.rating === r ? null : r)}
              className={`flex items-center gap-2 w-full text-left rounded-lg px-2 py-1.5 transition-colors ${
                filters.rating === r ? "bg-violet-500/20 text-violet-300" : "text-zinc-400 hover:text-white"
              }`}
            >
              <span className="text-amber-400">{"★".repeat(r)}</span>
              <span className="text-xs">& above</span>
            </button>
          ))}
        </Section>

        {/* Delivery */}
        <Section title="Delivery Speed" defaultOpen={false}>
          {DELIVERY.map((d) => (
            <CheckItem
              key={d}
              label={d}
              checked={filters.delivery === d}
              onChange={() => setFilter("delivery", filters.delivery === d ? null : d)}
            />
          ))}
        </Section>
      </div>
    </aside>
  );
}
