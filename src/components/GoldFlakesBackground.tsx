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

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    const count = 26;
    const flakes: GoldFlake[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 4 + Math.random() * 6,
      speedY: 0.35 + Math.random() * 0.55,
      speedX: (Math.random() - 0.5) * 0.25,
      swayAmp: 0.3 + Math.random() * 0.5,
      swayPhase: Math.random() * Math.PI * 2,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.025,
      opacity: 0.22 + Math.random() * 0.35,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const isDark = resolvedTheme === "dark";
      const fillBase = isDark ? "226, 191, 99" : "172, 124, 28";

      for (const f of flakes) {
        f.swayPhase += 0.015;
        f.y += f.speedY;
        f.x += f.speedX + Math.sin(f.swayPhase) * f.swayAmp;
        f.rotation += f.rotSpeed;

        if (f.y > height + 20) {
          f.y = -15;
          f.x = Math.random() * width;
        }
        if (f.x > width + 20) f.x = -15;
        if (f.x < -20) f.x = width + 15;

        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rotation);
        // Simulate gentle 3D flutter by scaling X
        const flutter = 0.45 + 0.55 * Math.abs(Math.cos(f.swayPhase * 1.4));
        ctx.scale(flutter, 1);

        ctx.fillStyle = `rgba(${fillBase}, ${f.opacity})`;
        ctx.beginPath();
        // Irregular organic gold-leaf flake polygon
        ctx.moveTo(-f.size * 0.6, -f.size * 0.4);
        ctx.lineTo(f.size * 0.5, -f.size * 0.6);
        ctx.lineTo(f.size * 0.7, f.size * 0.3);
        ctx.lineTo(-f.size * 0.3, f.size * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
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
