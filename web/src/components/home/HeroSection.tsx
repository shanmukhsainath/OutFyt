"use client";
import { motion } from "framer-motion";
import { ArrowRight, ScanFace, Sparkles, Zap, Star, ShieldCheck } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

const HERO_IMAGES = [
  "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900&q=85",
  "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=900&q=85",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=900&q=85",
];

const STATS = [
  { icon: ScanFace, value: "500K+", label: "AI Avatars Created" },
  { icon: Star, value: "4.8★", label: "Average Rating" },
  { icon: Zap, value: "75 min", label: "Avg Delivery Time" },
  { icon: ShieldCheck, value: "100%", label: "Secure Checkout" },
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-of-black pt-6 pb-10 md:pb-16">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-violet-950/40 via-of-black to-cyan-950/20 pointer-events-none" />
      <div className="absolute top-0 left-1/3 w-96 h-96 bg-violet-600/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-[1400px] mx-auto px-4 md:px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center min-h-[70vh]">

          {/* Left copy */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="space-y-6 max-w-xl"
          >
            {/* Pill */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass border border-violet-500/30 text-xs font-semibold text-violet-300"
            >
              <Sparkles className="w-3.5 h-3.5" />
              India&apos;s First AI Fashion Quick-Commerce
              <span className="bg-violet-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">NEW</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.7 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.1] tracking-tight"
            >
              Try it on with
              <span className="block grad-purple mt-1">AI. Buy it.</span>
              <span className="text-white">Get it fast.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="text-lg text-zinc-400 leading-relaxed"
            >
              Create your AI body avatar, virtually try on outfits from local stores, and get them delivered to your door in{" "}
              <strong className="text-white">60–90 minutes</strong>.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <Link
                href="/shop"
                className="flex items-center justify-center gap-2 px-7 py-4 bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-500 hover:to-violet-400 text-white font-bold rounded-2xl transition-all glow-purple text-base"
              >
                <Sparkles className="w-4 h-4" />
                Try AI Now
              </Link>
              <Link
                href="/shop"
                className="flex items-center justify-center gap-2 px-7 py-4 glass border border-white/10 hover:bg-white/10 text-white font-semibold rounded-2xl transition-all text-base"
              >
                Shop Looks <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4"
            >
              {STATS.map((s) => (
                <div key={s.label} className="text-center">
                  <p className="text-xl font-extrabold text-white">{s.value}</p>
                  <p className="text-xs text-zinc-500 mt-0.5">{s.label}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right — fashion editorial collage */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="relative hidden lg:flex items-center justify-center"
          >
            <div className="relative w-full h-[580px]">
              {/* Main image */}
              <div className="absolute top-0 right-0 w-[65%] h-[82%] rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
                <Image src={HERO_IMAGES[0]} alt="Fashion look" fill className="object-cover" sizes="450px" priority />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                {/* AI badge */}
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="glass rounded-2xl p-3 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center shrink-0">
                      <ScanFace className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">AI Try-On Active</p>
                      <p className="text-[10px] text-zinc-400">Fit confidence: 96%</p>
                    </div>
                    <div className="ml-auto flex items-center gap-1">
                      <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                      <span className="text-[10px] text-green-400">Live</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Secondary images */}
              <div className="absolute bottom-0 left-0 w-[42%] h-[52%] rounded-3xl overflow-hidden border border-white/10 shadow-xl">
                <Image src={HERO_IMAGES[1]} alt="Fashion look 2" fill className="object-cover" sizes="240px" />
              </div>
              <div className="absolute top-[38%] left-[10%] w-[32%] h-[36%] rounded-2xl overflow-hidden border border-white/10 shadow-xl">
                <Image src={HERO_IMAGES[2]} alt="Fashion look 3" fill className="object-cover object-top" sizes="180px" />
              </div>

              {/* Floating delivery card */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                className="absolute top-4 left-0 glass rounded-2xl p-3 shadow-xl border border-white/10 w-48"
              >
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold text-white">Express Delivery</span>
                </div>
                <p className="text-[11px] text-zinc-400 mt-1">Estimated: <strong className="text-green-400">Today, 4:30 PM</strong></p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
