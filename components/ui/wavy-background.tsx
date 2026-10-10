"use client";

import { createNoise3D } from "simplex-noise";
import { useEffect, useRef, type CSSProperties, type HTMLAttributes, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type WavyBackgroundProps = HTMLAttributes<HTMLDivElement> & {
  children?: ReactNode;
  containerClassName?: string;
  colors?: string[];
  waveWidth?: number;
  backgroundFill?: string;
  blur?: number;
  speed?: "slow" | "fast";
  waveOpacity?: number;
};

type Star = { x: number; y: number; radius: number; dx: number; dy: number; phase: number };
type ShootingStar = { x: number; y: number; dx: number; dy: number; life: number; maxLife: number; tail: number };

export function WavyBackground({
  children,
  className,
  containerClassName,
  colors = ["#38bdf8", "#818cf8", "#c084fc", "#e879f9", "#22d3ee"],
  waveWidth = 50,
  backgroundFill = "transparent",
  blur = 10,
  speed = "fast",
  waveOpacity = 0.5,
  ...props
}: WavyBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const backgroundRef = useRef<HTMLDivElement>(null);

  const updateHoverGradient = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    backgroundRef.current?.style.setProperty("--pointer-x", `${event.clientX - bounds.left}px`);
    backgroundRef.current?.style.setProperty("--pointer-y", `${event.clientY - bounds.top}px`);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const noise = createNoise3D();
    const animationSpeed = speed === "slow" ? 0.001 : 0.002;
    let width = 0;
    let height = 0;
    let time = 0;
    let animationId = 0;
    let stars: Star[] = [];
    let shootingStars: ShootingStar[] = [];
    let shootingLimit = Math.min(height, 320);

    const placeStars = () => {
      stars = Array.from({ length: 220 }, () => {
        const x = Math.random() * width;
        const bandCenter = height * (0.5 + (x / Math.max(width, 1) - 0.5) * 0.2);
        const spread = Math.random() < 0.75 ? height * 0.22 : height * 0.9;
        return {
          x,
          y: Math.max(0, Math.min(height, bandCenter + (Math.random() - 0.5) * spread)),
          radius: 0.35 + Math.random() * 1.1,
          dx: (Math.random() - 0.5) * 0.045,
          dy: (Math.random() - 0.5) * 0.045,
          phase: Math.random() * Math.PI * 2,
        };
      });
    };
    const resize = () => {
      const pixelRatio = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * pixelRatio;
      canvas.height = height * pixelRatio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.filter = `blur(${blur}px)`;
      placeStars();
      const target = document.getElementById("quizzes");
      shootingLimit = target
        ? Math.min(height, target.getBoundingClientRect().bottom)
        : Math.min(height, 320);
    };

    const render = () => {
      context.globalAlpha = 1;
      context.clearRect(0, 0, width, height);
      if (backgroundFill !== "transparent") {
        context.globalAlpha = 1;
        context.fillStyle = backgroundFill;
        context.fillRect(0, 0, width, height);
      }
      context.globalAlpha = waveOpacity;
      context.filter = `blur(${blur}px)`;
      time += animationSpeed;

      for (let wave = 0; wave < 5; wave += 1) {
        context.beginPath();
        context.lineWidth = waveWidth;
        context.strokeStyle = colors[wave % colors.length] ?? "#38bdf8";
        for (let x = 0; x <= width; x += 5) {
          const y = noise(x / 800, 0.3 * wave, time) * 100;
          if (x === 0) context.moveTo(x, y + height * 0.5);
          else context.lineTo(x, y + height * 0.5);
        }
        context.stroke();
      }

      context.filter = "none";
      context.globalAlpha = 1;
      for (const star of stars) {
        star.x = (star.x + star.dx + width) % width;
        star.y = (star.y + star.dy + height) % height;
        const twinkle = 0.35 + (Math.sin(time * 1.5 + star.phase) + 1) * 0.3;
        context.globalAlpha = twinkle;
        context.fillStyle = "#eaf8ff";
        context.beginPath();
        context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        context.fill();
        if (star.radius > 1.1 && twinkle > 0.72) {
          context.globalAlpha = twinkle * 0.5;
          context.fillRect(star.x - 2.5, star.y - 0.35, 5, 0.7);
          context.fillRect(star.x - 0.35, star.y - 2.5, 0.7, 5);
        }
      }

      if (shootingStars.length < 3 && Math.random() < 0.012) {
        const y = Math.random() * Math.max(1, shootingLimit * 0.55);
        const dx = 7 + Math.random() * 6;
        const dy = 3 + Math.random() * 4;
        shootingStars.push({
          x: Math.random() * width,
          y,
          dx,
          dy,
          life: 0,
          maxLife: Math.max(12, Math.min(72, (shootingLimit - y) / dy)),
          tail: 10 + Math.random() * 18,
        });
      }

      shootingStars = shootingStars.filter((shootingStar) => {
        shootingStar.x += shootingStar.dx;
        shootingStar.y += shootingStar.dy;
        shootingStar.life += 1;
        const progress = shootingStar.life / shootingStar.maxLife;
        if (progress >= 1 || shootingStar.y >= shootingLimit || shootingStar.x >= width) return false;

        const fade = Math.min(1, progress * 5, (1 - progress) * 4);
        const tailX = shootingStar.x - shootingStar.dx * shootingStar.tail;
        const tailY = shootingStar.y - shootingStar.dy * shootingStar.tail;
        const trail = context.createLinearGradient(tailX, tailY, shootingStar.x, shootingStar.y);
        trail.addColorStop(0, "rgba(125, 211, 252, 0)");
        trail.addColorStop(0.72, "rgba(147, 197, 253, 0.75)");
        trail.addColorStop(1, "rgba(255, 255, 255, 1)");
        context.globalAlpha = fade;
        context.strokeStyle = trail;
        context.lineWidth = 1.5;
        context.shadowBlur = 10;
        context.shadowColor = "rgba(125, 211, 252, 0.9)";
        context.beginPath();
        context.moveTo(tailX, tailY);
        context.lineTo(shootingStar.x, shootingStar.y);
        context.stroke();
        context.shadowBlur = 0;
        context.fillStyle = "#ffffff";
        context.beginPath();
        context.arc(shootingStar.x, shootingStar.y, 1.4, 0, Math.PI * 2);
        context.fill();
        return true;
      });
      context.globalAlpha = 1;
      animationId = window.requestAnimationFrame(render);
    };

    resize();
    window.addEventListener("resize", resize);
    animationId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, [backgroundFill, blur, colors, speed, waveOpacity, waveWidth]);

  return (
    <div
      onPointerMove={updateHoverGradient}
      className={cn(
        "wavy-background relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden",
        containerClassName
      )}
      style={{ "--pointer-x": "50%", "--pointer-y": "50%" } as CSSProperties}
    >
      <img
        src="/brainiac-black-hole.jpg"
        alt=""
        aria-hidden="true"
        className="cosmic-background pointer-events-none absolute inset-0 z-0 h-full w-full object-cover"
      />
      <canvas
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        ref={canvasRef}
      />
      <div
        ref={backgroundRef}
        aria-hidden="true"
        className="wavy-hover-gradient pointer-events-none absolute inset-0 z-[2]"
      />
      <div className={cn("relative z-10", className)} {...props}>
        {children}
      </div>
    </div>
  );
}
