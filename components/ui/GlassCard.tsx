import type { HTMLAttributes, ReactNode } from "react";

type GlassCardProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

export function GlassCard({ children, className = "", ...props }: GlassCardProps) {
  return (
    <div
      className={`rounded-2xl border border-white/40 bg-white/70 shadow-[0_8px_32px_rgba(37,99,235,0.08)] backdrop-blur-xl ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
