"use client";

import { EvervaultCard } from "@/components/ui/evervault-card";

export default function EvervaultCardDemo() {
  return (
    <a href="/preview/index.html" aria-label="Open Brainiac quiz" className="group/quiz relative mx-auto block h-[12rem] w-[40rem] max-w-[calc(100vw-2rem)] cursor-pointer rounded-[2rem] bg-transparent shadow-[0_0_65px_rgba(59,130,246,0.14)]">
      <div aria-hidden="true" className="quiz-spread pointer-events-none absolute -inset-24 z-0 rounded-[45%]" />
      <div className="relative z-10 flex h-full w-full flex-col items-start">
        <EvervaultCard text="Brainiac" className="min-h-0 flex-1" />
      </div>
    </a>
  );
}
