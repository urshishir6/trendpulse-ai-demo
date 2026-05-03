"use client";

import { motion } from "framer-motion";
import type { InputHTMLAttributes } from "react";

type AnimatedInputProps = InputHTMLAttributes<HTMLInputElement>;

export function AnimatedInput({ className = "", ...props }: AnimatedInputProps) {
  return (
    <motion.input
      className={`w-full rounded-xl border border-white/50 bg-white/60 px-4 py-3 text-sm text-slate-800 shadow-inner shadow-white/40 outline-none backdrop-blur-md placeholder:text-slate-400 focus:border-[#2563eb]/50 focus:bg-white/75 focus:ring-2 focus:ring-[#7c3aed]/25 ${className}`}
      whileFocus={{
        scale: 1.01,
        boxShadow:
          "0 0 0 3px rgba(37, 99, 235, 0.15), 0 12px 40px rgba(124, 58, 237, 0.12)",
      }}
      transition={{ type: "spring", stiffness: 380, damping: 28 }}
      {...props}
    />
  );
}
