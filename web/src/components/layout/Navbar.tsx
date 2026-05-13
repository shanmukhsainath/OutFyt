"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, ShoppingBag, Heart, User, Sparkles, Menu, X, MapPin, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore, useWishlistStore } from "@/lib/store";

const NAV_LINKS = [
  { label: "Shop", href: "/shop" },
  { label: "Feed", href: "/feed" },
  { label: "Dashboard", href: "/dashboard" },
];

const SEARCH_SUGGESTIONS = [
  "Oversized hoodies for men",
  "Floral dresses summer",
  "White sneakers minimal",
  "Cargo pants streetwear",
  "AI outfit recommendations",
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const pathname = usePathname();
  const { itemCount, openCart } = useCartStore();
  const { ids: wishIds } = useWishlistStore();
  const count = itemCount();
  const wishCount = wishIds.size;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const filtered = SEARCH_SUGGESTIONS.filter((s) =>
    s.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? "bg-zinc-950/95 backdrop-blur-xl shadow-lg border-b border-white/5" : "bg-transparent"
        }`}
      >
        {/* Top announcement bar */}
        <div className="bg-gradient-to-r from-violet-600 via-violet-500 to-cyan-500 text-white text-xs text-center py-1.5 font-medium tracking-wide">
          🚀 OutFyt AI Try-On is LIVE — Try outfits before you buy! &nbsp;
          <Link href="/shop" className="underline underline-offset-2 hover:opacity-80">Shop Now →</Link>
        </div>

        <div className="max-w-[1400px] mx-auto px-4 md:px-6">
          <div className="flex items-center gap-4 h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 shrink-0 group">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-white">
                Out<span className="grad-purple">Fyt</span>
              </span>
            </Link>

            {/* Desktop Nav links */}
            <nav className="hidden lg:flex items-center gap-1 ml-4">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    pathname === link.href
                      ? "bg-white/10 text-white"
                      : "text-zinc-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Search */}
            <div className="flex-1 max-w-xl mx-4 relative hidden md:block">
              <div
                className={`flex items-center gap-2 bg-zinc-800/80 border rounded-xl px-4 py-2.5 transition-all ${
                  searchOpen ? "border-violet-500 ring-2 ring-violet-500/20" : "border-zinc-700 hover:border-zinc-600"
                }`}
              >
                <Search className="w-4 h-4 text-zinc-500 shrink-0" />
                <input
                  type="text"
                  placeholder="Search fashion, brands, styles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchOpen(true)}
                  onBlur={() => setTimeout(() => setSearchOpen(false), 200)}
                  className="flex-1 bg-transparent text-sm text-white placeholder:text-zinc-500 outline-none"
                />
              </div>

              <AnimatePresence>
                {searchOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-zinc-900 border border-zinc-700 rounded-2xl shadow-2xl overflow-hidden z-50"
                  >
                    <div className="p-3">
                      <p className="text-xs text-zinc-500 uppercase tracking-wider font-medium px-2 mb-2">
                        Popular searches
                      </p>
                      {filtered.map((s) => (
                        <button
                          key={s}
                          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg hover:bg-zinc-800 text-left text-sm text-zinc-300 hover:text-white transition-colors"
                          onMouseDown={() => setSearchQuery(s)}
                        >
                          <Search className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                          {s}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right icons */}
            <div className="flex items-center gap-1 ml-auto">
              <button
                className="md:hidden p-2 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
                onClick={() => setSearchOpen(!searchOpen)}
              >
                <Search className="w-5 h-5" />
              </button>

              <Link href="/dashboard" className="hidden sm:flex items-center gap-1 p-2 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white transition-colors group">
                <User className="w-5 h-5" />
                <span className="text-xs font-medium hidden lg:block">Profile</span>
              </Link>

              <Link href="/dashboard" className="relative p-2 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white transition-colors">
                <Heart className="w-5 h-5" />
                {wishCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {wishCount}
                  </span>
                )}
              </Link>

              <button
                onClick={openCart}
                className="relative p-2 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
              >
                <ShoppingBag className="w-5 h-5" />
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-0.5 -right-0.5 bg-violet-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center"
                  >
                    {count}
                  </motion.span>
                )}
              </button>

              <Link
                href="/shop"
                className="hidden sm:flex items-center gap-1.5 ml-2 px-4 py-2 bg-white text-black text-sm font-bold rounded-xl hover:bg-zinc-100 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Try AI
              </Link>

              <button
                className="lg:hidden p-2 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Delivery location bar */}
          <div className="hidden md:flex items-center gap-2 pb-2 text-xs text-zinc-400">
            <MapPin className="w-3.5 h-3.5 text-violet-400" />
            <span>Deliver to <strong className="text-white">Bengaluru 560095</strong></span>
            <ChevronDown className="w-3 h-3" />
            <span className="ml-4 text-green-400 font-medium">🟢 60–90 min delivery available</span>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden border-t border-zinc-800 bg-zinc-950 overflow-hidden"
            >
              <div className="px-4 py-4 space-y-1">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="block px-4 py-3 rounded-xl text-sm font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="pt-2 border-t border-zinc-800 mt-2">
                  <div className="flex items-center gap-3 px-4 py-3">
                    <MapPin className="w-4 h-4 text-violet-400" />
                    <span className="text-xs text-zinc-400">
                      Delivering to <strong className="text-white">Bengaluru 560095</strong>
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Spacer */}
      <div className="h-[88px]" />
    </>
  );
}
