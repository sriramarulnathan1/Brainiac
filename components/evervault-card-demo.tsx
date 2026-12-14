"use client";

import { EvervaultCard } from "@/components/ui/evervault-card";

export default function EvervaultCardDemo() {
  return (
    <a
      href="/preview/index.html"
      aria-label="Open Brainiac quiz"
      className="group/quiz relative mx-auto block h-[12.5rem] w-[41rem] max-w-[calc(100vw-2rem)] cursor-pointer rounded-[2rem] bg-transparent shadow-[0_0_75px_-10px_rgba(56,189,248,0.28),0_0_35px_-12px_rgba(168,85,247,0.22)] transition-transform duration-500 ease-out hover:scale-[1.018] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300 active:scale-[0.99] sm:h-[13.75rem]"
    >
      <div aria-hidden="true" className="quiz-spread pointer-events-none absolute -inset-20 z-0 rounded-[45%]" />
      <div className="relative z-10 flex h-full w-full">
        <EvervaultCard text="Brainiac" className="min-h-0 flex-1" />
      </div>
    </a>
  );
}
