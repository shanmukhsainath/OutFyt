import { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  variant?: "purple" | "neon" | "amber" | "green" | "red" | "default";
  size?: "xs" | "sm";
}

const variantClass: Record<string, string> = {
  purple: "bg-violet-500/20 text-violet-300 border-violet-500/30",
  neon:   "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
  amber:  "bg-amber-500/20 text-amber-300 border-amber-500/30",
  green:  "bg-green-500/20 text-green-300 border-green-500/30",
  red:    "bg-red-500/20 text-red-300 border-red-500/30",
  default:"bg-zinc-700/60 text-zinc-300 border-zinc-600",
};

export function Badge({ children, variant = "default", size = "xs" }: BadgeProps) {
  const sz = size === "xs" ? "text-[10px] px-1.5 py-0.5" : "text-xs px-2 py-1";
  return (
    <span className={`inline-flex items-center rounded-full border font-semibold ${sz} ${variantClass[variant]}`}>
      {children}
    </span>
  );
}
