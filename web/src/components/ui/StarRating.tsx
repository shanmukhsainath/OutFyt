"use client";
import { Star } from "lucide-react";

interface StarRatingProps {
  rating: number;
  count?: number;
  size?: "sm" | "md";
}

export function StarRating({ rating, count, size = "sm" }: StarRatingProps) {
  const sz = size === "sm" ? "w-3 h-3" : "w-4 h-4";
  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            className={`${sz} ${n <= Math.round(rating) ? "fill-amber-400 text-amber-400" : "text-zinc-600"}`}
          />
        ))}
      </div>
      <span className="text-xs text-zinc-400 font-medium">{rating.toFixed(1)}</span>
      {count !== undefined && (
        <span className="text-xs text-zinc-500">({count.toLocaleString()})</span>
      )}
    </div>
  );
}
