"use client";

import { LampContainer } from "@/components/ui/lamp";

export default function LampDemo() {
  return (
    <div className="fixed bottom-0 left-1/2 z-0 h-56 w-full max-w-4xl -translate-x-1/2">
      <LampContainer />
      <p
        className="pointer-events-none absolute bottom-16 left-1/2 z-10 w-max max-w-[90vw] -translate-x-1/2 bg-gradient-to-r from-cyan-200 via-white to-blue-300 bg-clip-text text-center text-2xl text-transparent drop-shadow-[0_0_14px_rgba(34,211,238,0.55)] sm:text-3xl"
        style={{ fontFamily: "'Chakra Petch', sans-serif", fontWeight: 600, letterSpacing: "0.04em" }}
      >
        I love anything quiz related
      </p>
    </div>
  );
}
