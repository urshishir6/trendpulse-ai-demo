"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatedInput } from "@/components/ui/AnimatedInput";
import { GlowingButton } from "@/components/ui/GlowingButton";
import { GlassCard } from "@/components/ui/GlassCard";

export default function LoginPage() {
  const router = useRouter();

  return (
    <div className="relative flex min-h-dvh flex-col md:flex-row">
      <motion.section
        className="relative hidden min-h-[40vh] flex-1 md:flex md:min-h-dvh"
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="absolute inset-4 overflow-hidden rounded-3xl border border-white/40 bg-white/25 shadow-2xl backdrop-blur-2xl md:inset-8">
          <div className="absolute inset-0 bg-gradient-to-br from-[#2563eb]/30 via-transparent to-[#7c3aed]/35" />
          <motion.div
            className="absolute left-1/4 top-1/4 h-64 w-64 rounded-full bg-[#2563eb]/40 blur-3xl"
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.75, 0.5] }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          <motion.div
            className="absolute bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-[#7c3aed]/35 blur-3xl"
            animate={{ scale: [1.1, 1, 1.1], opacity: [0.45, 0.7, 0.45] }}
            transition={{ duration: 10, repeat: Infinity }}
          />
          <div className="relative flex h-full flex-col justify-end p-10 text-white">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-white/80">
              Trendpulse AI
            </p>
            <h2 className="mt-3 max-w-md text-3xl font-bold leading-tight">
              Fluid signals for teams who move faster than the feed.
            </h2>
          </div>
        </div>
      </motion.section>

      <motion.section
        className="flex flex-1 flex-col justify-center px-6 py-14 md:px-16"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08 }}
      >
        <GlassCard className="mx-auto w-full max-w-md space-y-8 p-8 shadow-xl">
          <div>
            <p className="text-sm font-semibold text-[#2563eb]">Welcome back</p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Sign in</h1>
            <p className="mt-2 text-sm text-slate-600">
              Continue to your trend workspace — no paywalls, full access.
            </p>
          </div>

          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              router.push("/dashboard");
            }}
          >
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-slate-700">
                Email
              </label>
              <AnimatedInput id="email" name="email" type="email" placeholder="you@company.com" />
            </div>
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-slate-700">
                Password
              </label>
              <AnimatedInput
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
              />
            </div>
            <GlowingButton type="submit" className="mt-2 w-full py-3">
              Continue
            </GlowingButton>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-white/60" />
            </div>
            <div className="relative flex justify-center text-xs uppercase tracking-wider">
              <span className="bg-white/70 px-3 text-slate-500 backdrop-blur-sm">or</span>
            </div>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/55 bg-white/55 py-3 text-sm font-semibold text-slate-800 backdrop-blur-md"
            onClick={() => router.push("/dashboard")}
          >
            Continue with Google
          </motion.button>

          <p className="text-center text-xs text-slate-500">
            By continuing you agree to standard workspace policies.
          </p>
        </GlassCard>

        <p className="mx-auto mt-8 max-w-md text-center text-xs text-slate-500 md:hidden">
          <Link href="/dashboard" className="font-medium text-[#2563eb] underline-offset-4 hover:underline">
            Skip to dashboard
          </Link>{" "}
          for layout preview.
        </p>
      </motion.section>
    </div>
  );
}
