"use client";

import React, { useEffect, useRef } from "react";
import { useApp } from "@/context/AppContext";

interface GoldFlake {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  swayAmp: number;
  swayPhase: number;
  rotation: number;
  rotSpeed: number;
  opacity: number;
}

export function GoldFlakesBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useApp();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      // Avoid flashing on mobile browser URL-bar height-only changes
      if (Math.abs(nextW - width) > 2 || Math.abs(nextH - height) > 120) {
        width = canvas.width = nextW;
        height = canvas.height = nextH;
      }
    };
    window.addEventListener("resize", onResize, { passive: true });

    const isMobile = width < 768;
    const count = prefersReducedMotion ? 10 : isMobile ? 10 : 18;
    const flakes: GoldFlake[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 4 + Math.random() * 5.5,
      speedY: 0.45 + Math.random() * 0.65,
      speedX: (Math.random() - 0.5) * 0.3,
      swayAmp: 0.35 + Math.random() * 0.55,
      swayPhase: Math.random() * Math.PI * 2,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.03,
      opacity: 0.22 + Math.random() * 0.32,
    }));

    const isDark = resolvedTheme === "dark";
    const fillBase = isDark ? "226, 191, 99" : "172, 124, 28";

    const drawFrame = (advance: boolean) => {
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        if (advance) {
          f.swayPhase += 0.025;
          f.y += f.speedY;
          f.x += f.speedX + Math.sin(f.swayPhase) * f.swayAmp;
          f.rotation += f.rotSpeed;

          if (f.y > height + 20) {
            f.y = -15;
            f.x = Math.random() * width;
          }
          if (f.x > width + 20) f.x = -15;
          if (f.x < -20) f.x = width + 15;
        }

        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rotation);
        const flutter = 0.45 + 0.55 * Math.abs(Math.cos(f.swayPhase * 1.4));
        ctx.scale(flutter, 1);

        ctx.fillStyle = `rgba(${fillBase}, ${f.opacity})`;
        ctx.beginPath();
        ctx.moveTo(-f.size * 0.6, -f.size * 0.4);
        ctx.lineTo(f.size * 0.5, -f.size * 0.6);
        ctx.lineTo(f.size * 0.7, f.size * 0.3);
        ctx.lineTo(-f.size * 0.3, f.size * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    };

    if (prefersReducedMotion) {
      drawFrame(false);
      return () => window.removeEventListener("resize", onResize);
    }

    let lastTime = 0;
    const render = (now: number) => {
      if (document.hidden) {
        animId = requestAnimationFrame(render);
        return;
      }
      // Throttle smoothly to ~30fps to save mobile CPU/battery
      if (now - lastTime >= 32) {
        lastTime = now;
        drawFrame(true);
      }
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
    };
  }, [resolvedTheme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
