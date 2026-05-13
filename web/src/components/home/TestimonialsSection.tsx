"use client";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import Image from "next/image";

const TESTIMONIALS = [
  {
    name: "Priya S.",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80",
    role: "Fashion Enthusiast · Bengaluru",
    rating: 5,
    text: "The AI try-on feature is a game changer! I tried on 10 different outfits without leaving home and the one that fit my AI avatar 94% was a perfect real-life fit too. Delivered in 72 minutes. Absolutely loved it!",
  },
  {
    name: "Rahul M.",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80",
    role: "Streetwear Fan · Mumbai",
    rating: 5,
    text: "I was skeptical about the AI avatar thing but honestly it's incredible. The outfit recommendations match my style perfectly. Plus the 60-min delivery means I can actually plan same-day outfits!",
  },
  {
    name: "Kavya N.",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80",
    role: "Content Creator · Delhi",
    rating: 5,
    text: "As a creator, OutFyt is my go-to for discovering new looks. The social feed is addictive and I love that I can shop directly from other creators' outfits. The AI suggestions are eerily accurate.",
  },
];

export function TestimonialsSection() {
  return (
    <section className="py-14 border-t border-zinc-800">
      <div className="max-w-[1400px] mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <p className="text-sm font-semibold text-violet-400 uppercase tracking-wider mb-2">Customer Reviews</p>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white">
            Loved by Fashion Lovers 🤍
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 hover:border-violet-500/30 transition-colors"
            >
              <div className="flex items-center gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-zinc-300 text-sm leading-relaxed mb-6">&ldquo;{t.text}&rdquo;</p>
              <div className="flex items-center gap-3">
                <div className="relative w-10 h-10 rounded-xl overflow-hidden">
                  <Image src={t.avatar} alt={t.name} fill className="object-cover" sizes="40px" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{t.name}</p>
                  <p className="text-xs text-zinc-500">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
