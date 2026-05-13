"use client";
import { useEffect, useState } from "react";

interface CountdownTimerProps {
  targetMs: number; // ms from now
}

export function CountdownTimer({ targetMs }: CountdownTimerProps) {
  const [remaining, setRemaining] = useState(targetMs);

  useEffect(() => {
    if (remaining <= 0) return;
    const id = setInterval(() => setRemaining((r) => Math.max(0, r - 1000)), 1000);
    return () => clearInterval(id);
  }, [remaining]);

  const h = Math.floor(remaining / 3600000);
  const m = Math.floor((remaining % 3600000) / 60000);
  const s = Math.floor((remaining % 60000) / 1000);
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="flex items-center gap-1 font-mono font-bold text-of-amber">
      {[pad(h), pad(m), pad(s)].map((val, i) => (
        <span key={i}>
          <span className="bg-zinc-800 rounded px-2 py-1 text-sm tabular-nums">{val}</span>
          {i < 2 && <span className="text-zinc-400 mx-0.5">:</span>}
        </span>
      ))}
    </div>
  );
}
