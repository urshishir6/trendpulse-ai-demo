"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity } from "lucide-react";
import { mainNav } from "@/lib/nav";
import { GlassCard } from "@/components/ui/GlassCard";

const sidebarVariants = {
  hidden: { opacity: 0, x: -16 },
  show: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export function Sidebar() {
  const pathname = usePathname();

  return (
    <motion.aside
      variants={sidebarVariants}
      initial="hidden"
      animate="show"
      className="fixed left-0 top-0 z-40 hidden h-screen w-[280px] flex-col p-6 md:flex"
    >
      <GlassCard className="flex h-[calc(100vh-3rem)] flex-col gap-8 px-4 py-6">
        <Link href="/dashboard" className="flex items-center gap-2 px-2">
          <motion.div
            whileHover={{ rotate: [0, -6, 6, 0] }}
            transition={{ duration: 0.45 }}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563eb] to-[#7c3aed] text-white shadow-lg shadow-[#2563eb]/30"
          >
            <Activity className="h-5 w-5" aria-hidden />
          </motion.div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Trendpulse
            </p>
            <p className="text-lg font-bold tracking-tight text-slate-900">AI</p>
          </div>
        </Link>

        <nav className="flex flex-1 flex-col gap-1" aria-label="Main">
          {mainNav.map((item, i) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <motion.div
                key={item.href}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 * i, duration: 0.25 }}
              >
                <Link
                  href={item.href}
                  className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-white/90 text-[#2563eb] shadow-md shadow-[#2563eb]/10"
                      : "text-slate-600 hover:bg-white/55 hover:text-slate-900"
                  }`}
                >
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 ${active ? "text-[#7c3aed]" : "text-slate-400 group-hover:text-[#2563eb]"}`}
                    aria-hidden
                  />
                  {item.label}
                </Link>
              </motion.div>
            );
          })}
        </nav>

        <div className="rounded-xl border border-white/50 bg-gradient-to-br from-[#2563eb]/10 to-[#7c3aed]/10 px-3 py-3 text-xs text-slate-600">
          Signals refresh continuously across connected platforms.
        </div>
      </GlassCard>
    </motion.aside>
  );
}
