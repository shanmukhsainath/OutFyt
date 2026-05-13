"use client";
import { motion } from "framer-motion";
import { ArrowRight, Zap } from "lucide-react";
import Link from "next/link";
import { Product } from "@/types";
import { ProductCard } from "@/components/shop/ProductCard";

interface TrendingSectionProps {
  trending: Product[];
  newArrivals: Product[];
}

export function TrendingSection({ trending, newArrivals }: TrendingSectionProps) {
  if (trending.length === 0 && newArrivals.length === 0) return null;

  return (
    <section className="py-12">
      <div className="max-w-[1400px] mx-auto px-4 md:px-6">
        {trending.length > 0 && (
          <>
            <div className="flex items-end justify-between mb-8">
              <div>
                <div className="flex items-center gap-2 text-violet-400 text-sm font-semibold mb-2">
                  <Zap className="w-4 h-4" /> Trending Now
                </div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-white">
                  What&apos;s Hot Right Now 🔥
                </h2>
              </div>
              <Link
                href="/shop"
                className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-violet-400 hover:text-violet-300 transition-colors group"
              >
                View All <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-12">
              {trending.slice(0, 8).map((product, i) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.4, delay: i * 0.07 }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          </>
        )}

        {newArrivals.length > 0 && (
          <>
            <div className="flex items-end justify-between mb-8">
              <div>
                <div className="flex items-center gap-2 text-cyan-400 text-sm font-semibold mb-2">
                  ✨ Just Dropped
                </div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-white">New Arrivals</h2>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {newArrivals.slice(0, 4).map((product, i) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.4, delay: i * 0.08 }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
