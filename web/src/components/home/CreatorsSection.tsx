"use client";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { creators, feedPosts } from "@/lib/mockData";
import { Heart, MessageCircle, Bookmark, BadgeCheck } from "lucide-react";

function fmt(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n);
}

export function CreatorsSection() {
  return (
    <section className="py-12 bg-gradient-to-b from-zinc-950 to-zinc-900/50">
      <div className="max-w-[1400px] mx-auto px-4 md:px-6">
        {/* Header */}
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="text-sm font-semibold text-cyan-400 mb-2">📸 Style Community</div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-white">Creator Looks</h2>
          </div>
          <Link href="/feed" className="text-sm font-semibold text-violet-400 hover:text-violet-300 transition-colors">
            See Feed →
          </Link>
        </div>

        {/* Creator spotlights */}
        <div className="flex gap-4 overflow-x-auto pb-2 -mx-2 px-2 mb-10 scrollbar-hide">
          {creators.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="flex flex-col items-center gap-2 shrink-0 cursor-pointer group"
            >
              <div className="relative w-16 h-16 rounded-2xl overflow-hidden border-2 border-violet-500/50 group-hover:border-violet-400 transition-colors">
                <Image src={c.avatar} alt={c.name} fill className="object-cover" sizes="64px" />
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-0.5">
                  <p className="text-xs font-semibold text-white truncate max-w-[72px]">{c.name}</p>
                  {c.verified && <BadgeCheck className="w-3 h-3 text-violet-400 shrink-0" />}
                </div>
                <p className="text-[10px] text-zinc-500">{fmt(c.followers)} followers</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Feed preview grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4">
          {feedPosts.slice(0, 6).map((post, i) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="group relative rounded-2xl overflow-hidden aspect-[4/5] bg-zinc-900 border border-zinc-800 cursor-pointer"
            >
              <Image
                src={post.image}
                alt={post.caption}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width:768px) 50vw, 33vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              
              {post.isAIGenerated && (
                <div className="absolute top-3 left-3 bg-violet-500/90 text-white text-[10px] font-bold px-2 py-1 rounded-lg">
                  AI Look ✨
                </div>
              )}

              <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
                <div className="flex items-center gap-2 mb-2">
                  <div className="relative w-6 h-6 rounded-full overflow-hidden border border-white/30">
                    <Image src={post.creator.avatar} alt={post.creator.name} fill className="object-cover" sizes="24px" />
                  </div>
                  <span className="text-xs font-semibold text-white">{post.creator.username}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-zinc-300">
                  <span className="flex items-center gap-1"><Heart className="w-3 h-3" /> {fmt(post.likes)}</span>
                  <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" /> {fmt(post.comments)}</span>
                  <span className="flex items-center gap-1"><Bookmark className="w-3 h-3" /> {fmt(post.saves)}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
