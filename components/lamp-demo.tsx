"use client";

import { LampContainer } from "@/components/ui/lamp";

export default function LampDemo() {
  return (
    <div className="fixed bottom-0 left-1/2 z-0 h-56 w-full max-w-4xl -translate-x-1/2">
      <LampContainer />
      <svg
        aria-label="I love anything quiz related"
        viewBox="0 0 680 48"
        className="pointer-events-none absolute bottom-14 left-1/2 z-10 h-auto w-[min(90vw,34rem)] -translate-x-1/2 overflow-visible select-none"
      >
        <defs>
          <linearGradient id="lamp-tagline-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#a5f3fc" />
            <stop offset="50%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#93c5fd" />
          </linearGradient>
        </defs>
        <text
          x="340"
          y="26"
          textAnchor="middle"
          dominantBaseline="central"
          fill="url(#lamp-tagline-grad)"
          style={{
            fontFamily: "'Chakra Petch', sans-serif",
            fontWeight: 600,
            fontSize: "28px",
            letterSpacing: "0.05em",
            filter: "drop-shadow(0 0 14px rgba(34, 211, 238, 0.55))",
          }}
        >
          I love anything quiz related
        </text>
      </svg>
    </div>
  );
}
