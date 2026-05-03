import type { HTMLAttributes } from "react";

export function Skeleton({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-gradient-to-r from-white/40 via-white/70 to-white/40 bg-[length:200%_100%] ${className}`}
      {...props}
    />
  );
}
