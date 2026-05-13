"use client";
import { useState, useEffect, useRef } from "react";
import { use } from "react";
import { useCartStore, useWishlistStore } from "@/lib/store";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart, ShoppingBag, Zap, MapPin, Sparkles,
  ChevronLeft, ChevronRight, ZoomIn, Truck, RotateCcw,
  ShieldCheck, RefreshCw
} from "lucide-react";
import { AITryOnPanel } from "@/components/product/AITryOnPanel";
import { StarRating } from "@/components/ui/StarRating";
import { Badge } from "@/components/ui/Badge";
import { ProductCard } from "@/components/shop/ProductCard";
import { SkeletonCard } from "@/components/ui/SkeletonCard";
import { fetchProductById, fetchProducts } from "@/lib/api";
import { mapDJProductToProduct, mapDJProducts } from "@/lib/apiMapper";
import { Product } from "@/types";
import { reviews } from "@/lib/mockData";

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const [product, setProduct] = useState<Product | null>(null);
  const [similar, setSimilar] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);

  const { addItem, openCart } = useCartStore();
  const { toggle, has } = useWishlistStore();

  const [imgIdx, setImgIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [activeTab, setActiveTab] = useState<"desc" | "reviews" | "ai" | "tryon">("desc");
  const [tryOnPersonFile, setTryOnPersonFile] = useState<File | null>(null);
  const [tryOnPersonPreview, setTryOnPersonPreview] = useState<string | null>(null);
  const tryOnUploadRef = useRef<HTMLInputElement>(null);

  const isLoading = !product || product.id !== id;

  useEffect(() => {
    fetchProductById(id)
      .then(async (djProduct) => {
        const p = mapDJProductToProduct(djProduct);
        setProduct(p);
        setSelectedColor(p.colors[0] ?? "");
        setImgIdx(0);
        setSelectedSize("");
        // Fetch similar from same category
        const simRes = await fetchProducts({ category: djProduct.category, limit: 8 });
        setSimilar(
          mapDJProducts(simRes.products).filter((s) => s.id !== p.id).slice(0, 4)
        );
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load product"));
  }, [id]);

  const isWishlisted = product ? has(product.id) : false;

  function handleAddToCart() {
    if (!product) return;
    if (!selectedSize) { alert("Please select a size"); return; }
    addItem(product, selectedSize, selectedColor);
    openCart();
  }

  function handleTryOnClick() {
    setActiveTab("tryon");
    tryOnUploadRef.current?.click();
  }

  function handleTryOnUpload(file: File) {
    setTryOnPersonFile(file);
    setTryOnPersonPreview(URL.createObjectURL(file));
    setActiveTab("tryon");
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-of-black pb-16">
        <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-8">
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="animate-pulse aspect-square rounded-3xl bg-zinc-900" />
            <div className="space-y-4 animate-pulse">
              {[100, 60, 40, 80, 120, 60].map((w, i) => (
                <div key={i} className={`h-${i === 0 ? 8 : 5} bg-zinc-800 rounded-xl`} style={{ width: `${w}%` }} />
              ))}
            </div>
          </div>
          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !product) {
    return (
      <div className="min-h-screen bg-of-black flex flex-col items-center justify-center gap-4 text-center px-4">
        <p className="text-4xl">😔</p>
        <p className="text-xl font-bold text-white">Product not found</p>
        <p className="text-zinc-400 text-sm">{error}</p>
        <div className="flex gap-3 mt-4">
          <Link href="/shop" className="px-5 py-2.5 bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded-xl text-sm transition-colors">
            Back to Shop
          </Link>
          <button
            onClick={() => { setProduct(null); setSimilar([]); setError(null); }}
            className="flex items-center gap-2 px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white font-semibold rounded-xl text-sm transition-colors"
          >
            <RefreshCw className="w-4 h-4" /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-of-black pb-16">
      {/* Breadcrumb */}
      <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-4">
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-white transition-colors">Shop</Link>
          <span>/</span>
          <Link href={`/shop?category=${product.category}`} className="hover:text-white transition-colors capitalize">
            {product.category.replace(/-/g, " ")}
          </Link>
          <span>/</span>
          <span className="text-zinc-300 truncate">{product.name}</span>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 md:px-6">
        <div className="grid lg:grid-cols-2 gap-8 xl:gap-12">

          {/* Gallery */}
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
                    fill
                    className="object-cover"
                    sizes="(max-width:1024px) 100vw, 50vw"
                    priority
                    unoptimized // DummyJSON images are .webp with varied hostnames
                  />
                </motion.div>
              </AnimatePresence>

              {/* Arrows */}
              {product.images.length > 1 && (
                <>
                  <button
                    onClick={() => setImgIdx((i) => (i - 1 + product.images.length) % product.images.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 glass rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20"
                  >
                    <ChevronLeft className="w-5 h-5 text-white" />
                  </button>
                  <button
                    onClick={() => setImgIdx((i) => (i + 1) % product.images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 glass rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20"
                  >
                    <ChevronRight className="w-5 h-5 text-white" />
                  </button>
                </>
              )}
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                <button className="w-9 h-9 glass rounded-xl flex items-center justify-center">
                  <ZoomIn className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>

            {/* Thumbnails */}
            <div className="flex gap-3 flex-wrap">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setImgIdx(i)}
                  className={`relative w-18 h-18 w-[72px] h-[72px] rounded-xl overflow-hidden border-2 transition-all ${
                    i === imgIdx ? "border-violet-500" : "border-zinc-700 hover:border-zinc-500"
                  }`}
                >
                  <Image src={img} alt="" fill className="object-cover" sizes="72px" unoptimized />
                </button>
              ))}
            </div>
          </div>

          {/* Info panel */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <Badge variant="purple">{product.brand}</Badge>
                {product.isNew && <Badge variant="neon">NEW</Badge>}
                {product.isTrending && <Badge variant="amber">🔥 Trending</Badge>}
                <Badge variant="default" size="xs">{product.category.replace(/-/g, " ")}</Badge>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white leading-tight mb-3">
                {product.name}
              </h1>
              <StarRating rating={product.rating} count={product.reviewCount} size="md" />
            </div>

            {/* Price */}
            <div className="flex items-center gap-4 flex-wrap">
              <span className="text-3xl font-extrabold text-white">₹{product.price.toLocaleString()}</span>
              <span className="text-lg text-zinc-500 line-through">₹{product.originalPrice.toLocaleString()}</span>
              <span className="bg-green-500/20 text-green-400 font-bold text-sm px-2 py-0.5 rounded-lg">
                {product.discount}% off
              </span>
            </div>

            {/* AI CTA — scrolls to try-on tab */}
            <button
              onClick={handleTryOnClick}
              className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl border font-bold transition-all glass border-violet-500/40 text-white hover:bg-violet-500/10"
            >
              <Sparkles className="w-5 h-5 text-violet-400" />
              Try with AI Avatar
              {product.aiMatch && (
                <span className="text-xs text-violet-300 font-semibold">{product.aiMatch}% match</span>
              )}
            </button>
            <input
              ref={tryOnUploadRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleTryOnUpload(e.target.files[0])}
            />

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
                <button className="text-xs text-violet-400 hover:text-violet-300 transition-colors">Size Guide</button>
              </div>
              <div className="flex gap-2 flex-wrap">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSelectedSize(s)}
                    className={`min-w-[56px] py-2.5 px-3 rounded-xl border text-sm font-semibold transition-all ${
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
                onClick={() => product && toggle(product.id)}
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
                <ShoppingBag className="w-5 h-5" /> Add to Cart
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
                  <p className="text-xs text-zinc-400">{product.storeDistance} away · In stock: {product.inStock ? "Yes" : "Limited"}</p>
                </div>
              </div>
              <div className="flex items-center gap-6 pt-1 border-t border-zinc-800 flex-wrap">
                <span className="flex items-center gap-1.5 text-xs text-zinc-400"><RotateCcw className="w-3.5 h-3.5" /> 15-day returns</span>
                <span className="flex items-center gap-1.5 text-xs text-zinc-400"><ShieldCheck className="w-3.5 h-3.5" /> 100% Genuine</span>
                <span className="flex items-center gap-1.5 text-xs text-zinc-400"><Truck className="w-3.5 h-3.5" /> Express shipping</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-12">
          <div className="flex border-b border-zinc-800 mb-6 overflow-x-auto scrollbar-hide">
            {(["desc", "reviews", "ai", "tryon"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`shrink-0 px-6 py-3 text-sm font-semibold border-b-2 transition-all ${
                  activeTab === tab ? "border-violet-500 text-white" : "border-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {tab === "desc" ? "Description"
                  : tab === "reviews" ? `Reviews (${product.reviewCount.toLocaleString()})`
                  : tab === "ai" ? "AI Insights"
                  : <span className="flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5" /> AI Try-On</span>}
              </button>
            ))}
          </div>

          {activeTab === "desc" && (
            <p className="text-zinc-300 leading-relaxed max-w-2xl">{product.description}</p>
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
                        {r.verified && <span className="text-[10px] text-green-400 bg-green-400/10 px-1.5 py-0.5 rounded font-semibold">✓ Verified</span>}
                      </div>
                      <StarRating rating={r.rating} />
                    </div>
                    <span className="ml-auto text-xs text-zinc-500">{r.date}</span>
                  </div>
                  <p className="text-sm font-semibold text-white mb-1">{r.title}</p>
                  <p className="text-sm text-zinc-400 leading-relaxed">{r.body}</p>
                  {r.images?.map((img, i) => (
                    <div key={i} className="mt-3 relative w-16 h-16 rounded-xl overflow-hidden border border-zinc-700 inline-block mr-2">
                      <Image src={img} alt="review" fill className="object-cover" sizes="64px" />
                    </div>
                  ))}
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
                  Based on your body measurements and style profile, this <strong className="text-white">{product.name}</strong> has a{" "}
                  <strong className="text-violet-300">{product.aiMatch ?? 85}% fit confidence</strong>. The silhouette complements your body type, and
                  the {product.colors[0]} tone pairs perfectly with your skin tone from your AI avatar scan.
                </p>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
                <p className="text-sm font-semibold text-white mb-3">Pair it with:</p>
                <div className="flex gap-2 flex-wrap">
                  {["White Sneakers", "Slim Fit Jeans", "Leather Belt", "Minimalist Watch"].map((item) => (
                    <span key={item} className="px-3 py-1.5 bg-zinc-800 border border-zinc-700 rounded-xl text-xs text-zinc-300">{item}</span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "tryon" && (
            <div className="max-w-lg">
              <AITryOnPanel
                key={tryOnPersonFile?.name ?? "empty"}
                productImage={product.images[0]}
                productName={product.name}
                aiMatch={product.aiMatch}
                initialPersonFile={tryOnPersonFile}
                initialPersonPreview={tryOnPersonPreview}
              />
            </div>
          )}
        </div>

        {/* Similar products */}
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
