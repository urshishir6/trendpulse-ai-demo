"use client";

import { motion } from "framer-motion";
import { Bell, ShieldCheck, User } from "lucide-react";
import { useEffect, useState } from "react";
import { AnimatedInput } from "@/components/ui/AnimatedInput";
import { GlassCard } from "@/components/ui/GlassCard";
import { GlowingButton } from "@/components/ui/GlowingButton";
import { useWorkspaceStore } from "@/store/workspace-store";

export function SettingsClient() {
  const displayName = useWorkspaceStore((s) => s.displayName);
  const setDisplayName = useWorkspaceStore((s) => s.setDisplayName);
  const [name, setName] = useState(displayName);

  useEffect(() => setName(displayName), [displayName]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <GlassCard className="p-6 md:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2563eb]">Workspace</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Settings</h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          Lightweight preferences — nothing gated behind upgrades.
        </p>
      </GlassCard>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <GlassCard className="p-6 md:p-8">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563eb]/10 text-[#2563eb]">
              <User className="h-5 w-5" />
            </span>
            <div className="flex-1 space-y-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Profile</h2>
                <p className="text-sm text-slate-600">
                  Used in dashboard greetings and report exports (mock).
                </p>
              </div>
              <div className="grid gap-2 md:max-w-md">
                <label htmlFor="display-name" className="text-sm font-medium text-slate-700">
                  Preferred name
                </label>
                <AnimatedInput
                  id="display-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                />
              </div>
              <GlowingButton type="button" onClick={() => setDisplayName(name.trim() || "Creator")}>
                Save profile
              </GlowingButton>
            </div>
          </div>
        </GlassCard>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-2">
        <GlassCard className="p-6">
          <div className="flex items-start gap-3">
            <Bell className="mt-1 h-5 w-5 text-[#7c3aed]" />
            <div>
              <h3 className="font-bold text-slate-900">Notifications</h3>
              <p className="mt-2 text-sm text-slate-600">
                Trend spikes and weekly summaries — wired soon via inbox integrations.
              </p>
              <label className="mt-4 flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" defaultChecked className="rounded border-white/60 bg-white/70" />
                Daily pulse digest
              </label>
            </div>
          </div>
        </GlassCard>
        <GlassCard className="p-6">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-1 h-5 w-5 text-emerald-600" />
            <div>
              <h3 className="font-bold text-slate-900">Privacy</h3>
              <p className="mt-2 text-sm text-slate-600">
                Workspace data stays client-side for mocks; production hooks land behind your policies.
              </p>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
