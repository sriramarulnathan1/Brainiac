"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export function LampContainer({ className }: { className?: string }) {
  return (
    <div className={cn("pointer-events-none relative h-full w-full overflow-visible", className)}>
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.35, 0.8, 0.35], scaleX: [0.82, 1, 0.82] }}
        transition={{ duration: 4, ease: "easeInOut", repeat: Infinity }}
        className="absolute bottom-0 left-1/2 h-40 w-[min(80vw,42rem)] -translate-x-1/2 rounded-[50%] bg-cyan-500/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-1/2 h-32 w-[min(70vw,34rem)] -translate-x-1/2 rounded-t-full bg-[radial-gradient(ellipse_at_bottom,rgba(34,211,238,0.42),rgba(14,165,233,0.12)_42%,transparent_75%)] blur-xl"
      />
      <motion.div
        aria-hidden="true"
        initial={{ width: "10rem", opacity: 0.5 }}
        animate={{ width: ["10rem", "24rem", "10rem"], opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 4, ease: "easeInOut", repeat: Infinity }}
        className="absolute bottom-8 left-1/2 h-0.5 -translate-x-1/2 bg-cyan-300 shadow-[0_0_20px_4px_rgba(34,211,238,0.75)]"
      />
      <div aria-hidden="true" className="absolute bottom-0 left-1/2 h-32 w-px -translate-x-1/2 bg-gradient-to-t from-cyan-300/70 via-cyan-400/20 to-transparent blur-[1px]" />
    </div>
  );
}
