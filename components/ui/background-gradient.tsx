"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type BackgroundGradientProps = {
  children?: ReactNode;
  className?: string;
  containerClassName?: string;
  animate?: boolean;
};

const gradient = "bg-[radial-gradient(circle_farthest-side_at_0_100%,#00ccb1,transparent),radial-gradient(circle_farthest-side_at_100%_0,#7b61ff,transparent),radial-gradient(circle_farthest-side_at_100%_100%,#ffc414,transparent),radial-gradient(circle_farthest-side_at_0_0,#1ca0fb,#141316)]";

export function BackgroundGradient({ children, className, containerClassName, animate = true }: BackgroundGradientProps) {
  const variants = {
    initial: { backgroundPosition: "0 50%" },
    animate: { backgroundPosition: ["0 50%", "100% 50%", "0 50%"] },
  };
  const motionProps = animate
    ? { variants, initial: "initial" as const, animate: "animate" as const, transition: { duration: 5, repeat: Infinity, repeatType: "reverse" as const } }
    : {};

  return (
    <div className={cn("group relative p-[3px]", containerClassName)}>
      <motion.div {...motionProps} style={{ backgroundSize: animate ? "400% 400%" : undefined }} className={cn("absolute inset-0 z-[1] rounded-3xl opacity-60 blur-xl transition duration-500 will-change-transform group-hover:opacity-100", gradient)} />
      <motion.div {...motionProps} style={{ backgroundSize: animate ? "400% 400%" : undefined }} className={cn("absolute inset-0 z-[1] rounded-3xl will-change-transform", gradient)} />
      <div className={cn("relative z-10", className)}>{children}</div>
    </div>
  );
}
