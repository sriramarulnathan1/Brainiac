"use client";

import { PinContainer } from "@/components/ui/3d-pin";
import { GlowingEffect } from "@/components/ui/glowing-effect";

export default function AnimatedPinDemo() {
  return (
    <div className="flex h-[20rem] w-full items-center justify-center">
      <PinContainer title="Explore quizzes" href="#quizzes">
        <div className="relative isolate h-[17rem] w-[14rem] rounded-xl">
          <GlowingEffect spread={40} glow proximity={64} inactiveZone={0.01} />
          <div className="relative z-10 flex h-full w-full flex-col rounded-xl bg-gradient-to-br from-violet-500 via-purple-500 to-blue-500 p-5 text-white shadow-xl">
            <span className="text-sm font-medium text-white/75">MICROQUIZ</span>
            <h2 className="mt-2 text-2xl font-bold">Ready to play?</h2>
            <p className="mt-2 text-sm text-white/80">Pick a topic and test what you know.</p>
            <span className="mt-auto inline-flex w-fit rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">Start a quiz ↗</span>
          </div>
        </div>
      </PinContainer>
    </div>
  );
}
