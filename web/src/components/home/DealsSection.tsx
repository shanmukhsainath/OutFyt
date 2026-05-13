"use client";
import { motion } from "framer-motion";
import { CountdownTimer } from "@/components/ui/CountdownTimer";
import { ProductCard } from "@/components/shop/ProductCard";
import { Flame } from "lucide-react";
import { Product } from "@/types";

interface DealsSectionProps {
  deals: Product[];
}

export function DealsSection({ deals }: DealsSectionProps) {
  if (deals.length === 0) return null;
  const endMs = 4 * 3600000 + 23 * 60000 + 15000;

  return (
    <section className="py-10 bg-gradient-to-r from-red-950/30 via-zinc-950 to-orange-950/20 border-y border-zinc-800">
      <div className="max-w-[1400px] mx-auto px-4 md:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center shadow-lg shadow-red-500/30">
              <Flame className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-extrabold text-white">Flash Deals</h2>
              <p className="text-xs text-zinc-400">Limited time offers · Up to 60% off</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-zinc-400 font-medium">Ends in:</span>
            <CountdownTimer targetMs={endMs} />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {deals.slice(0, 4).map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07 }}
            >
              <ProductCard product={product} showDealBadge />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
