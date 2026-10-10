"use client";

import { motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type PinContainerProps = {
  children: ReactNode;
  title?: string;
  href?: string;
  className?: string;
  containerClassName?: string;
};

export function PinContainer({
  children,
  title,
  href = "/",
  className,
  containerClassName,
}: PinContainerProps) {
  const [transform, setTransform] = useState("translate(-50%,-50%) rotateX(0deg)");

  return (
    <a
      className={cn("group/pin relative z-10 block h-80 w-72 cursor-pointer", containerClassName)}
      href={href}
      onMouseEnter={() => setTransform("translate(-50%,-50%) rotateX(40deg) scale(0.86)")}
      onMouseLeave={() => setTransform("translate(-50%,-50%) rotateX(0deg) scale(1)")}
    >
      <div
        className="absolute left-1/2 top-1/2 ml-1 mt-4 -translate-x-1/2 -translate-y-1/2"
        style={{ perspective: "1000px", transform: "translateZ(0)" }}
      >
        <div
          className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-start justify-start overflow-hidden rounded-2xl border border-white/10 bg-black p-2 shadow-[0_8px_24px_rgb(0_0_0/0.45)] transition-[transform,border-color] duration-700 group-hover/pin:border-white/25"
          style={{ transform }}
        >
          <div className={cn("relative z-10", className)}>{children}</div>
        </div>
      </div>
      <PinPerspective title={title} />
    </a>
  );
}

function PinPerspective({ title }: { title?: string }) {
  return (
    <motion.div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center opacity-0 transition-opacity duration-500 group-hover/pin:opacity-100">
      <div className="relative h-full w-full">
        <div className="absolute inset-x-0 top-1 flex justify-center">
          <span className="rounded-full bg-zinc-950 px-4 py-1 text-xs font-bold text-white ring-1 ring-white/10">
            {title}
          </span>
        </div>
        <div className="absolute left-1/2 top-1/2">
          {[0, 2, 4].map((delay) => (
            <motion.div
              key={delay}
              initial={{ opacity: 0, scale: 0, x: "-50%", y: "-50%" }}
              animate={{ opacity: [0, 1, 0.5, 0], scale: 1, z: 0 }}
              transition={{ duration: 6, repeat: Infinity, delay }}
              className="absolute left-1/2 top-1/2 h-44 w-44 rounded-full bg-sky-500/[0.08] shadow-[0_8px_16px_rgb(0_0_0/0.4)]"
            />
          ))}
        </div>
        <div className="absolute bottom-1/2 right-1/2 h-20 w-px translate-y-3.5 bg-gradient-to-b from-transparent to-cyan-400 blur-[2px] transition-all group-hover/pin:h-40" />
        <div className="absolute bottom-1/2 right-1/2 h-20 w-px translate-y-3.5 bg-gradient-to-b from-transparent to-cyan-400 transition-all group-hover/pin:h-40" />
      </div>
    </motion.div>
  );
}
