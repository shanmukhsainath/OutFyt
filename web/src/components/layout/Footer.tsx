import Link from "next/link";
import { Sparkles, Share2, MessageSquare, Play, Mail } from "lucide-react";

const LINKS = {
  Platform: [
    { label: "Shop", href: "/shop" },
    { label: "AI Try-On", href: "/shop" },
    { label: "Social Feed", href: "/feed" },
    { label: "Dashboard", href: "/dashboard" },
  ],
  Company: [
    { label: "About", href: "#" },
    { label: "Careers", href: "#" },
    { label: "Press", href: "#" },
    { label: "Partners", href: "#" },
  ],
  Support: [
    { label: "Help Center", href: "#" },
    { label: "Returns", href: "#" },
    { label: "Track Order", href: "#" },
    { label: "Size Guide", href: "#" },
  ],
};

export function Footer() {
  return (
    <footer className="bg-zinc-950 border-t border-zinc-800 mt-16">
      <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-white">
                Out<span className="grad-purple">Fyt</span>
              </span>
            </div>
            <p className="text-sm text-zinc-400 max-w-xs leading-relaxed">
              AI-powered fashion commerce. Try outfits on your AI avatar, shop from nearby stores, and get delivered in 60–90 minutes.
            </p>
            <div className="flex items-center gap-3">
              {[Share2, MessageSquare, Play].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-violet-500/50 flex items-center justify-center text-zinc-400 hover:text-violet-400 transition-all">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
              <a href="mailto:hello@outfyt.ai" className="w-9 h-9 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-violet-500/50 flex items-center justify-center text-zinc-400 hover:text-violet-400 transition-all">
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Links */}
          {Object.entries(LINKS).map(([title, links]) => (
            <div key={title}>
              <h4 className="font-semibold text-white mb-4 text-sm">{title}</h4>
              <ul className="space-y-2.5">
                {links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-sm text-zinc-400 hover:text-white transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-6 border-t border-zinc-800 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} OutFyt Inc. All rights reserved.</p>
          <div className="flex gap-6">
            {["Privacy Policy", "Terms of Service", "Cookie Policy"].map((t) => (
              <a key={t} href="#" className="hover:text-white transition-colors">{t}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
