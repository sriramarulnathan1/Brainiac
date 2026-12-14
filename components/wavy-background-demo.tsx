"use client";
import { WavyBackground } from "@/components/ui/wavy-background";
import EvervaultCardDemo from "@/components/evervault-card-demo";
import CardDemo from "@/components/cards-demo-3";
import LampDemo from "@/components/lamp-demo";

export default function WavyBackgroundDemo() {
  return (
    <WavyBackground
      colors={["#e0f7ff", "#7dd3fc", "#38bdf8", "#bfdbfe", "#60a5fa"]}
      waveWidth={36}
      waveOpacity={1}
      blur={12}
      className="max-w-4xl mx-auto pb-40"
    >
      <LampDemo />
      <div className="fixed right-5 top-5 z-50 w-64 sm:right-8 sm:top-8 sm:w-72">
        <CardDemo />
      </div>
      <div id="quizzes" className="fixed left-1/2 top-16 z-20 flex -translate-x-1/2 justify-center sm:top-[4.25rem]">
        <EvervaultCardDemo />
      </div>
    </WavyBackground>
  );
}
