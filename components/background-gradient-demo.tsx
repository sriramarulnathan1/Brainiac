"use client";

import { BackgroundGradient } from "@/components/ui/background-gradient";

export default function BackgroundGradientDemo() {
  return (
    <BackgroundGradient className="rounded-[19px] bg-zinc-950 p-4" containerClassName="w-full">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-cyan-300">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-5 w-5">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M3 9h18M7 6.5h.01M10 6.5h.01M8 13h8M8 16h5" strokeLinecap="round" />
        </svg>
      </div>
      <div className="mt-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-200">Team members</h3>
        <ul className="mt-2 space-y-1 text-base font-semibold text-zinc-100">
          <li>Sriram A</li>
          <li>Mokeeth Y</li>
          <li>Kamalesh R S</li>
        </ul>
      </div>
    </BackgroundGradient>
  );
}
