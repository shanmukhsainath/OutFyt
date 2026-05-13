"use client";
import { useState } from "react";
import { notFound } from "next/navigation";
import { use } from "react";
import { products, reviews } from "@/lib/mockData";
import { useCartStore, useWishlistStore } from "@/lib/store";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart, ShoppingBag, Zap, MapPin, Star, Sparkles,
  ChevronLeft, ChevronRight, ZoomIn, Truck, RotateCcw,
  ShieldCheck, Upload, ScanFace
} from "lucide-react";
import { StarRating } from "@/components/ui/StarRating";
import { Badge } from "@/components/ui/Badge";
import { ProductCard } from "@/components/shop/ProductCard";

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const product = products.find((p) => p.id === id);
  if (!product) { notFound(); return null; }

  const similar = products.filter((p) => p.id !== id && p.category === product.category).slice(0, 4);
  const { addItem, openCart } = useCartStore();
  const { toggle, has } = useWishlistStore();
  const isWishlisted = has(product.id);

  const [imgIdx, setImgIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState(product.colors[0] ?? "");
  const [activeTab, setActiveTab] = useState<"desc" | "reviews" | "ai">("desc");
  const [tryOnActive, setTryOnActive] = useState(false);

  function handleAddToCart() {
    if (!selectedSize) { alert("Please select a size"); return; }
    addItem(product!, selectedSize, selectedColor);
    openCart();
  }

  return (
    <div className="min-h-screen bg-of-black pb-16">
      {/* Breadcrumb */}
      <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-4">
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <Link href="/" className="hover:text-white">Home</Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-white">Shop</Link>
          <span>/</span>
          <span className="text-zinc-300 truncate">{product.name}</span>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 md:px-6">
        <div className="grid lg:grid-cols-2 gap-8 xl:gap-12">

          {/* Left: Gallery */}
          <div className="space-y-4">
            <div className="relative aspect-square rounded-3xl overflow-hidden bg-zinc-900 border border-zinc-800 group">
              <AnimatePresence mode="wait">
                <motion.div
                  key={imgIdx}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="absolute inset-0"
                >
                  <Image
                    src={product.images[imgIdx] ?? product.images[0]}
                    alt={product.name}
                    fill className="object-cover"
                    sizes="(max-width:1024px) 100vw, 50vw"
                    priority
                  />
                </motion.div>
              </AnimatePresence>

              {/* AI try-on overlay */}
              {tryOnActive && (
                <motion.div
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="absolute inset-0 bg-gradient-to-br from-violet-900/60 to-cyan-900/60 flex flex-col items-center justify-center gap-4"
                >
                  <ScanFace className="w-16 h-16 text-violet-300" />
                  <p className="text-white font-bold text-lg">AI Try-On Mode</p>
                  <p className="text-zinc-300 text-sm text-center px-8">
                    Upload your photo to see this on your AI avatar
                  </p>
                  <label className="flex items-center gap-2 px-6 py-3 bg-white text-black font-bold rounded-2xl cursor-pointer hover:bg-zinc-100 transition-colors">
                    <Upload className="w-4 h-4" />
                    Upload Photo
                    <input type="file" accept="image/*" className="hidden" />
                  </label>
                </motion.div>
              )}

              {/* Nav arrows */}
              {product.images.length > 1 && (
                <>
                  <button
                    onClick={() => setImgIdx((i) => (i - 1 + product.images.length) % product.images.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 glass rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <ChevronLeft className="w-5 h-5 text-white" />
                  </button>
                  <button
                    onClick={() => setImgIdx((i) => (i + 1) % product.images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 glass rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <ChevronRight className="w-5 h-5 text-white" />
                  </button>
                </>
              )}

              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="w-9 h-9 glass rounded-xl flex items-center justify-center">
                  <ZoomIn className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>

            {/* Thumbnails */}
            <div className="flex gap-3">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setImgIdx(i)}
                  className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                    i === imgIdx ? "border-violet-500" : "border-zinc-700 hover:border-zinc-500"
                  }`}
                >
                  <Image src={img} alt="" fill className="object-cover" sizes="80px" />
                </button>
              ))}
            </div>
          </div>

          {/* Right: Product Info */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="purple">{product.brand}</Badge>
                {product.isNew && <Badge variant="neon">NEW</Badge>}
                {product.isTrending && <Badge variant="amber">🔥 Trending</Badge>}
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white leading-tight mb-3">
                {product.name}
              </h1>
              <StarRating rating={product.rating} count={product.reviewCount} size="md" />
            </div>

            {/* Price */}
            <div className="flex items-center gap-4">
              <span className="text-3xl font-extrabold text-white">₹{product.price.toLocaleString()}</span>
              <span className="text-lg text-zinc-500 line-through">₹{product.originalPrice.toLocaleString()}</span>
              <span className="bg-green-500/20 text-green-400 font-bold text-sm px-2 py-0.5 rounded-lg">
                {product.discount}% off
              </span>
            </div>

            {/* AI Try-On CTA */}
            <button
              onClick={() => setTryOnActive(!tryOnActive)}
              className={`w-full flex items-center justify-center gap-3 py-4 rounded-2xl border font-bold transition-all ${
                tryOnActive
                  ? "bg-violet-500/20 border-violet-500 text-violet-300"
                  : "glass border-violet-500/40 text-white hover:bg-violet-500/10"
              }`}
            >
              <Sparkles className="w-5 h-5 text-violet-400" />
              {tryOnActive ? "Exit AI Try-On" : "Try with AI Avatar"}
              {product.aiMatch && (
                <span className="text-xs text-violet-300 font-semibold">
                  {product.aiMatch}% match for you
                </span>
              )}
            </button>

            {/* Color */}
            <div>
              <p className="text-sm font-semibold text-white mb-3">
                Color: <span className="text-zinc-400">{selectedColor}</span>
              </p>
              <div className="flex gap-2 flex-wrap">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => setSelectedColor(c)}
                    className={`px-4 py-2 rounded-xl border text-sm font-medium transition-all ${
                      selectedColor === c
                        ? "bg-white text-black border-white"
                        : "border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Size */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold text-white">
                  Size: <span className="text-zinc-400">{selectedSize || "Not selected"}</span>
                </p>
                <button className="text-xs text-violet-400 hover:text-violet-300">Size Guide</button>
              </div>
              <div className="flex gap-2 flex-wrap">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSelectedSize(s)}
                    className={`w-14 py-2.5 rounded-xl border text-sm font-semibold transition-all ${
                      selectedSize === s
                        ? "bg-violet-500 border-violet-500 text-white"
                        : "border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* CTA buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => toggle(product.id)}
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center transition-all shrink-0 ${
                  isWishlisted
                    ? "bg-red-500/20 border-red-500 text-red-400"
                    : "border-zinc-700 text-zinc-400 hover:border-red-500 hover:text-red-400"
                }`}
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? "fill-red-400" : ""}`} />
              </button>
              <button
                onClick={handleAddToCart}
                className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white font-bold rounded-2xl transition-all"
              >
                <ShoppingBag className="w-5 h-5" />
                Add to Cart
              </button>
              <button
                onClick={handleAddToCart}
                className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-500 hover:to-violet-400 text-white font-bold rounded-2xl transition-all glow-purple"
              >
                Buy Now
              </button>
            </div>

            {/* Delivery info */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-start gap-3">
                <Zap className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-white">{product.deliveryEta}</p>
                  <p className="text-xs text-zinc-400">Free delivery · Express 60–90 min</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-violet-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-white">{product.nearbyStore}</p>
                  <p className="text-xs text-zinc-400">{product.storeDistance} away · In stock</p>
                </div>
              </div>
              <div className="flex items-center gap-6 pt-1 border-t border-zinc-800">
                <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                  <RotateCcw className="w-3.5 h-3.5" /> 15-day returns
                </div>
                <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                  <ShieldCheck className="w-3.5 h-3.5" /> 100% Genuine
                </div>
                <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                  <Truck className="w-3.5 h-3.5" /> Express shipping
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs: Description / Reviews / AI */}
        <div className="mt-12">
          <div className="flex border-b border-zinc-800 mb-6">
            {(["desc", "reviews", "ai"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 text-sm font-semibold border-b-2 transition-all ${
                  activeTab === tab
                    ? "border-violet-500 text-white"
                    : "border-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {tab === "desc" ? "Description" : tab === "reviews" ? `Reviews (${product.reviewCount.toLocaleString()})` : "AI Insights"}
              </button>
            ))}
          </div>

          {activeTab === "desc" && (
            <div className="text-zinc-300 leading-relaxed max-w-2xl">{product.description}</div>
          )}

          {activeTab === "reviews" && (
            <div className="space-y-6 max-w-2xl">
              {reviews.map((r) => (
                <div key={r.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="relative w-10 h-10 rounded-xl overflow-hidden shrink-0">
                      <Image src={r.avatar} alt={r.userName} fill className="object-cover" sizes="40px" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-white">{r.userName}</p>
                        {r.verified && (
                          <span className="text-[10px] text-green-400 font-semibold bg-green-400/10 px-1.5 py-0.5 rounded">✓ Verified</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <StarRating rating={r.rating} />
                        <span className="text-xs text-zinc-500">{r.date}</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-white mb-1">{r.title}</p>
                  <p className="text-sm text-zinc-400 leading-relaxed">{r.body}</p>
                  {r.images && r.images.length > 0 && (
                    <div className="flex gap-2 mt-3">
                      {r.images.map((img, i) => (
                        <div key={i} className="relative w-16 h-16 rounded-xl overflow-hidden border border-zinc-700">
                          <Image src={img} alt="review" fill className="object-cover" sizes="64px" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeTab === "ai" && (
            <div className="max-w-2xl space-y-4">
              <div className="bg-gradient-to-r from-violet-900/40 to-cyan-900/30 border border-violet-500/20 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-5 h-5 text-violet-400" />
                  <p className="font-bold text-white">Why This Suits You</p>
                </div>
                <p className="text-zinc-300 text-sm leading-relaxed">
                  Based on your body measurements and style profile, this {product.name} has a{" "}
                  <strong className="text-violet-300">{product.aiMatch ?? 85}% fit confidence</strong>. The
                  silhouette complements your body type, and the {product.colors[0]} tone pairs perfectly
                  with your skin tone analysis from your AI avatar scan.
                </p>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
                <p className="text-sm font-semibold text-white mb-3">Pair it with:</p>
                <div className="flex gap-2 flex-wrap">
                  {["White Sneakers", "Slim Fit Jeans", "Leather Belt", "Minimalist Watch"].map((item) => (
                    <span key={item} className="px-3 py-1.5 bg-zinc-800 border border-zinc-700 rounded-xl text-xs text-zinc-300">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Similar Products */}
        {similar.length > 0 && (
          <div className="mt-16">
            <h2 className="text-xl font-extrabold text-white mb-6">Similar Products</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {similar.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
