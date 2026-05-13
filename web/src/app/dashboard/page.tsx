"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { sampleOrders, products } from "@/lib/mockData";
import { useWishlistStore, useCartStore } from "@/lib/store";
import { ProductCard } from "@/components/shop/ProductCard";
import {
  ScanFace, Heart, Package, Sparkles, User,
  MapPin, ChevronRight, CheckCircle, Clock, Truck, Home
} from "lucide-react";

const STATUS_STEPS = [
  { key: "placed", label: "Order Placed", icon: CheckCircle },
  { key: "packed", label: "Packed", icon: Package },
  { key: "shipped", label: "Picked Up", icon: Truck },
  { key: "out_for_delivery", label: "Out for Delivery", icon: Truck },
  { key: "delivered", label: "Delivered", icon: Home },
];

const STATUS_ORDER = ["placed", "packed", "shipped", "out_for_delivery", "delivered"];

export default function DashboardPage() {
  const { ids } = useWishlistStore();
  const { addItem, openCart } = useCartStore();
  const wishlistProducts = products.filter((p) => ids.has(p.id));
  const aiProducts = products.slice(0, 4);

  return (
    <div className="min-h-screen bg-of-black pb-16">
      <div className="bg-gradient-to-b from-zinc-900/60 to-transparent py-8 px-4 md:px-6 border-b border-zinc-800">
        <div className="max-w-[1400px] mx-auto flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center">
            <User className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white">My Dashboard</h1>
            <p className="text-sm text-zinc-400">Welcome back! Your style, your way.</p>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-8 space-y-10">

        {/* AI Avatar Card */}
        <section>
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <ScanFace className="w-5 h-5 text-violet-400" /> AI Avatar
          </h2>
          <div className="bg-gradient-to-r from-violet-900/40 to-cyan-900/30 border border-violet-500/20 rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6">
            <div className="w-24 h-24 rounded-2xl bg-violet-500/20 border-2 border-violet-500/40 flex items-center justify-center shrink-0">
              <ScanFace className="w-12 h-12 text-violet-300" />
            </div>
            <div className="flex-1 text-center md:text-left">
              <p className="text-white font-bold text-lg mb-1">Create Your AI Avatar</p>
              <p className="text-zinc-400 text-sm mb-4">
                Scan your body to get personalized AI outfit recommendations with fit confidence scores tailored to your measurements and style.
              </p>
              <button className="inline-flex items-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-2xl transition-colors">
                <ScanFace className="w-4 h-4" /> Scan Now
              </button>
            </div>
          </div>
        </section>

        {/* Orders */}
        <section>
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Package className="w-5 h-5 text-violet-400" /> My Orders
          </h2>
          <div className="space-y-4">
            {sampleOrders.map((order) => {
              const currentIdx = STATUS_ORDER.indexOf(order.status);
              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-xs text-zinc-500 font-medium">{order.id}</p>
                      <p className="text-sm font-semibold text-white">{order.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-zinc-500">Total</p>
                      <p className="font-bold text-white">₹{order.total.toLocaleString()}</p>
                    </div>
                  </div>

                  {/* Progress */}
                  <div className="flex items-center gap-1 mb-4 overflow-x-auto pb-1">
                    {STATUS_STEPS.map((step, i) => {
                      const done = i <= currentIdx;
                      return (
                        <div key={step.key} className="flex items-center shrink-0">
                          <div className={`flex flex-col items-center gap-1 ${done ? "text-violet-400" : "text-zinc-600"}`}>
                            <div className={`w-7 h-7 rounded-full flex items-center justify-center border-2 ${done ? "border-violet-500 bg-violet-500/20" : "border-zinc-700"}`}>
                              <step.icon className="w-3.5 h-3.5" />
                            </div>
                            <span className="text-[9px] font-medium whitespace-nowrap">{step.label}</span>
                          </div>
                          {i < STATUS_STEPS.length - 1 && (
                            <div className={`w-8 h-0.5 mx-1 mb-4 rounded ${i < currentIdx ? "bg-violet-500" : "bg-zinc-700"}`} />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Items */}
                  <div className="flex gap-3">
                    {order.items.map((item) => (
                      <div key={`${item.product.id}-${item.size}`} className="relative w-16 h-16 rounded-xl overflow-hidden border border-zinc-700 shrink-0">
                        <Image src={item.product.images[0]} alt={item.product.name} fill className="object-cover" sizes="64px" />
                      </div>
                    ))}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{order.items[0].product.name}</p>
                      {order.items.length > 1 && (
                        <p className="text-xs text-zinc-500">+{order.items.length - 1} more item(s)</p>
                      )}
                      <div className="flex items-center gap-1 mt-1">
                        <MapPin className="w-3 h-3 text-zinc-500" />
                        <p className="text-xs text-zinc-500 truncate">{order.deliveryAddress}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Wishlist */}
        <section>
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Heart className="w-5 h-5 text-red-400" /> Wishlist
            {ids.size > 0 && <span className="text-sm text-zinc-500 font-normal">({ids.size} items)</span>}
          </h2>
          {wishlistProducts.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-10 text-center">
              <Heart className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
              <p className="text-zinc-400 font-medium">Your wishlist is empty</p>
              <p className="text-zinc-500 text-sm mt-1 mb-4">Save items you love to buy them later</p>
              <Link href="/shop" className="inline-flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded-xl text-sm transition-colors">
                Browse Shop <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {wishlistProducts.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </section>

        {/* AI Recommendations */}
        <section>
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-violet-400" /> AI Picks For You
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {aiProducts.map((p) => <ProductCard key={p.id} product={p} showAIMatch />)}
          </div>
        </section>
      </div>
    </div>
  );
}
