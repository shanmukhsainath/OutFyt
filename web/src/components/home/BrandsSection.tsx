"use client";
import { motion } from "framer-motion";
import { brands } from "@/lib/mockData";

export function BrandsSection() {
  return (
    <section className="py-10 border-y border-zinc-800 bg-zinc-950/50">
      <div className="max-w-[1400px] mx-auto px-4 md:px-6">
        <p className="text-center text-xs text-zinc-500 font-semibold uppercase tracking-widest mb-8">
          Top brands with exclusive OutFyt discounts
        </p>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
          {brands.map((brand, i) => (
            <motion.div
              key={brand.id}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="flex flex-col items-center gap-3 p-4 bg-zinc-900 rounded-2xl border border-zinc-800 hover:border-violet-500/40 hover:bg-zinc-800 transition-all cursor-pointer group"
            >
              <span className="text-xl md:text-2xl font-extrabold text-zinc-300 group-hover:text-white tracking-tighter transition-colors">
                {brand.logo}
              </span>
              {brand.discount && (
                <span className="text-[10px] text-emerald-400 font-semibold text-center leading-tight">
                  {brand.discount}
                </span>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
