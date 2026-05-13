"use client";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Product } from "@/types";
import { ProductCard } from "@/components/shop/ProductCard";

interface AIRecoSectionProps {
  aiProducts: Product[];
}

export function AIRecoSection({ aiProducts }: AIRecoSectionProps) {
  if (aiProducts.length === 0) return null;

  return (
    <section className="py-12">
      <div className="max-w-[1400px] mx-auto px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-violet-900/60 via-violet-800/40 to-cyan-900/40 border border-violet-500/20 p-6 md:p-10 mb-10"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/20 rounded-full blur-[80px] pointer-events-none" />
          <div className="relative z-10 max-w-2xl">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-violet-300" />
              <span className="text-violet-300 text-sm font-semibold uppercase tracking-wider">Powered by OutFyt AI</span>
            </div>
            <h2 className="text-2xl md:text-4xl font-extrabold text-white mb-3">
              Styled Just <span className="grad-purple">For You</span>
            </h2>
            <p className="text-zinc-300 text-base leading-relaxed">
              Your AI style profile analyzed your body type, colour palette and occasion preferences. These picks are{" "}
              <strong className="text-white">88–96% match</strong> for your unique fit.
            </p>
          </div>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {aiProducts.slice(0, 4).map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <ProductCard product={product} showAIMatch />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
