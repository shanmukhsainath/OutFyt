"use client";
import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { feedPosts, creators } from "@/lib/mockData";
import { Heart, MessageCircle, Bookmark, BadgeCheck, Sparkles, Search } from "lucide-react";

function fmt(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n);
}

const TABS = ["For You", "Trending", "Following", "AI Looks"];

export default function FeedPage() {
  const [activeTab, setActiveTab] = useState("For You");
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [saved, setSaved] = useState<Set<string>>(new Set());

  const displayPosts = activeTab === "AI Looks"
    ? feedPosts.filter((p) => p.isAIGenerated)
    : feedPosts;

  return (
    <div className="min-h-screen bg-of-black pb-16">
      {/* Header */}
      <div className="sticky top-[88px] z-30 bg-zinc-950/90 backdrop-blur-xl border-b border-zinc-800 px-4 py-3">
        <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-4">
          <h1 className="text-xl font-extrabold text-white">Style Feed</h1>
          <div className="flex items-center gap-1 bg-zinc-900 rounded-xl p-1">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                  activeTab === tab ? "bg-violet-500 text-white" : "text-zinc-400 hover:text-white"
                }`}
              >
                {tab === "AI Looks" ? <><Sparkles className="w-3 h-3 inline mr-1" />{tab}</> : tab}
              </button>
            ))}
          </div>
          <button className="p-2 rounded-xl hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors">
            <Search className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-6 flex gap-8">
        {/* Main masonry feed */}
        <div className="flex-1">
          {displayPosts.length === 0 ? (
            <div className="text-center py-24">
              <p className="text-4xl mb-4">✨</p>
              <p className="text-white font-bold">No AI looks yet</p>
            </div>
          ) : (
            <div className="masonry-grid">
              {displayPosts.map((post, i) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                  className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden hover:border-zinc-700 transition-colors group"
                >
                  {/* Post image */}
                  <div className="relative overflow-hidden" style={{ aspectRatio: i % 3 === 0 ? "4/5" : "3/4" }}>
                    <Image
                      src={post.image}
                      alt={post.caption}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width:768px) 50vw, 25vw"
                    />
                    {post.isAIGenerated && (
                      <div className="absolute top-3 left-3 bg-violet-500/90 text-white text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-1">
                        <Sparkles className="w-2.5 h-2.5" /> AI Look
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="p-4">
                    <div className="flex items-center gap-2.5 mb-3">
                      <div className="relative w-8 h-8 rounded-xl overflow-hidden border border-zinc-700 shrink-0">
                        <Image src={post.creator.avatar} alt={post.creator.name} fill className="object-cover" sizes="32px" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <p className="text-xs font-semibold text-white truncate">{post.creator.name}</p>
                          {post.creator.verified && <BadgeCheck className="w-3.5 h-3.5 text-violet-400 shrink-0" />}
                        </div>
                        <p className="text-[10px] text-zinc-500">{post.timeAgo}</p>
                      </div>
                    </div>

                    <p className="text-xs text-zinc-400 line-clamp-2 mb-3">{post.caption}</p>

                    <div className="flex flex-wrap gap-1 mb-3">
                      {post.outfitTags.map((tag) => (
                        <span key={tag} className="text-[10px] text-violet-300 bg-violet-500/10 border border-violet-500/20 px-2 py-0.5 rounded-full">
                          #{tag.replace(/ /g, "")}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => setLiked((s) => { const n = new Set(s); n.has(post.id) ? n.delete(post.id) : n.add(post.id); return n; })}
                        className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-red-400 transition-colors"
                      >
                        <Heart className={`w-4 h-4 ${liked.has(post.id) ? "fill-red-400 text-red-400" : ""}`} />
                        {fmt(post.likes + (liked.has(post.id) ? 1 : 0))}
                      </button>
                      <button className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors">
                        <MessageCircle className="w-4 h-4" /> {fmt(post.comments)}
                      </button>
                      <button
                        onClick={() => setSaved((s) => { const n = new Set(s); n.has(post.id) ? n.delete(post.id) : n.add(post.id); return n; })}
                        className={`flex items-center gap-1.5 text-xs transition-colors ml-auto ${saved.has(post.id) ? "text-violet-400" : "text-zinc-400 hover:text-violet-400"}`}
                      >
                        <Bookmark className={`w-4 h-4 ${saved.has(post.id) ? "fill-violet-400" : ""}`} />
                        {fmt(post.saves + (saved.has(post.id) ? 1 : 0))}
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar: Creators to follow */}
        <aside className="hidden lg:block w-72 shrink-0">
          <div className="sticky top-[148px] space-y-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
              <h3 className="text-sm font-bold text-white mb-4">Top Creators</h3>
              <div className="space-y-4">
                {creators.map((c) => (
                  <div key={c.id} className="flex items-center gap-3">
                    <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-zinc-700 shrink-0">
                      <Image src={c.avatar} alt={c.name} fill className="object-cover" sizes="40px" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1">
                        <p className="text-sm font-semibold text-white truncate">{c.name}</p>
                        {c.verified && <BadgeCheck className="w-3.5 h-3.5 text-violet-400 shrink-0" />}
                      </div>
                      <p className="text-xs text-zinc-500">{fmt(c.followers)} followers</p>
                    </div>
                    <button className="text-xs font-semibold text-violet-400 hover:text-violet-300 transition-colors shrink-0">
                      Follow
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
