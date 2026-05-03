"use client";

import { motion } from "framer-motion";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type GlowingButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: "primary" | "ghost";
};

export function GlowingButton({
  children,
  className = "",
  variant = "primary",
  disabled,
  ...props
}: GlowingButtonProps) {
  const base =
    variant === "primary"
      ? "relative overflow-hidden rounded-xl bg-gradient-to-r from-[#2563eb] to-[#7c3aed] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#2563eb]/25"
      : "rounded-xl border border-white/50 bg-white/50 px-5 py-2.5 text-sm font-semibold text-slate-700 backdrop-blur-md";

  return (
    <motion.button
      type="button"
      whileHover={
        disabled
          ? undefined
          : {
              scale: 1.02,
              boxShadow:
                variant === "primary"
                  ? "0 0 28px rgba(37, 99, 235, 0.55), 0 0 48px rgba(124, 58, 237, 0.35)"
                  : "0 8px 28px rgba(37, 99, 235, 0.15)",
            }
      }
      whileTap={disabled ? undefined : { scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 22 }}
      className={`${base} ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"} ${className}`}
      disabled={disabled}
      {...props}
    >
      {variant === "primary" && !disabled ? (
        <motion.span
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/0 via-white/25 to-white/0"
          initial={{ x: "-100%" }}
          whileHover={{ x: "100%" }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
        />
      ) : null}
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
}
