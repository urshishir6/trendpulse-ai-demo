"use client";

import { motion } from "framer-motion";

const blobTransition = {
  duration: 22,
  repeat: Infinity,
  repeatType: "reverse" as const,
  ease: "easeInOut" as const,
};

export function MeshGradientBackground() {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#fafafa]"
      aria-hidden
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white via-[#f8faff] to-[#f5f3ff]" />
      <motion.div
        className="absolute -left-[20%] top-[10%] h-[55vmin] w-[55vmin] rounded-full bg-[#2563eb]/35 blur-[100px]"
        animate={{ x: [0, 40, -20, 0], y: [0, -30, 20, 0], scale: [1, 1.08, 0.98, 1] }}
        transition={blobTransition}
      />
      <motion.div
        className="absolute -right-[15%] top-[25%] h-[60vmin] w-[60vmin] rounded-full bg-[#7c3aed]/30 blur-[110px]"
        animate={{ x: [0, -35, 25, 0], y: [0, 40, -25, 0], scale: [1, 1.05, 1.02, 1] }}
        transition={{ ...blobTransition, duration: 26 }}
      />
      <motion.div
        className="absolute bottom-[5%] left-[20%] h-[45vmin] w-[45vmin] rounded-full bg-[#2563eb]/25 blur-[90px]"
        animate={{ x: [0, -45, 30, 0], y: [0, -20, 35, 0], scale: [1, 1.12, 0.95, 1] }}
        transition={{ ...blobTransition, duration: 19 }}
      />
      <motion.div
        className="absolute bottom-[15%] right-[10%] h-[50vmin] w-[50vmin] rounded-full bg-[#7c3aed]/22 blur-[95px]"
        animate={{ x: [0, 30, -40, 0], y: [0, 25, -30, 0], scale: [1, 0.96, 1.08, 1] }}
        transition={{ ...blobTransition, duration: 24 }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_transparent_0%,_rgba(250,250,250,0.85)_70%)]" />
    </div>
  );
}
