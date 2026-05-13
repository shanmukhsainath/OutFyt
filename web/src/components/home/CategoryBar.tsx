"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { categories } from "@/lib/mockData";

export function CategoryBar() {
  return (
    <section className="py-8 border-b border-zinc-800 bg-zinc-950/80 sticky top-[88px] z-30 backdrop-blur-xl">
      <div className="max-w-[1400px] mx-auto px-4 md:px-6">
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 -mx-2 px-2">
          {categories.map((cat, i) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link
                href={`/shop?category=${cat.id}`}
                className="flex flex-col items-center gap-2 shrink-0 group"
              >
                <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-zinc-900 border border-zinc-800 group-hover:border-violet-500/50 flex items-center justify-center text-2xl transition-all group-hover:bg-zinc-800 group-hover:scale-105 group-hover:shadow-lg group-hover:shadow-violet-500/10">
                  {cat.icon}
                </div>
                <span className="text-xs font-medium text-zinc-400 group-hover:text-white transition-colors whitespace-nowrap">
                  {cat.name}
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
