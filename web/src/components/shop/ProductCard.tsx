"use client";
import Image from "next/image";
import Link from "next/link";
import { Heart, Sparkles, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { Product } from "@/types";
import { useCartStore, useWishlistStore } from "@/lib/store";
import { StarRating } from "@/components/ui/StarRating";
import { Badge } from "@/components/ui/Badge";

interface ProductCardProps {
  product: Product;
  showAIMatch?: boolean;
  showDealBadge?: boolean;
}

export function ProductCard({ product, showAIMatch, showDealBadge }: ProductCardProps) {
  const { toggle, has } = useWishlistStore();
  const { addItem } = useCartStore();
  const isWishlisted = has(product.id);

  return (
    <div className="group relative flex flex-col bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden hover:border-zinc-700 hover:shadow-xl hover:shadow-black/40 transition-all duration-300">
      {/* Image */}
      <Link href={`/product/${product.id}`} className="relative aspect-[3/4] block bg-zinc-800 overflow-hidden">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width:640px) 50vw, (max-width:1024px) 33vw, 25vw"
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {showDealBadge && (
            <Badge variant="red" size="xs">
              🔥 DEAL
            </Badge>
          )}
          {product.isNew && <Badge variant="neon" size="xs">NEW</Badge>}
          {product.isTrending && <Badge variant="amber" size="xs">🔥 Trending</Badge>}
        </div>

        {/* Discount badge */}
        <div className="absolute top-2 right-2 bg-green-500 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-lg">
          -{product.discount}%
        </div>

        {/* Wishlist */}
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={(e) => { e.preventDefault(); toggle(product.id); }}
          className={`absolute bottom-3 right-3 w-8 h-8 rounded-xl glass flex items-center justify-center border transition-all ${
            isWishlisted ? "border-red-400 bg-red-500/20" : "border-white/20"
          } opacity-0 group-hover:opacity-100`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? "fill-red-400 text-red-400" : "text-white"}`} />
        </motion.button>

        {/* Quick Add overlay */}
        <div className="absolute bottom-3 left-3 right-12 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button
            onClick={(e) => {
              e.preventDefault();
              addItem(product, product.sizes[0] ?? "Free", product.colors[0] ?? "Default");
            }}
            className="w-full py-2 bg-white text-black text-xs font-bold rounded-xl hover:bg-zinc-100 transition-colors"
          >
            Quick Add
          </button>
        </div>

        {/* AI match badge */}
        {(showAIMatch || product.aiMatch) && product.aiMatch && (
          <div className="absolute top-8 right-2 bg-violet-500/90 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-lg flex items-center gap-0.5">
            <Sparkles className="w-2.5 h-2.5" /> {product.aiMatch}%
          </div>
        )}
      </Link>

      {/* Info */}
      <div className="p-3 flex flex-col flex-1">
        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-0.5">{product.brand}</p>
        <Link href={`/product/${product.id}`}>
          <h3 className="text-sm font-semibold text-zinc-200 group-hover:text-white transition-colors line-clamp-2 leading-snug mb-2">
            {product.name}
          </h3>
        </Link>

        <StarRating rating={product.rating} count={product.reviewCount} />

        <div className="flex items-center gap-2 mt-2">
          <span className="font-extrabold text-white text-base">₹{product.price.toLocaleString()}</span>
          <span className="text-xs text-zinc-500 line-through">₹{product.originalPrice.toLocaleString()}</span>
        </div>

        {/* Delivery */}
        <div className="flex items-center gap-1 mt-1.5">
          <Zap className="w-3 h-3 text-green-400 shrink-0" />
          <span className="text-[10px] text-green-400 font-medium">{product.deliveryEta}</span>
        </div>
      </div>
    </div>
  );
}
