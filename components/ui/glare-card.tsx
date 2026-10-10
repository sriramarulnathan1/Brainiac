"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

export function GlareCard({ children }: { children: ReactNode }) {
  const cardRef = useRef<HTMLDivElement>(null);

  function moveGlare(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    event.currentTarget.style.setProperty("--glare-x", `${x}%`);
    event.currentTarget.style.setProperty("--glare-y", `${y}%`);
    event.currentTarget.style.transform = `rotateX(${(50 - y) * 0.08}deg) rotateY(${(x - 50) * 0.08}deg)`;
  }

  function resetGlare() {
    if (cardRef.current) cardRef.current.style.transform = "rotateX(0deg) rotateY(0deg)";
  }

  return (
    <div
      ref={cardRef}
      onPointerMove={moveGlare}
      onPointerLeave={resetGlare}
      className="relative w-full overflow-hidden rounded-[28px] border border-slate-700 bg-slate-950 shadow-2xl transition-transform duration-200 [perspective:600px]"
      style={{ "--glare-x": "50%", "--glare-y": "50%" } as React.CSSProperties}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60 transition-opacity duration-300 hover:opacity-100" style={{ background: "radial-gradient(circle at var(--glare-x) var(--glare-y), rgba(255,255,255,.22), transparent 42%), linear-gradient(135deg, rgba(34,211,238,.12), transparent 40%, rgba(168,85,247,.14))" }} />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
