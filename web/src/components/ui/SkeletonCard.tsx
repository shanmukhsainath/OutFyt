export function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800">
      <div className="aspect-[3/4] bg-zinc-800" />
      <div className="p-4 space-y-2">
        <div className="h-3 bg-zinc-800 rounded w-1/3" />
        <div className="h-4 bg-zinc-800 rounded w-3/4" />
        <div className="h-3 bg-zinc-800 rounded w-1/2" />
        <div className="h-6 bg-zinc-800 rounded w-1/4" />
      </div>
    </div>
  );
}
