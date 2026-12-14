"use client";

import { useEffect, useId, useState, type MouseEvent } from "react";
import { motion, useMotionTemplate, useMotionValue } from "motion/react";
import { cn } from "@/lib/utils";

export function EvervaultCard({
  text = "Brainiac",
  subtitle = "NEURAL KNOWLEDGE MATRIX",
  cta = "ENTER QUIZ ARENA",
  className,
}: {
  text?: string;
  subtitle?: string;
  cta?: string;
  className?: string;
}) {
  const mouseX = useMotionValue(320);
  const mouseY = useMotionValue(110);
  const [randomString, setRandomString] = useState("");
  const uid = useId().replace(/:/g, "");
  const textGradId = `brainiac-grad-${uid}`;
  const glowGradId = `brainiac-glow-${uid}`;
  const borderGradId = `brainiac-border-${uid}`;

  useEffect(() => setRandomString(generateRandomString(3200)), []);

  function onMouseMove(event: MouseEvent<HTMLDivElement>) {
    const { left, top } = event.currentTarget.getBoundingClientRect();
    mouseX.set(event.clientX - left);
    mouseY.set(event.clientY - top);
    setRandomString(generateRandomString(3200));
  }

  return (
    <div className={cn("relative flex h-full w-full items-center justify-center bg-transparent", className)}>
      <div
        onMouseMove={onMouseMove}
        className="group/card relative flex h-full w-full items-center justify-center overflow-hidden rounded-[2rem] bg-black/35 backdrop-blur-[4px] transition-all duration-500 group-hover/quiz:bg-black/45"
      >
        <CardPattern mouseX={mouseX} mouseY={mouseY} randomString={randomString} />

        {/* Crisp SVG Holographic Frame & HUD Accents */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
          preserveAspectRatio="none"
          viewBox="0 0 640 224"
        >
          <defs>
            <linearGradient id={borderGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.75" />
              <stop offset="35%" stopColor="#818cf8" stopOpacity="0.38" />
              <stop offset="70%" stopColor="#e879f9" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.7" />
            </linearGradient>
          </defs>
          <rect
            x="1.25"
            y="1.25"
            width="637.5"
            height="221.5"
            rx="30"
            fill="none"
            stroke={`url(#${borderGradId})`}
            strokeWidth="1.6"
            className="opacity-75 transition-opacity duration-500 group-hover/card:opacity-100"
          />
          {/* Top & bottom subtle center HUD ticks */}
          <line x1="270" y1="1.5" x2="370" y2="1.5" stroke="#67e8f9" strokeWidth="2.4" strokeOpacity="0.85" strokeLinecap="round" />
          <line x1="285" y1="222.5" x2="355" y2="222.5" stroke="#fbbf24" strokeWidth="2.2" strokeOpacity="0.75" strokeLinecap="round" />
        </svg>

        {/* Wide Elliptical Dark Void Backing Sized for Full Wordmark */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 z-[11] h-[82%] w-[86%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/85 blur-xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 z-[12] h-24 w-[72%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.18),rgba(168,85,247,0.1)_48%,transparent_75%)] blur-md transition-opacity duration-500 group-hover/card:opacity-100"
        />

        {/* Centerpiece Content Stack */}
        <div className="relative z-20 flex w-full flex-col items-center justify-center px-5 py-3 text-center">
          {subtitle && (
            <div className="mb-1 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-cyan-200/85 sm:text-[11px]">
              <span className="h-px w-5 bg-gradient-to-r from-transparent to-cyan-300/80" />
              <span style={{ fontFamily: "'Chakra Petch', sans-serif" }}>{subtitle}</span>
              <span className="h-px w-5 bg-gradient-to-l from-transparent to-cyan-300/80" />
            </div>
          )}

          {/* Bold Animated Gradient Wordmark (SVG for crisp scaling & Force-Dark immunity) */}
          <svg
            role="img"
            aria-label={text}
            viewBox="0 0 600 104"
            className="h-auto w-full max-w-[33rem] overflow-visible select-none"
          >
            <defs>
              <linearGradient
                id={textGradId}
                x1="0"
                y1="0"
                x2="600"
                y2="0"
                gradientUnits="userSpaceOnUse"
                spreadMethod="reflect"
              >
                <stop offset="0%" stopColor="#ecfeff" />
                <stop offset="20%" stopColor="#38bdf8" />
                <stop offset="44%" stopColor="#818cf8" />
                <stop offset="68%" stopColor="#f472b6" />
                <stop offset="86%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#22d3ee" />
                <animateTransform
                  attributeName="gradientTransform"
                  type="translate"
                  from="0 0"
                  to="600 0"
                  dur="7s"
                  repeatCount="indefinite"
                />
              </linearGradient>
              <linearGradient
                id={glowGradId}
                x1="0"
                y1="0"
                x2="600"
                y2="0"
                gradientUnits="userSpaceOnUse"
                spreadMethod="reflect"
              >
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="45%" stopColor="#818cf8" />
                <stop offset="75%" stopColor="#e879f9" />
                <stop offset="100%" stopColor="#fbbf24" />
                <animateTransform
                  attributeName="gradientTransform"
                  type="translate"
                  from="0 0"
                  to="600 0"
                  dur="7s"
                  repeatCount="indefinite"
                />
              </linearGradient>
            </defs>

            {/* Ambient Neon Bloom Layer */}
            <text
              x="300"
              y="56"
              textAnchor="middle"
              dominantBaseline="central"
              fill={`url(#${glowGradId})`}
              opacity="0.55"
              style={{
                fontFamily: "'Orbitron', 'Audiowide', sans-serif",
                fontWeight: 900,
                fontSize: "76px",
                letterSpacing: "0.06em",
                filter: "blur(12px)",
              }}
            >
              {text}
            </text>

            {/* Main Crisp Bold Gradient Wordmark */}
            <text
              x="300"
              y="56"
              textAnchor="middle"
              dominantBaseline="central"
              fill={`url(#${textGradId})`}
              stroke="rgba(255, 255, 255, 0.24)"
              strokeWidth="0.9"
              style={{
                fontFamily: "'Orbitron', 'Audiowide', sans-serif",
                fontWeight: 900,
                fontSize: "76px",
                letterSpacing: "0.06em",
                filter: "drop-shadow(0 4px 18px rgba(34, 211, 238, 0.35))",
              }}
            >
              {text}
            </text>
          </svg>

          {cta && (
            <div
              className="mt-1.5 inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-black/70 px-4 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-100 shadow-[0_0_20px_rgba(34,211,238,0.18)] transition-all duration-300 group-hover/card:border-cyan-300/70 group-hover/card:text-white group-hover/card:shadow-[0_0_26px_rgba(56,189,248,0.4)] sm:text-[11px]"
              style={{ fontFamily: "'Chakra Petch', sans-serif" }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_#67e8f9]" />
              <span>{cta}</span>
              <span className="transition-transform duration-300 group-hover/card:translate-x-1">→</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CardPattern({
  mouseX,
  mouseY,
  randomString,
}: {
  mouseX: ReturnType<typeof useMotionValue<number>>;
  mouseY: ReturnType<typeof useMotionValue<number>>;
  randomString: string;
}) {
  const maskImage = useMotionTemplate`radial-gradient(290px at ${mouseX}px ${mouseY}px, white, transparent)`;
  const style = { maskImage, WebkitMaskImage: maskImage };

  return (
    <div className="pointer-events-none absolute inset-0">
      {/* Subtle ambient idle cipher pattern around frame edges */}
      <div className="absolute inset-0 rounded-[2rem] opacity-25 transition-opacity duration-500 [mask-image:radial-gradient(ellipse_at_center,transparent_32%,black_95%)] group-hover/card:opacity-45">
        <p className="absolute inset-0 h-full overflow-hidden break-words whitespace-pre-wrap p-3 font-mono text-[11px] font-bold leading-4 text-cyan-200/70">
          {randomString}
        </p>
      </div>

      {/* Cursor-tracked vivid holographic spotlight */}
      <motion.div
        className="absolute inset-0 rounded-[2rem] bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 opacity-35 backdrop-blur-xl transition duration-500 group-hover/card:opacity-95"
        style={style}
      />
      <motion.div
        className="absolute inset-0 rounded-[2rem] opacity-45 mix-blend-overlay transition duration-500 group-hover/card:opacity-100"
        style={style}
      >
        <p className="absolute inset-0 h-full overflow-hidden break-words whitespace-pre-wrap p-3 font-mono text-xs font-bold leading-4 text-white">
          {randomString}
        </p>
      </motion.div>
    </div>
  );
}

const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
function generateRandomString(length: number) {
  return Array.from({ length }, () => characters.charAt(Math.floor(Math.random() * characters.length))).join("");
}

export function Icon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m6-6H6" />
    </svg>
  );
}
