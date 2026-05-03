"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { mainNav } from "@/lib/nav";
import { GlassCard } from "@/components/ui/GlassCard";

export function MobileDock() {
  const pathname = usePathname();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 px-4 pb-4 md:hidden">
      <GlassCard className="px-2 py-2">
        <nav
          className="flex items-center justify-around gap-1 overflow-x-auto"
          aria-label="Mobile primary"
        >
          {mainNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex min-w-[52px] flex-col items-center gap-0.5 rounded-xl px-2 py-1 text-[10px] font-medium"
              >
                <motion.span
                  whileTap={{ scale: 0.92 }}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    active
                      ? "bg-white/95 text-[#2563eb] shadow-md shadow-[#2563eb]/15"
                      : "bg-white/35 text-slate-500"
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" aria-hidden />
                </motion.span>
                <span className={`max-w-[56px] truncate ${active ? "text-[#2563eb]" : "text-slate-500"}`}>
                  {item.label.split(" ")[0]}
                </span>
              </Link>
            );
          })}
        </nav>
      </GlassCard>
    </div>
  );
}
